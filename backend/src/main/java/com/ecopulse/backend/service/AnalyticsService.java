package com.ecopulse.backend.service;

import com.ecopulse.backend.dto.TrendResponse;
import com.ecopulse.backend.entity.CarbonLog;
import com.ecopulse.backend.repository.CarbonLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final CarbonLogRepository carbonLogRepository;

    public List<TrendResponse> getTrends(Long userId) {
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusMonths(12);

        List<CarbonLog> logs = carbonLogRepository.findByUserIdAndDateBetween(userId, startDate, endDate);

        Map<YearMonth, List<CarbonLog>> groupedByMonth = logs.stream()
                .collect(Collectors.groupingBy(log -> YearMonth.from(log.getDate())));

        return groupedByMonth.entrySet().stream()
                .sorted(Comparator.comparing(Map.Entry::getKey))
                .map(entry -> {
                    YearMonth month = entry.getKey();
                    List<CarbonLog> monthLogs = entry.getValue();

                    double totalEmissions = monthLogs.stream()
                            .mapToDouble(CarbonLog::getEmissionsValue)
                            .sum();

                    Map<String, Double> breakdown = monthLogs.stream()
                            .collect(Collectors.groupingBy(
                                    log -> log.getCategory().name(),
                                    LinkedHashMap::new,
                                    Collectors.summingDouble(CarbonLog::getEmissionsValue)
                            ));

                    return TrendResponse.builder()
                            .period(month.toString())
                            .totalEmissions(Math.round(totalEmissions * 100.0) / 100.0)
                            .breakdownByCategory(breakdown)
                            .build();
                })
                .toList();
    }
}
