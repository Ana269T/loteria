package com.konex.loteria.dto;

import com.konex.loteria.model.Billete;
import com.konex.loteria.model.EstadoBillete;
import java.math.BigDecimal;

public class BilleteResponse {
    private Long id;
    private String numero;
    private BigDecimal precio;
    private EstadoBillete estado;
    private Long clienteId; // puede ser null
    private Long sorteoId;

    public BilleteResponse(Billete b) {
        this.id = b.getId();
        this.numero = b.getNumero();
        this.precio = b.getPrecio();
        this.estado = b.getEstado();
        this.clienteId = (b.getCliente() != null ? b.getCliente().getId() : null);
        this.sorteoId = (b.getSorteo() != null ? b.getSorteo().getId() : null);
    }

    // getters (si usas Lombok, puedes poner @Getter y quitar esto)
    public Long getId() { return id; }
    public String getNumero() { return numero; }
    public BigDecimal getPrecio() { return precio; }
    public EstadoBillete getEstado() { return estado; }
    public Long getClienteId() { return clienteId; }
    public Long getSorteoId() { return sorteoId; }
}

