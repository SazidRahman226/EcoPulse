package com.ecopulse.backend.service;

import com.ecopulse.backend.dto.ChallengeProgressResponse;
import com.ecopulse.backend.dto.ChallengeResponse;
import com.ecopulse.backend.dto.UserChallengeResponse;
import com.ecopulse.backend.entity.Challenge;
import com.ecopulse.backend.entity.ChallengeProgress;
import com.ecopulse.backend.entity.User;
import com.ecopulse.backend.entity.UserChallenge;
import com.ecopulse.backend.exception.BadRequestException;
import com.ecopulse.backend.exception.DuplicateResourceException;
import com.ecopulse.backend.exception.ResourceNotFoundException;
import com.ecopulse.backend.repository.ChallengeProgressRepository;
import com.ecopulse.backend.repository.ChallengeRepository;
import com.ecopulse.backend.repository.UserChallengeRepository;
import com.ecopulse.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ChallengeService {

        private final ChallengeRepository challengeRepository;
        private final UserChallengeRepository userChallengeRepository;
        private final ChallengeProgressRepository challengeProgressRepository;
        private final UserRepository userRepository;

        public List<ChallengeResponse> getAllChallenges() {
                return challengeRepository.findAll().stream()
                                .map(this::mapToChallengeResponse)
                                .toList();
        }

        public UserChallengeResponse joinChallenge(Long userId, Long challengeId) {
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

                Challenge challenge = challengeRepository.findById(challengeId)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Challenge not found with id: " + challengeId));

                userChallengeRepository.findByUserIdAndChallengeId(userId, challengeId)
                                .ifPresent(existing -> {
                                        throw new DuplicateResourceException("User already joined this challenge");
                                });

                UserChallenge userChallenge = UserChallenge.builder()
                                .user(user)
                                .challenge(challenge)
                                .build();

                UserChallenge saved = userChallengeRepository.save(userChallenge);

                return mapToUserChallengeResponse(saved);
        }

        public List<UserChallengeResponse> getUserChallenges(Long userId) {
                return userChallengeRepository.findByUserId(userId).stream()
                                .map(this::mapToUserChallengeResponse)
                                .toList();
        }

        @Transactional
        public void leaveChallenge(Long userId, Long challengeId) {
                UserChallenge uc = userChallengeRepository.findByUserIdAndChallengeId(userId, challengeId)
                                .orElseThrow(() -> new ResourceNotFoundException("User challenge not found"));
                challengeProgressRepository.deleteByUserChallengeId(uc.getId());
                userChallengeRepository.delete(uc);
        }

        // ---- Sub-goal progress methods ----

        public List<ChallengeProgressResponse> getProgress(Long userId, Long challengeId) {
                UserChallenge uc = userChallengeRepository.findByUserIdAndChallengeId(userId, challengeId)
                                .orElseThrow(() -> new ResourceNotFoundException("User challenge not found"));

                return challengeProgressRepository.findByUserChallengeId(uc.getId()).stream()
                                .map(this::mapToProgressResponse)
                                .toList();
        }

        @Transactional
        public ChallengeProgressResponse toggleDayChecklist(Long userId, Long challengeId, Integer dayNumber) {
                UserChallenge uc = userChallengeRepository.findByUserIdAndChallengeId(userId, challengeId)
                                .orElseThrow(() -> new ResourceNotFoundException("User challenge not found"));

                if (!"CHECKLIST".equals(uc.getChallenge().getChallengeType())) {
                        throw new BadRequestException("This challenge does not support checklist tracking");
                }

                if (dayNumber < 1 || dayNumber > uc.getChallenge().getTarget().intValue()) {
                        throw new BadRequestException(
                                        "Day number must be between 1 and " + uc.getChallenge().getTarget().intValue());
                }

                Optional<ChallengeProgress> existing = challengeProgressRepository
                                .findByUserChallengeIdAndDayNumber(uc.getId(), dayNumber);

                ChallengeProgress progress;
                if (existing.isPresent()) {
                        progress = existing.get();
                        progress.setCompleted(!progress.getCompleted());
                        progress.setLoggedAt(LocalDateTime.now());
                } else {
                        progress = ChallengeProgress.builder()
                                        .userChallenge(uc)
                                        .dayNumber(dayNumber)
                                        .completed(true)
                                        .loggedAt(LocalDateTime.now())
                                        .build();
                }

                ChallengeProgress saved = challengeProgressRepository.save(progress);
                return mapToProgressResponse(saved);
        }

        @Transactional
        public ChallengeProgressResponse updateDistance(Long userId, Long challengeId, Double distanceKm) {
                UserChallenge uc = userChallengeRepository.findByUserIdAndChallengeId(userId, challengeId)
                                .orElseThrow(() -> new ResourceNotFoundException("User challenge not found"));

                if (!"DISTANCE".equals(uc.getChallenge().getChallengeType())) {
                        throw new BadRequestException("This challenge does not support distance tracking");
                }

                if (distanceKm == null || distanceKm <= 0) {
                        throw new BadRequestException("Distance must be greater than 0");
                }

                ChallengeProgress progress = ChallengeProgress.builder()
                                .userChallenge(uc)
                                .distanceKm(distanceKm)
                                .completed(false)
                                .loggedAt(LocalDateTime.now())
                                .build();

                // Check if total distance meets target
                double totalDistance = challengeProgressRepository.findByUserChallengeId(uc.getId()).stream()
                                .mapToDouble(ChallengeProgress::getDistanceKm)
                                .sum() + distanceKm;

                if (totalDistance >= uc.getChallenge().getTarget()) {
                        progress.setCompleted(true);
                }

                ChallengeProgress saved = challengeProgressRepository.save(progress);
                return mapToProgressResponse(saved);
        }

        // ---- Mappers ----

        private ChallengeResponse mapToChallengeResponse(Challenge challenge) {
                return ChallengeResponse.builder()
                                .id(challenge.getId())
                                .title(challenge.getTitle())
                                .localizedMetric(challenge.getLocalizedMetric())
                                .target(challenge.getTarget())
                                .challengeType(challenge.getChallengeType())
                                .build();
        }

        private UserChallengeResponse mapToUserChallengeResponse(UserChallenge uc) {
                return UserChallengeResponse.builder()
                                .id(uc.getId())
                                .challengeId(uc.getChallenge().getId())
                                .challengeTitle(uc.getChallenge().getTitle())
                                .status(uc.getStatus())
                                .streakCount(uc.getStreakCount())
                                .challengeType(uc.getChallenge().getChallengeType())
                                .target(uc.getChallenge().getTarget())
                                .localizedMetric(uc.getChallenge().getLocalizedMetric())
                                .build();
        }

        private ChallengeProgressResponse mapToProgressResponse(ChallengeProgress cp) {
                return ChallengeProgressResponse.builder()
                                .id(cp.getId())
                                .userChallengeId(cp.getUserChallenge().getId())
                                .dayNumber(cp.getDayNumber())
                                .completed(cp.getCompleted())
                                .distanceKm(cp.getDistanceKm())
                                .loggedAt(cp.getLoggedAt())
                                .build();
        }
}
