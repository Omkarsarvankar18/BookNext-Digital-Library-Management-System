package com.library.digital_library_management_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.library.digital_library_management_system.entity.Book;

public interface BookRepository extends JpaRepository<Book, Long> {
	
	//find book by title 
	List<Book> findByTitleContainingIgnoreCase(String title);
	
	//find book by category
	 List<Book> findByCategoryIgnoreCase(String category);

}
