
package com.library.digital_library_management_system.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.library.digital_library_management_system.dto.IssueResponse;
import com.library.digital_library_management_system.entity.Book;
import com.library.digital_library_management_system.entity.BookIssue;
import com.library.digital_library_management_system.entity.User;
import com.library.digital_library_management_system.enums.IssueStatus;
import com.library.digital_library_management_system.exception.ResourceNotFound;
import com.library.digital_library_management_system.repository.BookIssueRepository;
import com.library.digital_library_management_system.repository.BookRepository;
import com.library.digital_library_management_system.repository.UserRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BookIssueService {

    private final BookIssueRepository bookIssueRepository;
    private final ModelMapper modelMapper;
    private final UserRepository userRepository;
    private final BookRepository bookRepository;

    // Issue book to user
    @Transactional
    public IssueResponse issueBook(
            Long userId, Long bookId, String requesterEmail, boolean isAdmin) {

        User user;

        if (isAdmin) {
            if (userId == null) {
                throw new IllegalArgumentException(
                        "Admin must provide a user ID");
            }

            user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFound(
                            "User with " + userId + " Not Found"));
        } else {
            user = userRepository.findByEmail(requesterEmail)
                    .orElseThrow(() -> new ResourceNotFound(
                            "User with email " + requesterEmail + " Not Found"));
        }

        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResourceNotFound(
                        "Book with " + bookId + " Not Found"));

        if (book.getAvailableQuantity() <= 0) {
            throw new IllegalArgumentException("Book is not available");
        }

        BookIssue bookIssue = new BookIssue();
        bookIssue.setUser(user);
        bookIssue.setBook(book);
        bookIssue.setIssueDate(LocalDate.now());
        bookIssue.setDueDate(LocalDate.now().plusDays(14));
        bookIssue.setStatus(IssueStatus.ISSUED);

        book.setAvailableQuantity(book.getAvailableQuantity() - 1);

        bookRepository.save(book);

        BookIssue savedBookIssued = bookIssueRepository.save(bookIssue);

        return convertToDTO(savedBookIssued);
    }

    // Get all issued books - Admin only
    public List<IssueResponse> getAllIssuedBooks() {

        List<BookIssue> bookIssues = bookIssueRepository.findAll();

        List<IssueResponse> issueResponses = new ArrayList<>();

        for (BookIssue books : bookIssues) {
            issueResponses.add(convertToDTO(books));
        }

        return issueResponses;
    }

    // Get books issued by a particular user
    public List<IssueResponse> getBooksByUser(
            Long userId, String requesterEmail, boolean isAdmin) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFound(
                        "User with " + userId + " Not Found"));

        if (!isAdmin && !user.getEmail().equals(requesterEmail)) {
            throw new AccessDeniedException(
                    "You are not allowed to view another user's issued books");
        }

        List<BookIssue> bookIssues = bookIssueRepository.findByUser(user);

        List<IssueResponse> issueResponses = new ArrayList<>();

        for (BookIssue books : bookIssues) {
            issueResponses.add(convertToDTO(books));
        }

        return issueResponses;
    }

    // Return a book
    @Transactional
    public IssueResponse returnBook(
            Long issueId, String requesterEmail, boolean isAdmin) {

        BookIssue bookIssue = bookIssueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFound(
                        "IssueId with " + issueId + " Not Found"));

        if (!isAdmin &&
                !bookIssue.getUser().getEmail().equals(requesterEmail)) {
            throw new AccessDeniedException(
                    "You are not allowed to return another user's book");
        }

        if (bookIssue.getStatus() == IssueStatus.RETURNED) {
            throw new IllegalArgumentException("Book is already returned");
        }

        Book book = bookIssue.getBook();

        bookIssue.setReturnDate(LocalDate.now());
        bookIssue.setStatus(IssueStatus.RETURNED);

        book.setAvailableQuantity(book.getAvailableQuantity() + 1);

        bookRepository.save(book);

        BookIssue updatedIssue = bookIssueRepository.save(bookIssue);

        return convertToDTO(updatedIssue);
    }

    // Convert BookIssue entity to IssueResponse DTO
    private IssueResponse convertToDTO(BookIssue bookIssue) {

        IssueResponse issueResponse =
                modelMapper.map(bookIssue, IssueResponse.class);

        issueResponse.setUserName(bookIssue.getUser().getName());
        issueResponse.setBookTitle(bookIssue.getBook().getTitle());

        return issueResponse;
    }
}
