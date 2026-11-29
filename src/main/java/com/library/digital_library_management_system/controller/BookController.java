package com.library.digital_library_management_system.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.library.digital_library_management_system.dto.BookRequest;
import com.library.digital_library_management_system.dto.BookResponseDTO;
import com.library.digital_library_management_system.service.BookService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
public class BookController {
	
	private final BookService bookService;
	
	//add new Book
	@PostMapping
	public ResponseEntity<BookResponseDTO> addBook(@Valid @RequestBody BookRequest bookRequest){
		BookResponseDTO response = bookService.addBook(bookRequest);
		return new ResponseEntity<>(response,HttpStatus.CREATED);
	}
	
	//get all Books
	@GetMapping
	public ResponseEntity<List<BookResponseDTO>> getAllBooks(){
	List<BookResponseDTO> books =	bookService.getAllBooks();
	return ResponseEntity.ok(books);
	}
	
	//find book by id
	@GetMapping("/{id}")
	public ResponseEntity<BookResponseDTO> findBookById(@PathVariable Long id){
		BookResponseDTO books =  bookService.findBookById(id);
		return ResponseEntity.ok(books);
	}
	 // Search book by title
    @GetMapping("/search/title")
    public ResponseEntity<List<BookResponseDTO>> findBookByTitle(
            @RequestParam String title) {

        List<BookResponseDTO> books = bookService.findBookByTitle(title);

        return ResponseEntity.ok(books);
    }

    // Search book by category
    @GetMapping("/search/category")
    public ResponseEntity<List<BookResponseDTO>> findBookByCategory(
            @RequestParam String category) {

        List<BookResponseDTO> books = bookService.findBookByCategory(category);

        return ResponseEntity.ok(books);
    }

    // Update book
    @PutMapping("/{id}")
    public ResponseEntity<BookResponseDTO> updateBook(
            @PathVariable Long id,
            @Valid @RequestBody BookRequest bookRequest) {

        BookResponseDTO updatedBook =
                bookService.upadteBook(id, bookRequest);

        return ResponseEntity.ok(updatedBook);
    }

    // Delete book
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBook(@PathVariable Long id) {

        bookService.deleteBookById(id);

        return ResponseEntity.noContent().build();
    }
	

}
