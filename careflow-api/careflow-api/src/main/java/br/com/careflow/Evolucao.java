package br.com.careflow;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Evolucao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String texto; // O relatório do atendimento

    private String profissional; // Nome de quem atendeu
    private String area; // Ex: "Enfermagem", "Medicina", "Psicologia"
    private LocalDateTime dataHora;

    // Relacionamento: Cada evolução pertence a um Assistido
    @ManyToOne
    @JoinColumn(name = "assistido_id")
    private Assistido assistido;

    // Métodos executados automaticamente antes de salvar no banco
    @PrePersist
    protected void onCreate() {
        this.dataHora = LocalDateTime.now(); // Grava o horário exato da evolução
    }

    // Getters e Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTexto() { return texto; }
    public void setTexto(String texto) { this.texto = texto; }
    public String getProfissional() { return profissional; }
    public void setProfissional(String profesional) { this.profissional = profesional; }
    public String getArea() { return area; }
    public void setArea(String area) { this.area = area; }
    public LocalDateTime getDataHora() { return dataHora; }
    public void setDataHora(LocalDateTime dataHora) { this.dataHora = dataHora; }
    public Assistido getAssistido() { return assistido; }
    public void setAssistido(Assistido assistido) { this.assistido = assistido; }
}