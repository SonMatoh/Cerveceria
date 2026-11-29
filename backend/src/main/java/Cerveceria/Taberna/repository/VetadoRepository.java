package Cerveceria.Taberna.repository;

import Cerveceria.Taberna.model.Vetado;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VetadoRepository extends JpaRepository<Vetado, Long> {
    List<Vetado> findAllByOrderByIdDesc();
}