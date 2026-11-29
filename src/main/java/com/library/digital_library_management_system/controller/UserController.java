package com.library.digital_library_management_system.controller;


import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.library.digital_library_management_system.dto.RegisterRequest;
import com.library.digital_library_management_system.dto.UserResponseDTO;
import com.library.digital_library_management_system.service.UserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/users")
public class UserController {
	private final UserService userService;
	
	//register the user
	@PostMapping("/register")
	public ResponseEntity<UserResponseDTO> registerUser(@Valid @RequestBody RegisterRequest registerRequest){
		UserResponseDTO user = userService.registerUser(registerRequest);
		return new ResponseEntity<>(user,HttpStatus.CREATED);
	}
	//get all users
	@GetMapping
	public ResponseEntity<List<UserResponseDTO>> getAllUsers(){
	List<UserResponseDTO> users =	userService.getAllUser();
	return ResponseEntity.ok(users);
	}
    // find user by id
	@PostMapping("/{id}")
	public ResponseEntity<UserResponseDTO> getUserById(@PathVariable Long id){
	UserResponseDTO user =	userService.getuserById(id);
	return ResponseEntity.ok(user);
	}
	//find user by email
	@GetMapping("/search")
	public ResponseEntity<UserResponseDTO> getUserByEmail(@RequestParam String email){
		UserResponseDTO user = userService.getUserByEmail(email);
		return ResponseEntity.ok(user);
	}
}
