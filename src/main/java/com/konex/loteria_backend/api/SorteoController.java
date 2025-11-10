package com.konex.loteria_backend.api;

import com.konex.loteria.dto.BilleteResponse;
import com.konex.loteria.dto.LoteBilletesRequest;
import com.konex.loteria.dto.SorteoRequest;
import com.konex.loteria.model.Billete;
import com.konex.loteria.model.Sorteo;
import com.konex.loteria.repository.BilleteRepository;
import com.konex.loteria.repository.SorteoRepository;
import com.konex.loteria.service.SorteoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/sorteos")
public class SorteoController {
    private final SorteoService service;
    private final SorteoRepository sorteoRepo;
    private final BilleteRepository billeteRepo;

    public SorteoController(SorteoService service, SorteoRepository sorteoRepo, BilleteRepository billeteRepo) {
        this.service = service;
        this.sorteoRepo = sorteoRepo;
        this.billeteRepo = billeteRepo;
    }

    @PostMapping
    public ResponseEntity<Sorteo> crear(@Valid @RequestBody SorteoRequest req){
        if (req.getFechaInicio().isAfter(req.getFechaFin())) {
            throw new IllegalArgumentException("La fecha de inicio no puede ser posterior a la fecha fin.");
        }
        Sorteo s = service.crear(req.getNombre(), req.getFechaInicio(), req.getFechaFin());
        return ResponseEntity.status(HttpStatus.CREATED).body(s);
    }

    @GetMapping
    public List<Sorteo> listar() {
        return sorteoRepo.findAll();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Sorteo> actualizar(@PathVariable Long id, @RequestBody SorteoRequest req) {
        Sorteo s = service.actualizar(id, req.getNombre(), req.getFechaInicio(), req.getFechaFin());
        return ResponseEntity.ok(s);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/vendidos/count")
    public java.util.Map<String, Long> countVendidos(@PathVariable Long id) {
        return java.util.Map.of("vendidos", service.contarVendidos(id));
    }

    @PostMapping("/{id}/billetes")
    public List<Billete> generarBilletes(@PathVariable Long id, @Valid @RequestBody LoteBilletesRequest req) {
        return service.generarLote(id, req);
    }

    @GetMapping("/{id}/billetes")
    public java.util.List<com.konex.loteria.dto.BilleteResponse> listarBilletes(
            @PathVariable Long id,
            @RequestParam(name = "estado", required = false) String estado) {

        var sorteo = sorteoRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Sorteo no encontrado"));

        java.util.List<com.konex.loteria.model.Billete> lista;
        if (estado == null || estado.isBlank()) {
            lista = billeteRepo.findBySorteo(sorteo);
        } else {
            var est = com.konex.loteria.model.EstadoBillete.valueOf(estado.toUpperCase());
            lista = billeteRepo.findBySorteoAndEstado(sorteo, est);
        }
        return lista.stream().map(com.konex.loteria.dto.BilleteResponse::new).toList();
    }

    @GetMapping("/{id}/billetes/disponibles")
    public Page<com.konex.loteria.model.Billete> disponibles(@PathVariable Long id, Pageable pageable) {
        return service.listarDisponibles(id, pageable);
    }
}
