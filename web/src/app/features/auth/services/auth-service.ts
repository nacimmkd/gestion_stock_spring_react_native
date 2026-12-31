import { DOCUMENT } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, map, Observable, of, shareReplay, tap } from 'rxjs';

export interface AuthUser {
  id: string;
  email?: string;
  name?: string;
  role?: string;
}

export interface CheckSessionOptions {
  force?: boolean;
  allowRefresh?: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly apiBase = '/api/v1/auth';

  private readonly googleLoginUrl = '/oauth2/authorization/google';

  private readonly _currentUser = signal<AuthUser | null>(null);
  private readonly _isAuthenticated = signal(false);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = this._isAuthenticated.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  private sessionChecked = false;
  private checkInFlight$: Observable<boolean> | null = null;
  private refreshInFlight$: Observable<boolean> | null = null;

  loginWithGoogle(): void {
    if (this._isLoading() || this._isAuthenticated()) return;
    this.document.location.assign(this.googleLoginUrl);
  }

  loginAsGuest(): void {
    if (this._isLoading() || this._isAuthenticated()) return;

    this._isLoading.set(true);
    this._error.set(null);

    this.http
      .post<void>(`${this.apiBase}/guest`, null)
      .pipe(finalize(() => this._isLoading.set(false)))
      .subscribe({
        next: () => {
          this._isAuthenticated.set(true);
          this.sessionChecked = true;
        },
        error: () => {
          this._error.set('Impossible d’ouvrir la session invité. Réessayez.');
        },
      });
  }

  getMe(): Observable<AuthUser> {
    return this.http.get<AuthUser>(`${this.apiBase}/me`).pipe(
      tap((user) => {
        this._currentUser.set(user);
        this._isAuthenticated.set(true);
        this.sessionChecked = true;
      }),
    );
  }

  checkSession(options: CheckSessionOptions = {}): Observable<boolean> {
    const { force = false, allowRefresh = false } = options;

    if (!force && this.sessionChecked && this._isAuthenticated()) {
      return of(true);
    }

    if (this.checkInFlight$) {
      return this.checkInFlight$;
    }

    this._isLoading.set(true);
    this._error.set(null);

    this.checkInFlight$ = this.getMe().pipe(
      map(() => true),
      catchError((err: HttpErrorResponse) => {
        this._currentUser.set(null);
        if (err.status === 401) {
          return allowRefresh ? this.refresh() : of(false);
        }
        this._error.set('Impossible de joindre le serveur.');
        return of(false);
      }),
      tap((authenticated) => {
        this._isAuthenticated.set(authenticated);
        this.sessionChecked = true;
      }),
      finalize(() => {
        this._isLoading.set(false);
        this.checkInFlight$ = null;
      }),
      shareReplay(1),
    );

    return this.checkInFlight$;
  }

  refresh(): Observable<boolean> {
    if (this.refreshInFlight$) {
      return this.refreshInFlight$;
    }

    this.refreshInFlight$ = this.http.post<void>(`${this.apiBase}/refresh`, null).pipe(
      map(() => true),
      tap(() => {
        this._isAuthenticated.set(true);
        this.sessionChecked = true;
      }),
      catchError(() => {
        this.clearSession();
        return of(false);
      }),
      finalize(() => {
        this.refreshInFlight$ = null;
      }),
      shareReplay(1),
    );

    return this.refreshInFlight$;
  }

  logout(): void {
    if (this._isLoading()) return;

    this._isLoading.set(true);
    this._error.set(null);

    this.http
      .post<void>(`${this.apiBase}/logout`, null)
      .pipe(finalize(() => this._isLoading.set(false)))
      .subscribe({
        next: () => this.returnToLanding(),
        error: (err: HttpErrorResponse) => {
          if (err.status === 401) {
            this.returnToLanding();
            return;
          }
          this._error.set('Échec de la déconnexion. Réessayez.');
        },
      });
  }

  clearSession(): void {
    this._currentUser.set(null);
    this._isAuthenticated.set(false);
    this.sessionChecked = false;
    this._isLoading.set(false);
    this._error.set(null);
  }

  private returnToLanding(): void {
    this.clearSession();
    void this.router.navigateByUrl('/', { replaceUrl: true });
  }
}
