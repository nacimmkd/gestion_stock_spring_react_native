import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ProductCreateRequest } from '../../shared/api/types/types';
import { ProductCreateForm } from '../../features/products/components/product-create-form/product-create-form';
import { ProductService } from '../../features/products/services/product-service';

@Component({
  imports: [ProductCreateForm],
  selector: 'create-product-page',
  styleUrl: './create-product-page.css',
  templateUrl: './create-product-page.html',
})
export class CreateProductPage {
  private productService = inject(ProductService);
  private router = inject(Router);

  submitting = signal(false);
  error = signal<string | null>(null);

  backToProducts(): void {
    this.router.navigate(['/products']);
  }

  onSaveProduct(payload: ProductCreateRequest): void {
    if (this.submitting()) return;

    this.submitting.set(true);
    this.error.set(null);

    this.productService.createProduct(payload).subscribe({
      next: () => {
        this.submitting.set(false);
        this.backToProducts();
      },
      error: (err) => {
        const message =
          err?.error?.message ||
          (typeof err?.error === 'string' && err.error.trim() ? err.error : null) ||
          'Impossible de créer le produit.';
        this.error.set(message);
        this.submitting.set(false);
      },
    });
  }
}
