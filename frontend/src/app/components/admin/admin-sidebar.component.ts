import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <div class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-icon">🏛️</div>
        <div>
          <div class="brand-text">E-Tender</div>
          <div class="brand-sub">Admin Panel</div>
        </div>
      </div>

      <nav class="sidebar-nav">
        <div class="nav-section-title">Overview</div>
        <a routerLink="/admin-dashboard" routerLinkActive="active">
          <i class="bi bi-speedometer2"></i> Dashboard
        </a>

        <div class="nav-section-title">Tender Management</div>
        <a routerLink="/tender-management" routerLinkActive="active">
          <i class="bi bi-file-earmark-text"></i> Tenders
        </a>
        <a routerLink="/bid-management" routerLinkActive="active">
          <i class="bi bi-briefcase"></i> Bids
        </a>
        <a routerLink="/contract-allotment" routerLinkActive="active">
          <i class="bi bi-award"></i> Contracts
        </a>

        <div class="nav-section-title">Documents & Reports</div>
        <a routerLink="/document-management" routerLinkActive="active">
          <i class="bi bi-folder2-open"></i> Documents
        </a>
        <a routerLink="/reports" routerLinkActive="active">
          <i class="bi bi-bar-chart-line"></i> Reports
        </a>

        <div class="nav-section-title">Communication</div>
        <a routerLink="/notifications" routerLinkActive="active">
          <i class="bi bi-bell"></i> Notifications
        </a>
        <a routerLink="/feedback" routerLinkActive="active">
          <i class="bi bi-chat-square-dots"></i> Feedback
        </a>

        <div class="nav-section-title">Account</div>
        <a routerLink="/profile" routerLinkActive="active">
          <i class="bi bi-person-circle"></i> Profile
        </a>
        <a routerLink="/about" routerLinkActive="active">
          <i class="bi bi-info-circle"></i> About
        </a>
      </nav>

      <div class="sidebar-footer">
        <button class="btn btn-sm w-100" style="background:rgba(239,68,68,0.15);color:#f87171;border:1px solid rgba(239,68,68,0.3)"
                (click)="logout()">
          <i class="bi bi-box-arrow-left me-2"></i>Logout
        </button>
      </div>
    </div>
  `
})
export class AdminSidebarComponent {
  constructor(private auth: AuthService) {}
  logout() { this.auth.logout(); }
}
