import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Select, SelectOption } from '../../../../shared/components/select/select';
import { CategoryService } from '../../services/category-service';

@Component({
  selector: 'category-select',
  imports: [Select],
  templateUrl: './category-select.html',
  styleUrl: './category-select.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CategorySelect), multi: true },
  ],
})
export class CategorySelect implements ControlValueAccessor, AfterViewInit {
  private readonly categoryService = inject(CategoryService);
  private readonly select = viewChild.required(Select);
  private onTouched = () => {};

  readonly inputId = input('categoryId');
  readonly invalid = input(false);
  readonly submitting = input(false);
  readonly formDisabled = signal(false);
  readonly value = signal('');
  readonly categories = rxResource({
    stream: () => this.categoryService.getCategories(),
  });
  readonly options = computed<SelectOption[]>(() =>
    (this.categories.hasValue() ? this.categories.value() : []).map((category) => ({
      value: category.id ?? '',
      label: category.name ?? '',
    })),
  );

  ngAfterViewInit(): void {
    this.select().registerOnTouched(() => this.onTouched());
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  onChange: (value: string) => void = () => {};

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }
}
