import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { Auth, authInterceptor } from './shared/auth';

describe('Authentification', () => {
  const api = '/api/v1';
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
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
    const fixture = TestBed.createComponent(App);
    const check = http.expectOne(api + '/auth/me');
    check.flush(null, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toBe(
      '/oauth2/authorization/google',
    );
    expect(fixture.nativeElement.querySelector('router-outlet')).toBeNull();
  });

  it('envoie le jeton CSRF seulement à l’API et ferme la connexion après déconnexion', () => {
    const auth = TestBed.inject(Auth);
    auth.check();
    http.expectOne(api + '/auth/me').flush({ id: 'alice' });
    expect(auth.connected()).toBe(true);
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
    expect(auth.connected()).toBe(false);
  });

  it('revient à la connexion quand le JWT expire', () => {
    const auth = TestBed.inject(Auth);
    auth.check();
    http.expectOne(api + '/auth/me').flush({ id: 'alice' });
    TestBed.inject(HttpClient).get(api + '/products').subscribe({ error: () => {} });
    http.expectOne(api + '/products').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(auth.connected()).toBe(false);
  });
});
