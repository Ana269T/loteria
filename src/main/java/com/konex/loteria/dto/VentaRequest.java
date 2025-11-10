package com.konex.loteria.dto;

import jakarta.validation.constraints.NotNull;

public class VentaRequest {
    @NotNull
    private Long billeteId;
    @NotNull
    private Long clienteId;

    public Long getBilleteId() { return billeteId; }
    public void setBilleteId(Long billeteId) { this.billeteId = billeteId; }
    public Long getClienteId() { return clienteId; }
    public void setClienteId(Long clienteId) { this.clienteId = clienteId; }
}

