package com.ecopulse.backend.controller;

import com.ecopulse.backend.dto.ChallengeResponse;
import com.ecopulse.backend.dto.UserChallengeResponse;
import com.ecopulse.backend.entity.User;
import com.ecopulse.backend.service.ChallengeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/challenges")
@RequiredArgsConstructor
public class ChallengeController {

    private final ChallengeService challengeService;

    @GetMapping
    public ResponseEntity<List<ChallengeResponse>> getAllChallenges() {
        return ResponseEntity.ok(challengeService.getAllChallenges());
    }

    @GetMapping("/mine")
    public ResponseEntity<List<UserChallengeResponse>> getMyChallenges(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(challengeService.getUserChallenges(user.getId()));
    }

    @PostMapping("/{id}/join")
    public ResponseEntity<UserChallengeResponse> joinChallenge(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(challengeService.joinChallenge(user.getId(), id));
    }

    @DeleteMapping("/{id}/leave")
    public ResponseEntity<Void> leaveChallenge(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        challengeService.leaveChallenge(user.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
