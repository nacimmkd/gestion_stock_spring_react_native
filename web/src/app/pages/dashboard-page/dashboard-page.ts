import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { Loading } from '../../shared/components/loading/loading';
import { CategoryBreakdown } from '../../features/dashboard/components/category-breakdown/category-breakdown';
import { StatCard } from '../../features/dashboard/components/stat-card/stat-card';
import { StockDistribution } from '../../features/dashboard/components/stock-distribution/stock-distribution';
import { DashboardService } from '../../features/dashboard/services/dashboard-service';

@Component({
  imports: [MatIconModule, Loading, StatCard, StockDistribution, CategoryBreakdown],
  selector: 'dashboard-page',
  styleUrl: './dashboard-page.css',
  templateUrl: './dashboard-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  private dashboardService = inject(DashboardService);

  dashboard = rxResource({
    stream: () => this.dashboardService.getDashboard(),
  });

  data = computed(() => (this.dashboard.hasValue() ? this.dashboard.value() : null));

  refresh(): void {
    this.dashboard.reload();
  }
}
