package br.com.careflow;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Evolucao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Lob // Usado para textos longos de prontuário
    private String descricao;

    private LocalDateTime dataRegistro = LocalDateTime.now();

    // Cria a ligação da Evolução com a tabela de Assistido
    @ManyToOne
    @JoinColumn(name = "assistido_id")
    private Assistido assistido;

    // Construtores, Getters e Setters...
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }

    public LocalDateTime getDataRegistro() { return dataRegistro; }
    public void setDataRegistro(LocalDateTime dataRegistro) { this.dataRegistro = dataRegistro; }

    public Assistido getAssistido() { return assistido; }
    public void setAssistido(Assistido assistido) { this.assistido = assistido; }
}