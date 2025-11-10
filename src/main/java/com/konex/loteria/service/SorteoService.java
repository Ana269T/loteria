package com.konex.loteria.service;

import com.konex.loteria.dto.LoteBilletesRequest;
import com.konex.loteria.model.*;
import com.konex.loteria.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class SorteoService {
    private final SorteoRepository sorteoRepo;
    private final BilleteRepository billeteRepo;

    public SorteoService(SorteoRepository sorteoRepo, BilleteRepository billeteRepo) {
        this.sorteoRepo = sorteoRepo;
        this.billeteRepo = billeteRepo;
    }

    public Sorteo crear(Sorteo s) {
        return sorteoRepo.save(s);
    }

    public Sorteo crear(String nombre, LocalDate inicio, LocalDate fin) {
        String n = nombre == null ? null : nombre.trim();
        if (n == null || n.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nombre requerido");
        }
        if (sorteoRepo.existsByNombreIgnoreCase(n)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El nombre del sorteo ya existe");
        }
        Sorteo s = new Sorteo();
        s.setNombre(n);
        s.setFechaInicio(inicio);
        s.setFechaFin(fin);
        return sorteoRepo.save(s);
    }

    public List<Sorteo> listar() {
        return sorteoRepo.findAll();
    }

    public Sorteo actualizar(Long id, String nombre, LocalDate inicio, LocalDate fin) {
        Sorteo s = sorteoRepo.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Sorteo no existe"));
        String n = nombre == null ? null : nombre.trim();
        if (n == null || n.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nombre requerido");
        }
        if (sorteoRepo.existsByNombreIgnoreCaseAndIdNot(n, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El nombre del sorteo ya existe");
        }
        s.setNombre(n);
        s.setFechaInicio(inicio);
        s.setFechaFin(fin);
        return sorteoRepo.save(s);
    }

    @Transactional
    public void eliminar(Long id) {
        if (!sorteoRepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Sorteo no existe");
        }

        long vendidos = billeteRepo.countBySorteo_IdAndEstado(id, EstadoBillete.VENDIDO);
        if (vendidos > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "No se puede eliminar: tiene billetes vendidos");
        }

        // 1) borrar TODOS los billetes del sorteo (DISPONIBLES)
        billeteRepo.deleteBySorteo_Id(id);

        // 2) borrar el sorteo
        sorteoRepo.deleteById(id);
    }

    public long contarVendidos(Long sorteoId) {
        return billeteRepo.countBySorteoIdAndEstado(sorteoId, EstadoBillete.VENDIDO);
    }

    public Page<Billete> listarDisponibles(Long sorteoId, Pageable pageable) {
        if (!sorteoRepo.existsById(sorteoId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Sorteo no existe");
        }
        return billeteRepo.findBySorteo_IdAndEstado(sorteoId, EstadoBillete.DISPONIBLE, pageable);
    }

    @Transactional
    public List<Billete> generarLote(Long sorteoId, LoteBilletesRequest req) {
        Sorteo s = sorteoRepo.findById(sorteoId)
                .orElseThrow(() -> new IllegalArgumentException("Sorteo no encontrado"));

        int desde = Math.min(req.getDesde(), req.getHasta());
        int hasta = Math.max(req.getDesde(), req.getHasta());
        BigDecimal precio = req.getPrecio();

        List<Billete> creados = new ArrayList<>();
        for (int n = desde; n <= hasta; n++) {
            Billete b = new Billete();
            b.setNumero(formatearNumero(n));
            b.setPrecio(precio);
            b.setEstado(EstadoBillete.DISPONIBLE);
            b.setSorteo(s);
            creados.add(b);
        }
        return billeteRepo.saveAll(creados);
    }

    private String formatearNumero(int n) {
        // 0001, 0002, ... hasta 4 dígitos (ajusta si quieres más)
        return String.format("%04d", n);
    }
}
