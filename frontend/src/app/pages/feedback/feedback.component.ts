import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminSidebarComponent } from '../../components/admin/admin-sidebar.component';
import { UserSidebarComponent } from '../../components/user/user-sidebar.component';
import { FeedbackService } from '../../services/api.services';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-feedback',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AdminSidebarComponent, UserSidebarComponent],
  template: `
    <div class="app-layout">
      <app-admin-sidebar *ngIf="isAdmin"></app-admin-sidebar>
      <app-user-sidebar  *ngIf="!isAdmin"></app-user-sidebar>
      <div class="main-content">
        <div class="top-navbar"><div class="page-title">Feedback & Reviews</div></div>
        <div *ngIf="msg" class="alert alert-success alert-custom">{{ msg }}</div>

        <!-- Submit Form (User only) -->
        <div *ngIf="!isAdmin" class="form-card mb-4">
          <h6 style="font-weight:700;color:#1a3c5e;margin-bottom:16px">Submit Your Feedback</h6>
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="mb-3">
              <label class="form-label">Rating</label>
              <div class="d-flex gap-2">
                <button type="button" *ngFor="let s of [1,2,3,4,5]" class="btn btn-sm"
                        [style.background]="form.value.rating >= s ? '#f59e0b' : '#e2e8f0'"
                        [style.color]="form.value.rating >= s ? '#fff' : '#64748b'"
                        style="border:none;border-radius:50%;width:36px;height:36px"
                        (click)="form.patchValue({rating:s})">{{ s }}★</button>
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label">Comment</label>
              <textarea formControlName="comment" class="form-control" rows="3"
                        placeholder="Share your experience with the platform..."></textarea>
            </div>
            <button type="submit" class="btn btn-sm btn-primary-custom" [disabled]="form.invalid">Submit Feedback</button>
          </form>
        </div>

        <!-- Feedback List -->
        <div *ngIf="loading" class="text-center py-4"><div class="spinner-border text-primary"></div></div>
        <div class="row g-3" *ngIf="!loading">
          <div class="col-md-6" *ngFor="let f of feedbacks">
            <div class="stat-card">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <div style="font-size:20px;margin-bottom:4px">{{ '★'.repeat(f.rating) }}<span style="color:#e2e8f0">{{ '★'.repeat(5-f.rating) }}</span></div>
                  <p style="font-size:14px;color:#475569;margin:4px 0">{{ f.comment }}</p>
                  <span style="font-size:12px;color:#94a3b8">
                    <i class="bi bi-person me-1"></i>{{ f.userName }} · {{ f.createdAt | date:'dd MMM yyyy' }}
                  </span>
                </div>
                <button *ngIf="isAdmin" class="btn btn-sm" style="background:#fee2e2;color:#991b1b;border:none" (click)="delete(f.id)">
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </div>
          </div>
          <div *ngIf="feedbacks.length === 0" class="col-12">
            <div class="empty-state"><i class="bi bi-chat-square-dots"></i><br>No feedback yet</div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class FeedbackComponent implements OnInit {
  feedbacks: any[] = [];
  form!:     FormGroup;
  loading    = true;
  msg        = '';
  isAdmin    = false;

  constructor(private svc: FeedbackService, private auth: AuthService, private fb: FormBuilder) {
    this.isAdmin = auth.isAdmin();
  }

  ngOnInit() {
    this.form = this.fb.group({ rating: [0, [Validators.required, Validators.min(1)]], comment: [''] });
    this.svc.getAll().subscribe({ next: d => { this.feedbacks = d; this.loading = false; }, error: () => this.loading = false });
  }

  submit() {
    this.svc.submit(this.form.value).subscribe({ next: () => { this.msg = 'Thank you for your feedback!'; this.form.reset(); this.ngOnInit(); } });
  }

  delete(id: number) {
    this.svc.delete(id).subscribe({ next: () => { this.msg = 'Deleted'; this.ngOnInit(); } });
  }
}
