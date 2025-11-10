package com.konex.loteria.repository;

import com.konex.loteria.model.Sorteo;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SorteoRepository extends JpaRepository<Sorteo, Long> {
    boolean existsByNombreIgnoreCase(String nombre);
    boolean existsByNombreIgnoreCaseAndIdNot(String nombre, Long id);
}
