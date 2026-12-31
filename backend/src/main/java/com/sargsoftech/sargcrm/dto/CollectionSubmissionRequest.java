package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.Map;

public record CollectionSubmissionRequest(
        @Size(max = 180) String customerName,
        @Email @Size(max = 254) String email,
        @Size(max = 40) String phone,
        @Size(max = 180) String place,
        @Size(max = 180) String company,
        @Size(max = 180) String purpose,
        @Size(max = 100) String budget,
        @Size(max = 100) String timeline,
        @Size(max = 3000) String details,
        @Size(max = 250) Map<@Pattern(regexp = "[A-Za-z0-9]{1,40}") String, @Size(max = 1000) String> extraFields
) {
    public CollectionSubmissionRequest(
            String customerName,
            String email,
            String phone,
            String place,
            String company,
            String purpose,
            String budget,
            String timeline,
            String details
    ) {
        this(customerName, email, phone, place, company, purpose, budget, timeline, details, Map.of());
    }
}
