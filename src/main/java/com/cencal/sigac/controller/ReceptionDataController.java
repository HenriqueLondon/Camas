package com.cencal.sigac.controller;

import com.cencal.sigac.entity.ReceptionData;
import com.cencal.sigac.service.ReceptionDataService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller para gestao de dados de rececao
 * Base URL: /api/reception
 */
@RestController
@RequestMapping("/api/reception")
public class ReceptionDataController {

    private static final Logger log = LoggerFactory.getLogger(ReceptionDataController.class);

    private final ReceptionDataService receptionDataService;

    public ReceptionDataController(ReceptionDataService receptionDataService) {
        this.receptionDataService = receptionDataService;
        log.info("ReceptionDataController criado");
    }

    /**
     * Listar todos os dados de rececao
     * GET /api/reception/data
     */
    @GetMapping("/data")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO','CONTABILIDADE')")
    public ResponseEntity<List<ReceptionData>> getAllReceptionData() {
        log.debug("GET /api/reception/data - Listar todos");
        return ResponseEntity.ok(receptionDataService.getAllReceptionData());
    }

    /**
     * Buscar dados de rececao por ID
     * GET /api/reception/data/{id}
     */
    @GetMapping("/data/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO','CONTABILIDADE')")
    public ResponseEntity<?> getReceptionDataById(@PathVariable Integer id) {
        log.debug("GET /api/reception/data/{}", id);

        try {
            ReceptionData data = receptionDataService.getReceptionDataById(id);
            return ResponseEntity.ok(data);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Buscar dados de rececao de um aluno especifico
     * GET /api/reception/student/{studentId}
     */
    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO','CONTABILIDADE')")
    public ResponseEntity<?> getByStudentId(@PathVariable Integer studentId) {
        log.debug("GET /api/reception/student/{}", studentId);

        try {
            ReceptionData data = receptionDataService.getByStudentId(studentId);
            return ResponseEntity.ok(data);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Criar novos dados de rececao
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
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO')")
    public ResponseEntity<?> createReceptionData(@RequestBody ReceptionData data) {
        log.debug("POST /api/reception/createData - Criar dados de rececao");
        log.debug("Student ID: {}", data.getStudentId());

        try {
            ReceptionData savedData = receptionDataService.createReceptionData(data);
            log.info("Dados de rececao criados com ID: {}", savedData.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(savedData);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Editar dados de rececao existentes
     * PUT /api/reception/editData/{id}
     * Body: {
     *   "telefone": "918888888",
     *   "moradaAluno": "Nova morada"
     * }
     */
    @PutMapping("/editData/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO')")
    public ResponseEntity<?> editReceptionData(@PathVariable Integer id,
                                               @RequestBody ReceptionData dataDetails) {
        log.debug("PUT /api/reception/editData/{}", id);

        try {
            ReceptionData updatedData = receptionDataService.editReceptionData(id, dataDetails);
            log.info("Dados de rececao atualizados");
            return ResponseEntity.ok(updatedData);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Deletar dados de rececao por ID
     * DELETE /api/reception/deleteData/{id}
     */
    @DeleteMapping("/deleteData/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteReceptionData(@PathVariable Integer id) {
        log.debug("DELETE /api/reception/deleteData/{}", id);

        try {
            receptionDataService.deleteReceptionData(id);
            log.info("Dados de rececao deletados");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Deletar dados de rececao por student_id
     * DELETE /api/reception/student/{studentId}
     */
    @DeleteMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteByStudentId(@PathVariable Integer studentId) {
        log.debug("DELETE /api/reception/student/{}", studentId);

        try {
            receptionDataService.deleteByStudentId(studentId);
            log.info("Dados de rececao do aluno deletados");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
