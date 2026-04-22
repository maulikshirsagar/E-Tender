import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-user-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <div class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-icon">🏛️</div>
        <div>
          <div class="brand-text">E-Tender</div>
          <div class="brand-sub">Supplier Portal</div>
        </div>
      </div>

      <nav class="sidebar-nav">
        <div class="nav-section-title">Overview</div>
        <a routerLink="/user-dashboard" routerLinkActive="active">
          <i class="bi bi-speedometer2"></i> Dashboard
        </a>

        <div class="nav-section-title">Tenders</div>
        <a routerLink="/tenders" routerLinkActive="active">
          <i class="bi bi-search"></i> Browse Tenders
        </a>
        <a routerLink="/my-bids" routerLinkActive="active">
          <i class="bi bi-briefcase"></i> My Bids
        </a>

        <div class="nav-section-title">My Account</div>
        <a routerLink="/my-documents" routerLinkActive="active">
          <i class="bi bi-folder2-open"></i> My Documents
        </a>
        <a routerLink="/my-contracts" routerLinkActive="active">
          <i class="bi bi-award"></i> My Contracts
        </a>
        <a routerLink="/notifications" routerLinkActive="active">
          <i class="bi bi-bell"></i> Notifications
        </a>
        <a routerLink="/feedback" routerLinkActive="active">
          <i class="bi bi-chat-square-dots"></i> Feedback
        </a>
        <a routerLink="/profile" routerLinkActive="active">
          <i class="bi bi-person-circle"></i> Profile
        </a>

        <div class="nav-section-title">Info</div>
        <a routerLink="/about" routerLinkActive="active">
          <i class="bi bi-info-circle"></i> About Us
        </a>
        <a routerLink="/contact" routerLinkActive="active">
          <i class="bi bi-envelope"></i> Contact Us
        </a>
      </nav>

      <div class="sidebar-footer">
        <div style="font-size:12px;color:#94a3b8;margin-bottom:8px">
          <i class="bi bi-person-fill me-1"></i>{{ userName }}
        </div>
        <button class="btn btn-sm w-100" style="background:rgba(239,68,68,0.15);color:#f87171;border:1px solid rgba(239,68,68,0.3)"
                (click)="logout()">
          <i class="bi bi-box-arrow-left me-2"></i>Logout
        </button>
      </div>
    </div>
  `
})
export class UserSidebarComponent {
  userName = this.auth.getUserName() ?? '';
  constructor(private auth: AuthService) {}
  logout() { this.auth.logout(); }
}
