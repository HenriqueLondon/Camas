package com.cencal.sigac.controller;

import com.cencal.sigac.entity.Student;
import com.cencal.sigac.enums.TipoCurso;
import com.cencal.sigac.service.StudentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
        System.out.println("✅ StudentController criado");
    }

    // 🔥 ENDPOINT DE TESTE MAIS SIMPLES POSSÍVEL
    @GetMapping("/test-hello")
    public ResponseEntity<String> testHello() {
        System.out.println("✅ GET /api/students/test-hello ACESSADO!");
        return ResponseEntity.ok("StudentController FUNCIONA!");
    }

    // 🔥 ENDPOINT DE TESTE POST SIMPLES
    @PostMapping("/test-post")
    public ResponseEntity<String> testPost(@RequestBody String body) {
        System.out.println("✅ POST /api/students/test-post ACESSADO!");
        System.out.println("Body: " + body);
        return ResponseEntity.ok("Recebido: " + body);
    }

    // 🔥 ENDPOINT PARA TESTAR CRIAR STUDENT (SÓ IMPRIME)
    @PostMapping("/test-create")
    public ResponseEntity<String> testCreate(@RequestBody Student student) {
        System.out.println("✅ POST /api/students/test-create ACESSADO!");
        System.out.println("Nome: " + student.getNome());
        System.out.println("Email: " + student.getEmail());
        System.out.println("Telefone: " + student.getTelefone());
        System.out.println("NIF: " + student.getNif());
        System.out.println("Curso: " + student.getCurso());

        return ResponseEntity.ok("Student recebido: " + student.getNome());
    }

    // Criar novo aluno - VERSÃO CORRIGIDA
    @PostMapping
    public ResponseEntity<?> createStudent(@RequestBody Student student) {
        System.out.println("POST /api/students - Criar aluno");

        // 🔥 VALIDAR CAMPOS OBRIGATÓRIOS
        if (student.getNome() == null || student.getNome().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Nome é obrigatório");
        }
        if (student.getNif() == null || student.getNif().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("NIF é obrigatório");
        }
        if (student.getTelefone() == null || student.getTelefone().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Telefone é obrigatório");
        }
        if (student.getEmail() == null || student.getEmail().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email é obrigatório");
        }
        if (student.getCurso() == null || student.getCurso().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Curso é obrigatório");
        }

        // 🔥 DEFINIR VALORES PADRÃO PARA CAMPOS OBRIGATÓRIOS QUE NÃO FORAM ENVIADOS
        if (student.getCheck_in() == null) {
            student.setCheck_in(LocalDateTime.now());
            System.out.println("Check_in definido automaticamente: " + student.getCheck_in());
        }

        if (student.getCheck_out() == null) {
            student.setCheck_out(LocalDateTime.now().plusMonths(6));
            System.out.println("Check_out definido automaticamente: " + student.getCheck_out());
        }

        if (student.getTipo_curso() == null) {
            // Usar o primeiro valor do enum como padrão
            student.setTipo_curso(TipoCurso.values()[0]);
            System.out.println("Tipo_curso definido automaticamente: " + student.getTipo_curso());
        }

        System.out.println("Dados do aluno:");
        System.out.println("- Nome: " + student.getNome());
        System.out.println("- Email: " + student.getEmail());
        System.out.println("- Telefone: " + student.getTelefone());
        System.out.println("- NIF: " + student.getNif());
        System.out.println("- Curso: " + student.getCurso());
        System.out.println("- Check_in: " + student.getCheck_in());
        System.out.println("- Check_out: " + student.getCheck_out());
        System.out.println("- Tipo_curso: " + student.getTipo_curso());

        try {
            Student savedStudent = studentService.saveStudent(student);
            System.out.println("✅ Aluno criado com ID: " + savedStudent.getId());
            return ResponseEntity.ok(savedStudent);
        } catch (Exception e) {
            System.out.println("❌ Erro ao criar aluno: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Erro: " + e.getMessage());
        }
    }

    // Criar aluno SIMPLIFICADO - sem campos obrigatórios extras
    @PostMapping("/simple")
    public ResponseEntity<?> createSimpleStudent(@RequestBody SimpleStudentRequest request) {
        System.out.println("POST /api/students/simple - Criar aluno simplificado");

        // Validar campos básicos
        if (request.getNome() == null || request.getNome().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Nome é obrigatório");
        }
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email é obrigatório");
        }

        // Criar objeto Student com valores padrão
        Student student = new Student();
        student.setNome(request.getNome());
        student.setEmail(request.getEmail());
        student.setTelefone(request.getTelefone() != null ? request.getTelefone() : "000000000");
        student.setNif(request.getNif() != null ? request.getNif() : "000000000");
        student.setCurso(request.getCurso() != null ? request.getCurso() : "Não definido");
        student.setCheck_in(LocalDateTime.now());
        student.setCheck_out(LocalDateTime.now().plusMonths(6));
        student.setTipo_curso(TipoCurso.values()[0]); // Primeiro valor do enum

        System.out.println("Criando aluno simplificado: " + student.getNome());

        try {
            Student savedStudent = studentService.saveStudent(student);
            return ResponseEntity.ok("Aluno criado com ID: " + savedStudent.getId());
        } catch (Exception e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body("Erro: " + e.getMessage());
        }
    }

    // Listar todos os alunos
    @GetMapping
    public List<Student> getAllStudents() {
        System.out.println("GET /api/students - Listar todos");
        return studentService.getAllStudents();
    }

    // Buscar aluno por ID
    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable Integer id) {
        System.out.println("GET /api/students/" + id);
        Optional<Student> student = studentService.getStudentById(id);
        return student.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Atualizar aluno existente
    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable Integer id, @RequestBody Student student) {
        System.out.println("PUT /api/students/" + id);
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
    public ResponseEntity<Void> deleteStudent(@PathVariable Integer id) {
        System.out.println("DELETE /api/students/" + id);
        Optional<Student> existing = studentService.getStudentById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        studentService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    // Pesquisar alunos por nome
    @GetMapping("/search/nome")
    public List<Student> searchByNome(@RequestParam String nome) {
        System.out.println("GET /api/students/search/nome?nome=" + nome);
        return studentService.searchByNome(nome);
    }

    // Pesquisar alunos por curso
    @GetMapping("/search/curso")
    public List<Student> searchByCurso(@RequestParam String curso) {
        System.out.println("GET /api/students/search/curso?curso=" + curso);
        return studentService.searchByCurso(curso);
    }

    // Pesquisar alunos por NIF
    @GetMapping("/search/nif")
    public List<Student> searchByNif(@RequestParam String nif) {
        System.out.println("GET /api/students/search/nif?nif=" + nif);
        return studentService.searchByNif(nif);
    }
}

// 🔥 CLASSE DTO SIMPLES PARA CRIAÇÃO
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