import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Dashboard } from '../../../shared/api/types/types';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private readonly url = 'http://localhost:8080/api/v1/dashboard';

  getDashboard(): Observable<Dashboard> {
    return this.http.get<Dashboard>(this.url);
  }
}
