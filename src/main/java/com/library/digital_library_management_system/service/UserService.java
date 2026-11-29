package com.library.digital_library_management_system.service;

import java.util.ArrayList;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.library.digital_library_management_system.dto.RegisterRequest;
import com.library.digital_library_management_system.dto.UserResponseDTO;
import com.library.digital_library_management_system.entity.User;
import com.library.digital_library_management_system.enums.UserRole;
import com.library.digital_library_management_system.exception.ResourceNotFound;
import com.library.digital_library_management_system.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {

	private final UserRepository userRepository;
	private final ModelMapper modelMapper;
	private final PasswordEncoder passwordEncoder;
	
	//register the user
	public UserResponseDTO registerUser(RegisterRequest registerRequest) {
		
		if (userRepository.findByEmail(registerRequest.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email is already registered");
        }
		
	User user =	modelMapper.map(registerRequest, User.class);
	user.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
	user.setRole(UserRole.USER);
	   User savedUser = userRepository.save(user);
	   
	   return modelMapper.map(savedUser,UserResponseDTO.class);
	}
	
	//get all users
	public List<UserResponseDTO> getAllUser(){
	List<User> users = userRepository.findAll();		
	
	List<UserResponseDTO> userResponseDTOs = new ArrayList<>();
	
	for(User user:users) {
		userResponseDTOs.add(modelMapper.map(user, UserResponseDTO.class));
	}
	return userResponseDTOs;
	}
	//find user by id
	public UserResponseDTO getuserById(Long id) {
		User user = userRepository.findById(id).orElseThrow(()-> new ResourceNotFound("User with "+ id +" Not Found"));
		return modelMapper.map(user, UserResponseDTO.class);
	}
	
	//find user by email
	public UserResponseDTO getUserByEmail(String email) {
		userRepository.findByEmail(email).orElseThrow(()-> new ResourceNotFound("User with "+email+" Not Found"));
		
		return modelMapper.map(email, UserResponseDTO.class);
	}
	
	
}
