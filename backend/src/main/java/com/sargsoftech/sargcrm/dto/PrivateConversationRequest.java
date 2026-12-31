package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.NotBlank;

public record PrivateConversationRequest(@NotBlank String recipientId) {
}
