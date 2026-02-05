package com.cencal.sigac.controller;

import com.cencal.sigac.entity.Student;
import com.cencal.sigac.enums.TipoCurso;
import com.cencal.sigac.service.StudentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private static final Logger log = LoggerFactory.getLogger(StudentController.class);

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
        log.info("StudentController criado");
    }

    // Criar novo aluno - VERSAO CORRIGIDA
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO')")
    public ResponseEntity<?> createStudent(@RequestBody Student student) {
        log.debug("POST /api/students - Criar aluno");

        // VALIDAR CAMPOS OBRIGATORIOS
        if (student.getNome() == null || student.getNome().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Nome e obrigatorio");
        }
        if (student.getNif() == null || student.getNif().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("NIF e obrigatorio");
        }
        if (student.getTelefone() == null || student.getTelefone().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Telefone e obrigatorio");
        }
        if (student.getEmail() == null || student.getEmail().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email e obrigatorio");
        }
        if (student.getCurso() == null || student.getCurso().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Curso e obrigatorio");
        }

        // DEFINIR VALORES PADRAO PARA CAMPOS OBRIGATORIOS QUE NAO FORAM ENVIADOS
        if (student.getCheck_in() == null) {
            student.setCheck_in(LocalDateTime.now());
            log.debug("Check_in definido automaticamente: {}", student.getCheck_in());
        }

        if (student.getCheck_out() == null) {
            student.setCheck_out(LocalDateTime.now().plusMonths(6));
            log.debug("Check_out definido automaticamente: {}", student.getCheck_out());
        }

        if (student.getTipo_curso() == null) {
            // Usar o primeiro valor do enum como padrao
            student.setTipo_curso(TipoCurso.values()[0]);
            log.debug("Tipo_curso definido automaticamente: {}", student.getTipo_curso());
        }

        log.debug("Dados do aluno:");
        log.debug("- Nome: {}", student.getNome());
        log.debug("- Email: {}", student.getEmail());
        log.debug("- Telefone: {}", student.getTelefone());
        log.debug("- NIF: {}", student.getNif());
        log.debug("- Curso: {}", student.getCurso());
        log.debug("- Check_in: {}", student.getCheck_in());
        log.debug("- Check_out: {}", student.getCheck_out());
        log.debug("- Tipo_curso: {}", student.getTipo_curso());

        try {
            Student savedStudent = studentService.saveStudent(student);
            log.info("Aluno criado com ID: {}", savedStudent.getId());
            return ResponseEntity.ok(savedStudent);
        } catch (Exception e) {
            log.error("Erro ao criar aluno: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Erro: " + e.getMessage());
        }
    }

    // Criar aluno SIMPLIFICADO - sem campos obrigatorios extras
    @PostMapping("/simple")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO')")
    public ResponseEntity<?> createSimpleStudent(@RequestBody SimpleStudentRequest request) {
        log.debug("POST /api/students/simple - Criar aluno simplificado");

        // Validar campos basicos
        if (request.getNome() == null || request.getNome().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Nome e obrigatorio");
        }
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email e obrigatorio");
        }

        // Criar objeto Student com valores padrao
        Student student = new Student();
        student.setNome(request.getNome());
        student.setEmail(request.getEmail());
        student.setTelefone(request.getTelefone() != null ? request.getTelefone() : "000000000");
        student.setNif(request.getNif() != null ? request.getNif() : "000000000");
        student.setCurso(request.getCurso() != null ? request.getCurso() : "Nao definido");
        student.setCheck_in(LocalDateTime.now());
        student.setCheck_out(LocalDateTime.now().plusMonths(6));
        student.setTipo_curso(TipoCurso.values()[0]); // Primeiro valor do enum

        log.debug("Criando aluno simplificado: {}", student.getNome());

        try {
            Student savedStudent = studentService.saveStudent(student);
            return ResponseEntity.ok("Aluno criado com ID: " + savedStudent.getId());
        } catch (Exception e) {
            log.error("Erro: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Erro: " + e.getMessage());
        }
    }

    // Listar todos os alunos
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO')")
    public List<Student> getAllStudents() {
        log.debug("GET /api/students - Listar todos");
        return studentService.getAllStudents();
    }

    // Buscar aluno por ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO')")
    public ResponseEntity<Student> getStudentById(@PathVariable Integer id) {
        log.debug("GET /api/students/{}", id);
        Optional<Student> student = studentService.getStudentById(id);
        return student.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Atualizar aluno existente
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO')")
    public ResponseEntity<Student> updateStudent(@PathVariable Integer id, @RequestBody Student student) {
        log.debug("PUT /api/students/{}", id);
        Optional<Student> existing = studentService.getStudentById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        student.setId(id);
        Student updated = studentService.saveStudent(student);
        return ResponseEntity.ok(updated);
    }

    // Delete aluno
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO')")
    public ResponseEntity<Void> deleteStudent(@PathVariable Integer id) {
        log.debug("DELETE /api/students/{}", id);
        Optional<Student> existing = studentService.getStudentById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        studentService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    // Pesquisar alunos por nome
    @GetMapping("/search/nome")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO')")
    public List<Student> searchByNome(@RequestParam String nome) {
        log.debug("GET /api/students/search/nome?nome={}", nome);
        return studentService.searchByNome(nome);
    }

    // Pesquisar alunos por curso
    @GetMapping("/search/curso")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO')")
    public List<Student> searchByCurso(@RequestParam String curso) {
        log.debug("GET /api/students/search/curso?curso={}", curso);
        return studentService.searchByCurso(curso);
    }

    // Pesquisar alunos por NIF
    @GetMapping("/search/nif")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO')")
    public List<Student> searchByNif(@RequestParam String nif) {
        log.debug("GET /api/students/search/nif?nif={}", nif);
        return studentService.searchByNif(nif);
    }
}

// CLASSE DTO SIMPLES PARA CRIACAO
class SimpleStudentRequest {
    private String nome;
    private String email;
    private String telefone;
    private String nif;
    private String curso;

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }

    public String getNif() { return nif; }
    public void setNif(String nif) { this.nif = nif; }

    public String getCurso() { return curso; }
    public void setCurso(String curso) { this.curso = curso; }
}
