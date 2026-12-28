import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductCreateRequest } from '../../../../shared/api/types/types';
import { CategorySelect } from '../../../categories/components/category-select/category-select';

type FormField = 'name' | 'reference' | 'categoryId' | 'quantity' | 'alertThreshold';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, CategorySelect],
  selector: 'product-create-form',
  styleUrl: './product-create-form.css',
  templateUrl: './product-create-form.html',
})
export class ProductCreateForm {
  private fb = inject(FormBuilder);

  submitting = input(false);
  error = input<string | null>(null);
  save = output<ProductCreateRequest>();
  cancel = output<void>();

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    reference: ['', [Validators.required]],
    categoryId: ['', [Validators.required]],
    quantity: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    alertThreshold: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    description: [''],
  });

  isInvalid(field: FormField): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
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

    const payload: ProductCreateRequest = {
      name: raw.name.trim(),
      reference: raw.reference.trim(),
      categoryId: raw.categoryId,
      quantity: Number(raw.quantity),
      alertThreshold: Number(raw.alertThreshold),
      description: raw.description.trim() || undefined,
    };

    this.save.emit(payload);
  }
}
