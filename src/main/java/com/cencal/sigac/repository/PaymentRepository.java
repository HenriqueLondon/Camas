package com.cencal.sigac.repository;

import com.cencal.sigac.entity.Payment;
import com.cencal.sigac.enums.TipoCurso;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    List<Payment> findByStudentId(Integer studentId);
    List<Payment> findByPagamentoConfirmado(Boolean pagamentoConfirmado);
    List<Payment> findByRecebidoPorId(Integer userId);
    List<Payment> findByChaveEntregue(Boolean chaveEntregue);
    List<Payment> findByTipoCurso(TipoCurso tipoCurso);
}

///