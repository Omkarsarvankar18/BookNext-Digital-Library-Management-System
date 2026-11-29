package com.library.digital_library_management_system.dto;

import com.library.digital_library_management_system.enums.UserRole;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserResponseDTO {

	private Long id;
	private String name;
	private String email;
	private UserRole role;

}
