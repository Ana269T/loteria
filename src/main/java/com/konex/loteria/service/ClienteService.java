package com.konex.loteria.service;

import com.konex.loteria.model.Cliente;
import com.konex.loteria.model.EstadoBillete;
import com.konex.loteria.repository.BilleteRepository;
import com.konex.loteria.repository.ClienteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ClienteService {
    private final ClienteRepository clienteRepo;
    private final BilleteRepository billeteRepo;

    public ClienteService(ClienteRepository clienteRepo, BilleteRepository billeteRepo) {
        this.clienteRepo = clienteRepo;
        this.billeteRepo = billeteRepo;
    }

    public Cliente registrar(Cliente c) {
        String email = c.getEmail() == null ? null : c.getEmail().trim().toLowerCase();
        c.setEmail(email);
        c.setNombre(c.getNombre() == null ? null : c.getNombre().trim());

        if (email != null && clienteRepo.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email ya registrado");
        }
        return clienteRepo.save(c);
    }

    // Alias explícito para semántica del controlador
    public Cliente crear(Cliente c) {
        return registrar(c);
    }

    public List<Cliente> listar() {
        return clienteRepo.findAll();
    }

    public Cliente actualizar(Long id, String nombre, String email) {
        var c = clienteRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Cliente no existe"));
        String normalized = email == null ? null : email.trim().toLowerCase();
        if (!c.getEmail().equalsIgnoreCase(normalized) && clienteRepo.existsByEmailIgnoreCase(normalized)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email ya registrado");
        }
        c.setNombre(nombre);
        c.setEmail(normalized);
        return clienteRepo.save(c);
    }

    public void eliminar(Long id) {
        long vendidos = billeteRepo.countByClienteIdAndEstado(id, EstadoBillete.VENDIDO);
        if (vendidos > 0) {
            throw new IllegalStateException("No se puede eliminar: el cliente tiene billetes vendidos");
        }
        clienteRepo.deleteById(id);
    }
}
