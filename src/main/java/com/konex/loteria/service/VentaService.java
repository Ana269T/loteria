package com.konex.loteria.service;

import com.konex.loteria.model.*;
import com.konex.loteria.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VentaService {
    private final BilleteRepository billeteRepo;
    private final ClienteRepository clienteRepo;

    public VentaService(BilleteRepository billeteRepo, ClienteRepository clienteRepo) {
        this.billeteRepo = billeteRepo;
        this.clienteRepo = clienteRepo;
    }

    @Transactional
    public Billete vender(Long billeteId, Long clienteId) {
        Billete b = billeteRepo.findById(billeteId)
                .orElseThrow(() -> new IllegalArgumentException("Billete no encontrado"));
        if (b.getEstado() == EstadoBillete.VENDIDO) {
            throw new IllegalStateException("El billete ya está vendido");
        }
        Cliente c = clienteRepo.findById(clienteId)
                .orElseThrow(() -> new IllegalArgumentException("Cliente no encontrado"));

        b.setEstado(EstadoBillete.VENDIDO);
        b.setCliente(c);
        return billeteRepo.saveAndFlush(b);
    }
}
