import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { AuthService } from './features/auth/services/auth-service';
import { OutOfStockAlert } from './features/products/components/out-of-stock-alert/out-of-stock-alert';
import { Navbar } from './shared/components/navbar/navbar';

@Component({
  imports: [RouterOutlet, Navbar, OutOfStockAlert],
  selector: 'root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly route = inject(ActivatedRoute);
  readonly auth = inject(AuthService);

  readonly insideApp = signal(false);

  onPageActivated(): void {
    this.insideApp.set(this.route.firstChild?.snapshot.data['insideApp'] === true);
  }
}
