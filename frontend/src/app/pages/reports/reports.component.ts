import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminSidebarComponent } from '../../components/admin/admin-sidebar.component';
import { ReportService } from '../../services/api.services';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, AdminSidebarComponent],
  template: `
    <div class="app-layout">
      <app-admin-sidebar></app-admin-sidebar>
      <div class="main-content">
        <div class="top-navbar"><div class="page-title">Reports & Analytics</div></div>

        <!-- Tender Report -->
        <div class="form-card mb-4">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 style="font-weight:700;color:#1a3c5e;margin:0">📋 Tender Report</h6>
            <span *ngIf="tenderReport" class="badge" style="background:#dbeafe;color:#1e40af">
              Total: {{ tenderReport.totalTenders }}
            </span>
          </div>
          <div *ngIf="tenderReport" class="row g-2 mb-3">
            <div class="col-auto" *ngFor="let s of statusSummary(tenderReport.byStatus)">
              <span class="status-badge" [class]="badgeClass(s.key)" style="font-size:12px">
                {{ s.key }}: {{ s.value }}
              </span>
            </div>
          </div>
          <div *ngIf="tenderReport" class="data-table" style="max-height:300px;overflow-y:auto">
            <table>
              <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Budget</th><th>Bids</th></tr></thead>
              <tbody>
                <tr *ngFor="let t of tenderReport.tenders">
                  <td style="font-weight:600">{{ t.title }}</td>
                  <td>{{ t.category }}</td>
                  <td><span class="status-badge" [class]="badgeClass(t.status)">{{ t.status }}</span></td>
                  <td>₹{{ t.budget | number }}</td>
                  <td>{{ t.bidCount }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Bid Report -->
        <div class="form-card mb-4">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 style="font-weight:700;color:#1a3c5e;margin:0">💼 Bidder Participation Report</h6>
            <span *ngIf="bidReport" class="badge" style="background:#fef9c3;color:#713f12">
              Total Bids: {{ bidReport.totalBids }}
            </span>
          </div>
          <div *ngIf="bidReport" class="row g-2 mb-3">
            <div class="col-auto" *ngFor="let s of statusSummary(bidReport.byStatus)">
              <span class="status-badge" [class]="bidBadge(s.key)" style="font-size:12px">
                {{ s.key }}: {{ s.value }}
              </span>
            </div>
          </div>
          <div *ngIf="bidReport" class="data-table" style="max-height:300px;overflow-y:auto">
            <table>
              <thead><tr><th>Tender</th><th>Bidder</th><th>Organization</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                <tr *ngFor="let b of bidReport.bids">
                  <td>{{ b.tenderTitle }}</td>
                  <td style="font-weight:600">{{ b.bidderName }}</td>
                  <td style="font-size:12px;color:#64748b">{{ b.organization }}</td>
                  <td>₹{{ b.bidAmount | number }}</td>
                  <td><span class="status-badge" [class]="bidBadge(b.status)">{{ b.status }}</span></td>
                  <td style="font-size:12px">{{ b.submittedAt | date:'dd MMM yy' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Contract Report -->
        <div class="form-card">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 style="font-weight:700;color:#1a3c5e;margin:0">🏆 Contract Report</h6>
            <span *ngIf="contractReport" class="badge" style="background:#d1fae5;color:#065f46">
              Total: {{ contractReport.totalContracts }}
            </span>
          </div>
          <div *ngIf="contractReport" class="data-table" style="max-height:280px;overflow-y:auto">
            <table>
              <thead><tr><th>Tender</th><th>Awarded To</th><th>Organization</th><th>Amount</th><th>Award Date</th><th>Status</th></tr></thead>
              <tbody>
                <tr *ngFor="let c of contractReport.contracts">
                  <td style="font-weight:600">{{ c.tenderTitle }}</td>
                  <td>{{ c.awardedTo }}</td>
                  <td style="font-size:12px;color:#64748b">{{ c.organization }}</td>
                  <td>₹{{ c.bidAmount | number }}</td>
                  <td style="font-size:12px">{{ c.awardDate }}</td>
                  <td><span class="status-badge badge-approved">{{ c.status }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  `
})
export class ReportsComponent implements OnInit {
  tenderReport:   any = null;
  bidReport:      any = null;
  contractReport: any = null;

  constructor(private svc: ReportService) {}

  ngOnInit() {
    this.svc.getTenderReport().subscribe({ next: d => this.tenderReport = d });
    this.svc.getBidReport().subscribe({ next: d => this.bidReport = d });
    this.svc.getContractReport().subscribe({ next: d => this.contractReport = d });
  }

  statusSummary(obj: Record<string,number>) {
    return obj ? Object.entries(obj).map(([key, value]) => ({ key, value })) : [];
  }

  badgeClass(s: string) {
    const m: Record<string,string> = { OPEN:'badge-open', CLOSED:'badge-closed', DRAFT:'badge-draft', AWARDED:'badge-awarded', CANCELLED:'badge-closed' };
    return m[s] || '';
  }

  bidBadge(s: string) {
    const m: Record<string,string> = { PENDING:'badge-pending', APPROVED:'badge-approved', REJECTED:'badge-rejected', WITHDRAWN:'badge-closed' };
    return m[s] || '';
  }
}
