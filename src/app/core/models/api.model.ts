/**
 * Generic envelope returned by the API.
 *
 * Placeholder shape — align it with the actual MadWin.BackEnd response
 * contract once the API integration starts.
 */
export interface ApiResponse<T> {
  data: T;
  succeeded: boolean;
  message?: string;
  errors?: string[];
}
