import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminSidebarComponent } from '../../components/admin/admin-sidebar.component';
import { ContractService, BidService, TenderService } from '../../services/api.services';
import { Contract, Bid, Tender } from '../../models/models';

@Component({
  selector: 'app-contract-allotment',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminSidebarComponent],
  template: `
    <div class="app-layout">
      <app-admin-sidebar></app-admin-sidebar>
      <div class="main-content">
        <div class="top-navbar"><div class="page-title">Contract Allotment</div></div>
        <div *ngIf="msg" class="alert alert-success alert-custom">{{ msg }}</div>
        <div *ngIf="err" class="alert alert-danger alert-custom">{{ err }}</div>

        <!-- Allot Form -->
        <div class="form-card mb-4">
          <h6 style="font-weight:700;color:#1a3c5e;margin-bottom:16px">Allot New Contract</h6>
          <div class="row g-3 align-items-end">
            <div class="col-md-5">
              <label class="form-label">Select Tender (Approved Bids)</label>
              <select class="form-select" [(ngModel)]="selTenderId" (change)="loadBids()">
                <option value="">-- Choose Tender --</option>
                <option *ngFor="let t of tenders" [value]="t.id">{{ t.title }}</option>
              </select>
            </div>
            <div class="col-md-5">
              <label class="form-label">Select Winning Bid</label>
              <select class="form-select" [(ngModel)]="selBidId" [disabled]="!bidsForTender.length">
                <option value="">-- Choose Bid --</option>
                <option *ngFor="let b of bidsForTender" [value]="b.id">
                  {{ b.userName }} — ₹{{ b.bidAmount | number }} ({{ b.status }})
                </option>
              </select>
            </div>
            <div class="col-md-2">
              <button class="btn btn-primary-custom w-100" (click)="allot()" [disabled]="!selBidId || saving">
                <span *ngIf="saving" class="spinner-border spinner-border-sm me-2"></span>Allot
              </button>
            </div>
          </div>
        </div>

        <!-- Contracts Table -->
        <div class="data-table">
          <div *ngIf="loading" class="text-center py-4"><div class="spinner-border text-primary"></div></div>
          <table *ngIf="!loading">
            <thead>
              <tr><th>#</th><th>Tender</th><th>Awarded To</th><th>Organization</th><th>Bid Amount</th><th>Award Date</th><th>Status</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let c of contracts; let i = index">
                <td>{{ i+1 }}</td>
                <td style="font-weight:600">{{ c.tenderTitle }}</td>
                <td>{{ c.allottedTo }}</td>
                <td style="font-size:12px;color:#64748b">{{ c.allottedToOrg }}</td>
                <td style="font-weight:700;color:#1a3c5e">₹{{ (c.bidAmount ?? 0) | number }}</td>
                <td style="font-size:12px">{{ c.awardDate | date:'dd MMM yyyy' }}</td>
                <td><span class="status-badge badge-approved">{{ c.contractStatus }}</span></td>
              </tr>
              <tr *ngIf="contracts.length === 0">
                <td colspan="7" class="empty-state"><i class="bi bi-award"></i><br>No contracts allotted yet</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ContractAllotmentComponent implements OnInit {
  contracts:     Contract[] = [];
  tenders:       Tender[]   = [];
  bidsForTender: Bid[]      = [];
  selTenderId   = '';
  selBidId      = '';
  loading       = true;
  saving        = false;
  msg           = '';
  err           = '';

  constructor(private cSvc: ContractService, private bSvc: BidService, private tSvc: TenderService) {}

  ngOnInit() {
    this.cSvc.getAll().subscribe({ next: d => { this.contracts = d; this.loading = false; }, error: () => this.loading = false });
    this.tSvc.getAll().subscribe({ next: d => this.tenders = d.filter(t => t.status === 'OPEN' || t.status === 'CLOSED') });
  }

  loadBids() {
    this.bidsForTender = [];
    if (!this.selTenderId) return;
    this.bSvc.getByTender(+this.selTenderId).subscribe({
      next: d => this.bidsForTender = d.filter(b => b.status === 'APPROVED' || b.status === 'PENDING')
    });
  }

  allot() {
    if (!this.selTenderId || !this.selBidId) return;
    this.saving = true; this.msg = ''; this.err = '';
    this.cSvc.allot(+this.selTenderId, +this.selBidId).subscribe({
      next: () => { this.saving = false; this.msg = 'Contract allotted successfully!'; this.selTenderId = ''; this.selBidId = ''; this.ngOnInit(); },
      error: e => { this.saving = false; this.err = e.error?.message || 'Allotment failed'; }
    });
  }
}
