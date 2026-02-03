package com.cencal.sigac.service;

import com.cencal.sigac.entity.Student;
import com.cencal.sigac.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository){
        this.studentRepository = studentRepository;
    }

    // Criar ou atualizar aluno
    public Student saveStudent(Student student){
        return studentRepository.save(student);
    }

    // Listar todos os alunos
    public List<Student> getAllStudents(){
        return studentRepository.findAll();
    }

    // Get por id aluno
    public Optional<Student> getStudentById(Integer id){
        return studentRepository.findById(id);
    }

    // Delete aluno
    public void deleteStudent(Integer id){
        studentRepository.deleteById(id);
    }

    // Pesquisas
    public List<Student> searchByNome(String nome){
        return studentRepository.findByNomeContainingIgnoreCase(nome);
    }

    public List<Student> searchByCurso(String curso){
        return studentRepository.findByCursoContainingIgnoreCase(curso);
    }

    public List<Student> searchByNif(String nif){
        return studentRepository.findByNif(nif);
    }
}
