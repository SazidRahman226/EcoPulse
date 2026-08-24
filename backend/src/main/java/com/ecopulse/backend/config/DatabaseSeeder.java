package com.ecopulse.backend.config;

import com.ecopulse.backend.entity.Challenge;
import com.ecopulse.backend.repository.ChallengeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final ChallengeRepository challengeRepository;

    @Override
    public void run(String... args) throws Exception {
        if (challengeRepository.count() == 0) {
            List<Challenge> challenges = List.of(
                    Challenge.builder()
                            .title("Meatless Week")
                            .localizedMetric("Days")
                            .target(7.0)
                            .challengeType("CHECKLIST")
                            .build(),
                    Challenge.builder()
                            .title("Zero Waste Living")
                            .localizedMetric("Days")
                            .target(30.0)
                            .build(),
                    Challenge.builder()
                            .title("Public Transit Pioneer")
                            .localizedMetric("km")
                            .target(50.0)
                            .build(),
                    Challenge.builder()
                            .title("Energy Saver")
                            .localizedMetric("kWh")
                            .target(20.0)
                            .build(),
                    Challenge.builder()
                            .title("Plastic Free Month")
                            .localizedMetric("Days")
                            .target(30.0)
                            .build(),
                    Challenge.builder()
                            .title("Bike to Work")
                            .localizedMetric("km")
                            .target(100.0)
                            .challengeType("DISTANCE")
                            .build()
            );

            challengeRepository.saveAll(challenges);
            System.out.println("Seeded database with " + challenges.size() + " challenges!");
        }
    }
}
