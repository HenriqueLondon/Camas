-- =====================================================================
-- SIGAC - Sistema Integrado de Gestao de Alunos e Alojamento do CENCAL
-- Base de Dados: sigac_db
-- Versao: Limpa e alinhada com as entidades JPA do backend
-- =====================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- =====================================================================
-- DROP TABLES (ordem inversa por causa das foreign keys)
-- =====================================================================

DROP TABLE IF EXISTS `audit_logs`;
DROP TABLE IF EXISTS `cleaning_reports`;
DROP TABLE IF EXISTS `reception_data`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `room_allocation`;
DROP TABLE IF EXISTS `beds`;
DROP TABLE IF EXISTS `rooms`;
DROP TABLE IF EXISTS `students`;
DROP TABLE IF EXISTS `users`;

-- =====================================================================
-- TABELA: users
-- =====================================================================
-- Descricao: Utilizadores do sistema (funcionarios do CENCAL).
--            Cada utilizador tem um role que define as suas permissoes.
--
-- Colunas:
--   id         - Identificador unico (auto-incremento)
--   name       - Nome completo do utilizador
--   email      - Email unico (usado como login)
--   password   - Password encriptada com BCrypt
--   role       - Cargo/permissao no sistema
--   ativo      - Se a conta esta ativa (1) ou desativada (0)
--   created_at - Data de criacao do registo
--   updated_at - Data da ultima atualizacao
--
-- Relacoes (esta tabela e referenciada por):
--   -> audit_logs.user_id       (1 user : N logs)
--   -> payments.recebido_por    (1 user : N pagamentos recebidos)
--   -> room_allocation.criado_por (1 user : N alocacoes criadas)
-- =====================================================================

CREATE TABLE `users` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `role` ENUM('ADMIN','ADMINISTRACAO','RECECAO','CONTABILIDADE','LIMPEZA') NOT NULL,
    `ativo` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `UK_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================================
-- TABELA: students
-- =====================================================================
-- Descricao: Formandos/alunos alojados no CENCAL.
--            Contem dados pessoais, curso frequentado e datas de estadia.
--
-- Colunas:
--   id         - Identificador unico
--   nome       - Nome completo do aluno
--   nif        - Numero de Identificacao Fiscal (unico)
--   telefone   - Contacto telefonico
--   email      - Email do aluno
--   curso      - Nome do curso que frequenta
--   check_in   - Data/hora de entrada no alojamento
--   check_out  - Data/hora prevista de saida
--   observacoes - Notas adicionais (opcional)
--   tipo_curso - CURTA (curta duracao) ou LONGA (longa duracao)
--
-- Relacoes (esta tabela e referenciada por):
--   -> room_allocation.student_id  (1 aluno : N alocacoes)
--   -> payments.student_id         (1 aluno : N pagamentos)
--   -> reception_data.student_id   (1 aluno : 1 registo de rececao)
-- =====================================================================

CREATE TABLE `students` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(255) NOT NULL,
    `nif` VARCHAR(255) NOT NULL,
    `telefone` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `curso` VARCHAR(255) NOT NULL,
    `check_in` DATETIME(6) NOT NULL,
    `check_out` DATETIME(6) NOT NULL,
    `observacoes` VARCHAR(255) DEFAULT NULL,
    `tipo_curso` ENUM('LONGA','CURTA') NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `UK_students_nif` (`nif`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================================
-- TABELA: rooms
-- =====================================================================
-- Descricao: Quartos do alojamento do CENCAL.
--            Cada quarto tem um genero (M/F) e um estado de disponibilidade.
--            Quartos reais: 1-7 (femininos), 9-12, 14-15 (masculinos).
--            NAO existem quartos 8 e 13.
--
-- Colunas:
--   id          - Identificador unico (interno, nao e o numero do quarto)
--   numero      - Numero real do quarto (ex: "1", "9", "14")
--   genero      - F (feminino) ou M (masculino)
--   estado      - DISPONIVEL, INDISPONIVEL ou MANUTENCAO
--   observacoes - Notas sobre o quarto (opcional)
--
-- Relacoes (esta tabela e referenciada por):
--   -> beds.room_id              (1 quarto : N camas)
--   -> room_allocation.room_id   (1 quarto : N alocacoes)
--   -> cleaning_reports.room_id  (1 quarto : N relatorios de limpeza)
-- =====================================================================

CREATE TABLE `rooms` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `numero` VARCHAR(255) NOT NULL,
    `genero` ENUM('F','M') NOT NULL,
    `estado` ENUM('DISPONIVEL','INDISPONIVEL','MANUTENCAO') NOT NULL,
    `observacoes` VARCHAR(255) DEFAULT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================================
-- TABELA: beds
-- =====================================================================
-- Descricao: Camas individuais dentro de cada quarto.
--            Cada quarto tem 3 camas identificadas por letra: A, B, C.
--            Formato da identificacao: "<numero_quarto>-<letra>"
--            Exemplo: "1-A", "1-B", "1-C", "9-A", "11-B", etc.
--
-- Colunas:
--   id            - Identificador unico
--   room_id       - FK para o quarto a que pertence
--   identificacao - Codigo da cama (ex: "11-A")
--   ocupada       - Se a cama esta ocupada (1) ou livre (0)
--
-- Relacoes:
--   beds.room_id -> rooms.id  (N camas : 1 quarto)
--   -> room_allocation.bed_id (1 cama : N alocacoes ao longo do tempo)
-- =====================================================================

CREATE TABLE `beds` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `room_id` INT NOT NULL,
    `identificacao` VARCHAR(255) NOT NULL,
    `ocupada` TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    KEY `FK_bed_room` (`room_id`),
    CONSTRAINT `FK_bed_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================================
-- TABELA: room_allocation
-- =====================================================================
-- Descricao: Alocacao de um aluno a uma cama especifica num quarto.
--            Esta e a tabela CENTRAL que liga alunos a quartos/camas.
--            Regista quem criou a alocacao e o periodo de estadia.
--            O campo "ativo" permite manter historico (ativo=0 = passado).
--
-- Colunas:
--   id          - Identificador unico
--   ativo       - Se a alocacao esta ativa (1) ou terminada (0)
--   room_id     - FK para o quarto
--   bed_id      - FK para a cama especifica
--   student_id  - FK para o aluno alocado
--   criado_por  - FK para o utilizador que criou esta alocacao
--   data_inicio - Inicio da alocacao
--   data_fim    - Fim previsto da alocacao
--
-- Relacoes (todas N:1):
--   room_allocation.room_id     -> rooms.id
--   room_allocation.bed_id      -> beds.id
--   room_allocation.student_id  -> students.id
--   room_allocation.criado_por  -> users.id
-- =====================================================================

CREATE TABLE `room_allocation` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `ativo` TINYINT(1) NOT NULL DEFAULT 1,
    `room_id` INT NOT NULL,
    `bed_id` INT NOT NULL,
    `student_id` INT NOT NULL,
    `criado_por` INT NOT NULL,
    `data_inicio` DATETIME(6) NOT NULL,
    `data_fim` DATETIME(6) NOT NULL,
    PRIMARY KEY (`id`),
    KEY `FK_alloc_room` (`room_id`),
    KEY `FK_alloc_bed` (`bed_id`),
    KEY `FK_alloc_student` (`student_id`),
    KEY `FK_alloc_user` (`criado_por`),
    CONSTRAINT `FK_alloc_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`),
    CONSTRAINT `FK_alloc_bed` FOREIGN KEY (`bed_id`) REFERENCES `beds` (`id`),
    CONSTRAINT `FK_alloc_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
    CONSTRAINT `FK_alloc_user` FOREIGN KEY (`criado_por`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================================
-- TABELA: payments
-- =====================================================================
-- Descricao: Registo de pagamentos dos alunos.
--            Liga o aluno ao utilizador que recebeu o pagamento.
--            Regra de negocio: minimo 4 noites = 20 EUR, depois +5 EUR/noite.
--
-- Colunas:
--   id                   - Identificador unico
--   student_id           - FK para o aluno que pagou
--   recebido_por         - FK para o utilizador que recebeu o pagamento
--   chave_entregue       - Se a chave do quarto foi entregue
--   data_pagamento       - Data/hora do pagamento
--   descricao            - Descricao livre do pagamento
--   pagamento_confirmado - Se o pagamento foi confirmado
--   tipo_curso           - Tipo de curso do aluno (CURTA/LONGA)
--   valor                - Valor pago em EUR
--
-- Relacoes (N:1):
--   payments.student_id   -> students.id
--   payments.recebido_por -> users.id
-- =====================================================================

CREATE TABLE `payments` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `student_id` INT NOT NULL,
    `recebido_por` INT NOT NULL,
    `chave_entregue` TINYINT(1) NOT NULL DEFAULT 0,
    `data_pagamento` DATETIME(6) NOT NULL,
    `descricao` VARCHAR(255) DEFAULT NULL,
    `pagamento_confirmado` TINYINT(1) NOT NULL DEFAULT 0,
    `tipo_curso` ENUM('LONGA','CURTA') NOT NULL,
    `valor` DOUBLE NOT NULL,
    PRIMARY KEY (`id`),
    KEY `FK_payment_student` (`student_id`),
    KEY `FK_payment_user` (`recebido_por`),
    CONSTRAINT `FK_payment_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
    CONSTRAINT `FK_payment_user` FOREIGN KEY (`recebido_por`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================================
-- TABELA: reception_data
-- =====================================================================
-- Descricao: Dados adicionais recolhidos no momento da rececao do aluno.
--            Inclui morada pessoal e dados de faturacao.
--            Relacao 1:1 com students (UNIQUE no student_id).
--
-- Colunas:
--   id               - Identificador unico
--   student_id       - FK unica para o aluno (1 aluno = 1 registo)
--   telefone         - Telefone do aluno (pode diferir do students.telefone)
--   nif_aluno        - NIF do aluno
--   morada_aluno     - Morada completa do aluno
--   nif_faturacao    - NIF para faturacao (se diferente)
--   nome_faturacao   - Nome para faturacao (se diferente)
--   morada_faturacao - Morada para faturacao (se diferente)
--   observacoes      - Notas da rececao
--
-- Relacoes:
--   reception_data.student_id -> students.id (1:1, UNIQUE)
-- =====================================================================

CREATE TABLE `reception_data` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `student_id` INT NOT NULL,
    `telefone` VARCHAR(255) DEFAULT NULL,
    `nif_aluno` VARCHAR(255) DEFAULT NULL,
    `morada_aluno` VARCHAR(255) DEFAULT NULL,
    `nif_faturacao` VARCHAR(255) DEFAULT NULL,
    `nome_faturacao` VARCHAR(255) DEFAULT NULL,
    `morada_faturacao` VARCHAR(255) DEFAULT NULL,
    `observacoes` VARCHAR(255) DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `UK_reception_student` (`student_id`),
    CONSTRAINT `FK_reception_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================================
-- TABELA: cleaning_reports
-- =====================================================================
-- Descricao: Relatorios de limpeza dos quartos.
--            O pessoal de limpeza regista o estado de cada quarto.
--            Pode gerar um PDF com o relatorio.
--
-- Colunas:
--   id                   - Identificador unico
--   room_id              - FK para o quarto inspecionado
--   descricao            - Descricao do estado/limpeza
--   alteracao_detectada  - Se foram detectadas alteracoes/danos
--   pdf_gerado           - Se o PDF do relatorio foi gerado
--
-- Relacoes:
--   cleaning_reports.room_id -> rooms.id (N:1)
-- =====================================================================

CREATE TABLE `cleaning_reports` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `room_id` INT NOT NULL,
    `descricao` VARCHAR(255) NOT NULL,
    `alteracao_detectada` TINYINT(1) NOT NULL DEFAULT 0,
    `pdf_gerado` TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    KEY `FK_cleaning_room` (`room_id`),
    CONSTRAINT `FK_cleaning_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================================
-- TABELA: audit_logs
-- =====================================================================
-- Descricao: Registo de auditoria de TODAS as acoes dos utilizadores.
--            Permite rastrear quem fez o que, quando, em que tabela.
--            Populada automaticamente pela aplicacao (nao manualmente).
--
-- Colunas:
--   id         - Identificador unico
--   user_id    - FK para o utilizador que realizou a acao
--   acao       - Tipo de acao (ex: "CREATE", "UPDATE", "DELETE")
--   tabela     - Nome da tabela afetada (ex: "students", "rooms")
--   registo_id - ID do registo afetado na tabela alvo
--   detalhes   - Descricao detalhada da acao (TEXT para permitir mais dados)
--   created_at - Data/hora em que a acao foi realizada
--
-- Relacoes:
--   audit_logs.user_id -> users.id (N:1)
-- =====================================================================

CREATE TABLE `audit_logs` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `user_id` INT NOT NULL,
    `acao` VARCHAR(100) NOT NULL,
    `tabela` VARCHAR(100) NOT NULL,
    `registo_id` INT NOT NULL,
    `detalhes` TEXT DEFAULT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `FK_audit_user` (`user_id`),
    CONSTRAINT `FK_audit_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================================
-- TRIGGER: Impedir eliminacao de utilizadores com role ADMIN
-- =====================================================================
-- NOTA: No HeidiSQL, executar este bloco separadamente se necessario.
-- O HeidiSQL nao suporta o comando DELIMITER do MySQL CLI.

DROP TRIGGER IF EXISTS `trg_users_block_admin_delete`;
CREATE TRIGGER `trg_users_block_admin_delete` BEFORE DELETE ON `users` FOR EACH ROW
BEGIN
    IF OLD.role = 'ADMIN' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Nao e permitido apagar utilizadores com role ADMIN';
    END IF;
END;

-- =====================================================================
-- DADOS DE TESTE PARA CRUD
-- =====================================================================
-- 5 users (1 por role), 10 alunos, dados coerentes em todas as tabelas.
-- O DROP TABLES no inicio do ficheiro apaga tudo e recria de zero.
--
-- CREDENCIAIS DE LOGIN (5 users):
--   Email                      | Password       | Role
--   admin@sigac.com            | admin123       | ADMIN
--   administracao@sigac.com    | admin123       | ADMINISTRACAO
--   rececao@sigac.com          | rececao123     | RECECAO
--   user@sigac.com             | user123456     | CONTABILIDADE
--   limpeza@sigac.com          | limpeza123     | LIMPEZA
-- =====================================================================

-- ========== USERS (5 - um por cada role) ==========

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `ativo`, `created_at`, `updated_at`) VALUES
(1, 'Admin SIGAC',          'admin@sigac.com',          '$2b$10$Ztdj6GfLt/vB.xySkDzAR.0xnBdmekK7CPP4mxw5PKDx2AZiyJ.M.', 'ADMIN',         1, '2026-01-01 08:00:00', '2026-01-01 08:00:00'),
(2, 'Ana Administracao',    'administracao@sigac.com',  '$2b$10$tPjgFAfzUyidleRdd0WpOuRYalec2ggy6pVwplJMvaeLQwANNgQ86', 'ADMINISTRACAO', 1, '2026-01-01 08:00:00', '2026-01-01 08:00:00'),
(3, 'Rita Rececao',         'rececao@sigac.com',        '$2b$10$bScsTF37JqGgKGOU8XkQF.WyfR.PKyF0VAif2X1jD6l6zG8L5QJ7K', 'RECECAO',       1, '2026-01-01 08:00:00', '2026-01-01 08:00:00'),
(4, 'Carlos Contabilidade', 'user@sigac.com',           '$2b$10$NrtSUKNRm6hunwV42cRWkeHciE/EnCtL7T6xf1Pb7wxbn1aRG/6n2', 'CONTABILIDADE', 1, '2026-01-01 08:00:00', '2026-01-01 08:00:00'),
(5, 'Lucia Limpeza',        'limpeza@sigac.com',        '$2b$10$h0zF4/nG5sCRsayhQd8WceFxnWmKMsHdva.XTLEfXYvLFkqOuOtn.', 'LIMPEZA',       1, '2026-01-01 08:00:00', '2026-01-01 08:00:00');

-- ========== ROOMS (13 quartos reais do CENCAL) ==========
-- Femininos: 1-7 | Masculinos: 9-12, 14-15 | NAO existem: 8, 13
-- Estados variados para testar filtros:
--   DISPONIVEL (10), INDISPONIVEL (1), MANUTENCAO (2)

INSERT INTO `rooms` (`id`, `numero`, `genero`, `estado`, `observacoes`) VALUES
(1,  '1',  'F', 'DISPONIVEL',   NULL),
(2,  '2',  'F', 'DISPONIVEL',   NULL),
(3,  '3',  'F', 'DISPONIVEL',   NULL),
(4,  '4',  'F', 'MANUTENCAO',   'Infiltracao na casa de banho - reparacao prevista para fevereiro'),
(5,  '5',  'F', 'DISPONIVEL',   NULL),
(6,  '6',  'F', 'DISPONIVEL',   NULL),
(7,  '7',  'F', 'DISPONIVEL',   NULL),
(8,  '9',  'M', 'DISPONIVEL',   NULL),
(9,  '10', 'M', 'DISPONIVEL',   NULL),
(10, '11', 'M', 'DISPONIVEL',   NULL),
(11, '12', 'M', 'DISPONIVEL',   NULL),
(12, '14', 'M', 'INDISPONIVEL', 'Quarto reservado para obras'),
(13, '15', 'M', 'MANUTENCAO',   'Substituicao de janela partida');

-- ========== BEDS (3 camas por quarto = 39 total) ==========
-- 10 camas ocupadas (1 por aluno ativo), coerente com alocacoes abaixo

INSERT INTO `beds` (`id`, `room_id`, `identificacao`, `ocupada`) VALUES
-- Quarto 1 (F) - 1-A ocupada (Ana Rodrigues)
(1,  1,  '1-A',  1), (2,  1,  '1-B',  0), (3,  1,  '1-C',  0),
-- Quarto 2 (F) - 2-A (Maria Santos), 2-B (Sofia Costa)
(4,  2,  '2-A',  1), (5,  2,  '2-B',  1), (6,  2,  '2-C',  0),
-- Quarto 3 (F) - 3-A ocupada (Catarina Lopes)
(7,  3,  '3-A',  1), (8,  3,  '3-B',  0), (9,  3,  '3-C',  0),
-- Quarto 4 (F) - MANUTENCAO, vazio
(10, 4,  '4-A',  0), (11, 4,  '4-B',  0), (12, 4,  '4-C',  0),
-- Quarto 5 (F) - 5-A ocupada (Ines Ferreira)
(13, 5,  '5-A',  1), (14, 5,  '5-B',  0), (15, 5,  '5-C',  0),
-- Quarto 6 (F) - 6-A ocupada (Beatriz Almeida)
(16, 6,  '6-A',  1), (17, 6,  '6-B',  0), (18, 6,  '6-C',  0),
-- Quarto 7 (F) - vazio
(19, 7,  '7-A',  0), (20, 7,  '7-B',  0), (21, 7,  '7-C',  0),
-- Quarto 9 (M) - 9-A ocupada (Pedro Oliveira)
(22, 8,  '9-A',  1), (23, 8,  '9-B',  0), (24, 8,  '9-C',  0),
-- Quarto 10 (M) - vazio
(25, 9,  '10-A', 0), (26, 9,  '10-B', 0), (27, 9,  '10-C', 0),
-- Quarto 11 (M) - 11-A (Joao Silva), 11-B (Tiago Martins)
(28, 10, '11-A', 1), (29, 10, '11-B', 1), (30, 10, '11-C', 0),
-- Quarto 12 (M) - 12-A ocupada (Rui Pereira)
(31, 11, '12-A', 1), (32, 11, '12-B', 0), (33, 11, '12-C', 0),
-- Quarto 14 (M) - INDISPONIVEL, vazio
(34, 12, '14-A', 0), (35, 12, '14-B', 0), (36, 12, '14-C', 0),
-- Quarto 15 (M) - MANUTENCAO, vazio
(37, 13, '15-A', 0), (38, 13, '15-B', 0), (39, 13, '15-C', 0);

-- ========== STUDENTS (10 alunos) ==========
-- 5 CURTA + 5 LONGA | 5 femininos + 5 masculinos

INSERT INTO `students` (`id`, `nome`, `nif`, `telefone`, `email`, `curso`, `check_in`, `check_out`, `observacoes`, `tipo_curso`) VALUES
(1,  'Joao Silva',       '123456789', '+351912345678', 'joao.silva@email.com',       'Ceramica Industrial',   '2026-01-10 09:00:00.000000', '2026-03-10 18:00:00.000000', NULL,                                       'CURTA'),
(2,  'Maria Santos',     '987654321', '+351987654321', 'maria.santos@email.com',     'Design Ceramico',       '2026-01-15 09:00:00.000000', '2027-01-15 18:00:00.000000', 'Bolseira',                                 'LONGA'),
(3,  'Pedro Oliveira',   '456789123', '+351934567890', 'pedro.oliveira@email.com',   'Tecnologia Ceramica',   '2026-01-20 09:00:00.000000', '2026-07-20 18:00:00.000000', NULL,                                       'CURTA'),
(4,  'Sofia Costa',      '321654987', '+351965432109', 'sofia.costa@email.com',      'Pintura Ceramica',      '2026-01-22 09:00:00.000000', '2027-01-22 18:00:00.000000', 'Necessita quarto piso inferior',           'LONGA'),
(5,  'Tiago Martins',    '789123456', '+351923456789', 'tiago.martins@email.com',    'Modelacao 3D',          '2026-02-01 09:00:00.000000', '2026-05-01 18:00:00.000000', NULL,                                       'CURTA'),
(6,  'Ines Ferreira',    '654987321', '+351956789012', 'ines.ferreira@email.com',    'Gestao Industrial',     '2026-02-03 09:00:00.000000', '2027-02-03 18:00:00.000000', 'Alergia a produtos de limpeza',            'LONGA'),
(7,  'Ana Rodrigues',    '111222333', '+351911223344', 'ana.rodrigues@email.com',    'Escultura Ceramica',    '2026-02-10 09:00:00.000000', '2026-04-10 18:00:00.000000', NULL,                                       'CURTA'),
(8,  'Rui Pereira',      '444555666', '+351944556677', 'rui.pereira@email.com',      'Engenharia Materiais',  '2026-02-15 09:00:00.000000', '2027-02-15 18:00:00.000000', 'Estudante trabalhador - horario noturno',  'LONGA'),
(9,  'Catarina Lopes',   '777888999', '+351977889900', 'catarina.lopes@email.com',   'Quimica Ceramica',      '2026-02-20 09:00:00.000000', '2026-06-20 18:00:00.000000', NULL,                                       'CURTA'),
(10, 'Beatriz Almeida',  '222333444', '+351922334455', 'beatriz.almeida@email.com',  'Design Industrial',     '2026-03-01 09:00:00.000000', '2027-03-01 18:00:00.000000', 'Vegetariana - informar cantina',           'LONGA');

-- ========== ROOM ALLOCATIONS (11 - 10 ativas + 1 historica) ==========
-- 10 alunos alocados + 1 registo historico (Pedro mudou Q10->Q9)
--
-- Mapeamento ativo:
--   Joao Silva     -> Q11, Cama 11-A (room=10, bed=28) | por Admin
--   Maria Santos   -> Q2,  Cama 2-A  (room=2,  bed=4)  | por Administracao
--   Pedro Oliveira -> Q9,  Cama 9-A  (room=8,  bed=22) | por Admin
--   Sofia Costa    -> Q2,  Cama 2-B  (room=2,  bed=5)  | por Administracao
--   Tiago Martins  -> Q11, Cama 11-B (room=10, bed=29) | por Admin
--   Ines Ferreira  -> Q5,  Cama 5-A  (room=5,  bed=13) | por Admin
--   Ana Rodrigues  -> Q1,  Cama 1-A  (room=1,  bed=1)  | por Administracao
--   Rui Pereira    -> Q12, Cama 12-A (room=11, bed=31) | por Admin
--   Catarina Lopes -> Q3,  Cama 3-A  (room=3,  bed=7)  | por Admin
--   Beatriz Almeida-> Q6,  Cama 6-A  (room=6,  bed=16) | por Administracao

INSERT INTO `room_allocation` (`id`, `ativo`, `room_id`, `bed_id`, `student_id`, `criado_por`, `data_inicio`, `data_fim`) VALUES
(1,  1, 10, 28, 1,  1, '2026-01-10 09:00:00.000000', '2026-03-10 18:00:00.000000'),
(2,  1, 2,  4,  2,  2, '2026-01-15 09:00:00.000000', '2027-01-15 18:00:00.000000'),
(3,  0, 9,  25, 3,  1, '2026-01-20 09:00:00.000000', '2026-01-25 18:00:00.000000'),
(4,  1, 8,  22, 3,  1, '2026-01-25 18:00:00.000000', '2026-07-20 18:00:00.000000'),
(5,  1, 2,  5,  4,  2, '2026-01-22 09:00:00.000000', '2027-01-22 18:00:00.000000'),
(6,  1, 10, 29, 5,  1, '2026-02-01 09:00:00.000000', '2026-05-01 18:00:00.000000'),
(7,  1, 5,  13, 6,  1, '2026-02-03 09:00:00.000000', '2027-02-03 18:00:00.000000'),
(8,  1, 1,  1,  7,  2, '2026-02-10 09:00:00.000000', '2026-04-10 18:00:00.000000'),
(9,  1, 11, 31, 8,  1, '2026-02-15 09:00:00.000000', '2027-02-15 18:00:00.000000'),
(10, 1, 3,  7,  9,  1, '2026-02-20 09:00:00.000000', '2026-06-20 18:00:00.000000'),
(11, 1, 6,  16, 10, 2, '2026-03-01 09:00:00.000000', '2027-03-01 18:00:00.000000');

-- ========== PAYMENTS (8 pagamentos - cenarios variados) ==========

INSERT INTO `payments` (`id`, `student_id`, `recebido_por`, `chave_entregue`, `data_pagamento`, `descricao`, `pagamento_confirmado`, `tipo_curso`, `valor`) VALUES
(1, 1,  3, 1, '2026-01-10 10:00:00.000000', 'Pagamento 4 noites',                 1, 'CURTA', 20.0),
(2, 2,  3, 1, '2026-01-15 10:30:00.000000', 'Mensal janeiro',                      1, 'LONGA', 50.0),
(3, 3,  3, 1, '2026-01-20 11:00:00.000000', 'Pagamento inicial',                   1, 'CURTA', 20.0),
(4, 4,  3, 0, '2026-01-22 14:00:00.000000', 'Aguarda confirmacao',                 0, 'LONGA', 50.0),
(5, 5,  1, 1, '2026-02-01 09:30:00.000000', '4 noites + 2 extras',                1, 'CURTA', 30.0),
(6, 7,  3, 1, '2026-02-10 10:00:00.000000', 'Pagamento 4 noites',                 1, 'CURTA', 20.0),
(7, 8,  3, 0, '2026-02-15 11:00:00.000000', 'Mensal - pendente chave',            1, 'LONGA', 50.0),
(8, 9,  1, 1, '2026-02-20 09:00:00.000000', 'Pagamento 4 noites',                 1, 'CURTA', 20.0);

-- ========== RECEPTION DATA (6 registos) ==========

INSERT INTO `reception_data` (`id`, `student_id`, `telefone`, `nif_aluno`, `morada_aluno`, `nif_faturacao`, `nome_faturacao`, `morada_faturacao`, `observacoes`) VALUES
(1, 1,  '+351912345678', '123456789', 'Rua do Aluno 1, 3025-000 Coimbra',       NULL,        NULL,                  NULL,                                 NULL),
(2, 2,  '+351987654321', '987654321', 'Av. Liberdade 45, 1250-096 Lisboa',      '999888777', 'Santos e Filhos Lda', 'Rua Empresa 10, 1000-001 Lisboa',    'Faturacao empresa'),
(3, 3,  '+351934567890', '456789123', 'Travessa do Sol 8, 3000-500 Coimbra',    NULL,        NULL,                  NULL,                                 NULL),
(4, 4,  '+351965432109', '321654987', 'Rua das Flores 22, 2400-100 Leiria',     '321654987', 'Sofia Costa',         'Rua das Flores 22, 2400-100 Leiria', 'Nome proprio'),
(5, 7,  '+351911223344', '111222333', 'Rua Nova 5, 3080-000 Figueira da Foz',   NULL,        NULL,                  NULL,                                 NULL),
(6, 8,  '+351944556677', '444555666', 'Praca Central 12, 2500-100 Caldas',      '444555666', 'Rui Pereira',         'Praca Central 12, 2500-100 Caldas',  'Horario noturno');

-- ========== CLEANING REPORTS (5 - estados variados) ==========

INSERT INTO `cleaning_reports` (`id`, `room_id`, `descricao`, `alteracao_detectada`, `pdf_gerado`) VALUES
(1, 10, 'Limpeza rotina quarto 11 - OK',                        0, 0),
(2, 2,  'Quarto 2 - mancha no colchao cama 2-C',                1, 1),
(3, 8,  'Limpeza quarto 9 - OK',                                0, 0),
(4, 4,  'Quarto 4 - infiltracao detetada no teto',              1, 1),
(5, 1,  'Limpeza quarto 1 - OK',                                0, 0);

-- ========== AUDIT LOGS ==========
-- Tabela vazia - populada automaticamente pela aplicacao em runtime.

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
