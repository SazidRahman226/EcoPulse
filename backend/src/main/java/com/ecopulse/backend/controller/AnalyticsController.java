package com.ecopulse.backend.controller;

import com.ecopulse.backend.dto.TrendResponse;
import com.ecopulse.backend.entity.User;
import com.ecopulse.backend.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/trends")
    public ResponseEntity<List<TrendResponse>> getTrends(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(analyticsService.getTrends(user.getId()));
    }
}
