package com.konex.loteria_backend;

import com.konex.loteria.model.Billete;
import com.konex.loteria.model.EstadoBillete;
import com.konex.loteria.model.Sorteo;
import com.konex.loteria.repository.BilleteRepository;
import com.konex.loteria.repository.SorteoRepository;
import com.konex.loteria.service.SorteoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(classes = com.konex.loteria_backend.LoteriaBackendApplication.class)
@Transactional
class SorteoServiceTest {

  @Autowired private SorteoService sorteoService;
  @Autowired private SorteoRepository sorteoRepo;
  @Autowired private BilleteRepository billeteRepo;

  @Test
  void eliminar_conVendidos_conflict() {
    Sorteo s = new Sorteo();
    s.setNombre("S " + System.nanoTime());
    s.setFechaInicio(LocalDate.now());
    s.setFechaFin(LocalDate.now().plusDays(1));
    s = sorteoRepo.save(s);

    Billete b = new Billete();
    b.setNumero("0001");
    b.setPrecio(new BigDecimal("10000"));
    b.setEstado(EstadoBillete.VENDIDO);
    b.setSorteo(s);
    billeteRepo.save(b);

    final Long sid = s.getId();
    ResponseStatusException ex = assertThrows(ResponseStatusException.class,
        () -> sorteoService.eliminar(sid));
    assertEquals(409, ex.getStatusCode().value());
  }

  @Test
  void eliminar_sinVendidos_ok() {
    Sorteo s = new Sorteo();
    s.setNombre("S " + System.nanoTime());
    s.setFechaInicio(LocalDate.now());
    s.setFechaFin(LocalDate.now().plusDays(1));
    s = sorteoRepo.save(s);

    Billete b = new Billete();
    b.setNumero("0001");
    b.setPrecio(new BigDecimal("10000"));
    b.setEstado(EstadoBillete.DISPONIBLE);
    b.setSorteo(s);
    billeteRepo.save(b);

    final Long sid = s.getId();
    assertDoesNotThrow(() -> sorteoService.eliminar(sid));
    assertFalse(sorteoRepo.existsById(sid));
  }
}
