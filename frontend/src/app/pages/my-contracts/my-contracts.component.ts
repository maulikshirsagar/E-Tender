import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserSidebarComponent } from '../../components/user/user-sidebar.component';
import { ContractService } from '../../services/api.services';

@Component({
  selector: 'app-my-contracts',
  standalone: true,
  imports: [CommonModule, UserSidebarComponent],
  template: `
    <div class="app-layout">
      <app-user-sidebar></app-user-sidebar>
      <div class="main-content">

        <div class="top-navbar">
          <div class="page-title">My Contracts</div>
        </div>

        <div *ngIf="loading" class="text-center py-5">
          <div class="spinner-border text-primary"></div>
        </div>

        <div *ngIf="!loading && contracts.length > 0" class="row g-3">
          <div class="col-md-6" *ngFor="let c of contracts">
            <div style="background:#fff;border-left:4px solid #10b981;
                        border-radius:0 12px 12px 0;padding:18px;
                        border-top:1px solid #e2e8f0;
                        border-right:1px solid #e2e8f0;
                        border-bottom:1px solid #e2e8f0">
              <div style="display:flex;justify-content:space-between;
                          align-items:center;margin-bottom:10px">
                <span style="background:#d1fae5;color:#065f46;padding:3px 10px;
                             border-radius:20px;font-size:11px;font-weight:600">
                  {{ c.contractStatus }}
                </span>
                <span style="font-size:12px;color:#94a3b8">
                  {{ formatDate(c.awardDate) }}
                </span>
              </div>
              <h6 style="font-weight:700;color:#1a3c5e;margin-bottom:10px;font-size:14px">
                {{ c.tenderTitle }}
              </h6>
              <div style="font-size:13px;color:#475569">
                <div style="margin-bottom:4px">
                  <strong>Contract Value:</strong> ₹{{ (c.bidAmount ?? 0) | number }}
                </div>
                <div style="margin-bottom:4px">
                  <strong>Awarded To:</strong> {{ c.allottedTo }}
                </div>
                <div>
                  <strong>Organization:</strong> {{ c.allottedToOrg }}
                </div>
              </div>
              <div style="margin-top:14px">
                <span style="background:#d1fae5;color:#065f46;padding:5px 14px;
                             border-radius:20px;font-size:12px;font-weight:600">
                  🏆 Contract Awarded
                </span>
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="!loading && contracts.length === 0"
             style="text-align:center;padding:80px 20px;color:#94a3b8">
          <div style="font-size:56px;margin-bottom:16px">🏆</div>
          <h5 style="color:#64748b">No Contracts Awarded Yet</h5>
          <p style="font-size:13px">Submit bids on open tenders to win contracts</p>
        </div>

      </div>
    </div>
  `
})
export class MyContractsComponent implements OnInit {
  contracts: any[] = [];
  loading = true;

  constructor(private svc: ContractService) {}

  ngOnInit() {
    this.svc.getAll().subscribe({
      next: data => { this.contracts = data; this.loading = false; },
      error: ()   => { this.loading = false; }
    });
  }

  formatDate(raw: any): string {
    if (!raw) return '—';
    try {
      let d: Date;
      if (Array.isArray(raw)) {
        d = new Date(raw[0], raw[1] - 1, raw[2]);
      } else {
        d = new Date(raw);
      }
      if (isNaN(d.getTime())) return '—';
      return d.toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
      });
    } catch { return '—'; }
  }
}
