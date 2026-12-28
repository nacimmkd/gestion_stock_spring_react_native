import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { CategoryService } from '../../services/category-service';
import { CategorySelect } from './category-select';

@Component({
  imports: [CategorySelect, ReactiveFormsModule],
  template: '<category-select [formControl]="control" />',
})
class Host {
  control = new FormControl('1');
}

describe('CategorySelect', () => {
  async function setup(fail = false) {
    const getCategories = vi.fn().mockReturnValue(
      of([
        { id: '1', name: 'Claviers' },
        { id: '2', name: 'Écrans' },
      ]),
    );
    if (fail) getCategories.mockReturnValueOnce(throwError(() => new Error('offline')));
    TestBed.configureTestingModule({
      providers: [{ provide: CategoryService, useValue: { getCategories } }],
    });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const trigger = element.querySelector<HTMLButtonElement>('.select-trigger')!;
    return { fixture, element, trigger, control: fixture.componentInstance.control };
  }

  it('shows the initial category, propagates changes and supports reset', async () => {
    const { fixture, element, trigger, control } = await setup();
    expect(trigger.textContent).toContain('Claviers');
    trigger.click();
    fixture.detectChanges();
    element.querySelectorAll<HTMLButtonElement>('[role="option"]')[1].click();
    expect(control.value).toBe('2');
    expect(control.touched).toBe(true);
    control.reset();
    fixture.detectChanges();
    expect(trigger.textContent).toContain('Sélectionner une catégorie');
    control.disable();
    fixture.detectChanges();
    expect(trigger.disabled).toBe(true);
  });

  it('reloads categories after an error', async () => {
    const { fixture, element, trigger } = await setup(true);
    element.querySelector<HTMLButtonElement>('.inline-retry')!.click();
    await fixture.whenStable();
    expect(trigger.textContent).toContain('Claviers');
    expect(element.querySelector('.inline-retry')).toBeNull();
  });
});
