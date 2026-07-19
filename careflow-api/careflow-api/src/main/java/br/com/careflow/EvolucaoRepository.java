package br.com.careflow;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EvolucaoRepository extends JpaRepository<Evolucao, Long> {
    // Busca todas as evoluções de um paciente específico passando o ID dele
    List<Evolucao> findByAssistidoIdOrderByDataHoraDesc(Long assistidoId);
}