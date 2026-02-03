package com.cencal.sigac.config;

import com.cencal.sigac.entity.Rooms;
import com.cencal.sigac.entity.Student;
import com.cencal.sigac.entity.User;
import com.cencal.sigac.enums.EstadoQuarto;
import com.cencal.sigac.enums.Genero;
import com.cencal.sigac.enums.Role;
import com.cencal.sigac.enums.TipoCurso;
import com.cencal.sigac.repository.RoomRepository;
import com.cencal.sigac.repository.StudentRepository;
import com.cencal.sigac.repository.UserRepository;
import com.cencal.sigac.service.AuthService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.time.LocalDateTime;

@Configuration
@Profile("dev")
public class TestDataLoader {

    @Bean
    CommandLineRunner initDatabase(
            UserRepository userRepository,
            StudentRepository studentRepository,
            RoomRepository roomRepository,
            AuthService authService
    ) {
        return args -> {
            System.out.println("--- [DEV PROFILE] Loading test data... ---");

            // Create Users
            if (userRepository.count() == 0) {
                User admin = new User();
                admin.setName("Admin User");
                admin.setEmail("admin@sigac.com");
                admin.setPassword(authService.GetPasswordEncoded("admin"));
                admin.setRole(Role.ADMIN);
                admin.setAtivo(true);
                userRepository.save(admin);
                System.out.println("-> Created ADMIN user: admin@sigac.com / admin");

                User user = new User();
                user.setName("Regular User");
                user.setEmail("user@sigac.com");
                user.setPassword(authService.GetPasswordEncoded("user"));
                user.setRole(Role.CONTABILIDADE);
                user.setAtivo(true);
                userRepository.save(user);
                System.out.println("-> Created CONTABILIDADE user: user@sigac.com / user");
            }

            // Create Students
            if (studentRepository.count() == 0) {
                Student student1 = new Student();
                student1.setNome("John Doe");
                student1.setCurso("Engenharia Informática");
                student1.setNif("123456789");
                student1.setEmail("aluno@email.com");
                student1.setTelefone("+351912345678");
                student1.setTipo_curso(TipoCurso.CURTA);
                student1.setCheck_in(LocalDateTime.now());
                student1.setCheck_out(LocalDateTime.now().plusYears(1));
                studentRepository.save(student1);

                Student student2 = new Student();
                student2.setNome("Jane Smith");
                student2.setCurso("Gestão");
                student2.setNif("987654321");
                student2.setEmail("aluna@email.com");
                student2.setTelefone("+351987654321");
                student2.setTipo_curso(TipoCurso.LONGA);
                student2.setCheck_in(LocalDateTime.now());
                student2.setCheck_out(LocalDateTime.now().plusYears(1));
                studentRepository.save(student2);
                System.out.println("-> Created 2 sample students.");
            }

            // Create Rooms
            if (roomRepository.count() == 0) {
                Rooms room1 = new Rooms();
                room1.setNumero("101");
                room1.setGenero(Genero.M);
                room1.setEstado(EstadoQuarto.DISPONIVEL);
                roomRepository.save(room1);

                Rooms room2 = new Rooms();
                room2.setNumero("102");
                room2.setGenero(Genero.F);
                room2.setEstado(EstadoQuarto.INDISPONIVEL);
                roomRepository.save(room2);

                Rooms room3 = new Rooms();
                room3.setNumero("201");
                room3.setGenero(Genero.M);
                room3.setEstado(EstadoQuarto.MANUTENCAO);
                roomRepository.save(room3);
                System.out.println("-> Created 3 sample rooms.");
            }

            System.out.println("--- Test data loading complete. ---");
        };
    }
}
