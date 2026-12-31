import { Component, computed, effect, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductList } from '../../features/products/components/product-list/product-list';
import { ProductService } from '../../features/products/services/product-service';
import { extractApiError } from '../../shared/api/api-error';
import {
  ProductDetails as DetailedProduct,
  ProductSummary,
  ProductUpdateRequest,
  StockStatus,
  StockUpdateRequest,
} from '../../shared/api/types/types';
import { ProductDetails } from '../../features/products/components/product-details/product-details';
import { ProductUpdateForm } from '../../features/products/components/product-update-form/product-update-form';
import { Dialog } from '../../shared/components/dialog/dialog';
import { Search } from '../../shared/components/search/search';
import { Select, SelectOption } from '../../shared/components/select/select';
import { STATUS_CONFIG } from '../../shared/config/stock-status.config';

type PanelMode = 'view' | 'edit' | 'none';

@Component({
  imports: [ProductList, ProductDetails, ProductUpdateForm, Dialog, Search, Select],
  selector: 'products-page',
  styleUrl: './products-page.css',
  templateUrl: './products-page.html',
})
export class ProductsPage {
  private productService = inject(ProductService);

  readonly pageSize = 10;
  readonly statusOptions: SelectOption[] = [
    { value: '', label: 'Tous' },
    ...(['NORMAL', 'FAIBLE', 'RUPTURE'] as StockStatus[]).map((status) => ({
      value: status,
      label: STATUS_CONFIG[status].label,
    })),
  ];

  products = signal<ProductSummary[]>([]);
  selectedProductId = signal<string | null>(null);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal<number | null>(null);
  panelMode = signal<PanelMode>('none');
  showDeleteDialog = signal(false);
  movementPending = signal(false);
  movementError = signal<string | null>(null);
  updatePending = signal(false);
  updateError = signal<string | null>(null);
  deleteError = signal<string | null>(null);
  searchTerm = signal('');
  selectedStatus = signal<StockStatus | null>(null);
  private readonly activeSearch = signal('');
  private readonly requestedPage = signal(0);

  private readonly productPage = rxResource({
    params: () => ({
      page: this.requestedPage(),
      search: this.activeSearch() || undefined,
      status: this.selectedStatus() ?? undefined,
    }),
    stream: ({ params: { page, search, status } }) =>
      this.productService.getProducts(page, this.pageSize, undefined, { search, status }),
  });

  loading = this.productPage.isLoading;
  error = computed(() => {
    if (!this.productPage.error()) return null;
    return this.requestedPage() === 0
      ? 'Impossible de charger les produits.'
      : 'Impossible de charger plus de produits.';
  });

  hasMore = computed(() => this.page() + 1 < this.totalPages());

  selectedProduct = rxResource({
    params: () => this.selectedProductId() ?? undefined,
    stream: ({ params: id }) => this.productService.getProductById(id),
  });

  selectedProductValue = computed(() =>
    this.selectedProduct.hasValue() ? this.selectedProduct.value() : null,
  );

  selectedProductError = computed(() =>
    this.selectedProduct.error() ? 'Impossible de charger le produit.' : null,
  );

  constructor() {
    effect(() => {
      if (this.productPage.status() !== 'resolved') return;

      const response = this.productPage.value();
      if (!response) return;

      const page = this.requestedPage();
      const items = response.content ?? [];
      this.products.update((list) => (page === 0 ? items : [...list, ...items]));
      this.page.set(page);
      this.totalPages.set(response.totalPages ?? 0);
      this.totalElements.set(response.totalElements ?? items.length);
    });
  }

  onSearch(query: string): void {
    const normalized = query.trim();
    if (normalized === this.activeSearch()) return;
    this.activeSearch.set(normalized);
    this.resetAndLoad();
    this.panelMode.set('none');
  }

  onStatusChange(value: string): void {
    const status = value ? (value as StockStatus) : null;
    if (this.selectedStatus() === status) return;
    this.selectedStatus.set(status);
    this.resetAndLoad();
  }

  loadNextPage(): void {
    if (this.loading() || !this.hasMore()) return;
    if (this.error()) {
      this.retry();
      return;
    }
    this.requestedPage.set(this.page() + 1);
  }

  retry(): void {
    this.productPage.reload();
  }

  retrySelectedProduct(): void {
    this.selectedProduct.reload();
  }

  select(productId: string | undefined): void {
    this.selectedProductId.set(productId ?? null);
    this.movementError.set(null);
    this.updateError.set(null);
    this.deleteError.set(null);
    this.panelMode.set(productId ? 'view' : 'none');
  }

  closeDetails(): void {
    this.selectedProductId.set(null);
    this.movementError.set(null);
    this.updateError.set(null);
    this.deleteError.set(null);
    this.panelMode.set('none');
  }

  onEdit(id: string): void {
    this.selectedProductId.set(id);
    this.updateError.set(null);
    this.panelMode.set('edit');
  }

  cancelEdit(): void {
    this.updateError.set(null);
    this.panelMode.set(this.selectedProductId() ? 'view' : 'none');
  }

  onSaveProduct(request: ProductUpdateRequest): void {
    const id = this.selectedProductId();
    if (!id || this.updatePending()) return;

    this.updatePending.set(true);
    this.updateError.set(null);

    this.productService.updateProduct(id, request).subscribe({
      next: (updated) => {
        if (this.selectedProductId() === id) {
          this.selectedProduct.set(updated);
          this.panelMode.set('view');
        }
        this.syncUpdatedProduct(id, updated);
        this.updatePending.set(false);
      },
      error: (err) => {
        if (this.selectedProductId() === id) {
          this.updateError.set(extractApiError(err, 'Impossible de modifier le produit.'));
        }
        this.updatePending.set(false);
      },
    });
  }

  confirmDelete(): void {
    const id = this.selectedProductId();
    if (!id) return;

    this.showDeleteDialog.set(false);
    this.deleteError.set(null);
    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.products.update((list) => list.filter((p) => p.id !== id));
        this.totalElements.update((count) => (count !== null && count > 0 ? count - 1 : count));
        this.closeDetails();
      },
      error: (err) => {
        if (this.selectedProductId() === id) {
          this.deleteError.set(extractApiError(err, 'Impossible de supprimer le produit.'));
        }
      },
    });
  }

  onMovement(movement: StockUpdateRequest): void {
    const id = this.selectedProductId();
    if (!id || this.movementPending()) return;

    const currentQty = this.selectedProductValue()?.quantity;
    if (movement.type === 'SORTIE' && currentQty !== undefined && movement.quantity > currentQty) {
      this.movementError.set('Stock insuffisant pour cette sortie.');
      return;
    }

    this.movementPending.set(true);
    this.movementError.set(null);

    this.productService.updateStock(id, movement).subscribe({
      next: (updated) => {
        if (this.selectedProductId() === id) {
          this.selectedProduct.set(updated);
        }
        this.syncUpdatedProduct(id, updated);
        this.movementPending.set(false);
      },
      error: (err) => {
        if (this.selectedProductId() === id) {
          this.movementError.set(extractApiError(err, 'Impossible de mettre à jour le stock.'));
        }
        this.movementPending.set(false);
      },
    });
  }

  private syncUpdatedProduct(id: string, updated: DetailedProduct): void {
    const activeStatus = this.selectedStatus();
    if (activeStatus && updated.status !== activeStatus) {
      const existed = this.products().some((p) => p.id === id);
      if (existed) {
        this.products.update((list) => list.filter((p) => p.id !== id));
        this.totalElements.update((count) => (count !== null && count > 0 ? count - 1 : count));
      }
      return;
    }

    this.products.update((list) =>
      list.map((p) =>
        p.id === id
          ? {
              ...p,
              name: updated.name,
              category: updated.category,
              quantity: updated.quantity,
              alertThreshold: updated.alertThreshold,
              status: updated.status,
            }
          : p,
      ),
    );
  }

  private resetAndLoad(): void {
    this.products.set([]);
    this.page.set(0);
    this.totalPages.set(0);
    this.totalElements.set(null);
    this.requestedPage.set(0);
  }
}
