package com.cencal.sigac.service;

import com.cencal.sigac.dto.PaymentRequest;
import com.cencal.sigac.entity.Payment;
import com.cencal.sigac.enums.TipoCurso;

import java.util.List;

public interface PaymentService {

    List<Payment> getAllPayments();

    Payment getPaymentById(Integer id);

    Payment createPayment(PaymentRequest paymentRequest);

    Payment updatePayment(Integer id, PaymentRequest paymentRequest);

    Payment confirmPayment(Integer id);

    boolean deletePayment(Integer id);

    List<Payment> getPaymentsByStudentId(Integer studentId);

    List<Payment> getPaymentsByStatus(Boolean status);

    List<Payment> getPaymentsByReceivedBy(Integer userId);

    List<Payment> getPaymentsByChaveEntregue(Boolean chaveEntregue);

    // ADICIONE ESTE MÉTODO SE NÃO EXISTIR:
    List<Payment> getPaymentsByTipoCurso(TipoCurso tipoCurso);
}