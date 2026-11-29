package com.library.digital_library_management_system.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.library.digital_library_management_system.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {
	
	//find user by email
	Optional<User> findByEmail(String email);

}
