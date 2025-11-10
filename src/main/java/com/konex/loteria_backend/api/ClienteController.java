package com.konex.loteria_backend.api;

import com.konex.loteria.dto.BilleteResponse;
import com.konex.loteria.dto.ClienteRequest;
import com.konex.loteria.model.Cliente;
import com.konex.loteria.repository.BilleteRepository;
import com.konex.loteria.repository.ClienteRepository;
import com.konex.loteria.service.ClienteService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/clientes")
public class ClienteController {

    @Autowired ClienteService clienteService;
    @Autowired ClienteRepository clienteRepo;
    @Autowired BilleteRepository billeteRepo;

    // POST /clientes
    @PostMapping
    public ResponseEntity<Cliente> crear(@RequestBody ClienteRequest req) {
        var c = new Cliente();
        c.setNombre(req.getNombre());
        c.setEmail(req.getEmail());
        var creado = clienteService.crear(c);
        return ResponseEntity.status(HttpStatus.CREATED).body(creado);
    }

    // GET /clientes?q=ana
    @GetMapping
    public List<Cliente> listar(@RequestParam(required = false) String q) {
        if (q == null || q.isBlank()) return clienteRepo.findAll();
        return clienteRepo.findByNombreContainingIgnoreCaseOrEmailContainingIgnoreCase(q, q);
    }

    // PUT /clientes/{id}
    @PutMapping("/{id}")
    public Cliente actualizar(@PathVariable Long id, @Valid @RequestBody com.konex.loteria.dto.ClienteRequest req) {
        return clienteService.actualizar(id, req.getNombre(), req.getEmail());
    }

    // DELETE /clientes/{id}
    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        clienteService.eliminar(id);
    }

    // GET /clientes/{id}/billetes?sorteoId=...
    @GetMapping("/{id}/billetes")
    public java.util.List<com.konex.loteria.dto.BilleteResponse> historial(@PathVariable Long id,
                                                                           @RequestParam(required = false) Long sorteoId) {
        java.util.List<com.konex.loteria.model.Billete> bs = (sorteoId == null)
                ? billeteRepo.findByClienteId(id)
                : billeteRepo.findByClienteIdAndSorteoId(id, sorteoId);
        return bs.stream().map(com.konex.loteria.dto.BilleteResponse::new).toList();
    }

    // GET /clientes/exists?email=...
    @GetMapping("/exists")
    public org.springframework.http.ResponseEntity<Boolean> existsByEmail(@RequestParam String email) {
        boolean exists = clienteRepo.existsByEmailIgnoreCase((email == null ? "" : email).trim());
        return org.springframework.http.ResponseEntity.ok(exists);
    }
}
