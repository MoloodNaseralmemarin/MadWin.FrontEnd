import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { tap } from 'rxjs';

export interface AuthUser { userId: string; fullName: string; cellPhone: string; token: string; }

const KEY = 'madwin.auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userSignal = signal<AuthUser | null>(this.restore());
  readonly user = this.userSignal.asReadonly();
  readonly isLoggedIn = computed(() => !!this.userSignal()?.token);

  constructor(private http: HttpClient, private router: Router) {}

  login(cellPhone: string, password: string) {
    return this.http.post<AuthUser & { token: string }>(`${environment.apiBaseUrl}/auth/login`, { cellPhone, password })
      .pipe(tap(res => this.setSession(this.normalize(res))));
  }

  register(payload: { firstName: string; lastName: string; cellPhone: string; password: string; address?: string }) {
    return this.http.post<AuthUser & { token: string }>(`${environment.apiBaseUrl}/auth/register`, payload)
      .pipe(tap(res => this.setSession(this.normalize(res))));
  }

  logout(returnUrl?: string): void {
    localStorage.removeItem(KEY);
    this.userSignal.set(null);
    this.router.navigate(['/auth/login'], { queryParams: returnUrl ? { returnUrl } : undefined });
  }

  getToken(): string | null { return this.userSignal()?.token ?? null; }

  redirectAfterLogin(defaultUrl = '/'): void {
    const url = new URL(window.location.href);
    const returnUrl = url.searchParams.get('returnUrl') || defaultUrl;
    this.router.navigateByUrl(returnUrl);
  }

  private normalize(res: any): AuthUser {
    return { userId: res.userId ?? res.id, fullName: res.fullName ?? '', cellPhone: res.cellPhone ?? '', token: res.token };
  }

  private setSession(user: AuthUser): void {
    localStorage.setItem(KEY, JSON.stringify(user));
    this.userSignal.set(user);
  }

  private restore(): AuthUser | null {
    try { const raw = localStorage.getItem(KEY); if (!raw) return null; return JSON.parse(raw); } catch { return null; }
  }
}
