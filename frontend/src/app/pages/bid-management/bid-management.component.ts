import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminSidebarComponent } from '../../components/admin/admin-sidebar.component';
import { BidService } from '../../services/api.services';
import { Bid } from '../../models/models';

@Component({
  selector: 'app-bid-management',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminSidebarComponent],
  template: `
    <div class="app-layout">
      <app-admin-sidebar></app-admin-sidebar>
      <div class="main-content">

        <div class="top-navbar">
          <div class="page-title">Bid Management</div>
          <select class="form-select form-select-sm" style="width:160px" [(ngModel)]="filterStatus" (change)="applyFilter()">
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="WITHDRAWN">Withdrawn</option>
          </select>
        </div>

        <div *ngIf="msg" class="alert alert-success alert-custom">{{ msg }}</div>

        <!-- Evaluate Modal -->
        <div *ngIf="evalBid" class="form-card mb-4" style="border:2px solid #bfdbfe">
          <h6 style="font-weight:700;color:#1a3c5e;margin-bottom:12px">Evaluate Bid #{{ evalBid.id }}</h6>
          <p style="font-size:14px;color:#475569">
            <strong>Tender:</strong> {{ evalBid.tenderTitle }}<br>
            <strong>Bidder:</strong> {{ evalBid.userName }} — {{ evalBid.userOrganization }}<br>
            <strong>Amount:</strong> ₹{{ evalBid.bidAmount | number }}<br>
            <strong>Proposal:</strong> {{ evalBid.proposalText }}
          </p>
          <div class="mb-3">
            <label class="form-label">Evaluation Remark</label>
            <textarea class="form-control" rows="2" [(ngModel)]="remark" placeholder="Enter evaluation remark..."></textarea>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-sm" style="background:#d1fae5;color:#065f46;border:none;font-weight:600"
                    (click)="evaluate('APPROVED')">✅ Approve</button>
            <button class="btn btn-sm" style="background:#fee2e2;color:#991b1b;border:none;font-weight:600"
                    (click)="evaluate('REJECTED')">❌ Reject</button>
            <button class="btn btn-sm btn-outline-secondary" (click)="evalBid=null">Cancel</button>
          </div>
        </div>

        <!-- Bids Table -->
        <div class="data-table">
          <div *ngIf="loading" class="text-center py-4"><div class="spinner-border text-primary"></div></div>
          <table *ngIf="!loading">
            <thead>
              <tr><th>#</th><th>Tender</th><th>Bidder</th><th>Organization</th><th>Amount</th><th>Status</th><th>Submitted</th><th>Actions</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let b of filtered; let i = index">
                <td>{{ i+1 }}</td>
                <td style="font-weight:600;max-width:180px;font-size:13px">{{ b.tenderTitle }}</td>
                <td>{{ b.userName }}</td>
                <td style="font-size:12px;color:#64748b">{{ b.userOrganization }}</td>
                <td style="font-weight:700;color:#1a3c5e">₹{{ b.bidAmount | number }}</td>
                <td><span class="status-badge" [class]="badgeClass(b.status)">{{ b.status }}</span></td>
                <td style="font-size:12px">{{ b.submittedAt | date:'dd MMM yyyy' }}</td>
                <td>
                  <button *ngIf="b.status === 'PENDING'"
                          class="btn btn-sm" style="background:#eff6ff;color:#2563a8;border:none"
                          (click)="openEval(b)">
                    <i class="bi bi-clipboard-check"></i> Evaluate
                  </button>
                  <span *ngIf="b.status !== 'PENDING'" style="font-size:12px;color:#94a3b8">—</span>
                </td>
              </tr>
              <tr *ngIf="filtered.length === 0">
                <td colspan="8" class="empty-state"><i class="bi bi-inbox"></i><br>No bids found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class BidManagementComponent implements OnInit {
  bids:     Bid[] = [];
  filtered: Bid[] = [];
  filterStatus = '';
  loading   = true;
  msg       = '';
  evalBid:  Bid | null = null;
  remark    = '';

  constructor(private svc: BidService) {}

  ngOnInit() {
    this.svc.getAll().subscribe({ next: d => { this.bids = d; this.filtered = d; this.loading = false; }, error: () => this.loading = false });
  }

  applyFilter() {
    this.filtered = this.filterStatus ? this.bids.filter(b => b.status === this.filterStatus) : [...this.bids];
  }

  openEval(b: Bid) { this.evalBid = b; this.remark = b.evaluationRemark ?? ''; }

  evaluate(status: string) {
    if (!this.evalBid) return;
    this.svc.evaluate(this.evalBid.id, { status, remark: this.remark }).subscribe({
      next: () => {
        this.msg = `Bid ${status.toLowerCase()} successfully`;
        this.evalBid = null;
        this.ngOnInit();
      }
    });
  }

  badgeClass(s: string) {
    const m: Record<string,string> = { PENDING:'badge-pending', APPROVED:'badge-approved', REJECTED:'badge-rejected', WITHDRAWN:'badge-closed' };
    return m[s] || '';
  }
}
