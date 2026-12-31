import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../../app.routes';

describe('Protection des routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  for (const path of ['/dashboard', '/products', '/create']) {
    it(`autorise ${path} si /auth/me répond 200`, async () => {
      const router = TestBed.inject(Router);
      const http = TestBed.inject(HttpTestingController);
      const navigation = router.navigateByUrl(path);
      await vi.waitFor(() => {
        http.expectOne('/api/v1/auth/me').flush({ id: 'alice' });
      });
      await navigation;
      expect(router.url).toBe(path);
      http.verify();
    });

    it(`rafraîchit la session pour ${path} si /auth/me répond 401 et /auth/refresh réussit`, async () => {
      const router = TestBed.inject(Router);
      const http = TestBed.inject(HttpTestingController);
      const navigation = router.navigateByUrl(path);
      await vi.waitFor(() => {
        http.expectOne('/api/v1/auth/me').flush(null, { status: 401, statusText: 'Unauthorized' });
      });
      await vi.waitFor(() => {
        http.expectOne('/api/v1/auth/refresh').flush(null, { status: 204, statusText: 'No Content' });
      });
      await navigation;
      expect(router.url).toBe(path);
      http.verify();
    });

    it(`redirige vers /login pour ${path} si /auth/me et /auth/refresh répondent 401`, async () => {
      const router = TestBed.inject(Router);
      const http = TestBed.inject(HttpTestingController);
      const navigation = router.navigateByUrl(path);
      await vi.waitFor(() => {
        http.expectOne('/api/v1/auth/me').flush(null, { status: 401, statusText: 'Unauthorized' });
      });
      await vi.waitFor(() => {
        http.expectOne('/api/v1/auth/refresh').flush(null, { status: 401, statusText: 'Unauthorized' });
      });
      await navigation;
      expect(router.url).toBe('/login');
      http.verify();
    });

    it(`redirige vers /login pour ${path} sur 503 sans appeler /auth/refresh`, async () => {
      const router = TestBed.inject(Router);
      const http = TestBed.inject(HttpTestingController);
      const navigation = router.navigateByUrl(path);
      await vi.waitFor(() => {
        http.expectOne('/api/v1/auth/me').flush(null, { status: 503, statusText: '503' });
      });
      await navigation;
      expect(router.url).toBe('/login');
      http.verify();
    });
  }

  it('réutilise la session vérifiée entre deux routes protégées', async () => {
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);

    const firstNav = router.navigateByUrl('/dashboard');
    await vi.waitFor(() => {
      http.expectOne('/api/v1/auth/me').flush({ id: 'alice' });
    });
    await firstNav;
    expect(router.url).toBe('/dashboard');

    await router.navigateByUrl('/products');
    expect(router.url).toBe('/products');
    http.verify();
  });
});
