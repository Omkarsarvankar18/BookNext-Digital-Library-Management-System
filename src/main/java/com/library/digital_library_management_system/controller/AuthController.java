package com.library.digital_library_management_system.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.library.digital_library_management_system.dto.AuthResponseDTO;
import com.library.digital_library_management_system.dto.LoginRequest;
import com.library.digital_library_management_system.service.AuthService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    // Login user
    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> loginUser(
            @Valid @RequestBody LoginRequest loginRequest) {

        AuthResponseDTO response =
                authService.loginUser(loginRequest);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }
}
