-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Jan 12, 2026 at 10:10 AM
-- Server version: 8.0.30
-- PHP Version: 8.1.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `sigac_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `audit_logs`
--

CREATE TABLE `audit_logs` (
                              `id` int NOT NULL,
                              `user_id` int NOT NULL,
                              `acao` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                              `detalhes` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                              `registo_id` int NOT NULL,
                              `tabela` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `beds`
--

CREATE TABLE `beds` (
                        `id` int NOT NULL,
                        `room_id` int NOT NULL,
                        `identificacao` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                        `ocupada` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cleaning_reports`
--

CREATE TABLE `cleaning_reports` (
                                    `id` int NOT NULL,
                                    `room_id` int NOT NULL,
                                    `alteracao_detectada` tinyint(1) NOT NULL,
                                    `descricao` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                                    `pdf_gerado` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
                            `id` int NOT NULL,
                            `student_id` int NOT NULL,
                            `recebido_por` int NOT NULL,
                            `chave_entregue` tinyint(1) NOT NULL,
                            `data_pagamento` datetime(6) NOT NULL,
                            `descricao` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
                            `pagamento_confirmado` tinyint(1) NOT NULL,
                            `tipo_curso` enum('LONGA','CURTA') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                            `valor` double NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `reception_data`
--

CREATE TABLE `reception_data` (
                                  `id` int NOT NULL,
                                  `student_id` int NOT NULL,
                                  `telefone` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
                                  `nif_aluno` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
                                  `morada_aluno` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
                                  `nif_faturacao` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
                                  `nome_faturacao` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
                                  `morada_faturacao` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
                                  `observacoes` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `rooms`
--

CREATE TABLE `rooms` (
                         `id` int NOT NULL,
                         `numero` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                         `genero` enum('F','M') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                         `observacoes` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
                         `estado` enum('DISPONIVEL','INDISPONIVEL','MANUTENCAO') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `room_allocation`
--

CREATE TABLE `room_allocation` (
                                   `id` int NOT NULL,
                                   `ativo` tinyint(1) NOT NULL,
                                   `room_id` int NOT NULL,
                                   `bed_id` int NOT NULL,
                                   `student_id` int NOT NULL,
                                   `criado_por` int NOT NULL,
                                   `data_fim` datetime(6) NOT NULL,
                                   `data_inicio` datetime(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

CREATE TABLE `students` (
                            `id` int NOT NULL,
                            `nome` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                            `nif` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                            `telefone` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                            `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                            `curso` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                            `check_in` datetime(6) NOT NULL,
                            `check_out` datetime(6) NOT NULL,
                            `observacoes` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
                            `tipo_curso` enum('LONGA','CURTA') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
                         `id` int NOT NULL,
                         `ativo` int NOT NULL,
                         `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                         `nome` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                         `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                         `role` enum('ADMIN','ADMINISTRACAO','RECECAO','CONTABILIDADE','LIMPEZA') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
                         `username` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `ativo`, `email`, `nome`, `password`, `role`, `username`) VALUES
    (2, 1, 'admin.cencal@cencal.pt', '', '$2a$10$83.xlRxGLz5SWq3L5tVgQeINHnjplo8wzy69alBzU1W2b4IFUcy9a', 'ADMIN', 'Administrador');

--
-- Triggers `users`
--
DELIMITER $$
CREATE TRIGGER `trg_users_block_admin_delete` BEFORE DELETE ON `users` FOR EACH ROW BEGIN
    IF OLD.role = 'ADMIN' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Não é permitido apagar utilizadores com role ADMIN';
    END IF;
END
$$
DELIMITER ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `audit_logs`
--
ALTER TABLE `audit_logs`
    ADD PRIMARY KEY (`id`),
    ADD KEY `FK_audit_user` (`user_id`);

--
-- Indexes for table `beds`
--
ALTER TABLE `beds`
    ADD PRIMARY KEY (`id`),
    ADD KEY `FK_bed_room` (`room_id`);

--
-- Indexes for table `cleaning_reports`
--
ALTER TABLE `cleaning_reports`
    ADD PRIMARY KEY (`id`),
    ADD KEY `FK_cleaning_room` (`room_id`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
    ADD PRIMARY KEY (`id`),
    ADD KEY `FK_payment_user` (`recebido_por`),
    ADD KEY `FK_payment_student` (`student_id`);

--
-- Indexes for table `reception_data`
--
ALTER TABLE `reception_data`
    ADD PRIMARY KEY (`id`),
    ADD UNIQUE KEY `UK_reception_student` (`student_id`);

--
-- Indexes for table `rooms`
--
ALTER TABLE `rooms`
    ADD PRIMARY KEY (`id`);

--
-- Indexes for table `room_allocation`
--
ALTER TABLE `room_allocation`
    ADD PRIMARY KEY (`id`),
    ADD KEY `FK_alloc_bed` (`bed_id`),
    ADD KEY `FK_alloc_user` (`criado_por`),
    ADD KEY `FK_alloc_room` (`room_id`),
    ADD KEY `FK_alloc_student` (`student_id`);

--
-- Indexes for table `students`
--
ALTER TABLE `students`
    ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
    ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `audit_logs`
--
ALTER TABLE `audit_logs`
    MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `beds`
--
ALTER TABLE `beds`
    MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `cleaning_reports`
--
ALTER TABLE `cleaning_reports`
    MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `payments`
--
ALTER TABLE `payments`
    MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `reception_data`
--
ALTER TABLE `reception_data`
    MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `rooms`
--
ALTER TABLE `rooms`
    MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `room_allocation`
--
ALTER TABLE `room_allocation`
    MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `students`
--
ALTER TABLE `students`
    MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
    MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `audit_logs`
--
ALTER TABLE `audit_logs`
    ADD CONSTRAINT `FK_audit_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `beds`
--
ALTER TABLE `beds`
    ADD CONSTRAINT `FK_bed_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`);

--
-- Constraints for table `cleaning_reports`
--
ALTER TABLE `cleaning_reports`
    ADD CONSTRAINT `FK_cleaning_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`);

--
-- Constraints for table `payments`
--
ALTER TABLE `payments`
    ADD CONSTRAINT `FK_payment_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
    ADD CONSTRAINT `FK_payment_user` FOREIGN KEY (`recebido_por`) REFERENCES `users` (`id`);

--
-- Constraints for table `reception_data`
--
ALTER TABLE `reception_data`
    ADD CONSTRAINT `FK_reception_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`);

--
-- Constraints for table `room_allocation`
--
ALTER TABLE `room_allocation`
    ADD CONSTRAINT `FK_alloc_bed` FOREIGN KEY (`bed_id`) REFERENCES `beds` (`id`),
    ADD CONSTRAINT `FK_alloc_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`),
    ADD CONSTRAINT `FK_alloc_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
    ADD CONSTRAINT `FK_alloc_user` FOREIGN KEY (`criado_por`) REFERENCES `users` (`id`);
COMMIT;

--
-- Students: status do aluno
ALTER TABLE students
ADD COLUMN status ENUM('ATIVO', 'INATIVO', 'CONCLUIDO', 'DESISTENTE')
DEFAULT 'ATIVO' AFTER tipo_curso;

-- Rooms: capacidade
ALTER TABLE rooms
ADD COLUMN capacidade INT NOT NULL DEFAULT 2 AFTER numero;

-- Cleaning Reports: data de limpeza
ALTER TABLE cleaning_reports
ADD COLUMN data_limpeza DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER room_id;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;