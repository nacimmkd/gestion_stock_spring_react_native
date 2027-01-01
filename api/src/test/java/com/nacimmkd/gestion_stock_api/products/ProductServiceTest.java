package com.nacimmkd.gestion_stock_api.products;

import com.nacimmkd.gestion_stock_api.categories.Category;
import com.nacimmkd.gestion_stock_api.categories.CategoryRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private ProductService productService;

    @Test
    void createTrimsBarcodeAndSavesProduct() {
        var categoryId = UUID.randomUUID();
        var category = new Category("Informatique");
        var req = new ProductCreateRequest("Clavier", "REF-001", "  3000000000001  ", categoryId, 10, 5, "Desc");

        when(productRepository.existsByReference("REF-001")).thenReturn(false);
        when(productRepository.existsByBarcode("3000000000001")).thenReturn(false);
        when(categoryRepository.findById(categoryId)).thenReturn(Optional.of(category));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        var result = productService.create(req);

        assertThat(result.barcode()).isEqualTo("3000000000001");
        var captor = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).save(captor.capture());
        assertThat(captor.getValue().getBarcode()).isEqualTo("3000000000001");
    }

    @Test
    void createNormalizesBlankBarcodeToNullWithoutUniquenessCheck() {
        var categoryId = UUID.randomUUID();
        var category = new Category("Informatique");
        var req = new ProductCreateRequest("Clavier", "REF-001", "   ", categoryId, 10, 5, "Desc");

        when(productRepository.existsByReference("REF-001")).thenReturn(false);
        when(categoryRepository.findById(categoryId)).thenReturn(Optional.of(category));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        var result = productService.create(req);

        assertThat(result.barcode()).isNull();
        verify(productRepository, never()).existsByBarcode(any());
    }

    @Test
    void createThrowsWhenBarcodeAlreadyExists() {
        var req = new ProductCreateRequest("Clavier", "REF-001", "3000000000001", UUID.randomUUID(), 10, 5, "Desc");

        when(productRepository.existsByReference("REF-001")).thenReturn(false);
        when(productRepository.existsByBarcode("3000000000001")).thenReturn(true);

        assertThatThrownBy(() -> productService.create(req))
                .isInstanceOf(ProductAlreadyExistsException.class)
                .hasMessage("Un produit avec ce code-barres existe déjà");
    }

    @Test
    void updateThrowsWhenBarcodeAlreadyUsedByAnotherProduct() {
        var productId = UUID.randomUUID();
        var category = new Category("Informatique");
        var existing = Product.create("Clavier", "REF-001", "3000000000001", "Desc", category, 10, 5);
        var req = new ProductUpdateRequest("Clavier", "REF-001", "3000000000002", UUID.randomUUID(), 5, "Desc");

        when(productRepository.findById(productId)).thenReturn(Optional.of(existing));
        when(productRepository.existsByReferenceAndIdNot("REF-001", existing.getId())).thenReturn(false);
        when(productRepository.existsByBarcodeAndIdNot("3000000000002", existing.getId())).thenReturn(true);

        assertThatThrownBy(() -> productService.update(productId, req))
                .isInstanceOf(ProductAlreadyExistsException.class)
                .hasMessage("Code-barres déjà utilisé");
    }
}
