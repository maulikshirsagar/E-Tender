import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminSidebarComponent } from '../../components/admin/admin-sidebar.component';
import { UserSidebarComponent } from '../../components/user/user-sidebar.component';
import { NotificationService } from '../../services/api.services';
import { AuthService } from '../../services/auth.service';
import { Notification } from '../../models/models';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AdminSidebarComponent, UserSidebarComponent],
  template: `
    <div class="app-layout">
      <app-admin-sidebar *ngIf="isAdmin"></app-admin-sidebar>
      <app-user-sidebar  *ngIf="!isAdmin"></app-user-sidebar>
      <div class="main-content">

        <div class="top-navbar">
          <div class="page-title">Notifications</div>
          <button *ngIf="isAdmin"
                  class="btn btn-sm btn-primary-custom"
                  (click)="showForm = !showForm">
            + New Notification
          </button>
        </div>

        <div *ngIf="msg"
             style="background:#d1fae5;color:#065f46;border:1px solid #a7f3d0;
                    border-radius:8px;padding:12px 16px;margin-bottom:14px;font-size:13px">
          ✅ {{ msg }}
        </div>

        <!-- Create Form (Admin only) -->
        <div *ngIf="isAdmin && showForm"
             style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;
                    padding:20px;margin-bottom:16px">
          <h6 style="font-weight:700;color:#1a3c5e;margin-bottom:16px">
            Create Notification
          </h6>
          <form [formGroup]="form" (ngSubmit)="save()">
            <div class="row g-3">
              <div class="col-md-8">
                <label style="font-size:12px;font-weight:600;color:#374151;
                              display:block;margin-bottom:4px">Title</label>
                <input formControlName="title" class="form-control"
                       placeholder="Notification title">
              </div>
              <div class="col-md-4">
                <label style="font-size:12px;font-weight:600;color:#374151;
                              display:block;margin-bottom:4px">Target</label>
                <select formControlName="targetRole" class="form-select">
                  <option value="ALL">All Users</option>
                  <option value="USER">Suppliers Only</option>
                  <option value="ADMIN">Admins Only</option>
                </select>
              </div>
              <div class="col-12">
                <label style="font-size:12px;font-weight:600;color:#374151;
                              display:block;margin-bottom:4px">Message</label>
                <textarea formControlName="message" class="form-control"
                          rows="3" placeholder="Enter notification message..."></textarea>
              </div>
            </div>
            <div class="d-flex gap-2 mt-3">
              <button type="submit" class="btn btn-sm btn-primary-custom">
                Post Notification
              </button>
              <button type="button" class="btn btn-sm btn-outline-secondary"
                      (click)="showForm = false">
                Cancel
              </button>
            </div>
          </form>
        </div>

        <!-- Loading -->
        <div *ngIf="loading" class="text-center py-4">
          <div class="spinner-border text-primary"></div>
        </div>

        <!-- Notifications List -->
        <div *ngIf="!loading" class="row g-3">
          <div class="col-12" *ngFor="let n of notifications">
            <div style="background:#fff;border-left:4px solid #2563a8;
                        border-radius:0 8px 8px 0;padding:14px 16px;
                        border-top:1px solid #e2e8f0;border-right:1px solid #e2e8f0;
                        border-bottom:1px solid #e2e8f0">
              <div style="display:flex;justify-content:space-between;align-items:flex-start">
                <div style="flex:1">
                  <div style="font-weight:700;color:#1a3c5e;font-size:14px;margin-bottom:4px">
                    {{ n.title }}
                  </div>
                  <div style="color:#475569;font-size:13px;margin-bottom:6px;line-height:1.5">
                    {{ n.message }}
                  </div>
                  <div style="font-size:11px;color:#94a3b8">
                    🕐 {{ formatDate(n.createdAt) }}
                    &nbsp;·&nbsp;
                    Target: {{ n.targetRole }}
                  </div>
                </div>
                <button *ngIf="isAdmin"
                        (click)="delete(n.id)"
                        style="background:#fee2e2;color:#991b1b;border:none;
                               border-radius:6px;padding:4px 10px;font-size:11px;
                               cursor:pointer;margin-left:12px;flex-shrink:0">
                  🗑 Delete
                </button>
              </div>
            </div>
          </div>

          <div *ngIf="notifications.length === 0" class="col-12"
               style="text-align:center;padding:60px 20px;color:#94a3b8">
            <div style="font-size:48px;margin-bottom:12px">🔔</div>
            <div style="font-size:14px">No notifications yet</div>
          </div>
        </div>

      </div>
    </div>
  `
})
export class NotificationsComponent implements OnInit {
  notifications: Notification[] = [];
  form!:    FormGroup;
  showForm  = false;
  loading   = true;
  msg       = '';
  isAdmin   = false;

  constructor(
    private svc:  NotificationService,
    private auth: AuthService,
    private fb:   FormBuilder
  ) {
    this.isAdmin = auth.isAdmin();
  }

  ngOnInit() {
    this.form = this.fb.group({
      title:      ['', Validators.required],
      message:    ['', Validators.required],
      targetRole: ['ALL']
    });
    this.svc.getAll().subscribe({
      next: data => { this.notifications = data; this.loading = false; },
      error: ()   => { this.loading = false; }
    });
  }

  save() {
    if (this.form.invalid) return;
    this.svc.create(this.form.value).subscribe({
      next: () => {
        this.msg      = 'Notification posted successfully';
        this.showForm = false;
        this.form.reset({ targetRole: 'ALL' });
        this.ngOnInit();
        setTimeout(() => this.msg = '', 3000);
      }
    });
  }

  delete(id: number) {
    if (!confirm('Delete this notification?')) return;
    this.svc.delete(id).subscribe({
      next: () => { this.msg = 'Notification deleted'; this.ngOnInit(); }
    });
  }

  formatDate(raw: any): string {
    if (!raw) return '—';
    try {
      let d: Date;
      if (Array.isArray(raw)) {
        d = new Date(raw[0], raw[1] - 1, raw[2], raw[3] || 0, raw[4] || 0, raw[5] || 0);
      } else {
        d = new Date(raw);
      }
      if (isNaN(d.getTime())) return '—';
      return d.toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch { return '—'; }
  }
}
