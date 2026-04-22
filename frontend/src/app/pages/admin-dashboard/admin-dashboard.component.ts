import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminSidebarComponent } from '../../components/admin/admin-sidebar.component';
import { DashboardService } from '../../services/api.services';
import { AdminDashboard } from '../../models/models';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, AdminSidebarComponent],
  template: `
    <div class="app-layout">
      <app-admin-sidebar></app-admin-sidebar>
      <div class="main-content">

        <!-- Top Navbar -->
        <div class="top-navbar">
          <div class="page-title">Admin Dashboard</div>
          <div class="d-flex align-items-center gap-3">
            <span style="font-size:13px;color:#64748b">
              <i class="bi bi-person-circle me-1"></i>{{ userName }}
            </span>
            <span class="badge" style="background:#dcfce7;color:#166534;font-size:11px">ADMIN</span>
          </div>
        </div>

        <!-- Welcome Banner -->
        <div class="mb-4 p-4" style="background:linear-gradient(135deg,#1a3c5e,#2563a8);border-radius:12px;color:#fff">
          <div class="d-flex align-items-center justify-content-between">
            <div>
              <h4 style="margin:0;font-weight:800">Good day, {{ userName }}! 👋</h4>
              <p style="margin:4px 0 0;color:#bfdbfe;font-size:14px">Here's your platform overview for today.</p>
            </div>
            <span style="font-size:60px;opacity:.2">🏛️</span>
          </div>
        </div>

        <!-- Stat Cards -->
        <div *ngIf="stats" class="row g-3 mb-4">
          <div class="col-6 col-md-4 col-lg-3" *ngFor="let card of statCards">
            <div class="stat-card">
              <div class="stat-icon" [style.background]="card.iconBg">{{ card.icon }}</div>
              <div class="stat-value">{{ card.value }}</div>
              <div class="stat-label">{{ card.label }}</div>
            </div>
          </div>
        </div>

        <div *ngIf="loading" class="text-center py-5">
          <div class="spinner-border text-primary"></div>
        </div>

        <!-- Quick Actions -->
        <div class="row g-3">
          <div class="col-12">
            <div class="stat-card">
              <h6 style="font-weight:700;color:#1a3c5e;margin-bottom:16px">Quick Actions</h6>
              <div class="d-flex gap-3 flex-wrap">
                <a routerLink="/tender-management" class="btn btn-sm btn-primary-custom">
                  <i class="bi bi-plus-circle me-2"></i>New Tender
                </a>
                <a routerLink="/bid-management" class="btn btn-sm" style="background:#eff6ff;color:#2563a8;border:1px solid #bfdbfe">
                  <i class="bi bi-briefcase me-2"></i>Review Bids
                </a>
                <a routerLink="/document-management" class="btn btn-sm" style="background:#f0fdf4;color:#166534;border:1px solid #bbf7d0">
                  <i class="bi bi-folder2-open me-2"></i>Verify Documents
                </a>
                <a routerLink="/contract-allotment" class="btn btn-sm" style="background:#fefce8;color:#713f12;border:1px solid #fef08a">
                  <i class="bi bi-award me-2"></i>Allot Contract
                </a>
                <a routerLink="/reports" class="btn btn-sm" style="background:#fdf4ff;color:#581c87;border:1px solid #e9d5ff">
                  <i class="bi bi-bar-chart-line me-2"></i>View Reports
                </a>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  loading = true;
  stats: AdminDashboard | null = null;
  userName = '';
  statCards: any[] = [];

  constructor(private dashSvc: DashboardService, private auth: AuthService) {
    this.userName = this.auth.getUserName() ?? 'Admin';
  }

  ngOnInit() {
    this.dashSvc.getAdminDashboard().subscribe({
      next: data => {
        this.stats = data;
        this.loading = false;
        this.buildCards(data);
      },
      error: () => { this.loading = false; }
    });
  }

  buildCards(d: AdminDashboard) {
    this.statCards = [
      { icon: '📋', label: 'Total Tenders',      value: d.totalTenders,      iconBg: '#dbeafe' },
      { icon: '🟢', label: 'Active Tenders',     value: d.activeTenders,     iconBg: '#dcfce7' },
      { icon: '🔴', label: 'Closed Tenders',     value: d.closedTenders,     iconBg: '#fee2e2' },
      { icon: '💼', label: 'Total Bids',          value: d.totalBids,         iconBg: '#fef9c3' },
      { icon: '⏳', label: 'Pending Bids',        value: d.pendingBids,       iconBg: '#fef3c7' },
      { icon: '✅', label: 'Approved Bids',       value: d.approvedBids,      iconBg: '#d1fae5' },
      { icon: '📄', label: 'Verified Docs',       value: d.verifiedDocuments, iconBg: '#e0f2fe' },
      { icon: '👥', label: 'Total Users',         value: d.totalUsers,        iconBg: '#f3e8ff' },
      { icon: '🏆', label: 'Contracts',           value: d.totalContracts,    iconBg: '#fef9c3' },
      { icon: '🔔', label: 'Notifications',       value: d.totalNotifications,iconBg: '#fce7f3' },
    ];
  }
}
