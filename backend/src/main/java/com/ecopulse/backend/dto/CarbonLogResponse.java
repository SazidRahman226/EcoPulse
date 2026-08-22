package com.ecopulse.backend.dto;

import com.ecopulse.backend.entity.Category;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CarbonLogResponse {

    private Long id;
    private LocalDate date;
    private Category category;
    private Double emissionsValue;
}
