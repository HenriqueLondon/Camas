package com.cencal.sigac.service.impl;

import com.cencal.sigac.dto.PaymentRequest;
import com.cencal.sigac.entity.Payment;
import com.cencal.sigac.entity.Student;
import com.cencal.sigac.entity.User;
import com.cencal.sigac.enums.TipoCurso;
import com.cencal.sigac.repository.PaymentRepository;
import com.cencal.sigac.repository.StudentRepository;
import com.cencal.sigac.repository.UserRepository;
import com.cencal.sigac.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    @Override
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    @Override
    public Payment getPaymentById(Integer id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pagamento não encontrado com ID: " + id));
    }

    @Override
    public Payment createPayment(PaymentRequest paymentRequest) {
        // Validações
        validatePaymentRequest(paymentRequest);

        // Buscar entidades relacionadas
        Student student = studentRepository.findById(paymentRequest.getStudentId())
                .orElseThrow(() -> new RuntimeException("Estudante não encontrado com ID: " + paymentRequest.getStudentId()));

        User recebidoPor = userRepository.findById(paymentRequest.getRecebidoPorId())
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado com ID: " + paymentRequest.getRecebidoPorId()));

        // Converter String para Enum
        TipoCurso tipoCurso = convertStringToTipoCurso(paymentRequest.getTipoCurso());

        // Criar pagamento
        Payment payment = new Payment();
        payment.setStudent(student);
        payment.setRecebidoPor(recebidoPor);
        payment.setChaveEntregue(paymentRequest.getChaveEntregue() != null ? paymentRequest.getChaveEntregue() : false);
        payment.setDataPagamento(paymentRequest.getDataPagamento() != null ? paymentRequest.getDataPagamento() : LocalDateTime.now());
        payment.setDescricao(paymentRequest.getDescricao());
        payment.setPagamentoConfirmado(paymentRequest.getPagamentoConfirmado() != null ? paymentRequest.getPagamentoConfirmado() : false);
        payment.setTipoCurso(tipoCurso);
        payment.setValor(paymentRequest.getValor());

        return paymentRepository.save(payment);
    }

    @Override
    public Payment updatePayment(Integer id, PaymentRequest paymentRequest) {
        Payment payment = getPaymentById(id);

        // Atualizar campos básicos
        if (paymentRequest.getChaveEntregue() != null) {
            payment.setChaveEntregue(paymentRequest.getChaveEntregue());
        }
        if (paymentRequest.getDataPagamento() != null) {
            payment.setDataPagamento(paymentRequest.getDataPagamento());
        }
        if (paymentRequest.getDescricao() != null) {
            payment.setDescricao(paymentRequest.getDescricao());
        }
        if (paymentRequest.getPagamentoConfirmado() != null) {
            payment.setPagamentoConfirmado(paymentRequest.getPagamentoConfirmado());
        }
        if (paymentRequest.getTipoCurso() != null) {
            payment.setTipoCurso(convertStringToTipoCurso(paymentRequest.getTipoCurso()));
        }
        if (paymentRequest.getValor() != null && paymentRequest.getValor() > 0) {
            payment.setValor(paymentRequest.getValor());
        }

        // Atualizar relacionamentos se fornecidos
        if (paymentRequest.getStudentId() != null) {
            Student student = studentRepository.findById(paymentRequest.getStudentId())
                    .orElseThrow(() -> new RuntimeException("Estudante não encontrado com ID: " + paymentRequest.getStudentId()));
            payment.setStudent(student);
        }

        if (paymentRequest.getRecebidoPorId() != null) {
            User recebidoPor = userRepository.findById(paymentRequest.getRecebidoPorId())
                    .orElseThrow(() -> new RuntimeException("Usuário não encontrado com ID: " + paymentRequest.getRecebidoPorId()));
            payment.setRecebidoPor(recebidoPor);
        }

        return paymentRepository.save(payment);
    }

    @Override
    public Payment confirmPayment(Integer id) {
        Payment payment = getPaymentById(id);
        payment.setPagamentoConfirmado(true);
        return paymentRepository.save(payment);
    }

    @Override
    public boolean deletePayment(Integer id) {
        if (paymentRepository.existsById(id)) {
            paymentRepository.deleteById(id);
            return true;
        }
        return false;
    }

    @Override
    public List<Payment> getPaymentsByStudentId(Integer studentId) {
        return paymentRepository.findByStudentId(studentId);
    }

    @Override
    public List<Payment> getPaymentsByStatus(Boolean status) {
        return paymentRepository.findByPagamentoConfirmado(status);
    }

    @Override
    public List<Payment> getPaymentsByReceivedBy(Integer userId) {
        return paymentRepository.findByRecebidoPorId(userId);
    }

    @Override
    public List<Payment> getPaymentsByChaveEntregue(Boolean chaveEntregue) {
        return paymentRepository.findByChaveEntregue(chaveEntregue);
    }

    @Override
    public List<Payment> getPaymentsByTipoCurso(TipoCurso tipoCurso) {
        return paymentRepository.findByTipoCurso(tipoCurso);
    }


    // Métodos privados auxiliares
    private void validatePaymentRequest(PaymentRequest paymentRequest) {
        if (paymentRequest.getStudentId() == null) {
            throw new RuntimeException("ID do estudante é obrigatório");
        }
        if (paymentRequest.getRecebidoPorId() == null) {
            throw new RuntimeException("ID do usuário que recebeu é obrigatório");
        }
        if (paymentRequest.getValor() == null || paymentRequest.getValor() <= 0) {
            throw new RuntimeException("Valor do pagamento é obrigatório e deve ser maior que zero");
        }
        if (paymentRequest.getTipoCurso() == null || paymentRequest.getTipoCurso().trim().isEmpty()) {
            throw new RuntimeException("Tipo de curso é obrigatório");
        }
    }

    private TipoCurso convertStringToTipoCurso(String tipoCursoStr) {
        try {
            return TipoCurso.valueOf(tipoCursoStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Tipo de curso inválido: " + tipoCursoStr +
                    ". Valores válidos: " + java.util.Arrays.toString(TipoCurso.values()));
        }
    }
}