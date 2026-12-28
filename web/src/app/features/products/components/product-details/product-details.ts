import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import {
  ProductDetails as DetailedProduct,
  StockMovement,
  StockUpdateRequest,
} from '../../../../shared/api/types/types';
import { Badge } from '../../../../shared/components/badge/badge';
import { Loading } from '../../../../shared/components/loading/loading';
import {
  DEFAULT_STATUS_CONFIG,
  STATUS_CONFIG,
} from '../../../../shared/config/stock-status.config';

@Component({
  imports: [Badge, Loading, NgTemplateOutlet],
  selector: 'product-details',
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetails {
  product = input<DetailedProduct | null | undefined>(null);
  loading = input<boolean>(false);
  error = input<string | null>(null);
  movementPending = input<boolean>(false);
  movementError = input<string | null>(null);

  edit = output<string>();
  remove = output<string>();
  movement = output<StockUpdateRequest>();
  retry = output<void>();
  close = output<void>();

  readonly quickSteps = [10, 50, -10, -50];
  amount = signal(1);

  status = computed(() => {
    const s = this.product()?.status;
    return s ? STATUS_CONFIG[s] : DEFAULT_STATUS_CONFIG;
  });

  level = computed(() => {
    const p = this.product();
    if (!p) return 0;
    const { quantity = 0, alertThreshold = 0 } = p;
    const max = Math.max(alertThreshold * 3, 1);
    return Math.min(100, (quantity / max) * 100);
  });

  constructor() {
    effect(() => {
      this.product();
      this.amount.set(1);
    });
  }

  setAmount(value: number | string): void {
    const n = Math.floor(Number(value));
    this.amount.set(Number.isFinite(n) && n >= 1 ? n : 1);
  }

  step(delta: number): void {
    this.setAmount(this.amount() + delta);
  }

  onEdit(): void {
    const id = this.product()?.id;
    if (id) this.edit.emit(id);
  }

  onRemove(): void {
    const id = this.product()?.id;
    if (id) this.remove.emit(id);
  }

  submit(type: StockMovement): void {
    if (this.movementPending()) return;
    if (type === 'SORTIE' && (this.product()?.quantity ?? 0) <= 0) return;
    this.movement.emit({ type, quantity: this.amount() });
  }
}
