package com.konex.loteria.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
public class Billete {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 10, nullable = false)
    private String numero;

    @Column(nullable = false)
    private BigDecimal precio;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoBillete estado = EstadoBillete.DISPONIBLE;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Sorteo sorteo;

    @ManyToOne(fetch = FetchType.LAZY)
    private Cliente cliente; // null mientras esté DISPONIBLE

    // getters y setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }

    public BigDecimal getPrecio() { return precio; }
    public void setPrecio(BigDecimal precio) { this.precio = precio; }

    public EstadoBillete getEstado() { return estado; }
    public void setEstado(EstadoBillete estado) { this.estado = estado; }

    public Sorteo getSorteo() { return sorteo; }
    public void setSorteo(Sorteo sorteo) { this.sorteo = sorteo; }

    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }
}

