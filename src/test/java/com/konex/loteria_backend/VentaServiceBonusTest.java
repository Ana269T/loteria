package com.konex.loteria_backend;

import com.konex.loteria.model.*;
import com.konex.loteria.repository.BilleteRepository;
import com.konex.loteria.repository.ClienteRepository;
import com.konex.loteria.repository.SorteoRepository;
import com.konex.loteria.service.VentaService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(classes = com.konex.loteria_backend.LoteriaBackendApplication.class)
@Transactional
class VentaServiceBonusTest {

  @Autowired private VentaService ventaService;
  @Autowired private SorteoRepository sorteoRepo;
  @Autowired private ClienteRepository clienteRepo;
  @Autowired private BilleteRepository billeteRepo;

  private Long billeteId;
  private Long clienteId;

  @BeforeEach
  void setup() {
    Sorteo s = new Sorteo();
    s.setNombre("Test Sorteo " + System.nanoTime());
    s.setFechaInicio(LocalDate.now());
    s.setFechaFin(LocalDate.now().plusDays(1));
    s = sorteoRepo.save(s);

    Cliente c = new Cliente();
    c.setNombre("Ana");
    c.setEmail("ana+" + System.nanoTime() + "@example.com");
    c = clienteRepo.save(c);
    clienteId = c.getId();

    Billete b = new Billete();
    b.setNumero("0001");
    b.setPrecio(new BigDecimal("10000"));
    b.setEstado(EstadoBillete.DISPONIBLE);
    b.setSorteo(s);
    b = billeteRepo.save(b);
    billeteId = b.getId();
  }

  @Test
  void vender_ok() {
    var v = ventaService.vender(billeteId, clienteId);
    assertEquals(EstadoBillete.VENDIDO, v.getEstado());
    assertEquals(clienteId, v.getCliente().getId());
  }

  @Test
  void vender_duplicado_lanzaIllegalState() {
    ventaService.vender(billeteId, clienteId);
    assertThrows(IllegalStateException.class, () -> ventaService.vender(billeteId, clienteId));
  }
}
