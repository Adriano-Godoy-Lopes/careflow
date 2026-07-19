package br.com.careflow;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

// IMPORTANTE: Mude o caminho abaixo para o pacote exato onde está a sua classe Assistido.
// Se ela estiver na mesma pasta (br.com.careflow), você pode simplesmente APAGAR essa linha de import abaixo.
import br.com.careflow.Assistido;

@Repository
public interface AssistidoRepository extends JpaRepository<Assistido, Long> {
}