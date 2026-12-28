import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'select-field',
  templateUrl: './select.html',
  styleUrl: './select.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => Select),
      multi: true,
    },
  ],
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'close()',
  },
})
export class Select implements ControlValueAccessor {
  private container = viewChild<ElementRef<HTMLElement>>('container');
  private formDisabled = signal(false);
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  options = input<SelectOption[]>([]);
  value = model<string>('');
  placeholder = input<string>('Sélectionner...');
  ariaLabel = input<string>('');
  inputId = input<string | null>(null);
  icon = input<'none' | 'filter'>('none');
  invalid = input<boolean>(false);
  active = input<boolean>(false);
  disabled = input<boolean>(false);
  align = input<'left' | 'right'>('left');

  open = signal(false);
  isDisabled = computed(() => this.disabled() || this.formDisabled());

  selectedLabel = computed(() => {
    const current = this.value();
    if (!current) return null;
    return this.options().find((opt) => opt.value === current)?.label ?? null;
  });

  displayLabel = computed(() => this.selectedLabel() ?? this.placeholder());

  toggle(): void {
    if (this.isDisabled()) return;
    const next = !this.open();
    this.open.set(next);
    if (!next) this.onTouched();
  }

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.onTouched();
  }

  select(option: SelectOption): void {
    if (this.isDisabled()) return;
    this.value.set(option.value);
    this.onChange(option.value);
    this.onTouched();
    this.open.set(false);
  }

  onDocumentClick(event: MouseEvent): void {
    if (!this.open()) return;
    const el = this.container()?.nativeElement;
    if (el && !el.contains(event.target as Node)) {
      this.close();
    }
  }

  writeValue(value: string | null | undefined): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
    if (isDisabled) this.open.set(false);
  }
}
