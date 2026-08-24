package com.ecopulse.backend.dto;

import com.ecopulse.backend.entity.ChallengeStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserChallengeResponse {

    private Long id;
    private Long challengeId;
    private String challengeTitle;
    private ChallengeStatus status;
    private Integer streakCount;
    private String challengeType;
    private Double target;
    private String localizedMetric;
}
