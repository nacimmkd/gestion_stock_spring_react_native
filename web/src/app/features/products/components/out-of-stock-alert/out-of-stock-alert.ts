import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { switchMap, timer } from 'rxjs';
import { ProductService } from '../../services/product-service';

@Component({
  selector: 'out-of-stock-alert',
  styleUrl: './out-of-stock-alert.css',
  templateUrl: './out-of-stock-alert.html',
})
export class OutOfStockAlert {
  private readonly productService = inject(ProductService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('alert');
  readonly count = signal(0);

  constructor() {
    timer(2000)
      .pipe(
        switchMap(() => this.productService.countOutOfStock()),
        takeUntilDestroyed(), // plus besoin de DestroyRef ici !
      )
      .subscribe({
        next: (count) => {
          if (count > 0) {
            this.count.set(count);
            this.dialog().nativeElement.showModal();
          }
        },
        error: (err) => console.error('Impossible de vérifier les ruptures de stock.', err),
      });
  }
}
