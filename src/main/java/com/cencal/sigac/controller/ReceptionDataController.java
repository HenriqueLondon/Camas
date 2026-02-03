package com.cencal.sigac.controller;

import com.cencal.sigac.entity.ReceptionData;
import com.cencal.sigac.service.ReceptionDataService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller para gestão de dados de recepção
 * Base URL: /api/reception
 */
@RestController
@RequestMapping("/api/reception")
public class ReceptionDataController {

    private final ReceptionDataService receptionDataService;

    public ReceptionDataController(ReceptionDataService receptionDataService) {
        this.receptionDataService = receptionDataService;
        System.out.println("✅ ReceptionDataController criado");
    }

    /**
     * Listar todos os dados de recepção
     * GET /api/reception/data
     */
    @GetMapping("/data")
    public ResponseEntity<List<ReceptionData>> getAllReceptionData() {
        System.out.println("GET /api/reception/data - Listar todos");
        return ResponseEntity.ok(receptionDataService.getAllReceptionData());
    }

    /**
     * Buscar dados de recepção por ID
     * GET /api/reception/data/{id}
     */
    @GetMapping("/data/{id}")
    public ResponseEntity<?> getReceptionDataById(@PathVariable Integer id) {
        System.out.println("GET /api/reception/data/" + id);
        
        try {
            ReceptionData data = receptionDataService.getReceptionDataById(id);
            return ResponseEntity.ok(data);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Buscar dados de recepção de um aluno específico
     * GET /api/reception/student/{studentId}
     */
    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getByStudentId(@PathVariable Integer studentId) {
        System.out.println("GET /api/reception/student/" + studentId);
        
        try {
            ReceptionData data = receptionDataService.getByStudentId(studentId);
            return ResponseEntity.ok(data);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Criar novos dados de recepção
     * POST /api/reception/createData
     * Body: {
     *   "studentId": 1,
     *   "telefone": "912345678",
     *   "nifAluno": "123456789",
     *   "moradaAluno": "Rua X, Caldas da Rainha",
     *   "nifFaturacao": "987654321",
     *   "nomeFaturacao": "Empresa Xpto",
     *   "moradaFaturacao": "Rua Y, Lisboa",
     *   "observacoes": "Notas adicionais"
     * }
     */
    @PostMapping("/createData")
    public ResponseEntity<?> createReceptionData(@RequestBody ReceptionData data) {
        System.out.println("POST /api/reception/createData - Criar dados de recepção");
        System.out.println("Student ID: " + data.getStudentId());
        
        try {
            ReceptionData savedData = receptionDataService.createReceptionData(data);
            System.out.println("✅ Dados de recepção criados com ID: " + savedData.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(savedData);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Editar dados de recepção existentes
     * PUT /api/reception/editData/{id}
     * Body: {
     *   "telefone": "918888888",
     *   "moradaAluno": "Nova morada"
     * }
     */
    @PutMapping("/editData/{id}")
    public ResponseEntity<?> editReceptionData(@PathVariable Integer id, 
                                               @RequestBody ReceptionData dataDetails) {
        System.out.println("PUT /api/reception/editData/" + id);
        
        try {
            ReceptionData updatedData = receptionDataService.editReceptionData(id, dataDetails);
            System.out.println("✅ Dados de recepção atualizados");
            return ResponseEntity.ok(updatedData);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Deletar dados de recepção por ID
     * DELETE /api/reception/deleteData/{id}
     */
    @DeleteMapping("/deleteData/{id}")
    public ResponseEntity<?> deleteReceptionData(@PathVariable Integer id) {
        System.out.println("DELETE /api/reception/deleteData/" + id);
        
        try {
            receptionDataService.deleteReceptionData(id);
            System.out.println("✅ Dados de recepção deletados");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Deletar dados de recepção por student_id
     * DELETE /api/reception/student/{studentId}
     */
    @DeleteMapping("/student/{studentId}")
    public ResponseEntity<?> deleteByStudentId(@PathVariable Integer studentId) {
        System.out.println("DELETE /api/reception/student/" + studentId);
        
        try {
            receptionDataService.deleteByStudentId(studentId);
            System.out.println("✅ Dados de recepção do aluno deletados");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
