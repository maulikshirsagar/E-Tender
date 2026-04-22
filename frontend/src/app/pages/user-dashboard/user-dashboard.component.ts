import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserSidebarComponent } from '../../components/user/user-sidebar.component';
import { DashboardService } from '../../services/api.services';
import { UserDashboard } from '../../models/models';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, UserSidebarComponent],
  template: `
    <div class="app-layout">
      <app-user-sidebar></app-user-sidebar>
      <div class="main-content">

        <div class="top-navbar">
          <div class="page-title">My Dashboard</div>
          <span class="badge" style="background:#dbeafe;color:#1e40af;font-size:11px;padding:4px 10px">
            SUPPLIER
          </span>
        </div>

        <!-- Welcome Banner -->
        <div class="mb-4 p-4"
             style="background:linear-gradient(135deg,#1a3c5e,#2563a8);border-radius:12px;color:#fff">
          <div class="d-flex align-items-center justify-content-between">
            <div>
              <h4 style="margin:0;font-weight:800">Welcome, {{ userName }}!</h4>
              <p style="margin:4px 0 0;color:#bfdbfe;font-size:14px">
                Track your tenders, bids and contracts below.
              </p>
            </div>
            <span style="font-size:60px;opacity:.15">📋</span>
          </div>
        </div>

        <!-- Loading -->
        <div *ngIf="loading" class="text-center py-5">
          <div class="spinner-border text-primary"></div>
        </div>

        <!-- Stat Cards -->
        <div *ngIf="!loading" class="row g-3 mb-4">
          <div class="col-6 col-md-4" *ngFor="let card of statCards">
            <div class="stat-card">
              <div class="stat-icon" [style.background]="card.iconBg"
                   style="width:48px;height:48px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:22px;margin-bottom:12px">
                {{ card.icon }}
              </div>
              <div style="font-size:28px;font-weight:800;color:#1a3c5e">{{ card.value }}</div>
              <div style="font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:.5px;margin-top:2px">
                {{ card.label }}
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="stat-card">
          <h6 style="font-weight:700;color:#1a3c5e;margin-bottom:16px">Quick Actions</h6>
          <div class="d-flex gap-3 flex-wrap">
            <a routerLink="/tenders"
               class="btn btn-sm btn-primary-custom">
              Browse Tenders
            </a>
            <a routerLink="/my-bids"
               class="btn btn-sm"
               style="background:#eff6ff;color:#2563a8;border:1px solid #bfdbfe;border-radius:8px;padding:6px 14px">
              My Bids
            </a>
            <a routerLink="/my-documents"
               class="btn btn-sm"
               style="background:#f0fdf4;color:#166534;border:1px solid #bbf7d0;border-radius:8px;padding:6px 14px">
              Upload Document
            </a>
            <a routerLink="/my-contracts"
               class="btn btn-sm"
               style="background:#fefce8;color:#713f12;border:1px solid #fef08a;border-radius:8px;padding:6px 14px">
              My Contracts
            </a>
          </div>
        </div>

      </div>
    </div>
  `
})
export class UserDashboardComponent implements OnInit {
  loading   = true;
  userName  = '';
  statCards: any[] = [];

  constructor(private dashSvc: DashboardService, private auth: AuthService) {
    this.userName = this.auth.getUserName() ?? 'Supplier';
  }

  ngOnInit() {
    this.dashSvc.getUserDashboard().subscribe({
      next: data => {
        this.loading   = false;
        this.statCards = [
          { icon: '📋', label: 'Applied Tenders',    value: data.appliedTenders,     iconBg: '#dbeafe' },
          { icon: '💼', label: 'Total Bids',          value: data.submittedBids,      iconBg: '#fef9c3' },
          { icon: '✅', label: 'Approved Bids',       value: data.approvedBids,       iconBg: '#d1fae5' },
          { icon: '❌', label: 'Rejected Bids',       value: data.rejectedBids,       iconBg: '#fee2e2' },
          { icon: '⏳', label: 'Pending Bids',        value: data.pendingBids,        iconBg: '#fef3c7' },
          { icon: '🏆', label: 'Awarded Contracts',   value: data.awardedContracts,   iconBg: '#fef9c3' },
          { icon: '📄', label: 'Documents Uploaded',  value: data.uploadedDocuments,  iconBg: '#e0f2fe' },
          { icon: '🔔', label: 'Notifications',       value: data.notificationsCount, iconBg: '#fce7f3' },
        ];
      },
      error: () => { this.loading = false; }
    });
  }
}
