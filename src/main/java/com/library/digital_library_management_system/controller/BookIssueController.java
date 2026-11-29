
package com.library.digital_library_management_system.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.library.digital_library_management_system.dto.IssueResponse;
import com.library.digital_library_management_system.service.BookIssueService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/issues")
public class BookIssueController {

    private final BookIssueService bookIssueService;

    // Issue book to user
    @PostMapping("/issue")
    public ResponseEntity<IssueResponse> issueBook(
            @RequestParam(required = false) Long userId,
            @RequestParam Long bookId,
            Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));

        IssueResponse issuedBook = bookIssueService.issueBook(
                userId, bookId, authentication.getName(), isAdmin);

        return ResponseEntity.ok(issuedBook);
    }

    // Get all issued books - Admin only
    @GetMapping
    public ResponseEntity<List<IssueResponse>> getAllIssuedBooks(
            Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));

        if (!isAdmin) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Only admins can view all issued books");
        }

        List<IssueResponse> issuedBooks =
                bookIssueService.getAllIssuedBooks();

        return ResponseEntity.ok(issuedBooks);
    }

    // Get books issued by a particular user
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<IssueResponse>> getIssuedBookByUser(
            @PathVariable Long userId,
            Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));

        List<IssueResponse> books = bookIssueService.getBooksByUser(
                userId, authentication.getName(), isAdmin);

        return ResponseEntity.ok(books);
    }

    // Return a book
    @PutMapping("/return/{issueId}")
    public ResponseEntity<IssueResponse> returnBook(
            @PathVariable Long issueId,
            Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));

        IssueResponse returnedBook = bookIssueService.returnBook(
                issueId, authentication.getName(), isAdmin);

        return ResponseEntity.ok(returnedBook);
    }
}
