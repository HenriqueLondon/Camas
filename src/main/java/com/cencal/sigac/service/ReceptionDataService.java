package com.cencal.sigac.service;

import com.cencal.sigac.entity.ReceptionData;
import com.cencal.sigac.repository.ReceptionDataRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Service para lógica de negócio relacionada a dados de recepção
 */
@Service
public class ReceptionDataService {
    
    private final ReceptionDataRepository receptionDataRepository;

    public ReceptionDataService(ReceptionDataRepository receptionDataRepository) {
        this.receptionDataRepository = receptionDataRepository;
    }

    /**
     * Listar todos os dados de recepção
     */
    public List<ReceptionData> getAllReceptionData() {
        return receptionDataRepository.findAll();
    }

    /**
     * Buscar dados de recepção por ID
     */
    public ReceptionData getReceptionDataById(Integer id) {
        return receptionDataRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Dados de recepção não encontrados com ID: " + id));
    }

    /**
     * Buscar dados de recepção de um aluno específico
     */
    public ReceptionData getByStudentId(Integer studentId) {
        return receptionDataRepository.findByStudentId(studentId)
                .orElseThrow(() -> new RuntimeException("Dados de recepção não encontrados para aluno ID: " + studentId));
    }

    /**
     * Verificar se aluno já tem dados de recepção
     */
    public boolean existsByStudentId(Integer studentId) {
        return receptionDataRepository.existsByStudentId(studentId);
    }

    /**
     * Criar novos dados de recepção
     */
    @Transactional
    public ReceptionData createReceptionData(ReceptionData data) {
        // Validações
        if (data.getStudentId() == null) {
            throw new RuntimeException("student_id é obrigatório");
        }

        // Verificar se já existem dados para este aluno
        if (existsByStudentId(data.getStudentId())) {
            throw new RuntimeException("Já existem dados de recepção para este aluno");
        }

        return receptionDataRepository.save(data);
    }

    /**
     * Editar dados de recepção existentes
     */
    @Transactional
    public ReceptionData editReceptionData(Integer id, ReceptionData dataDetails) {
        ReceptionData data = getReceptionDataById(id);
        
        // Atualizar campos
        if (dataDetails.getTelefone() != null) {
            data.setTelefone(dataDetails.getTelefone());
        }
        if (dataDetails.getNifAluno() != null) {
            data.setNifAluno(dataDetails.getNifAluno());
        }
        if (dataDetails.getMoradaAluno() != null) {
            data.setMoradaAluno(dataDetails.getMoradaAluno());
        }
        if (dataDetails.getNifFaturacao() != null) {
            data.setNifFaturacao(dataDetails.getNifFaturacao());
        }
        if (dataDetails.getNomeFaturacao() != null) {
            data.setNomeFaturacao(dataDetails.getNomeFaturacao());
        }
        if (dataDetails.getMoradaFaturacao() != null) {
            data.setMoradaFaturacao(dataDetails.getMoradaFaturacao());
        }
        if (dataDetails.getObservacoes() != null) {
            data.setObservacoes(dataDetails.getObservacoes());
        }
        
        return receptionDataRepository.save(data);
    }

    /**
     * Deletar dados de recepção
     */
    @Transactional
    public void deleteReceptionData(Integer id) {
        if (!receptionDataRepository.existsById(id)) {
            throw new RuntimeException("Dados de recepção não encontrados com ID: " + id);
        }
        receptionDataRepository.deleteById(id);
    }

    /**
     * Deletar dados de recepção por student_id
     */
    @Transactional
    public void deleteByStudentId(Integer studentId) {
        ReceptionData data = getByStudentId(studentId);
        receptionDataRepository.deleteById(data.getId());
    }
}
