
package com.adek.ems.security;

import com.adek.ems.dto.LoginRequest;
import com.adek.ems.dto.LoginResponse;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

        private final AuthenticationManager authenticationManager;
        private final JwtService jwtService;

        public AuthService(
                        AuthenticationManager authenticationManager,
                        JwtService jwtService) {
                this.authenticationManager = authenticationManager;
                this.jwtService = jwtService;
        }

        public LoginResponse login(LoginRequest request) {

                // Authenticate the user and retrieve authentication details
                var authentication = authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(
                                                request.getUsername(),
                                                request.getPassword()));

                // Get the user's role from Spring Security authorities
                String role = authentication.getAuthorities()
                                .stream()
                                .findFirst()
                                .orElseThrow(() -> new IllegalStateException("User role not found"))
                                .getAuthority()
                                .replace("ROLE_", "");

                // Generate JWT containing username and role
                String token = jwtService.generateToken(
                                authentication.getName(),
                                role);

                return new LoginResponse(
                                token,
                                authentication.getName(),
                                "Login berhasil");
        }
}
