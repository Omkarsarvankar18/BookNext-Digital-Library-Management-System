package com.library.digital_library_management_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.library.digital_library_management_system.entity.BookIssue;
import com.library.digital_library_management_system.entity.User;
import com.library.digital_library_management_system.enums.IssueStatus;

public interface BookIssueRepository extends JpaRepository<BookIssue, Long> {

	List<BookIssue> findByUser(User user);

	List<BookIssue> findByStatus(IssueStatus status);

}
