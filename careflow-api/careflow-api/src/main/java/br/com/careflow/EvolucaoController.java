package br.com.careflow;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/evolucoes")
@CrossOrigin(origins = "*") // Liberação do CORS para o React
public class EvolucaoController {

    @Autowired
    private EvolucaoRepository repository;

    // Busca o histórico clínico completo de um assistido específico
    @GetMapping("/assistido/{id}")
    public List<Evolucao> buscarPorAssistido(@PathVariable Long id) {
        return repository.findByAssistidoIdOrderByDataHoraDesc(id);
    }

    // Salva uma nova evolução clínica no banco H2
    @PostMapping
    public Evolucao salvar(@RequestBody Evolucao evolucao) {
        return repository.save(evolucao);
    }
}