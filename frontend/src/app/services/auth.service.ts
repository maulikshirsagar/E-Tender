import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse } from '../models/models';

const API = 'http://localhost:8080/api/auth';

@Injectable({ providedIn: 'root' })
export class AuthService {

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API}/login`, { email, password }).pipe(
      tap(res => this.saveSession(res))
    );
  }

  register(data: any): Observable<string> {
    return this.http.post(`${API}/register`, data, { responseType: 'text' });
  }

  logout(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  private saveSession(res: AuthResponse): void {
    localStorage.setItem('token',    res.token);
    localStorage.setItem('userId',   String(res.id));
    localStorage.setItem('userName', res.fullName);
    localStorage.setItem('userEmail',res.email);
    localStorage.setItem('userRole', res.role);
  }

  getToken():    string | null { return localStorage.getItem('token'); }
  getRole():     string | null { return localStorage.getItem('userRole'); }
  getUserName(): string | null { return localStorage.getItem('userName'); }
  getUserId():   string | null { return localStorage.getItem('userId'); }

  isLoggedIn(): boolean { return !!this.getToken(); }
  isAdmin():    boolean { return this.getRole() === 'ADMIN'; }
  isUser():     boolean { return this.getRole() === 'USER'; }
}
