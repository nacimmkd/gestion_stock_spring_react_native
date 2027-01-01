import type { components } from './generated/schema';

type Schemas = components['schemas'];

export type Category = Schemas['CategoryDto'];
export type CategoryRequest = Schemas['CategoryRequest'];

export type ProductSummary = Schemas['ProductSummaryDto'];
export type ProductDetails = Schemas['ProductDetailsDto'];
export type ProductPage = Schemas['PageProductSummaryDto'];
export type CategoryCount = Schemas['CategoryCountDto'];
export type Dashboard = Schemas['DashboardDto'];
export type StockStatus = NonNullable<ProductSummary['status']>;
export type ProductCreateRequest = Schemas['ProductCreateRequest'];
export type ProductUpdateRequest = Schemas['ProductUpdateRequest'];
export type StockUpdateRequest = Schemas['StockUpdateRequest'];
export type StockMovement = 'ENTREE' | 'SORTIE';
export type PagedProduct = Schemas['PageProductSummaryDto'];
export type StockCount = components["schemas"]["StockCountDto"];

export type Jwt = Schemas['Jwt'];
export type AuthTokens = Schemas['AuthTokens'];
export type RefreshTokenRequest = Schemas['RefreshTokenRequest'];
export type AuthenticatedUser = Schemas['AuthenticatedUser'];
export type ErrorDto = Schemas['ErrorDto'];

export interface ProductFilters {
    search?: string;
    barcode?: string;
    status?: StockStatus;
    page?: number;
    size?: number;
}