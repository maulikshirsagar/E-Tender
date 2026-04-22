import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card" style="max-width:500px">
        <div class="text-center mb-4">
          <div class="auth-logo">📋</div>
          <h2 style="font-weight:800;color:#1a3c5e">Create Account</h2>
          <p style="color:#64748b;font-size:14px">Register as a supplier on E-Tender Platform</p>
        </div>

        <div *ngIf="error"   class="alert alert-danger   alert-custom">{{ error }}</div>
        <div *ngIf="success" class="alert alert-success  alert-custom">
          {{ success }} <a routerLink="/login">Login now →</a>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" *ngIf="!success">
          <div class="row g-3">
            <div class="col-12">
              <label class="form-label">Full Name *</label>
              <input formControlName="fullName" class="form-control" placeholder="Rajesh Kumar">
              <div *ngIf="f['fullName'].invalid && f['fullName'].touched" class="text-danger" style="font-size:12px;margin-top:4px">Full name is required</div>
            </div>

            <div class="col-md-6">
              <label class="form-label">Email *</label>
              <input type="email" formControlName="email" class="form-control" placeholder="you@company.com">
              <div *ngIf="f['email'].invalid && f['email'].touched" class="text-danger" style="font-size:12px;margin-top:4px">Valid email required</div>
            </div>

            <div class="col-md-6">
              <label class="form-label">Mobile *</label>
              <input formControlName="mobile" class="form-control" placeholder="10-digit number">
              <div *ngIf="f['mobile'].invalid && f['mobile'].touched" class="text-danger" style="font-size:12px;margin-top:4px">Valid 10-digit mobile required</div>
            </div>

            <div class="col-12">
              <label class="form-label">Organization Name</label>
              <input formControlName="organizationName" class="form-control" placeholder="Your company name">
            </div>

            <div class="col-md-6">
              <label class="form-label">Password *</label>
              <input type="password" formControlName="password" class="form-control" placeholder="Min 6 characters">
              <div *ngIf="f['password'].invalid && f['password'].touched" class="text-danger" style="font-size:12px;margin-top:4px">Min 6 characters required</div>
            </div>

            <div class="col-md-6">
              <label class="form-label">Confirm Password *</label>
              <input type="password" formControlName="confirmPassword" class="form-control" placeholder="Repeat password">
              <div *ngIf="form.errors?.['mismatch'] && f['confirmPassword'].touched" class="text-danger" style="font-size:12px;margin-top:4px">Passwords do not match</div>
            </div>
          </div>

          <button type="submit" class="btn btn-primary-custom w-100 py-2 mt-4"
                  [disabled]="loading">
            <span *ngIf="loading" class="spinner-border spinner-border-sm me-2"></span>
            {{ loading ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>

        <div class="text-center mt-3" style="font-size:14px">
          Already have an account?
          <a routerLink="/login" style="color:#2563a8;font-weight:600">Sign in</a>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  form:    FormGroup;
  loading  = false;
  error    = '';
  success  = '';

  get f() { return this.form.controls; }

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      fullName:        ['', Validators.required],
      email:           ['', [Validators.required, Validators.email]],
      mobile:          ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      organizationName:[''],
      password:        ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatch });
  }

  passwordMatch(g: FormGroup) {
    const p = g.get('password')?.value;
    const c = g.get('confirmPassword')?.value;
    return p === c ? null : { mismatch: true };
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';

    const { confirmPassword, ...payload } = this.form.value;

    this.auth.register(payload).subscribe({
      next: msg => { this.loading = false; this.success = msg; },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Registration failed. Please try again.';
      }
    });
  }
}
