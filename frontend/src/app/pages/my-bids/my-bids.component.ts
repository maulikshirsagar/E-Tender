import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserSidebarComponent } from '../../components/user/user-sidebar.component';
import { BidService } from '../../services/api.services';
import { Bid } from '../../models/models';

@Component({
  selector: 'app-my-bids',
  standalone: true,
  imports: [CommonModule, UserSidebarComponent],
  template: `
    <div class="app-layout">
      <app-user-sidebar></app-user-sidebar>
      <div class="main-content">

        <div class="top-navbar">
          <div class="page-title">My Bids</div>
          <span style="font-size:13px;color:#64748b">Total: {{ bids.length }}</span>
        </div>

        <div *ngIf="msg"
             style="background:#d1fae5;color:#065f46;border:1px solid #a7f3d0;
                    border-radius:8px;padding:12px 16px;margin-bottom:14px;font-size:13px">
          ✅ {{ msg }}
        </div>

        <div *ngIf="loading" class="text-center py-5">
          <div class="spinner-border text-primary"></div>
        </div>

        <!-- Summary Cards -->
        <div *ngIf="!loading" class="row g-3 mb-4">
          <div class="col-6 col-md-3">
            <div class="stat-card" style="border-left:4px solid #f59e0b">
              <div style="font-size:24px;font-weight:800;color:#1a3c5e">{{ pending }}</div>
              <div style="font-size:11px;color:#64748b;text-transform:uppercase">Pending</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="stat-card" style="border-left:4px solid #10b981">
              <div style="font-size:24px;font-weight:800;color:#1a3c5e">{{ approved }}</div>
              <div style="font-size:11px;color:#64748b;text-transform:uppercase">Approved</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="stat-card" style="border-left:4px solid #ef4444">
              <div style="font-size:24px;font-weight:800;color:#1a3c5e">{{ rejected }}</div>
              <div style="font-size:11px;color:#64748b;text-transform:uppercase">Rejected</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="stat-card" style="border-left:4px solid #94a3b8">
              <div style="font-size:24px;font-weight:800;color:#1a3c5e">{{ withdrawn }}</div>
              <div style="font-size:11px;color:#64748b;text-transform:uppercase">Withdrawn</div>
            </div>
          </div>
        </div>

        <!-- Bids Table -->
        <div *ngIf="!loading" class="data-table">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Tender Name</th>
                <th>Bid Amount</th>
                <th>Status</th>
                <th>Admin Remark</th>
                <th>Submitted On</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let b of bids; let i = index">
                <td style="color:#94a3b8">{{ i + 1 }}</td>
                <td style="font-weight:600;color:#1a3c5e;max-width:200px">
                  {{ b.tenderTitle }}
                </td>
                <td style="font-weight:700;color:#1a3c5e">
                  ₹{{ b.bidAmount | number }}
                </td>
                <td>
                  <span [style.background]="statusBg(b.status)"
                        [style.color]="statusColor(b.status)"
                        style="padding:3px 10px;border-radius:20px;
                               font-size:11px;font-weight:600">
                    {{ b.status }}
                  </span>
                </td>
                <td style="font-size:12px;color:#64748b;max-width:200px">
                  <span *ngIf="b.evaluationRemark">{{ b.evaluationRemark }}</span>
                  <span *ngIf="!b.evaluationRemark"
                        style="color:#cbd5e1">Not evaluated yet</span>
                </td>
                <td style="font-size:12px;color:#475569">
                  {{ formatDate(b.submittedAt) }}
                </td>
                <td>
                  <button *ngIf="b.status === 'PENDING'"
                          class="btn btn-sm"
                          style="background:#fee2e2;color:#991b1b;
                                 border:none;font-size:11px;border-radius:5px;padding:3px 10px"
                          (click)="withdraw(b.id)">
                    Withdraw
                  </button>
                  <span *ngIf="b.status !== 'PENDING'"
                        style="font-size:12px;color:#cbd5e1">—</span>
                </td>
              </tr>
              <tr *ngIf="bids.length === 0">
                <td colspan="7"
                    style="text-align:center;padding:50px;color:#94a3b8">
                  <div style="font-size:40px;margin-bottom:10px">💼</div>
                  <div style="font-size:14px">No bids submitted yet.</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </div>
  `
})
export class MyBidsComponent implements OnInit {
  bids:    Bid[] = [];
  loading  = true;
  msg      = '';

  get pending():   number { return this.bids.filter(b => b.status === 'PENDING').length; }
  get approved():  number { return this.bids.filter(b => b.status === 'APPROVED').length; }
  get rejected():  number { return this.bids.filter(b => b.status === 'REJECTED').length; }
  get withdrawn(): number { return this.bids.filter(b => b.status === 'WITHDRAWN').length; }

  constructor(private svc: BidService) {}

  ngOnInit() {
    this.loading = true;
    this.svc.getAll().subscribe({
      next: data => { this.bids = data; this.loading = false; },
      error: ()   => { this.loading = false; }
    });
  }

  withdraw(id: number) {
    if (!confirm('Withdraw this bid? This cannot be undone.')) return;
    this.svc.withdraw(id).subscribe({
      next: () => {
        this.msg = 'Bid withdrawn successfully.';
        this.ngOnInit();
        setTimeout(() => this.msg = '', 3000);
      }
    });
  }

  // Handles both string dates and array dates from Jackson
  formatDate(raw: any): string {
    if (!raw) return '—';
    try {
      let d: Date;
      if (Array.isArray(raw)) {
        // Jackson LocalDateTime array: [year, month, day, hour, min, sec]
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

  statusBg(s: string): string {
    const m: Record<string,string> = {
      PENDING: '#fef3c7', APPROVED: '#d1fae5',
      REJECTED: '#fee2e2', WITHDRAWN: '#f1f5f9'
    };
    return m[s] || '#f1f5f9';
  }

  statusColor(s: string): string {
    const m: Record<string,string> = {
      PENDING: '#92400e', APPROVED: '#065f46',
      REJECTED: '#991b1b', WITHDRAWN: '#64748b'
    };
    return m[s] || '#64748b';
  }
}
