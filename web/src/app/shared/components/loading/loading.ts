import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type LoadingSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'loading',
  templateUrl: './loading.html',
  styleUrl: './loading.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'status',
    'aria-live': 'polite',
  },
})
export class Loading {
  label = input<string>('Chargement...');
  size = input<LoadingSize>('md');
}
