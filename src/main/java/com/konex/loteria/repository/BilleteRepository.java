package com.konex.loteria.repository;

import com.konex.loteria.model.Billete;
import com.konex.loteria.model.EstadoBillete;
import com.konex.loteria.model.Sorteo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BilleteRepository extends JpaRepository<Billete, Long> {
    List<Billete> findBySorteoAndEstado(Sorteo sorteo, EstadoBillete estado);
    List<Billete> findBySorteo(Sorteo sorteo);
    @Query("select b from Billete b where b.cliente.id = :clienteId")
    List<Billete> findHistorialPorCliente(@Param("clienteId") Long clienteId);

    @Query(
            value = "SELECT * FROM BILLETE WHERE CLIENTE_ID = :clienteId",
            nativeQuery = true
    )
    java.util.List<com.konex.loteria.model.Billete> findHistorialNative(@Param("clienteId") long clienteId);

    long countByClienteIdAndEstado(Long clienteId, EstadoBillete estado);

    // Utilidades por sorteo
    long countBySorteoIdAndEstado(Long sorteoId, EstadoBillete estado);
    void deleteBySorteoId(Long sorteoId);

    // Variantes usando navegación con guion bajo (recomendadas)
    long countBySorteo_IdAndEstado(Long sorteoId, EstadoBillete estado);
    Page<Billete> findBySorteo_IdAndEstado(Long sorteoId, EstadoBillete estado, Pageable pageable);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Transactional
    long deleteBySorteo_Id(Long sorteoId);

    // Opcional: filtros derivados por cliente y sorteo
    List<Billete> findByClienteId(Long clienteId);
    List<Billete> findByClienteIdAndSorteoId(Long clienteId, Long sorteoId);

}
