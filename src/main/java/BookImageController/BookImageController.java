package BookImageController;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/books")
public class BookImageController {

    private static final Set<String> ALLOWED_TYPES =
            Set.of("image/jpeg", "image/png", "image/webp");

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    @PostMapping(
        value = "/cover-upload",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Map<String, String>> uploadCover(
            @RequestParam("file") MultipartFile file) {

        try {
            if (file == null || file.isEmpty()) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Please select an image"
                );
            }

            if (file.getSize() > MAX_FILE_SIZE) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Image must be 5 MB or smaller"
                );
            }

            if (!ALLOWED_TYPES.contains(file.getContentType())) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only JPG, PNG and WEBP images are allowed"
                );
            }

            String extension = switch (file.getContentType()) {
                case "image/jpeg" -> ".jpg";
                case "image/png" -> ".png";
                case "image/webp" -> ".webp";
                default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Unsupported image format"
                );
            };

            Path uploadDirectory = Paths.get("uploads", "books")
                    .toAbsolutePath().normalize();

            Files.createDirectories(uploadDirectory);

            String fileName = UUID.randomUUID() + extension;

            Path destination = uploadDirectory.resolve(fileName).normalize();

            if (!destination.startsWith(uploadDirectory)) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid file name"
                );
            }

            file.transferTo(destination);

            String imageUrl = "/uploads/books/" + fileName;

            return ResponseEntity.ok(Map.of(
                "coverImageUrl", imageUrl,
                "message", "Book cover uploaded successfully"
            ));

        } catch (IOException exception) {
            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Unable to upload book cover",
                exception
            );
        }
    }
}

