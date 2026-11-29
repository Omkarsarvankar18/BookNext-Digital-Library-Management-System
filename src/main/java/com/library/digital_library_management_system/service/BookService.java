package com.library.digital_library_management_system.service;

import java.util.ArrayList;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import com.library.digital_library_management_system.dto.BookRequest;
import com.library.digital_library_management_system.dto.BookResponseDTO;
import com.library.digital_library_management_system.entity.Book;
import com.library.digital_library_management_system.exception.ResourceNotFound;
import com.library.digital_library_management_system.repository.BookRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BookService {

	private final BookRepository bookRepository;
	private final ModelMapper modelMapper;

	// add the book
	public BookResponseDTO addBook(BookRequest bookRequest) {
		Book book = modelMapper.map(bookRequest, Book.class);

		book.setAvailableQuantity(book.getQuantity());

		Book savedBook = bookRepository.save(book);

		return modelMapper.map(savedBook, BookResponseDTO.class);
	}

	// get all books
	public List<BookResponseDTO> getAllBooks() {
		List<Book> books = bookRepository.findAll();

		List<BookResponseDTO> bookResponseDTOs = new ArrayList<>();

		for (Book book : books) {
			bookResponseDTOs.add(modelMapper.map(book, BookResponseDTO.class));

		}
		return bookResponseDTOs;
	}

	// find book by ID
	public BookResponseDTO findBookById(Long id) {
		Book book = bookRepository.findById(id).orElseThrow(() -> new ResourceNotFound("Book with id " + id + " not found"));

		return modelMapper.map(book, BookResponseDTO.class);
	}

	// find book by title
	public List<BookResponseDTO> findBookByTitle(String title) {
		List<Book> books = bookRepository.findByTitleContainingIgnoreCase(title);
		List<BookResponseDTO> bookResponseDTOs = new ArrayList<>();

		for (Book book : books) {
			bookResponseDTOs.add(modelMapper.map(book, BookResponseDTO.class));
		}
		return bookResponseDTOs;
	}

	// find Book by category
	public List<BookResponseDTO> findBookByCategory(String category) {
		List<Book> books = bookRepository.findByCategoryIgnoreCase(category);
		List<BookResponseDTO> bookResponseDTOs = new ArrayList<>();

		for (Book book : books) {
			bookResponseDTOs.add(modelMapper.map(book, BookResponseDTO.class));
		}
		return bookResponseDTOs;
	}

	// update the book

	public BookResponseDTO upadteBook(Long id, BookRequest bookRequest) {
		Book book = bookRepository.findById(id).orElseThrow(() -> new ResourceNotFound("Book with " + id + " not found"));
		int issuedCopies = book.getQuantity() - book.getAvailableQuantity();
		if (bookRequest.getQuantity() < issuedCopies) {
			throw new IllegalArgumentException("Total quantity cannot be less than issued copies");
		}

		modelMapper.map(bookRequest, book);

		book.setAvailableQuantity(bookRequest.getQuantity() - issuedCopies);

		Book updatedBook = bookRepository.save(book);

		return modelMapper.map(updatedBook, BookResponseDTO.class);
	}
	
	//delete the Book
	
	public void deleteBookById(Long id) {
		Book book = bookRepository.findById(id).orElseThrow(()-> new ResourceNotFound("Book with "+id+" not found"));
		
		bookRepository.delete(book);
	}

}
