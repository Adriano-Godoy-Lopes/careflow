package br.com.careflow;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AssistidoRepository extends JpaRepository<Assistido, Long> {
    // Pronto! O JpaRepository já nos dá o .findAll() e o .save() de graça.
}