package com.ecopulse.backend.service;

import com.ecopulse.backend.dto.CarbonLogRequest;
import com.ecopulse.backend.dto.CarbonLogResponse;
import com.ecopulse.backend.entity.CarbonLog;
import com.ecopulse.backend.entity.User;
import com.ecopulse.backend.exception.ResourceNotFoundException;
import com.ecopulse.backend.repository.CarbonLogRepository;
import com.ecopulse.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CarbonLogService {

    private final CarbonLogRepository carbonLogRepository;
    private final UserRepository userRepository;

    public CarbonLogResponse createLog(Long userId, CarbonLogRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        CarbonLog log = CarbonLog.builder()
                .user(user)
                .date(request.getDate())
                .category(request.getCategory())
                .emissionsValue(request.getEmissionsValue())
                .build();

        CarbonLog saved = carbonLogRepository.save(log);

        return mapToResponse(saved);
    }

    public List<CarbonLogResponse> getLogs(Long userId) {
        return carbonLogRepository.findByUserIdOrderByDateDesc(userId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    private CarbonLogResponse mapToResponse(CarbonLog log) {
        return CarbonLogResponse.builder()
                .id(log.getId())
                .date(log.getDate())
                .category(log.getCategory())
                .emissionsValue(log.getEmissionsValue())
                .build();
    }
}
