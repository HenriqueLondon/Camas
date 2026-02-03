package com.cencal.sigac.config;

import com.cencal.sigac.security.UserDetailsServiceImpl;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserDetailsServiceImpl userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String requestPath = request.getServletPath();
        System.out.println("🔵 JWT FILTER - Request path: " + requestPath);

        // 🔥 IGNORAR ENDPOINTS PÚBLICOS
        if (isPublicEndpoint(requestPath)) {
            System.out.println("🔵 JWT FILTER - Ignorando endpoint público: " + requestPath);
            filterChain.doFilter(request, response);
            return;
        }

        // Extrair header Authorization
        final String authorizationHeader = request.getHeader("Authorization");

        String username = null;
        String jwt = null;

        // Verificar se header existe e começa com "Bearer "
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            jwt = authorizationHeader.substring(7);
            try {
                username = jwtUtil.extractUsername(jwt);
                System.out.println("🔵 JWT FILTER - Username extraído: " + username);
            } catch (Exception e) {
                logger.error("Erro ao extrair username do token JWT", e);
                System.out.println("❌ JWT FILTER - Token inválido: " + e.getMessage());
            }
        } else {
            System.out.println("🔵 JWT FILTER - Sem token Authorization header");
        }

        // Validar token e autenticar usuário
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);

                if (jwtUtil.validateToken(jwt, userDetails)) {
                    UsernamePasswordAuthenticationToken authToken =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails,
                                    null,
                                    userDetails.getAuthorities()
                            );

                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                    System.out.println("✅ JWT FILTER - Usuário autenticado: " + username);
                }
            } catch (Exception e) {
                System.out.println("❌ JWT FILTER - Erro ao autenticar: " + e.getMessage());
            }
        } else if (!isPublicEndpoint(requestPath)) {
            System.out.println("⚠️ JWT FILTER - Endpoint protegido sem autenticação: " + requestPath);
        }

        filterChain.doFilter(request, response);
    }

    // 🔥 MÉTODO PARA IDENTIFICAR ENDPOINTS PÚBLICOS
    private boolean isPublicEndpoint(String path) {
        return path.startsWith("/api/auth") ||
                path.startsWith("/api/users/create") ||
                path.startsWith("/api/users/test") ||
                path.startsWith("/api/students/") ||  // 🔥 ESTA É A LINHA IMPORTANTE!
                path.equals("/") ||
                path.startsWith("/api/room/") ||      // 🔥 ADICIONE ESTA
                path.startsWith("/api/payment/") ||   // 🔥 ADICIONE ESTA
                path.startsWith("/static/") ||
                path.startsWith("/assets/") ||
                path.endsWith(".js") ||
                path.endsWith(".css") ||
                path.endsWith(".ico") ||
                path.endsWith(".png") ||
                path.equals("/index.html");
    }
}