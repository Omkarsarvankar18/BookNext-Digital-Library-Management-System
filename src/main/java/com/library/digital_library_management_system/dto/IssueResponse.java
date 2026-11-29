package com.library.digital_library_management_system.dto;


import java.time.LocalDate;

import com.library.digital_library_management_system.enums.IssueStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class IssueResponse {

    private Long issueId;

    private String userName;

    private String bookTitle;

    private LocalDate issueDate;

    private LocalDate dueDate;

    private LocalDate returnDate;

    private IssueStatus status;
}
