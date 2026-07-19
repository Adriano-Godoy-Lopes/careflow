package br.com.careflow;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assistidos")
@CrossOrigin(origins = "*") // Deixa o seu Frontend se conectar aqui sem erros
public class AssistidoController {

    @Autowired
    private AssistidoRepository assistidoRepository;

    // 1. Rota para Listar todos os Assistidos (GET http://localhost:8080/api/assistidos)
    @GetMapping
    public List<Assistido> listarTodos() {
        return assistidoRepository.findAll();
    }

    // 2. Rota para Cadastrar um novo Assistido (POST http://localhost:8080/api/assistidos)
    @PostMapping
    public ResponseEntity<Assistido> criar(@RequestBody Assistido assistido) {
        Assistido novoAssistido = assistidoRepository.save(assistido);
        return ResponseEntity.ok(novoAssistido);
    }
}