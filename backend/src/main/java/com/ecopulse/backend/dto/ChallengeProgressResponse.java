package com.ecopulse.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChallengeProgressResponse {

    private Long id;
    private Long userChallengeId;
    private Integer dayNumber;
    private Boolean completed;
    private Double distanceKm;
    private LocalDateTime loggedAt;
}
