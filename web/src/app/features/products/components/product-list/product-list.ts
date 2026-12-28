import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ProductSummary } from '../../../../shared/api/types/types';
import { Loading } from '../../../../shared/components/loading/loading';
import { ProductCard } from '../product-card/product-card';

@Component({
  imports: [ProductCard, Loading],
  selector: 'product-list',
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'region',
    'aria-label': 'Liste des produits',
  },
})
export class ProductList {
  products = input.required<ProductSummary[]>();
  loading = input<boolean>(false);
  error = input<string | null>(null);
  hasMore = input<boolean>(false);

  selectedProduct = output<ProductSummary>();
  loadMore = output<void>();
  retry = output<void>();
}
