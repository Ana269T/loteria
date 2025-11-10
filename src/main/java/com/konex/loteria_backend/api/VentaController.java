package com.konex.loteria_backend.api;

import com.konex.loteria.dto.BilleteResponse;
import com.konex.loteria.dto.VentaRequest;
import com.konex.loteria.model.Billete;
import com.konex.loteria.service.VentaService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ventas")
public class VentaController {
    private final VentaService service;
    public VentaController(VentaService service) { this.service = service; }

    @PostMapping
    public BilleteResponse vender(@Valid @RequestBody VentaRequest req) {
        Billete b = service.vender(req.getBilleteId(), req.getClienteId());
        return new BilleteResponse(b);
    }
}
