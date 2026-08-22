package com.ecopulse.backend.controller;

import com.ecopulse.backend.dto.SuggestionResponse;
import com.ecopulse.backend.entity.User;
import com.ecopulse.backend.service.AiRecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiRecommendationService aiRecommendationService;

    @GetMapping("/suggestions")
    public ResponseEntity<SuggestionResponse> getSuggestions(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(aiRecommendationService.generateSuggestions(user.getId()));
    }
}
