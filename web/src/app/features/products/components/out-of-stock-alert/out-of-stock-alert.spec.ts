import { vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OutOfStockAlert } from './out-of-stock-alert';

describe('OutOfStockAlert', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  function launch(count: number) {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(OutOfStockAlert);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    // jsdom does not implement native modal actions.
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    dialog.showModal = () => {
      dialog.open = true;
    };
    dialog.close = () => {
      dialog.open = false;
    };
    vi.advanceTimersByTime(2000);
    http
      .expectOne((req) => req.method === 'GET' && req.url.endsWith('/products/out-of-stock/count'))
      .flush(count);
    fixture.detectChanges();
    http.verify();
    return fixture;
  }

  it('stays hidden when all products are in stock', () => {
    expect(launch(0).nativeElement.querySelector('dialog[open]')).toBeNull();
  });

  for (const [count, message] of [
    [1, '1 produit en rupture'],
    [5, '5 produits en rupture'],
  ] as const) {
    it(`shows and dismisses the alert for ${count} missing products`, () => {
      const fixture = launch(count);
      const element = fixture.nativeElement as HTMLElement;
      expect(
        element.querySelector('dialog[open] h2')?.textContent?.trim().replace(/\s+/g, ' '),
      ).toBe(message);
      element.querySelector('button')!.click();
      fixture.detectChanges();
      expect(element.querySelector('dialog[open]')).toBeNull();
    });
  }
});
