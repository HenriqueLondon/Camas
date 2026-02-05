package com.cencal.sigac.controller;

import com.cencal.sigac.dto.PaymentRequest;
import com.cencal.sigac.entity.Payment;
import com.cencal.sigac.enums.TipoCurso;
import com.cencal.sigac.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO','CONTABILIDADE')")
    public ResponseEntity<List<Payment>> getAllPayments() {
        List<Payment> payments = paymentService.getAllPayments();
        return ResponseEntity.ok(payments);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO','CONTABILIDADE')")
    public ResponseEntity<Payment> getPaymentById(@PathVariable Integer id) {
        Payment payment = paymentService.getPaymentById(id);
        return payment != null ?
                ResponseEntity.ok(payment) :
                ResponseEntity.notFound().build();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO')")
    public ResponseEntity<?> createPayment(@RequestBody PaymentRequest paymentRequest) {
        try {
            if (paymentRequest == null ||
                    paymentRequest.getStudentId() == null ||
                    paymentRequest.getRecebidoPorId() == null) {
                return ResponseEntity.badRequest().body("StudentId e RecebidoPorId sao obrigatorios");
            }

            Payment createdPayment = paymentService.createPayment(paymentRequest);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdPayment);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erro ao criar pagamento: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO')")
    public ResponseEntity<?> updatePayment(@PathVariable Integer id, @RequestBody PaymentRequest paymentRequest) {
        try {
            Payment updatedPayment = paymentService.updatePayment(id, paymentRequest);
            return updatedPayment != null ?
                    ResponseEntity.ok(updatedPayment) :
                    ResponseEntity.notFound().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erro ao atualizar pagamento: " + e.getMessage());
        }
    }

    @PostMapping("/{id}/confirm")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO')")
    public ResponseEntity<?> confirmPayment(@PathVariable Integer id) {
        try {
            Payment confirmedPayment = paymentService.confirmPayment(id);
            return confirmedPayment != null ?
                    ResponseEntity.ok(confirmedPayment) :
                    ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erro ao confirmar pagamento: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deletePayment(@PathVariable Integer id) {
        try {
            boolean deleted = paymentService.deletePayment(id);
            return deleted ?
                    ResponseEntity.noContent().build() :
                    ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erro ao deletar pagamento: " + e.getMessage());
        }
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO','CONTABILIDADE')")
    public ResponseEntity<List<Payment>> getPaymentsByStudent(@PathVariable Integer studentId) {
        List<Payment> payments = paymentService.getPaymentsByStudentId(studentId);
        return ResponseEntity.ok(payments);
    }

    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO','CONTABILIDADE')")
    public ResponseEntity<List<Payment>> getPaymentsByStatus(@PathVariable Boolean status) {
        List<Payment> payments = paymentService.getPaymentsByStatus(status);
        return ResponseEntity.ok(payments);
    }

    @GetMapping("/received-by/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO','CONTABILIDADE')")
    public ResponseEntity<List<Payment>> getPaymentsByReceivedBy(@PathVariable Integer userId) {
        List<Payment> payments = paymentService.getPaymentsByReceivedBy(userId);
        return ResponseEntity.ok(payments);
    }

    @GetMapping("/chave-entregue/{chaveEntregue}")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO','CONTABILIDADE')")
    public ResponseEntity<List<Payment>> getPaymentsByChaveEntregue(@PathVariable Boolean chaveEntregue) {
        List<Payment> payments = paymentService.getPaymentsByChaveEntregue(chaveEntregue);
        return ResponseEntity.ok(payments);
    }

    @GetMapping("/health")
    public ResponseEntity<String> healthCheck() {
        return ResponseEntity.ok("Payment Controller esta funcionando!");
    }

    /**
     * GET - Listar todos os tipos de curso disponiveis
     * GET http://localhost:8080/api/payments/tipos-curso
     */
    @GetMapping("/tipos-curso")
    public ResponseEntity<?> getTiposCurso() {
        try {
            List<String> tipos = Arrays.stream(TipoCurso.values())
                    .map(Enum::name)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(tipos);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erro ao obter tipos de curso: " + e.getMessage());
        }
    }

    /**
     * GET - Filtrar pagamentos por tipo de curso
     * GET http://localhost:8080/api/payments/course-type/{tipoCurso}
     */
    @GetMapping("/course-type/{tipoCurso}")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO','CONTABILIDADE')")
    public ResponseEntity<?> getPaymentsByCourseType(@PathVariable String tipoCurso) {
        try {
            // Converter string para enum
            TipoCurso tipoCursoEnum;
            try {
                tipoCursoEnum = TipoCurso.valueOf(tipoCurso.toUpperCase());
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest()
                        .body("Tipo de curso invalido: " + tipoCurso +
                                ". Valores validos: " + Arrays.toString(TipoCurso.values()));
            }

            List<Payment> payments = paymentService.getPaymentsByTipoCurso(tipoCursoEnum);
            return ResponseEntity.ok(payments);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erro ao buscar pagamentos por tipo de curso: " + e.getMessage());
        }
    }
}
