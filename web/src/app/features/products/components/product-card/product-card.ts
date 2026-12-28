import { Component, computed, input, output } from '@angular/core';
import { ProductSummary } from '../../../../shared/api/types/types';
import { Badge } from '../../../../shared/components/badge/badge';
import {
  DEFAULT_STATUS_CONFIG,
  STATUS_CONFIG,
} from '../../../../shared/config/stock-status.config';

@Component({
  imports: [Badge],
  selector: 'product-card',
  styleUrl: './product-card.css',
  templateUrl: './product-card.html',
})
export class ProductCard {
  product = input.required<ProductSummary>();
  selected = output<ProductSummary>();

  status = computed(() => {
    const s = this.product().status;
    return s ? STATUS_CONFIG[s] : DEFAULT_STATUS_CONFIG;
  });
}
