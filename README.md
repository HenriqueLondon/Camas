# 🏢 SIGAC – Sistema Integrado de Gestão de Alunos e Alojamento do CENCAL

![Spring Boot](https://img.shields.io/badge/Spring%20Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Laravel](https://img.shields.io/badge/Laravel-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)

## Links
### Teste App
- https://dorm-buddy-core.lovable.app/
### Projeto SIGAC
- https://github.com/users/HenriqueLondon/projects/5

## 📋 Sobre o Projeto

O **SIGAC** é um sistema web integrado desenvolvido para o **CENCAL**, destinado à gestão centralizada de:
- 👥 **Alunos** (registo, cursos, estadias)
- 🏠 **Alojamento** (quartos, camas, atribuições)
- 💰 **Faturação** (pagamentos, recibos, relatórios)
- 🧹 **Limpeza** (relatórios automáticos em PDF)
- 🔐 **Controlo de Acessos** (perfis de utilizador)

## 🎯 Objetivos

- Integrar processos administrativos e operacionais do CENCAL  
- Garantir segurança e rastreabilidade através de registos de auditoria  
- Oferecer uma interface intuitiva com perfis diferenciados  
- Automatizar a geração de relatórios e PDFs  

## 👥 Equipa

| Nome | Função | Área Principal |
|------|--------|----------------|
| **Paulo Silva** | Gestor de Projeto | Coordenação, Configuração, Apoio Geral |
| **Marco Nunes** | Programador Frontend | UI/UX, Layout, Responsividade |
| **Alexandre Silva** | Programador Frontend | Estilização, Componentes |
| **Katherine Silvestre** | Programadora Backend | Java/Spring Boot, Segurança |
| **Miguel Nicolau** | Programador Backend | API REST, Integração |
| **Afonso Quaresma** | Programador de Base de Dados | MySQL, Modelação, JPA |

## 🏗️ Arquitetura

### Backend
- **Java 17** com **Spring Boot 3.x**
- **Spring Security** + **JWT** para autenticação
- **Spring Data JPA** + **Hibernate** para persistência
- **API REST** documentada com **Swagger/OpenAPI**

### Frontend
- **PHP 8.x** com **Laravel 10.x**
- **Blade Templates** para vistas
- **Bootstrap 5** / **Tailwind CSS** para UI
- **JavaScript** (AJAX) para comunicação assíncrona

### Base de Dados
- **MySQL 8.x** (relacional)
- Modelo normalizado com integridade referencial
- Índices otimizados para pesquisas frequentes

## 📁 Estrutura do Repositório

dormitory-companion/
- ├── backend/ # Aplicação Spring Boot
- │ ├── src/main/java/com/cencal/sigac/
- │ ├── pom.xml
- │ └── src/main/resources/application.properties
- ├── frontend/ # Aplicação Laravel
- │ ├── app/
- │ ├── resources/views/
- │ ├── routes/
- │ └── composer.json
- ├── database/ # Scripts SQL e modelação
- │ ├── schema.sql
- │ └── migrations/
- │   └── erd/
- ├── docs/ # Documentação técnica
- ├── requisitos/
- ├── diagramas/
- ├── api/
- └── README.md # Este ficheiro
