@echo off
pause
chcp 65001 > nul
title CONFIGURAR SPRING BOOT PARA REACT
echo =
echo    CONFIGURANDO BACKEND PARA INTEGRAR COM REACT
echo =
echo.
pause

REM Verificar se estamos no projeto certo
echo Verificando estrutura do projeto...
if not exist "pom.xml" (
    echo ERRO: Nao encontrei pom.xml nesta pasta!
    echo Coloque este arquivo na pasta do seu projeto Spring Boot.
    pause
    exit /b 1
)

echo.
echo Projeto Spring Boot detectado!
echo.

echo 1. Criando configuracao CORS para React...
if not exist "src\main\java\com\cencal\sigac\config" mkdir "src\main\java\com\cencal\sigac\config"

echo package com.cencal.sigac.config; > cors_temp.txt
echo. >> cors_temp.txt
echo import org.springframework.context.annotation.Bean; >> cors_temp.txt
echo import org.springframework.context.annotation.Configuration; >> cors_temp.txt
echo import org.springframework.web.servlet.config.annotation.CorsRegistry; >> cors_temp.txt
echo import org.springframework.web.servlet.config.annotation.WebMvcConfigurer; >> cors_temp.txt
echo. >> cors_temp.txt
echo @Configuration >> cors_temp.txt
echo public class CorsConfig { >> cors_temp.txt
echo. >> cors_temp.txt
echo     @Bean >> cors_temp.txt
echo     public WebMvcConfigurer corsConfigurer() { >> cors_temp.txt
echo         return new WebMvcConfigurer() { >> cors_temp.txt
echo             @Override >> cors_temp.txt
echo             public void addCorsMappings(CorsRegistry registry) { >> cors_temp.txt
echo                 registry.addMapping("/api/**") >> cors_temp.txt
echo                     .allowedOrigins("http://localhost:3000") >> cors_temp.txt
echo                     .allowedOrigins("http://localhost:5173") >> cors_temp.txt
echo                     .allowedMethods("*") >> cors_temp.txt
echo                     .allowedHeaders("*") >> cors_temp.txt
echo                     .allowCredentials(true); >> cors_temp.txt
echo             } >> cors_temp.txt
echo         }; >> cors_temp.txt
echo     } >> cors_temp.txt
echo } >> cors_temp.txt

move cors_temp.txt "src\main\java\com\cencal\sigac\config\CorsConfig.java"
echo [OK] CorsConfig.java criado

echo.
echo 2. Criando controller de API...
if not exist "src\main\java\com\cencal\sigac\controller" mkdir "src\main\java\com\cencal\sigac\controller"

echo package com.cencal.sigac.controller; > api_temp.txt
echo. >> api_temp.txt
echo import org.springframework.web.bind.annotation.*; >> api_temp.txt
echo. >> api_temp.txt
echo @RestController >> api_temp.txt
echo @RequestMapping("/api") >> api_temp.txt
echo public class ApiController { >> api_temp.txt
echo. >> api_temp.txt
echo     @GetMapping("/test") >> api_temp.txt
echo     public String test() { >> api_temp.txt
echo         return "API funcionando com React!"; >> api_temp.txt
echo     } >> api_temp.txt
echo. >> api_temp.txt
echo     @PostMapping("/login") >> api_temp.txt
echo     public String login(@RequestBody LoginRequest request) { >> api_temp.txt
echo         // Implementar depois >> api_temp.txt
echo         return "Login endpoint"; >> api_temp.txt
echo     } >> api_temp.txt
echo } >> api_temp.txt

move api_temp.txt "src\main\java\com\cencal\sigac\controller\ApiController.java"
echo [OK] ApiController.java criado

echo.
echo 3. Criando DTO para login...
if not exist "src\main\java\com\cencal\sigac\dto" mkdir "src\main\java\com\cencal\sigac\dto"

echo package com.cencal.sigac.dto; > dto_temp.txt
echo. >> dto_temp.txt
echo public class LoginRequest { >> dto_temp.txt
echo     private String username; >> dto_temp.txt
echo     private String password; >> dto_temp.txt
echo. >> dto_temp.txt
echo     // Getters e Setters >> dto_temp.txt
echo     public String getUsername() { return username; } >> dto_temp.txt
echo     public void setUsername(String username) { this.username = username; } >> dto_temp.txt
echo     public String getPassword() { return password; } >> dto_temp.txt
echo     public void setPassword(String password) { this.password = password; } >> dto_temp.txt
echo } >> dto_temp.txt

move dto_temp.txt "src\main\java\com\cencal\sigac\dto\LoginRequest.java"
echo [OK] LoginRequest.java criado

echo.
echo 4. Atualizando application.yml...
if exist "src\main\resources\application.yml" (
    echo. >> src\main\resources\application.yml
    echo # Configuracao para React >> src\main\resources\application.yml
    echo cors: >> src\main\resources\application.yml
    echo   allowed-origins: http://localhost:3000,http://localhost:5173 >> src\main\resources\application.yml
    echo [OK] application.yml atualizado
) else (
    echo spring: > src\main\resources\application.yml
    echo   datasource: >> src\main\resources\application.yml
    echo     url: jdbc:mysql://localhost:3306/sigac_db >> src\main\resources\application.yml
    echo     username: root >> src\main\resources\application.yml
    echo     password: root >> src\main\resources\application.yml
    echo server: >> src\main\resources\application.yml
    echo   port: 8080 >> src\main\resources\application.yml
    echo [OK] application.yml criado
)

echo.
echo =
echo CONFIGURACAO COMPLETA!
echo =
echo.
echo Seu Spring Boot agora esta configurado para React!
echo.
echo Endpoints criados:
echo - GET  http://localhost:8080/api/test
echo - POST http://localhost:8080/api/login
echo.
echo Para testar no React:
echo.
echo 1. No seu projeto React, instale axios:
echo    npm install axios
echo.
echo 2. Crie um arquivo api.js:
echo.
echo    import axios from 'axios';
echo.
echo    const api = axios.create({
echo      baseURL: 'http://localhost:8080/api'
echo    });
echo.
echo    export default api;
echo.
echo 3. Teste a conexao:
echo.
echo    import api from './api';
echo.
echo    api.get('/test')
echo      .then(response => console.log(response.data))
echo      .catch(error => console.error(error));
echo.
echo Pronto! Agora seu React pode comunicar com o Spring Boot.
echo.
pause