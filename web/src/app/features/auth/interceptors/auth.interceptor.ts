import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth-service';

const SKIP_AUTH_REFRESH = new HttpContextToken<boolean>(() => false);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/')) return next(req);

  const auth = inject(AuthService);
  const router = inject(Router);
  const isAuthEndpoint = req.url.startsWith('/api/v1/auth/');

  return next(req).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse) || err.status !== 401) {
        return throwError(() => err);
      }

      if (isAuthEndpoint) {
        return throwError(() => err);
      }

      if (req.context.get(SKIP_AUTH_REFRESH)) {
        auth.clearSession();
        void router.navigateByUrl('/login', { replaceUrl: true });
        return throwError(() => err);
      }

      return auth.refresh().pipe(
        switchMap((refreshed) => {
          if (!refreshed) {
            void router.navigateByUrl('/login', { replaceUrl: true });
            return throwError(() => err);
          }

          const retriedReq = req.clone({
            context: req.context.set(SKIP_AUTH_REFRESH, true),
          });
          return next(retriedReq).pipe(
            catchError((retryErr: unknown) => {
              if (retryErr instanceof HttpErrorResponse && retryErr.status === 401) {
                auth.clearSession();
                void router.navigateByUrl('/login', { replaceUrl: true });
              }
              return throwError(() => retryErr);
            }),
          );
        }),
      );
    }),
  );
};
