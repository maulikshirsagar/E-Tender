import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminSidebarComponent } from '../../components/admin/admin-sidebar.component';
import { UserSidebarComponent } from '../../components/user/user-sidebar.component';
import { UserService } from '../../services/api.services';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AdminSidebarComponent, UserSidebarComponent],
  template: `
    <div class="app-layout">
      <app-admin-sidebar *ngIf="isAdmin"></app-admin-sidebar>
      <app-user-sidebar  *ngIf="!isAdmin"></app-user-sidebar>
      <div class="main-content">
        <div class="top-navbar"><div class="page-title">My Profile</div></div>
        <div *ngIf="msg" class="alert alert-success alert-custom">{{ msg }}</div>
        <div *ngIf="err" class="alert alert-danger  alert-custom">{{ err }}</div>

        <div class="row g-4">
          <!-- Profile Info -->
          <div class="col-md-8">
            <div class="form-card">
              <h6 style="font-weight:700;color:#1a3c5e;margin-bottom:20px">Edit Profile</h6>
              <form [formGroup]="profileForm" (ngSubmit)="saveProfile()">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label">Full Name *</label>
                    <input formControlName="fullName" class="form-control">
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">Mobile</label>
                    <input formControlName="mobile" class="form-control">
                  </div>
                  <div class="col-12">
                    <label class="form-label">Organization Name</label>
                    <input formControlName="organizationName" class="form-control">
                  </div>
                  <div class="col-12">
                    <label class="form-label">Email (read-only)</label>
                    <input [value]="email" class="form-control" readonly style="background:#f8fafc">
                  </div>
                </div>
                <button type="submit" class="btn btn-sm btn-primary-custom mt-3" [disabled]="saving">
                  <span *ngIf="saving" class="spinner-border spinner-border-sm me-2"></span>Save Changes
                </button>
              </form>
            </div>
          </div>

          <!-- Role + Password Card -->
          <div class="col-md-4">
            <div class="form-card mb-3" style="text-align:center">
              <div style="font-size:56px;margin-bottom:12px">👤</div>
              <h5 style="font-weight:800;color:#1a3c5e">{{ profileForm.value.fullName }}</h5>
              <span class="badge" [style.background]="isAdmin ? '#fee2e2' : '#dbeafe'"
                    [style.color]="isAdmin ? '#991b1b' : '#1e40af'" style="font-size:12px">
                {{ isAdmin ? 'ADMIN' : 'SUPPLIER' }}
              </span>
              <p style="font-size:13px;color:#64748b;margin-top:8px">{{ email }}</p>
            </div>

            <div class="form-card">
              <h6 style="font-weight:700;color:#1a3c5e;margin-bottom:16px">Change Password</h6>
              <form [formGroup]="pwdForm" (ngSubmit)="changePassword()">
                <div class="mb-2">
                  <label class="form-label" style="font-size:12px">Current Password</label>
                  <input type="password" formControlName="currentPassword" class="form-control form-control-sm">
                </div>
                <div class="mb-2">
                  <label class="form-label" style="font-size:12px">New Password</label>
                  <input type="password" formControlName="newPassword" class="form-control form-control-sm">
                </div>
                <button type="submit" class="btn btn-sm w-100 mt-2" style="background:#1a3c5e;color:#fff;border:none">
                  Update Password
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  profileForm!: FormGroup;
  pwdForm!:     FormGroup;
  email     = '';
  isAdmin   = false;
  saving    = false;
  msg       = '';
  err       = '';

  constructor(private fb: FormBuilder, private svc: UserService, private auth: AuthService) {
    this.isAdmin = auth.isAdmin();
    this.email   = auth.getUserName() ?? '';
  }

  ngOnInit() {
    this.profileForm = this.fb.group({ fullName: ['', Validators.required], mobile: [''], organizationName: [''] });
    this.pwdForm     = this.fb.group({ currentPassword: ['', Validators.required], newPassword: ['', [Validators.required, Validators.minLength(6)]] });

    this.svc.getMe().subscribe({ next: u => {
      this.email = u.email;
      this.profileForm.patchValue({ fullName: u.fullName, mobile: u.mobile, organizationName: u.organizationName });
    }});
  }

  saveProfile() {
    if (this.profileForm.invalid) return;
    this.saving = true;
    this.svc.updateMe(this.profileForm.value).subscribe({
      next: () => { this.saving = false; this.msg = 'Profile updated successfully!'; },
      error: e => { this.saving = false; this.err = e.error?.message || 'Update failed'; }
    });
  }

  changePassword() {
    if (this.pwdForm.invalid) return;
    this.svc.changePassword(this.pwdForm.value).subscribe({
      next: m  => { this.msg = m; this.pwdForm.reset(); },
      error: e => { this.err = e.error?.message || 'Password change failed'; }
    });
  }
}
