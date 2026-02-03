package com.cencal.sigac.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PaymentRequest {
    private Integer studentId;
    private Integer recebidoPorId;
    private Boolean chaveEntregue;
    private LocalDateTime dataPagamento;
    private String descricao;
    private Boolean pagamentoConfirmado;
    private String tipoCurso;
    private Double valor;
}