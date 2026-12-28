import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  ProductCreateRequest,
  ProductDetails,
  ProductFilters,
  ProductPage,
  ProductUpdateRequest,
  StockUpdateRequest,
} from '../../../shared/api/types/types';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private readonly url = 'http://localhost:8080/api/v1/products';

  countOutOfStock(): Observable<number> {
    return this.http.get<number>(`${this.url}/out-of-stock/count`);
  }

  getProducts(
    page = 0,
    size = 10,
    sort?: string,
    filters?: Pick<ProductFilters, 'search' | 'status'>,
  ): Observable<ProductPage> {
    let params = new HttpParams().set('page', page).set('size', size);

    if (sort) {
      params = params.set('sort', sort);
    }

    if (filters?.search) {
      params = params.set('search', filters.search);
    }

    if (filters?.status) {
      params = params.set('status', filters.status);
    }

    return this.http.get<ProductPage>(this.url, { params });
  }

  getProductById(id: string): Observable<ProductDetails> {
    return this.http.get<ProductDetails>(`${this.url}/${id}`);
  }

  createProduct(request: ProductCreateRequest): Observable<ProductDetails> {
    return this.http.post<ProductDetails>(this.url, request);
  }

  updateProduct(id: string, request: ProductUpdateRequest): Observable<ProductDetails> {
    return this.http.put<ProductDetails>(`${this.url}/${id}`, request);
  }

  updateStock(id: string, request: StockUpdateRequest): Observable<ProductDetails> {
    return this.http.patch<ProductDetails>(`${this.url}/${id}/stock`, request);
  }

  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
