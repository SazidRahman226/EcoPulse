package com.ecopulse.backend.repository;

import com.ecopulse.backend.entity.ChallengeProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChallengeProgressRepository extends JpaRepository<ChallengeProgress, Long> {

    List<ChallengeProgress> findByUserChallengeId(Long userChallengeId);

    Optional<ChallengeProgress> findByUserChallengeIdAndDayNumber(Long userChallengeId, Integer dayNumber);

    void deleteByUserChallengeId(Long userChallengeId);
}
