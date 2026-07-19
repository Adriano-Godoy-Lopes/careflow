package br.com.careflow;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/assistidos")
@CrossOrigin(origins = "*") // Permite que o React do seu amigo acesse sem travar no navegador
public class AssistidoController {

    @Autowired
    private AssistidoRepository repository; // O repositório que acabamos de consertar!

    @GetMapping
    public List<Assistido> listar() {
        return repository.findAll(); // Busca todos do banco H2 automaticamente
    }

    @PostMapping
    public Assistido salvar(@RequestBody Assistido assistido) {
        return repository.save(assistido); // Salva o novo assistido enviado pelo React
    }
}