package com.ecopulse.backend.service;

import com.ecopulse.backend.dto.ChallengeResponse;
import com.ecopulse.backend.dto.UserChallengeResponse;
import com.ecopulse.backend.entity.Challenge;
import com.ecopulse.backend.entity.User;
import com.ecopulse.backend.entity.UserChallenge;
import com.ecopulse.backend.exception.DuplicateResourceException;
import com.ecopulse.backend.exception.ResourceNotFoundException;
import com.ecopulse.backend.repository.ChallengeRepository;
import com.ecopulse.backend.repository.UserChallengeRepository;
import com.ecopulse.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChallengeService {

    private final ChallengeRepository challengeRepository;
    private final UserChallengeRepository userChallengeRepository;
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
                .orElseThrow(() -> new ResourceNotFoundException("Challenge not found with id: " + challengeId));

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

    public void leaveChallenge(Long userId, Long challengeId) {
        UserChallenge uc = userChallengeRepository.findByUserIdAndChallengeId(userId, challengeId)
                .orElseThrow(() -> new ResourceNotFoundException("User challenge not found"));
        userChallengeRepository.delete(uc);
    }

    private ChallengeResponse mapToChallengeResponse(Challenge challenge) {
        return ChallengeResponse.builder()
                .id(challenge.getId())
                .title(challenge.getTitle())
                .localizedMetric(challenge.getLocalizedMetric())
                .target(challenge.getTarget())
                .build();
    }

    private UserChallengeResponse mapToUserChallengeResponse(UserChallenge uc) {
        return UserChallengeResponse.builder()
                .id(uc.getId())
                .challengeId(uc.getChallenge().getId())
                .challengeTitle(uc.getChallenge().getTitle())
                .status(uc.getStatus())
                .streakCount(uc.getStreakCount())
                .build();
    }
}
