import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Category } from '../../../shared/api/types/types';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);
  private readonly url = 'http://localhost:8080/api/v1/categories';

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.url);
  }
}
