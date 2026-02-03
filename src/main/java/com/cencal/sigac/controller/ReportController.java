package com.cencal.sigac.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/report")
public class ReportController {
    @GetMapping("/report")
    public String test() {
        return "API funcionando com React!";
    }
}
