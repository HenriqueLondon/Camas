package com.cencal.sigac.config;

import com.cencal.sigac.security.UserDetailsServiceImpl;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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

    private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserDetailsServiceImpl userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String requestPath = request.getServletPath();
        log.debug("JWT FILTER - Request path: {}", requestPath);

        // IGNORAR ENDPOINTS PUBLICOS
        if (isPublicEndpoint(requestPath)) {
            log.debug("JWT FILTER - Ignorando endpoint publico: {}", requestPath);
            filterChain.doFilter(request, response);
            return;
        }

        // Extrair header Authorization
        final String authorizationHeader = request.getHeader("Authorization");

        String username = null;
        String jwt = null;

        // Verificar se header existe e comeca com "Bearer "
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            jwt = authorizationHeader.substring(7);
            try {
                username = jwtUtil.extractUsername(jwt);
                log.debug("JWT FILTER - Username extraido: {}", username);
            } catch (Exception e) {
                log.error("JWT FILTER - Token invalido: {}", e.getMessage());
            }
        } else {
            log.debug("JWT FILTER - Sem token Authorization header");
        }

        // Validar token e autenticar usuario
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
                    log.info("JWT FILTER - Usuario autenticado: {}", username);
                }
            } catch (Exception e) {
                log.error("JWT FILTER - Erro ao autenticar: {}", e.getMessage());
            }
        } else if (!isPublicEndpoint(requestPath)) {
            log.warn("JWT FILTER - Endpoint protegido sem autenticacao: {}", requestPath);
        }

        filterChain.doFilter(request, response);
    }

    // Metodo para identificar endpoints publicos (que NAO precisam de JWT)
    private boolean isPublicEndpoint(String path) {
        return path.startsWith("/api/auth") ||
                path.equals("/") ||
                path.startsWith("/static/") ||
                path.startsWith("/assets/") ||
                path.endsWith(".js") ||
                path.endsWith(".css") ||
                path.endsWith(".ico") ||
                path.endsWith(".png") ||
                path.equals("/index.html");
    }
}
