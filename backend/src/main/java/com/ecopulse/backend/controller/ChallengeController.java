package com.ecopulse.backend.controller;

import com.ecopulse.backend.dto.ChallengeProgressResponse;
import com.ecopulse.backend.dto.ChallengeResponse;
import com.ecopulse.backend.dto.DistanceUpdateRequest;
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

    // ---- Sub-goal progress endpoints ----

    @GetMapping("/{id}/progress")
    public ResponseEntity<List<ChallengeProgressResponse>> getProgress(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(challengeService.getProgress(user.getId(), id));
    }

    @PostMapping("/{id}/checklist/{dayNumber}")
    public ResponseEntity<ChallengeProgressResponse> toggleDayChecklist(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @PathVariable Integer dayNumber
    ) {
        return ResponseEntity.ok(challengeService.toggleDayChecklist(user.getId(), id, dayNumber));
    }

    @PostMapping("/{id}/distance")
    public ResponseEntity<ChallengeProgressResponse> updateDistance(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @RequestBody DistanceUpdateRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(challengeService.updateDistance(user.getId(), id, request.getDistanceKm()));
    }
}
