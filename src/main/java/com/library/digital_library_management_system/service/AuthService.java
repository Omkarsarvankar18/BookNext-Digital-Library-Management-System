package com.library.digital_library_management_system.service;

import org.modelmapper.ModelMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.library.digital_library_management_system.dto.AuthResponseDTO;
import com.library.digital_library_management_system.dto.LoginRequest;
import com.library.digital_library_management_system.entity.User;
import com.library.digital_library_management_system.repository.UserRepository;
import com.library.digital_library_management_system.security.JWTService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ModelMapper modelMapper;
    private final JWTService jwtService;

    // Login user
    public AuthResponseDTO loginUser(LoginRequest loginRequest) {

        // Find user by email
        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid email or password"
                ));

        // Verify password
        if (!passwordEncoder.matches(
                loginRequest.getPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "Invalid email or password"
            );
        }

        // Generate JWT token
        String token = jwtService.generateToken(user.getEmail());

        // Convert user entity into response DTO
        AuthResponseDTO response =
                modelMapper.map(user, AuthResponseDTO.class);

        // Set JWT token details
        response.setToken(token);
        response.setTokenType("Bearer");

        return response;
    }
}

