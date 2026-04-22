import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="text-center mb-4">
          <div class="auth-logo">🏛️</div>
          <h2 style="font-weight:800;color:#1a3c5e">Welcome Back</h2>
          <p style="color:#64748b;font-size:14px">Sign in to your E-Tender account</p>
        </div>

        <div *ngIf="error" class="alert alert-danger alert-custom">{{ error }}</div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="mb-3">
            <label class="form-label">Email Address</label>
            <input type="email" formControlName="email" class="form-control"
                   placeholder="you@example.com">
            <div *ngIf="f['email'].invalid && f['email'].touched" class="text-danger" style="font-size:12px;margin-top:4px">
              Valid email is required
            </div>
          </div>

          <div class="mb-4">
            <label class="form-label">Password</label>
            <div class="position-relative">
              <input [type]="showPwd ? 'text' : 'password'" formControlName="password"
                     class="form-control" placeholder="••••••••">
              <button type="button" class="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-2"
                      style="background:none;border:none;color:#64748b" (click)="showPwd = !showPwd">
                <i [class]="showPwd ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
              </button>
            </div>
            <div *ngIf="f['password'].invalid && f['password'].touched" class="text-danger" style="font-size:12px;margin-top:4px">
              Password is required
            </div>
          </div>

          <button type="submit" class="btn btn-primary-custom w-100 py-2"
                  [disabled]="loading">
            <span *ngIf="loading" class="spinner-border spinner-border-sm me-2"></span>
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="text-center mt-3" style="font-size:14px">
          Don't have an account?
          <a routerLink="/register" style="color:#2563a8;font-weight:600">Register here</a>
        </div>

        <hr style="margin:20px 0">
        <div style="font-size:12px;color:#94a3b8;text-align:center">
          <strong>Demo credentials:</strong><br>
          Admin: admin&#64;etender.com / Admin&#64;123<br>
          User: supplier&#64;etender.com / User&#64;123
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  form:    FormGroup;
  loading  = false;
  error    = '';
  showPwd  = false;

  get f() { return this.form.controls; }

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.error   = '';

    this.auth.login(this.f['email'].value, this.f['password'].value).subscribe({
      next: res => {
        this.loading = false;
        this.router.navigate([res.role === 'ADMIN' ? '/admin-dashboard' : '/user-dashboard']);
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Invalid email or password';
      }
    });
  }
}
