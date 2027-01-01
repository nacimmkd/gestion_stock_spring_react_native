import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { CategoryService } from '../../features/categories/services/category-service';
import { ProductCreateForm } from '../../features/products/components/product-create-form/product-create-form';
import { ProductService } from '../../features/products/services/product-service';
import { CreateProductPage } from './create-product-page';

describe('CreateProductPage', () => {
  function setup() {
    const navigate = vi.fn();
    const createProduct = vi.fn(() => of({}));
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: { navigate } },
        { provide: ProductService, useValue: { createProduct } },
        { provide: CategoryService, useValue: { getCategories: () => of([]) } },
      ],
    });
    const fixture = TestBed.createComponent(CreateProductPage);
    fixture.detectChanges();
    const child = fixture.debugElement.query(By.directive(ProductCreateForm));
    const form: ProductCreateForm = child.componentInstance;
    return { form, navigate, createProduct, element: fixture.nativeElement as HTMLElement };
  }

  it('blocks invalid submissions', () => {
    const { form, createProduct } = setup();
    form.onSubmit();
    expect(form.isInvalid('name')).toBe(true);
    expect(createProduct).not.toHaveBeenCalled();
  });

  it('creates the product with trimmed values and returns to the list', () => {
    const { form, createProduct, navigate, element } = setup();
    form.form.patchValue({ name: ' Clavier ', reference: ' ABC ', barcode: ' 3760000000001 ', categoryId: '1' });
    element.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    expect(createProduct).toHaveBeenCalledWith({
      name: 'Clavier',
      reference: 'ABC',
      barcode: '3760000000001',
      categoryId: '1',
      quantity: 0,
      alertThreshold: 0,
      description: undefined,
    });
    expect(navigate).toHaveBeenCalledWith(['/products']);
  });

  it('returns to the list without creating a product on cancel', () => {
    const { navigate, createProduct, element } = setup();
    element.querySelector<HTMLButtonElement>('.btn-secondary')!.click();
    expect(navigate).toHaveBeenCalledWith(['/products']);
    expect(createProduct).not.toHaveBeenCalled();
  });
});
