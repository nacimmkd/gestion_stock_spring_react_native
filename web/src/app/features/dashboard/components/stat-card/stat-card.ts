import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export type StatCardVariant = 'default' | 'primary' | 'warning' | 'danger' | 'info';

@Component({
  selector: 'stat-card',
  imports: [MatIconModule],
  templateUrl: './stat-card.html',
  styleUrl: './stat-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatCard {
  label = input.required<string>();
  value = input.required<number>();
  icon = input.required<string>();
  variant = input<StatCardVariant>('default');
}
