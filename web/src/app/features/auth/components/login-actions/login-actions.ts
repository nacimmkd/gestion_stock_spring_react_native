import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'login-actions',
  imports: [MatIconModule],
  templateUrl: './login-actions.html',
  styleUrl: './login-actions.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginActions {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    this.auth.checkSession().pipe(takeUntilDestroyed()).subscribe();

    effect(() => {
      if (!this.auth.isLoading() && this.auth.isAuthenticated()) {
        void this.router.navigateByUrl('/dashboard', { replaceUrl: true });
      }
    });
  }
}
