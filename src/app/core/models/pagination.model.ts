/** Query parameters for paged API endpoints. */
export interface PageQuery {
  page: number;
  pageSize: number;
  search?: string;
}

/** Paged result returned by paged API endpoints. */
export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
