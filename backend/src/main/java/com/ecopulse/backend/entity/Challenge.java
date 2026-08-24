package com.ecopulse.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "challenges")
public class Challenge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(name = "localized_metric")
    private String localizedMetric;

    @Column(nullable = false)
    private Double target;

    @Column(name = "challenge_type", nullable = false, columnDefinition = "varchar(255) default 'GENERIC'")
    @Builder.Default
    private String challengeType = "GENERIC";
}
