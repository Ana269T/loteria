package com.konex.loteria.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class LoteBilletesRequest {
    /** número inicial (ej: 1) */
    @Min(0)
    private int desde;
    /** número final (ej: 100) */
    @Min(0)
    private int hasta;

    @NotNull
    private BigDecimal precio;

    public int getDesde() { return desde; }
    public void setDesde(int desde) { this.desde = desde; }
    public int getHasta() { return hasta; }
    public void setHasta(int hasta) { this.hasta = hasta; }
    public BigDecimal getPrecio() { return precio; }
    public void setPrecio(BigDecimal precio) { this.precio = precio; }
}

