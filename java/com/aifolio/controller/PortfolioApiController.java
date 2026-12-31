package com.aifolio.controller;

import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.aifolio.model.*;
import com.aifolio.service.PortfolioService;

@RestController
public class PortfolioApiController {
	private static final Set<String> ALLOWED_EXTENSIONS = Set.of(".png", ".jpg", ".jpeg", ".webp", ".gif");
	private final PortfolioService service;

	@Value("${app.upload-dir}")
	private String uploadDir;

	public PortfolioApiController(PortfolioService s) {
		service = s;
	}

	@GetMapping("/api/public/profile")
	public PortfolioProfile profile() {
		return service.profile();
	}

	@GetMapping("/api/public/items/{section}")
	public List<PortfolioItem> items(@PathVariable String section) {
		return service.list(section.toLowerCase());
	}

	@PutMapping("/api/admin/profile")
	public PortfolioProfile saveProfile(@RequestBody PortfolioProfile p) {
		return service.saveProfile(p);
	}

	@PostMapping("/api/admin/publish")
	public Map<String, Object> publish(@RequestBody(required = false) PortfolioProfile p) {
		PortfolioProfile saved = (p != null) ? service.saveProfile(p) : service.profile();
		saved.setPublished(true);
		saved = service.publish();
		return Map.of("published", true, "profile", saved, "timestamp", System.currentTimeMillis());
	}

	@GetMapping("/api/admin/items/{section}")
	public List<PortfolioItem> adminItems(@PathVariable String section) {
		return service.list(section.toLowerCase());
	}

	@PostMapping("/api/admin/items/{section}")
	public PortfolioItem add(@PathVariable String section, @RequestBody PortfolioItem p) {
		p.setId(null);
		return service.save(section.toLowerCase(), p);
	}

	@PutMapping("/api/admin/items/{id}")
	public PortfolioItem update(@PathVariable Long id, @RequestBody PortfolioItem p) {
		return service.update(id, p);
	}

	@PatchMapping("/api/admin/items/{id}/featured")
	public PortfolioItem toggleFeatured(@PathVariable Long id) {
		return service.toggleFeatured(id);
	}

	@PutMapping("/api/admin/items/{section}/reorder")
	public List<PortfolioItem> reorder(@PathVariable String section, @RequestBody List<Long> orderedIds) {
		return service.reorder(section.toLowerCase(), orderedIds);
	}

	@DeleteMapping("/api/admin/items/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/api/admin/upload")
	public ResponseEntity<?> upload(@RequestParam MultipartFile file) throws IOException {
		if (file.isEmpty() || file.getContentType() == null || !file.getContentType().startsWith("image/")) {
			return ResponseEntity.badRequest().body(Map.of("error", "Please select a valid image file."));
		}
		String originalName = file.getOriginalFilename();
		String original = (originalName != null) ? Path.of(originalName).getFileName().toString() : "image.jpg";
		String ext = original.contains(".") ? original.substring(original.lastIndexOf('.')).toLowerCase() : ".jpg";
		if (!ALLOWED_EXTENSIONS.contains(ext)) {
			return ResponseEntity.badRequest().body(Map.of("error", "Allowed formats: PNG, JPG, JPEG, WEBP, GIF."));
		}
		String name = UUID.randomUUID() + ext;
		Path dir = Paths.get(uploadDir).toAbsolutePath().normalize();
		Files.createDirectories(dir);
		Files.copy(file.getInputStream(), dir.resolve(name), StandardCopyOption.REPLACE_EXISTING);
		return ResponseEntity.ok(Map.of("url", "/uploads/" + name));
	}
}
