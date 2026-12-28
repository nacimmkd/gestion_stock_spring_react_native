import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';

@Component({
  selector: 'search-field',
  templateUrl: './search.html',
  styleUrl: './search.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Search {
  private readonly destroyRef = inject(DestroyRef);
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  value = model<string>('');
  placeholder = input<string>('Rechercher...');
  ariaLabel = input<string>('Rechercher');
  debounceMs = input<number>(300);

  search = output<string>();

  constructor() {
    this.destroyRef.onDestroy(() => this.cancelTimer());
  }

  onInput(rawValue: string): void {
    this.value.set(rawValue);
    this.cancelTimer();

    const delay = this.debounceMs();
    if (delay <= 0) {
      this.search.emit(rawValue.trim());
      return;
    }

    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      this.search.emit(rawValue.trim());
    }, delay);
  }

  onSubmit(): void {
    this.cancelTimer();
    this.search.emit(this.value().trim());
  }

  onEscape(): void {
    if (this.value().length > 0) {
      this.clear();
    }
  }

  clear(): void {
    this.cancelTimer();
    this.value.set('');
    this.search.emit('');
  }

  private cancelTimer(): void {
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }
}
