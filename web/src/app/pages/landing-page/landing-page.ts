import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { LoginActions } from '../../features/auth/components/login-actions/login-actions';

@Component({
  imports: [RouterLink, MatIconModule, LoginActions],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.css',
})
export class LandingPage {}
