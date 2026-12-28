import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProductsPage } from './products-page';

describe('ProductsPage', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ProductsPage);
    const http = TestBed.inject(HttpTestingController);
    const component = fixture.componentInstance;
    const expectPage = (page: number) => {
      fixture.detectChanges();
      return http.expectOne((req) => req.params.get('page') === String(page));
    };
    return { component, fixture, http, expectPage };
  }

  it('keeps loaded products and retries the failed page', async () => {
    const { component, fixture, http, expectPage } = setup();
    expectPage(0).flush({ content: [{ id: '1' }], totalPages: 2 });
    await fixture.whenStable();

    component.loadNextPage();
    expectPage(1).flush(null, { status: 500, statusText: 'Server error' });
    await fixture.whenStable();
    expect(component.error()).toBe('Impossible de charger plus de produits.');
    expect(component.products()).toEqual([{ id: '1' }]);

    component.retry();
    expectPage(1).flush({ content: [{ id: '2' }], totalPages: 2 });
    await fixture.whenStable();
    expect(component.products()).toEqual([{ id: '1' }, { id: '2' }]);
    expect(component.hasMore()).toBe(false);
    http.verify();
  });

  it('cancels the previous page request when the search changes', async () => {
    const { component, fixture, http, expectPage } = setup();
    expectPage(0).flush({ content: [{ id: '1' }], totalPages: 2 });
    await fixture.whenStable();

    component.loadNextPage();
    const previous = expectPage(1);
    component.onSearch(' clavier ');
    const filtered = expectPage(0);
    expect(previous.cancelled).toBe(true);
    expect(filtered.request.params.get('search')).toBe('clavier');
    expect(component.products()).toEqual([]);
    filtered.flush({ content: [{ id: '3' }], totalPages: 1 });
    await fixture.whenStable();
    expect(component.products()).toEqual([{ id: '3' }]);
    http.verify();
  });
});
