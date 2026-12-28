import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { tap } from 'rxjs';

export interface AuthUser {
  userId: string;
  fullName: string;
  cellPhone: string;
  token: string;
  roles: string[];
}

const KEY = 'madwin.auth';
export const STAFF_ROLES = ['Admin', 'Operator', 'WarehouseKeeper'] as const;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userSignal = signal<AuthUser | null>(this.restore());
  readonly user = this.userSignal.asReadonly();
  readonly isLoggedIn = computed(() => !!this.userSignal()?.token);
  readonly roles = computed(() => this.userSignal()?.roles ?? []);
  readonly isStaff = computed(() => this.roles().some(r => STAFF_ROLES.includes(r as any)));
  readonly isCustomer = computed(() => this.roles().includes('Customer'));

  constructor(private http: HttpClient, private router: Router) {}

  login(cellPhone: string, password: string) {
    return this.http.post<any>(`${environment.apiBaseUrl}/auth/login`, { cellPhone, password })
      .pipe(tap(res => this.setSession(this.normalize(res))));
  }

  register(payload: { firstName: string; lastName: string; cellPhone: string; password: string; address?: string }) {
    return this.http.post<any>(`${environment.apiBaseUrl}/auth/register`, payload)
      .pipe(tap(res => this.setSession(this.normalize(res))));
  }

  logout(returnUrl?: string): void {
    localStorage.removeItem(KEY);
    this.userSignal.set(null);
    this.router.navigate(['/auth/login'], { queryParams: returnUrl ? { returnUrl } : undefined });
  }

  getToken(): string | null { return this.userSignal()?.token ?? null; }

  hasRole(role: string): boolean { return this.roles().includes(role); }

  redirectAfterLogin(defaultUrl = '/'): void {
    const url = new URL(window.location.href);
    const returnUrl = url.searchParams.get('returnUrl') || defaultUrl;
    this.router.navigateByUrl(returnUrl);
  }

  private normalize(res: any): AuthUser {
    const roles = Array.isArray(res?.roles) ? res.roles.filter((x: any) => typeof x === 'string') : [];
    return {
      userId: res.userId ?? res.id,
      fullName: res.fullName ?? '',
      cellPhone: res.cellPhone ?? '',
      token: res.token,
      roles,
    };
  }

  private setSession(user: AuthUser): void {
    localStorage.setItem(KEY, JSON.stringify(user));
    this.userSignal.set(user);
  }

  private restore(): AuthUser | null {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.token) return null;
      return { ...parsed, roles: Array.isArray(parsed.roles) ? parsed.roles : [] };
    } catch { return null; }
  }
}
