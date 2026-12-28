import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductDetails, ProductUpdateRequest } from '../../../../shared/api/types/types';
import { Badge } from '../../../../shared/components/badge/badge';
import { Dialog } from '../../../../shared/components/dialog/dialog';
import {
  DEFAULT_STATUS_CONFIG,
  STATUS_CONFIG,
} from '../../../../shared/config/stock-status.config';
import { CategorySelect } from '../../../categories/components/category-select/category-select';

type FormField = 'name' | 'reference' | 'categoryId' | 'alertThreshold';

@Component({
  imports: [ReactiveFormsModule, CategorySelect, Badge, Dialog],
  selector: 'product-update-form',
  templateUrl: './product-update-form.html',
  styleUrl: './product-update-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductUpdateForm {
  private fb = inject(FormBuilder);

  product = input.required<ProductDetails>();
  submitting = input<boolean>(false);
  error = input<string | null>(null);

  save = output<ProductUpdateRequest>();
  cancel = output<void>();

  showCancelDialog = signal(false);

  status = computed(() => {
    const s = this.product().status;
    return s ? STATUS_CONFIG[s] : DEFAULT_STATUS_CONFIG;
  });

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    reference: ['', [Validators.required]],
    categoryId: ['', [Validators.required]],
    alertThreshold: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    description: [''],
  });

  constructor() {
    effect(() => {
      const p = this.product();
      this.form.reset({
        name: p.name ?? '',
        reference: p.reference ?? '',
        categoryId: p.category?.id ?? '',
        alertThreshold: p.alertThreshold ?? 0,
        description: p.description ?? '',
      });
    });
  }

  isInvalid(field: FormField): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  onCancel(): void {
    if (this.submitting()) return;
    if (this.form.dirty) {
      this.showCancelDialog.set(true);
      return;
    }
    this.cancel.emit();
  }

  confirmCancel(): void {
    this.showCancelDialog.set(false);
    this.cancel.emit();
  }

  onSubmit(): void {
    if (this.submitting()) return;

    const raw = this.form.getRawValue();
    if (!raw.name.trim()) {
      this.form.controls.name.setErrors({ required: true });
    }
    if (!raw.reference.trim()) {
      this.form.controls.reference.setErrors({ required: true });
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.save.emit({
      name: raw.name.trim(),
      reference: raw.reference.trim(),
      categoryId: raw.categoryId,
      alertThreshold: Number(raw.alertThreshold),
      description: raw.description.trim() || undefined,
    });
  }
}
