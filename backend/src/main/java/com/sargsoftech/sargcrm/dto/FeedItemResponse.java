package com.sargsoftech.sargcrm.dto;

import java.time.LocalDate;

public record FeedItemResponse(
        String id,
        String title,
        LocalDate date,
        String time,
        String place,
        String description
) {
}
