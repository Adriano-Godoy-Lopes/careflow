package br.com.careflow;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EvolucaoRepository extends JpaRepository<Evolucao, Long> {

    // Deixe o método simplificado assim para o Spring não buscar um atributo inexistente
    List<Evolucao> findByAssistidoId(Long assistidoId);
}