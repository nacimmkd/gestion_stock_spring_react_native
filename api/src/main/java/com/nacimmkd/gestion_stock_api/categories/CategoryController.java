package com.nacimmkd.gestion_stock_api.categories;

import com.nacimmkd.gestion_stock_api.products.ProductRepository;
import com.nacimmkd.gestion_stock_api.shared.ErrorDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @GetMapping
    public ResponseEntity<List<CategoryDto>> getAllCategories() {
        var categories = this.categoryRepository.findAll();
        return ResponseEntity.ok(CategoryDto.of(categories));
    }

    @PostMapping
    public ResponseEntity<CategoryDto> createCategory(@Valid @RequestBody CategoryRequest request) {
        var category = new Category(request.name());
        var saved = categoryRepository.saveAndFlush(category);
        return ResponseEntity.status(HttpStatus.CREATED).body(CategoryDto.of(saved));
    }

    @PutMapping("/{categoryId}")
    @Transactional
    public ResponseEntity<CategoryDto> updateCategory(
            @PathVariable UUID categoryId, @Valid @RequestBody CategoryRequest request) {
        var category = categoryRepository.findById(categoryId);
        if (category.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        var existing = category.orElseThrow();
        existing.rename(request.name());
        categoryRepository.flush();
        return ResponseEntity.ok(CategoryDto.of(existing));
    }

    @DeleteMapping("/{categoryId}")
    @Transactional
    public ResponseEntity<ErrorDto> deleteCategory(@PathVariable UUID categoryId) {
        var category = categoryRepository.findById(categoryId);
        if (category.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        if (productRepository.existsByCategoryId(categoryId)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new ErrorDto("Des produits utilisent encore cette catégorie."));
        }
        categoryRepository.delete(category.orElseThrow());
        categoryRepository.flush();
        return ResponseEntity.noContent().build();
    }
}
