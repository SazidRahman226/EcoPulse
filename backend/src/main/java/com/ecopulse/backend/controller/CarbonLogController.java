package com.ecopulse.backend.controller;

import com.ecopulse.backend.dto.CarbonLogRequest;
import com.ecopulse.backend.dto.CarbonLogResponse;
import com.ecopulse.backend.entity.User;
import com.ecopulse.backend.service.CarbonLogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class CarbonLogController {

    private final CarbonLogService carbonLogService;

    @PostMapping
    public ResponseEntity<CarbonLogResponse> createLog(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CarbonLogRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(carbonLogService.createLog(user.getId(), request));
    }

    @GetMapping
    public ResponseEntity<List<CarbonLogResponse>> getLogs(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(carbonLogService.getLogs(user.getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLog(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        carbonLogService.deleteLog(user.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
