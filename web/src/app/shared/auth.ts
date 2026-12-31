import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  readonly loginUrl = '/oauth2/authorization/google';
  readonly connected = signal(false);
  readonly loading = signal(true);
  readonly error = signal('');

  check() {
    this.loading.set(true);
    this.error.set('');
    this.http.get('/api/v1/auth/me').subscribe({
      next: () => {
        this.connected.set(true);
        this.loading.set(false);
      },
      error: (err) => {
        if (err.status !== 401) this.error.set('Impossible de joindre le serveur.');
        this.loading.set(false);
      },
    });
  }

  logout() {
    this.http.post('/api/v1/auth/logout', null).subscribe({
      next: () => this.connected.set(false),
      error: () => this.error.set('Échec de la déconnexion. Réessayez.'),
    });
  }
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/')) return next(req);

  const auth = inject(Auth);
  return next(req).pipe(
    tap({
      error: (err) => {
        if (err.status === 401) auth.connected.set(false);
      },
    }),
  );
};
