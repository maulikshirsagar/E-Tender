import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AboutService } from '../../services/api.services';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Navbar -->
    <nav class="navbar" style="background:#0f1f2e;padding:12px 40px">
      <a class="navbar-brand d-flex align-items-center gap-2" routerLink="/home">
        <span style="background:#f59e0b;border-radius:8px;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:18px">🏛️</span>
        <span style="color:#fff;font-weight:800;font-size:18px">E-Tender Platform</span>
      </a>
      <div class="ms-auto d-flex gap-3">
        <a routerLink="/home"    style="color:#94a3b8;text-decoration:none;font-size:14px">Home</a>
        <a routerLink="/contact" style="color:#94a3b8;text-decoration:none;font-size:14px">Contact</a>
        <a routerLink="/login"   class="btn btn-sm btn-outline-light">Login</a>
      </div>
    </nav>

    <!-- Hero -->
    <section style="background:linear-gradient(135deg,#0f1f2e,#1a3c5e);color:#fff;padding:60px 0;text-align:center">
      <h1 style="font-size:40px;font-weight:900">About E-Tender Platform</h1>
      <p style="color:#94a3b8;font-size:16px;max-width:600px;margin:12px auto 0">
        Bringing transparency and efficiency to government procurement since 2024.
      </p>
    </section>

    <!-- Content -->
    <section style="padding:60px 0;background:#f0f4f8">
      <div class="container">
        <div *ngFor="let a of about" class="stat-card mb-4">
          <h3 style="font-weight:800;color:#1a3c5e;margin-bottom:16px">{{ a.title }}</h3>
          <p style="color:#475569;line-height:1.8">{{ a.description }}</p>
        </div>
        <div *ngIf="!about.length && !loading" class="stat-card text-center" style="padding:40px">
          <p style="color:#64748b">About content not yet available.</p>
        </div>
        <div *ngIf="loading" class="text-center py-4"><div class="spinner-border text-primary"></div></div>

        <!-- Mission / Values -->
        <div class="row g-3 mt-2">
          <div class="col-md-4" *ngFor="let v of values">
            <div class="stat-card text-center">
              <div style="font-size:40px;margin-bottom:12px">{{ v.icon }}</div>
              <h5 style="font-weight:700;color:#1a3c5e">{{ v.title }}</h5>
              <p style="color:#64748b;font-size:14px;margin:0">{{ v.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <footer style="background:#0f1f2e;color:#64748b;padding:20px;text-align:center;font-size:13px">
      © 2024 E-Tender Platform · MCA Final Year Project
    </footer>
  `
})
export class AboutComponent implements OnInit {
  about:   any[] = [];
  loading  = true;
  values = [
    { icon: '🔍', title: 'Transparency',  desc: 'Every tender, bid and decision is fully auditable.' },
    { icon: '🔒', title: 'Security',      desc: 'JWT-based auth and role-based access at every level.' },
    { icon: '⚡', title: 'Efficiency',    desc: 'Reduce procurement time by up to 60% digitally.' },
  ];

  constructor(private svc: AboutService) {}
  ngOnInit() { this.svc.getAll().subscribe({ next: d => { this.about = d; this.loading = false; }, error: () => this.loading = false }); }
}
