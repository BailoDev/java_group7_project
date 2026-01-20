package com.student.management.api.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
                http
                                .csrf(csrf -> csrf.disable())
                                .authorizeHttpRequests(auth -> auth
                                                // Allow static resources and frontend
                                                .requestMatchers("/", "/index.html", "/css/**", "/js/**", "/images/**")
                                                .permitAll()
                                                // Allow public API endpoints
                                                .requestMatchers("/api/public/**").permitAll()
                                                // Allow H2 console for development
                                                .requestMatchers("/h2-console/**").permitAll()
                                                // Protect API endpoints
                                                .requestMatchers("/api/**").authenticated()
                                                .anyRequest().permitAll())
                                .httpBasic(httpBasic -> {
                                }) // Basic authentication
                                .headers(headers -> headers
                                                .frameOptions(frame -> frame.sameOrigin()));

                return http.build();
        }
}