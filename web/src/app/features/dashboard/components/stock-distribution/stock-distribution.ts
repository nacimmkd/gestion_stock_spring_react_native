import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { StockStatus } from '../../../../shared/api/types/types';
import { Badge } from '../../../../shared/components/badge/badge';
import { STATUS_CONFIG } from '../../../../shared/config/stock-status.config';

interface StockSegment {
  status: StockStatus;
  label: string;
  variant: (typeof STATUS_CONFIG)[StockStatus]['variant'];
  count: number;
  percent: number;
}

@Component({
  selector: 'stock-distribution',
  imports: [Badge],
  templateUrl: './stock-distribution.html',
  styleUrl: './stock-distribution.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockDistribution {
  normal = input<number>(0);
  low = input<number>(0);
  out = input<number>(0);

  total = computed(() => this.normal() + this.low() + this.out());

  segments = computed<StockSegment[]>(() => {
    const total = this.total();
    const toPercent = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0);

    return [
      {
        status: 'NORMAL',
        label: STATUS_CONFIG.NORMAL.label,
        variant: STATUS_CONFIG.NORMAL.variant,
        count: this.normal(),
        percent: toPercent(this.normal()),
      },
      {
        status: 'FAIBLE',
        label: STATUS_CONFIG.FAIBLE.label,
        variant: STATUS_CONFIG.FAIBLE.variant,
        count: this.low(),
        percent: toPercent(this.low()),
      },
      {
        status: 'RUPTURE',
        label: STATUS_CONFIG.RUPTURE.label,
        variant: STATUS_CONFIG.RUPTURE.variant,
        count: this.out(),
        percent: toPercent(this.out()),
      },
    ];
  });
}
