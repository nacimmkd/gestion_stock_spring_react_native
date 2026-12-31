import { Auth } from './shared/auth';
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './shared/components/navbar/navbar';
import { OutOfStockAlert } from './features/products/components/out-of-stock-alert/out-of-stock-alert';

@Component({
  imports: [RouterOutlet, Navbar, OutOfStockAlert],
  selector: 'root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  readonly auth = inject(Auth);

  constructor() {
    this.auth.check();
  }
}
