import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <!-- Navbar -->
    <nav class="navbar navbar-expand-lg" style="background:#0f1f2e;padding:12px 40px">
      <a class="navbar-brand d-flex align-items-center gap-2" href="#">
        <span style="background:#f59e0b;border-radius:8px;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:18px">🏛️</span>
        <span style="color:#fff;font-weight:800;font-size:18px">E-Tender Platform</span>
      </a>
      <div class="ms-auto d-flex gap-3">
        <ng-container *ngIf="!isLoggedIn">
          <a routerLink="/login" class="btn btn-outline-light btn-sm">Login</a>
          <a routerLink="/register" class="btn btn-sm" style="background:#f59e0b;color:#000;font-weight:600">Register</a>
        </ng-container>
        <ng-container *ngIf="isLoggedIn">
          <a [routerLink]="isAdmin ? '/admin-dashboard' : '/user-dashboard'"
             class="btn btn-sm" style="background:#f59e0b;color:#000;font-weight:600">
             Go to Dashboard
          </a>
        </ng-container>
      </div>
    </nav>

    <!-- Hero -->
    <section class="hero-section">
      <div class="container">
        <div class="row align-items-center">
          <div class="col-lg-7">
            <div class="hero-badge">Government Procurement Portal</div>
            <h1 style="font-size:48px;font-weight:900;line-height:1.1;margin-bottom:20px">
              Digital Tendering<br><span style="color:#f59e0b">Made Simple</span>
            </h1>
            <p style="font-size:17px;color:#94a3b8;margin-bottom:32px;max-width:540px">
              Transparent, secure and efficient procurement. Browse active tenders,
              submit competitive bids, and track your contracts — all in one platform.
            </p>
            <div class="d-flex gap-3 flex-wrap">
              <a routerLink="/register" class="btn btn-lg px-5"
                 style="background:#f59e0b;color:#000;font-weight:700;border-radius:10px">
                Get Started →
              </a>
              <a routerLink="/about" class="btn btn-lg px-5 btn-outline-light" style="border-radius:10px">
                Learn More
              </a>
            </div>
          </div>
          <div class="col-lg-5 d-none d-lg-block text-center" style="font-size:160px;opacity:.15">🏛️</div>
        </div>
      </div>
    </section>

    <!-- Stats -->
    <section style="background:#fff;padding:40px 0;border-bottom:1px solid #e2e8f0">
      <div class="container">
        <div class="row text-center g-4">
          <div class="col-6 col-md-3" *ngFor="let stat of stats">
            <div style="font-size:32px;font-weight:800;color:#1a3c5e">{{ stat.value }}</div>
            <div style="font-size:13px;color:#64748b">{{ stat.label }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section style="padding:60px 0;background:#f0f4f8">
      <div class="container">
        <div class="text-center mb-5">
          <h2 style="font-size:32px;font-weight:800;color:#1a3c5e">Everything you need to tender</h2>
          <p style="color:#64748b">A complete digital procurement solution</p>
        </div>
        <div class="row g-4">
          <div class="col-md-4" *ngFor="let feature of features">
            <div class="stat-card h-100">
              <div style="font-size:32px;margin-bottom:12px">{{ feature.icon }}</div>
              <h5 style="font-weight:700;color:#1a3c5e">{{ feature.title }}</h5>
              <p style="color:#64748b;font-size:14px;margin:0">{{ feature.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section style="background:linear-gradient(135deg,#0f1f2e,#1a3c5e);padding:60px 0;text-align:center">
      <div class="container">
        <h2 style="color:#fff;font-size:30px;font-weight:800;margin-bottom:12px">
          Ready to participate in government tenders?
        </h2>
        <p style="color:#94a3b8;margin-bottom:28px">Create your free supplier account today.</p>
        <a routerLink="/register" class="btn btn-lg px-5"
           style="background:#f59e0b;color:#000;font-weight:700;border-radius:10px">
          Register as Supplier
        </a>
      </div>
    </section>

    <!-- Footer -->
    <footer style="background:#0f1f2e;color:#64748b;padding:20px;text-align:center;font-size:13px">
      © 2024 E-Tender Platform · MCA Final Year Project · All rights reserved
    </footer>
  `,
  styles: [`
    /* ngIf workaround – use @if in template if using Angular 17+ control flow */
    ng-container { display: contents; }
  `]
})
export class HomeComponent {
  isLoggedIn = false;
  isAdmin    = false;

  stats = [
    { value: '500+', label: 'Active Tenders' },
    { value: '1,200+', label: 'Registered Suppliers' },
    { value: '₹250 Cr+', label: 'Contracts Awarded' },
    { value: '98%', label: 'Transparency Score' }
  ];

  features = [
    { icon: '📋', title: 'Tender Listing', desc: 'Browse and search open tenders by category, budget, and deadline.' },
    { icon: '💼', title: 'Bid Management', desc: 'Submit, track and manage bids with real-time status updates.' },
    { icon: '📄', title: 'Document Verification', desc: 'Upload and verify compliance documents securely online.' },
    { icon: '🏆', title: 'Contract Allotment', desc: 'Transparent evaluation and contract award notifications.' },
    { icon: '🔔', title: 'Notifications', desc: 'Get real-time alerts for tender updates and bid decisions.' },
    { icon: '📊', title: 'Reports & Analytics', desc: 'Comprehensive dashboards for informed decision-making.' }
  ];

  constructor(auth: AuthService) {
    this.isLoggedIn = auth.isLoggedIn();
    this.isAdmin    = auth.isAdmin();
  }
}
