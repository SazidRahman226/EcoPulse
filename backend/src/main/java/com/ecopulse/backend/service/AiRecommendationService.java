package com.ecopulse.backend.service;

import com.ecopulse.backend.dto.SuggestionResponse;
import com.ecopulse.backend.entity.CarbonLog;
import com.ecopulse.backend.entity.Recommendation;
import com.ecopulse.backend.entity.User;
import com.ecopulse.backend.exception.ResourceNotFoundException;
import com.ecopulse.backend.repository.CarbonLogRepository;
import com.ecopulse.backend.repository.RecommendationRepository;
import com.ecopulse.backend.repository.UserRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AiRecommendationService {

    @Autowired(required = false)
    private ChatClient.Builder chatClientBuilder;
    private final CarbonLogRepository carbonLogRepository;
    private final RecommendationRepository recommendationRepository;
    private final UserRepository userRepository;

    public AiRecommendationService(CarbonLogRepository carbonLogRepository, RecommendationRepository recommendationRepository, UserRepository userRepository) {
        this.carbonLogRepository = carbonLogRepository;
        this.recommendationRepository = recommendationRepository;
        this.userRepository = userRepository;
    }

    public SuggestionResponse generateSuggestions(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (chatClientBuilder == null) {
            // AI not configured — return static fallback suggestions
            return SuggestionResponse.builder()
                    .suggestions(List.of(
                            "Reduce car usage by walking or cycling for short trips.",
                            "Switch to energy-efficient LED lighting at home.",
                            "Eat more plant-based meals to lower food-related emissions.",
                            "Unplug electronics when not in use to save energy.",
                            "Use public transportation or carpool when possible."
                    ))
                    .generatedAt(LocalDateTime.now())
                    .build();
        }

        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(30);
        List<CarbonLog> recentLogs = carbonLogRepository.findByUserIdAndDateBetween(userId, startDate, endDate);

        String logSummary = buildLogSummary(recentLogs);

        String systemMessage = "You are EcoPulse AI, an expert environmental sustainability advisor. "
                + "Analyze the user's carbon footprint data and provide exactly 5 personalized, actionable lifestyle suggestions "
                + "to reduce their carbon emissions. Each suggestion should be specific, practical, and tailored to their data patterns. "
                + "Format your response as a numbered list (1. ... 2. ... etc.) with no additional text before or after the list.";

        String userMessage = "Here is my carbon footprint data for the last 30 days:\n\n" + logSummary
                + "\n\nBased on this data, provide 5 specific suggestions to reduce my carbon footprint.";

        String combinedMessage = systemMessage + "\n\n" + userMessage;
        ChatClient chatClient = chatClientBuilder.build();

        String response;
        try {
            response = chatClient.prompt()
                    .user(combinedMessage)
                    .call()
                    .content();
        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("AI API Error: " + e.getMessage());
            
            // Fallback gracefully if API fails
            return SuggestionResponse.builder()
                    .suggestions(List.of(
                            "Reduce car usage by walking or cycling for short trips.",
                            "Switch to energy-efficient LED lighting at home.",
                            "Eat more plant-based meals to lower food-related emissions."
                    ))
                    .generatedAt(LocalDateTime.now())
                    .build();
        }

        List<String> suggestions = parseSuggestions(response);

        LocalDateTime now = LocalDateTime.now();
        for (String suggestion : suggestions) {
            Recommendation recommendation = Recommendation.builder()
                    .user(user)
                    .contextualSuggestion(suggestion)
                    .generatedAt(now)
                    .build();
            recommendationRepository.save(recommendation);
        }

        return SuggestionResponse.builder()
                .suggestions(suggestions)
                .generatedAt(now)
                .build();
    }

    private String buildLogSummary(List<CarbonLog> logs) {
        if (logs.isEmpty()) {
            return "No carbon log data available for the last 30 days.";
        }

        double totalEmissions = logs.stream()
                .mapToDouble(CarbonLog::getEmissionsValue)
                .sum();

        String categoryBreakdown = logs.stream()
                .collect(Collectors.groupingBy(
                        log -> log.getCategory().name(),
                        Collectors.summingDouble(CarbonLog::getEmissionsValue)
                ))
                .entrySet().stream()
                .map(entry -> String.format("- %s: %.2f kg CO2", entry.getKey(), entry.getValue()))
                .collect(Collectors.joining("\n"));

        return String.format(
                "Total emissions: %.2f kg CO2\nEntries: %d\n\nBreakdown by category:\n%s",
                totalEmissions, logs.size(), categoryBreakdown
        );
    }

    private List<String> parseSuggestions(String response) {
        if (response == null || response.isBlank()) {
            return List.of("Reduce car usage by walking or cycling for short trips.",
                    "Switch to energy-efficient LED lighting at home.",
                    "Eat more plant-based meals to lower food-related emissions.",
                    "Unplug electronics when not in use to save energy.",
                    "Use public transportation or carpool when possible.");
        }

        return Arrays.stream(response.split("\\n"))
                .map(String::trim)
                .filter(line -> !line.isEmpty())
                .map(line -> line.replaceFirst("^\\d+\\.\\s*", ""))
                .filter(line -> !line.isEmpty())
                .toList();
    }
}
