package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.dto.TemporaryPasswordResponse;
import com.sargsoftech.sargcrm.dto.UserCreateRequest;
import com.sargsoftech.sargcrm.dto.UserResponse;
import com.sargsoftech.sargcrm.dto.UserUpdateRequest;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public List<UserResponse> list(@RequestParam(required = false) String search) {
        return userService.list(search);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse create(
            @Valid @RequestBody UserCreateRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return userService.create(request, actor);
    }

    @PutMapping("/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public UserResponse update(
            @PathVariable String userId,
            @Valid @RequestBody UserUpdateRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return userService.update(userId, request, actor);
    }

    @PostMapping("/{userId}/reset-password")
    @PreAuthorize("hasRole('ADMIN')")
    public TemporaryPasswordResponse resetPassword(
            @PathVariable String userId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return userService.resetPassword(userId, actor);
    }
}
