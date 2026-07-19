-- Cadastra 3 Assistidos de teste
INSERT INTO assistido (nome, cpf, telefone) VALUES ('Adriano Lopes', '123.456.789-00', '(11) 99999-1111');
INSERT INTO assistido (nome, cpf, telefone) VALUES ('Maria Silva', '987.654.321-11', '(11) 98888-2222');
INSERT INTO assistido (nome, cpf, telefone) VALUES ('Carlos Souza', '456.123.789-22', '(11) 97777-3333');

-- Registra Evoluções de Prontuário para eles (vinculados pelo assistido_id)
-- Nota: O H2 gera IDs automáticos começando do 1
INSERT INTO evolucao (descricao, data_registro, assistido_id) VALUES ('Paciente apresentou melhora significativa nos movimentos e relatou boa noite de sono.', NOW(), 1);
INSERT INTO evolucao (descricao, data_registro, assistido_id) VALUES ('Realizada troca de curativo na região lombar. Sem sinais de infecção.', NOW(), 2);