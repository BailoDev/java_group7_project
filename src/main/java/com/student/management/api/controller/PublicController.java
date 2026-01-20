package com.student.management.api.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    @GetMapping("/hello")
    public String hello() {
        return "Hello from Student Management API! No authentication required.";
    }

    @GetMapping("/health")
    public String health() {
        return "API is running!";
    }
}