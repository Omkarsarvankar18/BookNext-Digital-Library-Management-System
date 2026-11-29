package com.library.digital_library_management_system.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "books")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Book {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false)
	private String title;

	private String author;

	private String category;

	private String isbn;

	private int quantity;

	private int availableQuantity;
	
	@Column(name = "cover_image_url", length = 500)
	private String coverImageUrl;

	public String getCoverImageUrl() {
	    return coverImageUrl;
	}

	public void setCoverImageUrl(String coverImageUrl) {
	    this.coverImageUrl = coverImageUrl;
	}

}
