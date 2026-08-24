package com.ecopulse.backend.repository;

import com.ecopulse.backend.entity.CarbonLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface CarbonLogRepository extends JpaRepository<CarbonLog, Long> {

    List<CarbonLog> findByUserIdOrderByDateDesc(Long userId);

    List<CarbonLog> findByUserIdAndDateBetween(Long userId, LocalDate start, LocalDate end);

    java.util.Optional<CarbonLog> findByUserIdAndCategoryAndDate(Long userId, com.ecopulse.backend.entity.Category category, LocalDate date);
}
