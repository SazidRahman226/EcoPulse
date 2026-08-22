package com.ecopulse.backend.dto;

import com.ecopulse.backend.entity.Category;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CarbonLogRequest {

    @NotNull
    private LocalDate date;

    @NotNull
    private Category category;

    @NotNull
    @Positive
    private Double emissionsValue;
}
