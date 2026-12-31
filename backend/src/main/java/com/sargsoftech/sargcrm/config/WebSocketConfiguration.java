package com.sargsoftech.sargcrm.config;

import com.sargsoftech.sargcrm.entity.UserAccount;
import com.sargsoftech.sargcrm.repository.UserAccountRepository;
import com.sargsoftech.sargcrm.security.JwtTokenService;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfiguration implements WebSocketMessageBrokerConfigurer {

    private final JwtTokenService tokens;
    private final UserAccountRepository users;
    private final List<String> allowedOrigins;

    public WebSocketConfiguration(
            JwtTokenService tokens,
            UserAccountRepository users,
            @Value("${app.cors-origins}") String origins
    ) {
        this.tokens = tokens;
        this.users = users;
        this.allowedOrigins = Arrays.stream(origins.split(",")).map(String::trim)
                .filter(origin -> !origin.isEmpty()).toList();
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/queue");
        registry.setApplicationDestinationPrefixes("/app");
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws").setAllowedOrigins(allowedOrigins.toArray(String[]::new));
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new JwtStompInterceptor(tokens, users));
    }

    private static final class JwtStompInterceptor implements ChannelInterceptor {
        private final JwtTokenService tokens;
        private final UserAccountRepository users;

        private JwtStompInterceptor(JwtTokenService tokens, UserAccountRepository users) {
            this.tokens = tokens;
            this.users = users;
        }

        @Override
        public Message<?> preSend(Message<?> message, MessageChannel channel) {
            StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
            if (accessor == null) return message;
            if (StompCommand.CONNECT.equals(accessor.getCommand())) {
                accessor.setUser(authenticate(accessor.getFirstNativeHeader("Authorization")));
            } else if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
                Authentication authentication = (Authentication) accessor.getUser();
                String destination = accessor.getDestination();
                if (authentication == null || destination == null
                        || !(destination.equals("/user/queue/messages")
                        || destination.equals("/user/queue/notifications")
                        || destination.equals("/user/queue/feed"))) {
                    throw new MessagingException("Subscription is not authorised");
                }
            }
            return message;
        }

        private Authentication authenticate(String authorization) {
            if (authorization == null || !authorization.startsWith("Bearer ")) {
                throw new MessagingException("Authentication required");
            }
            try {
                Claims claims = tokens.parse(authorization.substring(7));
                Object tokenVersion = claims.get("sv");
                UserAccount account = users.findById(claims.getSubject()).orElse(null);
                if (account == null || !account.isActive() || account.isForcePasswordChange()
                        || !(tokenVersion instanceof Number version)
                        || version.intValue() != account.getSessionVersion()) {
                    throw new MessagingException("Authentication required");
                }
                UserPrincipal principal = UserPrincipal.from(account);
                return new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());
            } catch (JwtException | IllegalArgumentException exception) {
                throw new MessagingException("Authentication required", exception);
            }
        }
    }
}
