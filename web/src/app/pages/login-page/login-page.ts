import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { LoginActions } from '../../features/auth/components/login-actions/login-actions';

@Component({
  imports: [RouterLink, MatIconModule, LoginActions],
  templateUrl: './login-page.html',
  styleUrl: './login-page.css',
})
export class LoginPage {}
