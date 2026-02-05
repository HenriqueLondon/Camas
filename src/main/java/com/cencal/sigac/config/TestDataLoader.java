package com.cencal.sigac.config;

import com.cencal.sigac.entity.*;
import com.cencal.sigac.enums.*;
import com.cencal.sigac.repository.*;
import com.cencal.sigac.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Carrega dados de teste quando o perfil "dev" esta ativo.
 * Verifica se os dados ja existem antes de criar (idempotente).
 *
 * IMPORTANTE: Se a BD ja foi populada pelo script SQL (endpointing10790.sql),
 * este loader vai detetar os registos existentes e nao duplicar.
 *
 * Credenciais de login (alinhadas com o SQL):
 *   admin@sigac.com           / admin123456    (ADMIN)
 *   administracao@sigac.com   / admin123456    (ADMINISTRACAO)
 *   rececao@sigac.com         / rececao12345   (RECECAO)
 *   contabilidade@sigac.com   / contab12345    (CONTABILIDADE)
 *   limpeza@sigac.com         / limpeza12345   (LIMPEZA)
 */
@Configuration
@Profile("dev")
public class TestDataLoader {

    private static final Logger log = LoggerFactory.getLogger(TestDataLoader.class);

    @Bean
    CommandLineRunner initDatabase(
            UserRepository userRepository,
            StudentRepository studentRepository,
            RoomRepository roomRepository,
            BedRepository bedRepository,
            RoomAllocationRepository roomAllocationRepository,
            PaymentRepository paymentRepository,
            ReceptionDataRepository receptionDataRepository,
            AuthService authService
    ) {
        return args -> {
            log.info("--- [DEV PROFILE] Loading test data... ---");

            // ===================== USERS (6) =====================
            User adminUser = createUserIfNotExists(userRepository, authService,
                    "Admin SIGAC", "admin@sigac.com", "admin123456", Role.ADMIN);
            User adminUser2 = createUserIfNotExists(userRepository, authService,
                    "Ana Administracao", "administracao@sigac.com", "admin123456", Role.ADMINISTRACAO);
            createUserIfNotExists(userRepository, authService,
                    "Rita Rececao", "rececao@sigac.com", "rececao12345", Role.RECECAO);
            createUserIfNotExists(userRepository, authService,
                    "Carlos Contabilidade", "contabilidade@sigac.com", "contab12345", Role.CONTABILIDADE);
            createUserIfNotExists(userRepository, authService,
                    "Lucia Limpeza", "limpeza@sigac.com", "limpeza12345", Role.LIMPEZA);

            // User inativo para testar filtro de login
            User backupAdmin = createUserIfNotExists(userRepository, authService,
                    "Backup Admin", "backup@sigac.com", "admin123456", Role.ADMIN);
            if (backupAdmin != null && backupAdmin.isAtivo()) {
                backupAdmin.setAtivo(false);
                userRepository.save(backupAdmin);
                log.info("-> Deactivated backup admin user");
            }

            // ===================== ROOMS (13 quartos reais) =====================
            // Femininos: 1-7
            for (int num : new int[]{1, 2, 3, 5, 6, 7}) {
                createRoomIfNotExists(roomRepository, String.valueOf(num), Genero.F, EstadoQuarto.DISPONIVEL, null);
            }
            createRoomIfNotExists(roomRepository, "4", Genero.F, EstadoQuarto.MANUTENCAO,
                    "Infiltracao na casa de banho - reparacao prevista para fevereiro");

            // Masculinos: 9-12, 14, 15
            for (int num : new int[]{9, 10, 11, 12}) {
                createRoomIfNotExists(roomRepository, String.valueOf(num), Genero.M, EstadoQuarto.DISPONIVEL, null);
            }
            createRoomIfNotExists(roomRepository, "14", Genero.M, EstadoQuarto.INDISPONIVEL,
                    "Quarto reservado para obras");
            createRoomIfNotExists(roomRepository, "15", Genero.M, EstadoQuarto.MANUTENCAO,
                    "Substituicao de janela partida");

            // ===================== BEDS (3 per room = 39 total) =====================
            String[] bedSuffixes = {"A", "B", "C"};
            List<Rooms> allRooms = roomRepository.findAll();
            for (Rooms room : allRooms) {
                List<Bed> existingBeds = bedRepository.findByRoomId(room.getId());
                if (existingBeds.isEmpty()) {
                    for (String suffix : bedSuffixes) {
                        Bed bed = new Bed();
                        bed.setRoomId(room.getId());
                        bed.setIdentificacao(room.getNumero() + "-" + suffix);
                        bed.setOcupada(false);
                        bedRepository.save(bed);
                    }
                    log.info("-> Created 3 beds for room {}", room.getNumero());
                }
            }

            // ===================== STUDENTS (6) =====================
            Student joaoSilva = createStudentIfNotExists(studentRepository,
                    "Joao Silva", "123456789", "+351912345678", "joao.silva@email.com",
                    "Ceramica Industrial", TipoCurso.CURTA);
            Student mariaSantos = createStudentIfNotExists(studentRepository,
                    "Maria Santos", "987654321", "+351987654321", "maria.santos@email.com",
                    "Design Ceramico", TipoCurso.LONGA);
            Student pedroOliveira = createStudentIfNotExists(studentRepository,
                    "Pedro Oliveira", "456789123", "+351934567890", "pedro.oliveira@email.com",
                    "Tecnologia Ceramica", TipoCurso.CURTA);
            Student sofiaCosta = createStudentIfNotExists(studentRepository,
                    "Sofia Costa", "321654987", "+351965432109", "sofia.costa@email.com",
                    "Pintura Ceramica", TipoCurso.LONGA);
            Student tiagoMartins = createStudentIfNotExists(studentRepository,
                    "Tiago Martins", "789123456", "+351923456789", "tiago.martins@email.com",
                    "Modelacao 3D Ceramica", TipoCurso.CURTA);
            Student inesFerreira = createStudentIfNotExists(studentRepository,
                    "Ines Ferreira", "654987321", "+351956789012", "ines.ferreira@email.com",
                    "Gestao Industrial", TipoCurso.LONGA);

            // ===================== ROOM ALLOCATIONS (6 ativas + 1 historica) =====================
            if (roomAllocationRepository.count() == 0) {
                Long criadorId = adminUser != null ? adminUser.getId().longValue() : 1L;
                Long criadorId2 = adminUser2 != null ? adminUser2.getId().longValue() : 2L;

                // Joao Silva -> Quarto 11, Cama 11-A
                allocateStudent(roomRepository, bedRepository, roomAllocationRepository,
                        joaoSilva, "11", "11-A", criadorId, true,
                        LocalDateTime.of(2026, 1, 10, 9, 0),
                        LocalDateTime.of(2026, 3, 10, 18, 0));

                // Maria Santos -> Quarto 2, Cama 2-A
                allocateStudent(roomRepository, bedRepository, roomAllocationRepository,
                        mariaSantos, "2", "2-A", criadorId2, true,
                        LocalDateTime.of(2026, 1, 15, 9, 0),
                        LocalDateTime.of(2027, 1, 15, 18, 0));

                // Pedro Oliveira - HISTORICO no Q10 (inativo)
                allocateStudent(roomRepository, bedRepository, roomAllocationRepository,
                        pedroOliveira, "10", "10-A", criadorId, false,
                        LocalDateTime.of(2026, 1, 20, 9, 0),
                        LocalDateTime.of(2026, 1, 25, 18, 0));

                // Pedro Oliveira -> Quarto 9, Cama 9-A (atual)
                allocateStudent(roomRepository, bedRepository, roomAllocationRepository,
                        pedroOliveira, "9", "9-A", criadorId, true,
                        LocalDateTime.of(2026, 1, 25, 18, 0),
                        LocalDateTime.of(2026, 7, 20, 18, 0));

                // Sofia Costa -> Quarto 2, Cama 2-B
                allocateStudent(roomRepository, bedRepository, roomAllocationRepository,
                        sofiaCosta, "2", "2-B", criadorId2, true,
                        LocalDateTime.of(2026, 1, 22, 9, 0),
                        LocalDateTime.of(2027, 1, 22, 18, 0));

                // Tiago Martins -> Quarto 11, Cama 11-B
                allocateStudent(roomRepository, bedRepository, roomAllocationRepository,
                        tiagoMartins, "11", "11-B", criadorId, true,
                        LocalDateTime.of(2026, 2, 1, 9, 0),
                        LocalDateTime.of(2026, 5, 1, 18, 0));

                // Ines Ferreira -> Quarto 5, Cama 5-A
                allocateStudent(roomRepository, bedRepository, roomAllocationRepository,
                        inesFerreira, "5", "5-A", criadorId, true,
                        LocalDateTime.of(2026, 2, 3, 9, 0),
                        LocalDateTime.of(2027, 2, 3, 18, 0));
            }

            // ===================== PAYMENTS (5 com cenarios variados) =====================
            if (paymentRepository.count() == 0) {
                User rececaoUser = userRepository.findByEmail("rececao@sigac.com").orElse(adminUser);

                if (joaoSilva != null) {
                    createPayment(paymentRepository, joaoSilva, rececaoUser, 20.0, TipoCurso.CURTA,
                            true, true, "Pagamento 4 noites - curta duracao");
                }
                if (mariaSantos != null) {
                    createPayment(paymentRepository, mariaSantos, rececaoUser, 50.0, TipoCurso.LONGA,
                            true, true, "Pagamento mensal janeiro - longa duracao");
                }
                if (pedroOliveira != null) {
                    createPayment(paymentRepository, pedroOliveira, rececaoUser, 20.0, TipoCurso.CURTA,
                            true, true, "Pagamento inicial - curta duracao");
                }
                if (sofiaCosta != null) {
                    // Pagamento NAO confirmado, chave NAO entregue (para testar)
                    createPayment(paymentRepository, sofiaCosta, rececaoUser, 50.0, TipoCurso.LONGA,
                            false, false, "Pagamento mensal janeiro - aguarda confirmacao");
                }
                if (tiagoMartins != null) {
                    createPayment(paymentRepository, tiagoMartins, adminUser, 30.0, TipoCurso.CURTA,
                            true, true, "Pagamento 4 noites + 2 extras - curta duracao");
                }
            }

            // ===================== RECEPTION DATA (4) =====================
            if (joaoSilva != null) {
                createReceptionIfNotExists(receptionDataRepository, joaoSilva.getId(),
                        "+351912345678", "123456789", "Rua do Aluno 1, 3025-000 Coimbra",
                        null, null, null, null);
            }
            if (mariaSantos != null) {
                createReceptionIfNotExists(receptionDataRepository, mariaSantos.getId(),
                        "+351987654321", "987654321", "Av. da Liberdade 45, 1250-096 Lisboa",
                        "999888777", "Santos e Filhos Lda", "Rua da Empresa 10, 1000-001 Lisboa",
                        "Faturacao para a empresa");
            }
            if (pedroOliveira != null) {
                createReceptionIfNotExists(receptionDataRepository, pedroOliveira.getId(),
                        "+351934567890", "456789123", "Travessa do Sol 8, 3000-500 Coimbra",
                        null, null, null, null);
            }
            if (sofiaCosta != null) {
                createReceptionIfNotExists(receptionDataRepository, sofiaCosta.getId(),
                        "+351965432109", "321654987", "Rua das Flores 22, 2400-100 Leiria",
                        "321654987", "Sofia Costa", "Rua das Flores 22, 2400-100 Leiria",
                        "Faturacao em nome proprio");
            }

            log.info("--- Test data loading complete. ---");
        };
    }

    // ===================== HELPER METHODS =====================

    private User createUserIfNotExists(UserRepository userRepository, AuthService authService,
                                       String name, String email, String password, Role role) {
        if (userRepository.existsByEmail(email)) {
            log.info("-> User already exists: {}", email);
            return userRepository.findByEmail(email).orElse(null);
        }
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(authService.GetPasswordEncoded(password));
        user.setRole(role);
        user.setAtivo(true);
        User saved = userRepository.save(user);
        log.info("-> Created {} user: {} / {}", role, email, password);
        return saved;
    }

    private void createRoomIfNotExists(RoomRepository roomRepository,
                                       String numero, Genero genero, EstadoQuarto estado, String observacoes) {
        if (roomRepository.findByNumero(numero).isPresent()) {
            log.info("-> Room {} already exists", numero);
            return;
        }
        Rooms room = new Rooms();
        room.setNumero(numero);
        room.setGenero(genero);
        room.setEstado(estado);
        room.setObservacoes(observacoes);
        roomRepository.save(room);
        log.info("-> Created room {} ({}, {})", numero, genero, estado);
    }

    private Student createStudentIfNotExists(StudentRepository studentRepository,
                                             String nome, String nif, String telefone,
                                             String email, String curso, TipoCurso tipoCurso) {
        List<Student> existing = studentRepository.findByNif(nif);
        if (!existing.isEmpty()) {
            log.info("-> Student already exists: {} (NIF: {})", nome, nif);
            return existing.get(0);
        }
        Student student = new Student();
        student.setNome(nome);
        student.setNif(nif);
        student.setTelefone(telefone);
        student.setEmail(email);
        student.setCurso(curso);
        student.setTipo_curso(tipoCurso);
        student.setCheck_in(LocalDateTime.now());
        student.setCheck_out(LocalDateTime.now().plusYears(1));
        Student saved = studentRepository.save(student);
        log.info("-> Created student: {} (NIF: {})", nome, nif);
        return saved;
    }

    private void allocateStudent(RoomRepository roomRepository, BedRepository bedRepository,
                                 RoomAllocationRepository roomAllocationRepository,
                                 Student student, String roomNumero, String bedIdentificacao,
                                 Long criadorId, boolean ativo,
                                 LocalDateTime dataInicio, LocalDateTime dataFim) {
        if (student == null) return;

        Rooms room = roomRepository.findByNumero(roomNumero).orElse(null);
        if (room == null) return;

        Bed bed = findBedByRoomIdAndIdentificacao(bedRepository, room.getId(), bedIdentificacao);
        if (bed == null) return;

        RoomAllocation allocation = new RoomAllocation();
        allocation.setAtivo(ativo);
        allocation.setRoomId(room.getId());
        allocation.setBedId(bed.getId());
        allocation.setStudentId(student.getId());
        allocation.setCriadoPor(criadorId);
        allocation.setDataInicio(dataInicio);
        allocation.setDataFim(dataFim);
        roomAllocationRepository.save(allocation);

        if (ativo) {
            bed.setOcupada(true);
            bedRepository.save(bed);
        }

        log.info("-> Allocated {} to Room {}, Bed {} (ativo={})",
                student.getNome(), roomNumero, bedIdentificacao, ativo);
    }

    private void createPayment(PaymentRepository paymentRepository, Student student, User recebidoPor,
                                Double valor, TipoCurso tipoCurso, boolean confirmado,
                                boolean chaveEntregue, String descricao) {
        Payment payment = new Payment();
        payment.setStudent(student);
        payment.setRecebidoPor(recebidoPor);
        payment.setValor(valor);
        payment.setTipoCurso(tipoCurso);
        payment.setPagamentoConfirmado(confirmado);
        payment.setChaveEntregue(chaveEntregue);
        payment.setDataPagamento(LocalDateTime.now());
        payment.setDescricao(descricao);
        paymentRepository.save(payment);
        log.info("-> Payment: {} - {} EUR (confirmed={}, key={})",
                student.getNome(), valor, confirmado, chaveEntregue);
    }

    private void createReceptionIfNotExists(ReceptionDataRepository receptionDataRepository,
                                             Integer studentId, String telefone, String nifAluno,
                                             String moradaAluno, String nifFaturacao,
                                             String nomeFaturacao, String moradaFaturacao,
                                             String observacoes) {
        if (receptionDataRepository.existsByStudentId(studentId)) {
            log.info("-> Reception data already exists for student {}", studentId);
            return;
        }
        ReceptionData data = new ReceptionData();
        data.setStudentId(studentId);
        data.setTelefone(telefone);
        data.setNifAluno(nifAluno);
        data.setMoradaAluno(moradaAluno);
        data.setNifFaturacao(nifFaturacao);
        data.setNomeFaturacao(nomeFaturacao);
        data.setMoradaFaturacao(moradaFaturacao);
        data.setObservacoes(observacoes);
        receptionDataRepository.save(data);
        log.info("-> Created reception data for student {}", studentId);
    }

    private Bed findBedByRoomIdAndIdentificacao(BedRepository bedRepository,
                                                Integer roomId, String identificacao) {
        List<Bed> beds = bedRepository.findByRoomId(roomId);
        return beds.stream()
                .filter(b -> identificacao.equals(b.getIdentificacao()))
                .findFirst()
                .orElse(null);
    }
}
