import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ContactService } from '../../services/api.services';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <nav class="navbar" style="background:#0f1f2e;padding:12px 40px">
      <a class="navbar-brand d-flex align-items-center gap-2" routerLink="/home">
        <span style="background:#f59e0b;border-radius:8px;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:18px">🏛️</span>
        <span style="color:#fff;font-weight:800;font-size:18px">E-Tender Platform</span>
      </a>
      <div class="ms-auto d-flex gap-3">
        <a routerLink="/about" style="color:#94a3b8;text-decoration:none;font-size:14px">About</a>
        <a routerLink="/login" class="btn btn-sm btn-outline-light">Login</a>
      </div>
    </nav>

    <section style="background:linear-gradient(135deg,#0f1f2e,#1a3c5e);color:#fff;padding:60px 0;text-align:center">
      <h1 style="font-size:40px;font-weight:900">Contact Us</h1>
      <p style="color:#94a3b8">Have a question? We'd love to hear from you.</p>
    </section>

    <section style="padding:60px 0;background:#f0f4f8">
      <div class="container">
        <div class="row g-4 justify-content-center">
          <div class="col-md-7">
            <div class="form-card">
              <h5 style="font-weight:700;color:#1a3c5e;margin-bottom:20px">Send a Message</h5>

              <div *ngIf="success" class="alert alert-success alert-custom">{{ success }}</div>
              <div *ngIf="error"   class="alert alert-danger  alert-custom">{{ error }}</div>

              <form [formGroup]="form" (ngSubmit)="submit()">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label">Your Name *</label>
                    <input formControlName="name" class="form-control" placeholder="Full name">
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">Email *</label>
                    <input type="email" formControlName="email" class="form-control" placeholder="you@example.com">
                  </div>
                  <div class="col-12">
                    <label class="form-label">Subject</label>
                    <input formControlName="subject" class="form-control" placeholder="What is this about?">
                  </div>
                  <div class="col-12">
                    <label class="form-label">Message *</label>
                    <textarea formControlName="message" class="form-control" rows="5"
                              placeholder="Your message..."></textarea>
                  </div>
                </div>
                <button type="submit" class="btn btn-primary-custom w-100 mt-3 py-2" [disabled]="loading || form.invalid">
                  <span *ngIf="loading" class="spinner-border spinner-border-sm me-2"></span>
                  Send Message
                </button>
              </form>
            </div>
          </div>

          <div class="col-md-3">
            <div class="stat-card" style="border-left:4px solid #f59e0b">
              <h6 style="font-weight:700;color:#1a3c5e">Contact Info</h6>
              <div style="font-size:14px;color:#475569;margin-top:12px">
                <p><i class="bi bi-envelope me-2" style="color:#f59e0b"></i>support&#64;etender.gov.in</p>
                <p><i class="bi bi-telephone me-2" style="color:#f59e0b"></i>1800-XXX-XXXX</p>
                <p><i class="bi bi-geo-alt me-2" style="color:#f59e0b"></i>Government Complex, New Delhi - 110001</p>
                <p><i class="bi bi-clock me-2" style="color:#f59e0b"></i>Mon–Fri, 9 AM – 5 PM</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class ContactComponent {
  form:    FormGroup;
  loading  = false;
  success  = '';
  error    = '';

  constructor(private fb: FormBuilder, private svc: ContactService) {
    this.form = this.fb.group({
      name:    ['', Validators.required],
      email:   ['', [Validators.required, Validators.email]],
      subject: [''],
      message: ['', Validators.required]
    });
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.svc.submit(this.form.value).subscribe({
      next: m  => { this.loading = false; this.success = m; this.form.reset(); },
      error: () => { this.loading = false; this.error = 'Failed to send message. Please try again.'; }
    });
  }
}
