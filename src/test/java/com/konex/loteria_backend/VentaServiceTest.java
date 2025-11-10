package com.konex.loteria_backend;

import com.konex.loteria.model.*;
import com.konex.loteria.repository.*;
import com.konex.loteria.service.VentaService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(classes = com.konex.loteria_backend.LoteriaBackendApplication.class)
@Transactional
class VentaServiceTest {

    @Autowired VentaService ventaService;
    @Autowired SorteoRepository sorteoRepo;
    @Autowired BilleteRepository billeteRepo;
    @Autowired ClienteRepository clienteRepo;

    @Test
    void venderCambiaEstadoYAasignaCliente() {
        // arrange
        var s = new Sorteo();
        s.setNombre("Test");
        s.setFechaInicio(LocalDate.now());              // <-- antes setFecha(...)
        s.setFechaFin(LocalDate.now().plusDays(10));    // <-- nuevo campo
        s = sorteoRepo.save(s);

        var b = new Billete();
        b.setNumero("0001");
        b.setPrecio(new BigDecimal("10000"));
        b.setEstado(EstadoBillete.DISPONIBLE);
        b.setSorteo(s);
        b = billeteRepo.save(b);

        var c = new Cliente();
        c.setNombre("Ana");
        c.setEmail("ana@test.com");
        c = clienteRepo.save(c);

        // act
        var vendido = ventaService.vender(b.getId(), c.getId());

        // assert
        assertThat(vendido.getEstado()).isEqualTo(EstadoBillete.VENDIDO);
        assertThat(vendido.getCliente().getId()).isEqualTo(c.getId());
    }
}
