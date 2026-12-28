import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CategoryCount } from '../../../../shared/api/types/types';

interface CategoryRow {
  name: string;
  count: number;
  widthPercent: number;
  sharePercent: number;
}

@Component({
  selector: 'category-breakdown',
  templateUrl: './category-breakdown.html',
  styleUrl: './category-breakdown.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryBreakdown {
  categories = input<CategoryCount[]>([]);

  rows = computed<CategoryRow[]>(() => {
    const sorted = [...this.categories()]
      .map((item) => ({
        name: item.category || 'Sans catégorie',
        count: item.count ?? 0,
      }))
      .sort((a, b) => b.count - a.count);

    const max = sorted[0]?.count ?? 0;
    const total = sorted.reduce((sum, item) => sum + item.count, 0);

    return sorted.map((item) => ({
      ...item,
      widthPercent: max > 0 ? Math.round((item.count / max) * 100) : 0,
      sharePercent: total > 0 ? Math.round((item.count / total) * 100) : 0,
    }));
  });
}
