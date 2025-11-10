package com.konex.loteria.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class SorteoRequest {
  @NotBlank
  private String nombre;
  @NotNull
  @JsonFormat(pattern = "yyyy-MM-dd")
  private LocalDate fechaInicio;
  @NotNull
  @JsonFormat(pattern = "yyyy-MM-dd")
  private LocalDate fechaFin;
}
