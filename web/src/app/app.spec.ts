import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { authInterceptor } from './features/auth/interceptors/auth.interceptor';
import { AuthService } from './features/auth/services/auth-service';
import { LoginPage } from './pages/login-page/login-page';

describe('Authentification', () => {
  const api = '/api/v1';
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        provideRouter([{ path: 'login', component: LoginPage }]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    document.cookie = 'XSRF-TOKEN=; Max-Age=0; Path=/';
    http.verify();
  });

  it('propose Google sans charger le stock si le JWT est absent', () => {
    const auth = TestBed.inject(AuthService);
    const googleSpy = vi.spyOn(auth, 'loginWithGoogle').mockImplementation(() => {});
    const fixture = TestBed.createComponent(LoginPage);
    const check = http.expectOne(api + '/auth/me');
    check.flush(null, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button.google').click();
    expect(googleSpy).toHaveBeenCalledOnce();
    fixture.nativeElement.querySelector('button.guest').click();
    const guest = http.expectOne(api + '/auth/guest');
    expect(guest.request.method).toBe('POST');
    guest.flush(null, { status: 204, statusText: 'No Content' });
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('envoie le jeton CSRF seulement à l’API et ferme la connexion après déconnexion', () => {
    const auth = TestBed.inject(AuthService);
    auth.checkSession().subscribe();
    http.expectOne(api + '/auth/me').flush({ id: 'alice' });
    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.currentUser()).toEqual({ id: 'alice' });
    document.cookie = 'XSRF-TOKEN=test; Path=/';
    TestBed.inject(HttpClient).post('https://example.org/', {}).subscribe();
    const external = http.expectOne('https://example.org/');
    expect(external.request.withCredentials).toBe(false);
    expect(external.request.headers.has('X-XSRF-TOKEN')).toBe(false);
    external.flush(null);
    auth.logout();
    const logout = http.expectOne(api + '/auth/logout');
    expect(logout.request.headers.get('X-XSRF-TOKEN')).toBe('test');
    logout.flush(null, { status: 204, statusText: 'No Content' });
    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.currentUser()).toBeNull();
  });

  it('rafraîchit le jeton sur 401 et rejoue la requête', () => {
    const auth = TestBed.inject(AuthService);
    auth.checkSession().subscribe();
    http.expectOne(api + '/auth/me').flush({ id: 'alice' });

    let result: unknown;
    TestBed.inject(HttpClient)
      .get(api + '/products')
      .subscribe((data) => (result = data));

    http.expectOne(api + '/products').flush(null, { status: 401, statusText: 'Unauthorized' });

    const refresh = http.expectOne(api + '/auth/refresh');
    expect(refresh.request.method).toBe('POST');
    refresh.flush(null, { status: 204, statusText: 'No Content' });

    http.expectOne(api + '/products').flush({ content: [] });
    expect(result).toEqual({ content: [] });
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('déduplique les appels refresh simultanés sur plusieurs 401', () => {
    const httpClient = TestBed.inject(HttpClient);
    let productsResult: unknown;
    let dashboardResult: unknown;

    httpClient.get(api + '/products').subscribe((data) => (productsResult = data));
    httpClient.get(api + '/dashboard').subscribe((data) => (dashboardResult = data));

    http.expectOne(api + '/products').flush(null, { status: 401, statusText: 'Unauthorized' });
    http.expectOne(api + '/dashboard').flush(null, { status: 401, statusText: 'Unauthorized' });

    const refresh = http.expectOne(api + '/auth/refresh');
    refresh.flush(null, { status: 204, statusText: 'No Content' });

    http.expectOne(api + '/products').flush({ content: ['p1'] });
    http.expectOne(api + '/dashboard').flush({ totalProducts: 1 });

    expect(productsResult).toEqual({ content: ['p1'] });
    expect(dashboardResult).toEqual({ totalProducts: 1 });
  });

  it('revient à la connexion quand le refresh échoue', async () => {
    const auth = TestBed.inject(AuthService);
    const router = TestBed.inject(Router);
    auth.checkSession().subscribe();
    http.expectOne(api + '/auth/me').flush({ id: 'alice' });

    let failed = false;
    TestBed.inject(HttpClient)
      .get(api + '/products')
      .subscribe({ error: () => (failed = true) });

    http.expectOne(api + '/products').flush(null, { status: 401, statusText: 'Unauthorized' });
    http.expectOne(api + '/auth/refresh').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(failed).toBe(true);
    expect(auth.isAuthenticated()).toBe(false);
    await vi.waitFor(() => expect(router.url).toBe('/login'));
  });

  it('ne boucle pas si la requête rejouée renvoie encore 401', async () => {
    const auth = TestBed.inject(AuthService);
    const router = TestBed.inject(Router);

    let failed = false;
    TestBed.inject(HttpClient)
      .get(api + '/products')
      .subscribe({ error: () => (failed = true) });

    http.expectOne(api + '/products').flush(null, { status: 401, statusText: 'Unauthorized' });
    http.expectOne(api + '/auth/refresh').flush(null, { status: 204, statusText: 'No Content' });
    http.expectOne(api + '/products').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(failed).toBe(true);
    expect(auth.isAuthenticated()).toBe(false);
    await vi.waitFor(() => expect(router.url).toBe('/login'));
  });
});
