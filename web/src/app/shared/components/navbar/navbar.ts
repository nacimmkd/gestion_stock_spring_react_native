import { Component, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [MatIconModule, RouterLink, RouterLinkActive],
  selector: 'navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  isOpened = signal<boolean>(false);

  open() {
    this.isOpened.set(true);
  }

  close() {
    this.isOpened.set(false);
  }
}
