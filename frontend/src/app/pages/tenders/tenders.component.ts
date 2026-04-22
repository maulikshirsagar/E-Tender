import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { UserSidebarComponent } from '../../components/user/user-sidebar.component';
import { AuthService } from '../../services/auth.service';
import { BidService } from '../../services/api.services';
import { Tender } from '../../models/models';

@Component({
  selector: 'app-tenders',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, UserSidebarComponent],
  template: `
    <div class="app-layout">
      <app-user-sidebar></app-user-sidebar>
      <div class="main-content">

        <!-- Top bar -->
        <div class="top-navbar">
          <div class="page-title">Browse Tenders</div>
          <div class="d-flex gap-2 align-items-center">
            <span style="font-size:12px;color:#64748b">
              {{ tenders.length }} tender(s) found
            </span>
            <button class="btn btn-sm"
                    style="background:#f0f4f8;border:1px solid #e2e8f0;font-size:12px"
                    (click)="loadTenders()">
              🔄 Refresh
            </button>
          </div>
        </div>

        <!-- Success -->
        <div *ngIf="successMsg"
             style="background:#d1fae5;color:#065f46;border:1px solid #a7f3d0;
                    border-radius:8px;padding:12px 16px;margin-bottom:14px;font-size:13px">
          ✅ {{ successMsg }}
        </div>

        <!-- Error -->
        <div *ngIf="errorMsg"
             style="background:#fee2e2;color:#991b1b;border:1px solid #fecaca;
                    border-radius:8px;padding:12px 16px;margin-bottom:14px;font-size:13px">
          ❌ {{ errorMsg }}
          <div style="margin-top:6px;font-size:11px;color:#7f1d1d">
            Open browser F12 → Console tab to see the exact error
          </div>
        </div>

        <!-- BID FORM -->
        <div *ngIf="activeTender"
             style="background:#fff;border:2px solid #2563a8;border-radius:12px;
                    padding:20px;margin-bottom:20px">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 style="font-weight:800;color:#1a3c5e;margin:0">Submit Bid</h5>
            <button style="background:none;border:1px solid #e2e8f0;border-radius:6px;
                           padding:4px 10px;font-size:12px;cursor:pointer"
                    (click)="closeBidForm()">✕ Cancel</button>
          </div>
          <div style="background:#f0f4f8;border-radius:8px;padding:12px;margin-bottom:16px">
            <div style="font-weight:700;color:#1a3c5e;font-size:14px">
              {{ activeTender.title }}
            </div>
            <div style="font-size:12px;color:#475569;margin-top:4px">
              Budget: ₹{{ activeTender.budget | number }}
              &nbsp;|&nbsp; Deadline: {{ activeTender.deadline | date:'dd MMM yyyy' }}
              &nbsp;|&nbsp; {{ activeTender.category }}
            </div>
          </div>
          <form [formGroup]="bidForm" (ngSubmit)="submitBid()">
            <div class="mb-3">
              <label style="font-size:13px;font-weight:600;color:#374151;display:block;margin-bottom:5px">
                Your Bid Amount (₹) *
              </label>
              <input type="number" formControlName="bidAmount"
                     style="width:100%;padding:9px 14px;border:1.5px solid #d1d5db;
                            border-radius:8px;font-size:14px"
                     placeholder="Enter your bid amount e.g. 4750000">
              <div *ngIf="bidForm.get('bidAmount')?.invalid && bidForm.get('bidAmount')?.touched"
                   style="color:#dc3545;font-size:11px;margin-top:3px">
                Enter a valid amount greater than 0
              </div>
            </div>
            <div class="mb-3">
              <label style="font-size:13px;font-weight:600;color:#374151;display:block;margin-bottom:5px">
                Technical Proposal *
              </label>
              <textarea formControlName="proposalText" rows="4"
                        style="width:100%;padding:9px 14px;border:1.5px solid #d1d5db;
                               border-radius:8px;font-size:13px;resize:vertical"
                        placeholder="Describe your company experience, approach and timeline...">
              </textarea>
              <div *ngIf="bidForm.get('proposalText')?.invalid && bidForm.get('proposalText')?.touched"
                   style="color:#dc3545;font-size:11px;margin-top:3px">
                Proposal is required
              </div>
            </div>
            <div class="d-flex gap-2">
              <button type="submit"
                      style="background:#1a3c5e;color:#fff;border:none;border-radius:8px;
                             padding:9px 24px;font-size:13px;font-weight:600;cursor:pointer"
                      [disabled]="submitting">
                <span *ngIf="submitting"
                      class="spinner-border spinner-border-sm me-2"></span>
                {{ submitting ? 'Submitting...' : '💼 Submit Bid' }}
              </button>
              <button type="button"
                      style="background:#f1f5f9;color:#475569;border:1px solid #e2e8f0;
                             border-radius:8px;padding:9px 20px;font-size:13px;cursor:pointer"
                      (click)="closeBidForm()">Cancel</button>
            </div>
          </form>
        </div>

        <!-- LOADING -->
        <div *ngIf="loading" class="text-center py-5">
          <div class="spinner-border text-primary"
               style="width:2.5rem;height:2.5rem"></div>
          <div style="color:#64748b;margin-top:12px;font-size:14px">
            Loading tenders from server...
          </div>
        </div>

        <!-- TENDER CARDS -->
        <div *ngIf="!loading && tenders.length > 0" class="row g-3">
          <div class="col-md-6 col-lg-4" *ngFor="let t of tenders">
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;
                        padding:16px;height:100%;display:flex;flex-direction:column">

              <div style="display:flex;justify-content:space-between;
                          align-items:center;margin-bottom:10px">
                <span style="background:#dcfce7;color:#166534;padding:2px 10px;
                             border-radius:20px;font-size:11px;font-weight:600">
                  OPEN
                </span>
                <span style="background:#e0f2fe;color:#075985;padding:2px 8px;
                             border-radius:20px;font-size:11px">
                  {{ t.category }}
                </span>
              </div>

              <div style="font-weight:700;color:#1a3c5e;font-size:14px;
                          margin-bottom:8px;line-height:1.4">
                {{ t.title }}
              </div>

              <div style="font-size:12px;color:#64748b;flex:1;margin-bottom:10px;
                          line-height:1.5">
                {{ truncate(t.description, 100) }}
              </div>

              <div style="font-size:12px;color:#475569;margin-bottom:14px">
                <div>💰 <strong>Budget:</strong> ₹{{ t.budget | number }}</div>
                <div>📅 <strong>Deadline:</strong> {{ t.deadline | date:'dd MMM yyyy' }}</div>
              </div>

              <button (click)="openBidForm(t)"
                      style="width:100%;background:#1a3c5e;color:#fff;border:none;
                             border-radius:8px;padding:9px;font-size:13px;
                             font-weight:600;cursor:pointer">
                💼 Submit Bid
              </button>
            </div>
          </div>
        </div>

        <!-- EMPTY STATE -->
        <div *ngIf="!loading && tenders.length === 0 && !errorMsg"
             style="text-align:center;padding:80px 20px">
          <div style="font-size:56px;margin-bottom:16px">📋</div>
          <h5 style="color:#1a3c5e;font-weight:700">No Open Tenders</h5>
          <p style="color:#64748b;font-size:14px">
            Ask Admin to create tenders from the Admin panel.
          </p>
        </div>

      </div>
    </div>
  `
})
export class TendersComponent implements OnInit {

  tenders:      Tender[]    = [];
  activeTender: Tender|null = null;
  bidForm!:     FormGroup;

  loading    = true;
  submitting = false;
  successMsg = '';
  errorMsg   = '';

  constructor(
    private http:  HttpClient,
    private bSvc:  BidService,
    private fb:    FormBuilder,
    private auth:  AuthService
  ) {}

  ngOnInit() {
    this.bidForm = this.fb.group({
      bidAmount:    [null, [Validators.required, Validators.min(1)]],
      proposalText: ['',   Validators.required]
    });
    this.loadTenders();
  }

  loadTenders() {
    this.loading    = true;
    this.errorMsg   = '';
    this.successMsg = '';

    // Call directly with HttpClient so we can see exact error
    const token = this.auth.getToken();
    const headers: any = token
      ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      : { 'Content-Type': 'application/json' };

    this.http.get<Tender[]>('http://localhost:8080/api/tenders', { headers }).subscribe({
      next: data => {
        console.log('✅ Tenders loaded:', data.length, data);
        this.tenders = data;
        this.loading = false;
      },
      error: err => {
        console.error('❌ Tenders error:', err);
        this.loading  = false;
        const status  = err?.status;
        const message = err?.error?.message || err?.message || 'Unknown error';

        if (status === 0) {
          this.errorMsg = 'Cannot connect to backend. Make sure Spring Boot is running on port 8080.';
        } else if (status === 401) {
          this.errorMsg = 'Session expired. Please logout and login again.';
        } else if (status === 403) {
          this.errorMsg = 'Access denied. Please logout and login again.';
        } else {
          this.errorMsg = `Server error (${status}): ${message}`;
        }
      }
    });
  }

  openBidForm(t: Tender) {
    this.activeTender = t;
    this.bidForm.reset();
    this.successMsg = '';
    this.errorMsg   = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  closeBidForm() {
    this.activeTender = null;
    this.bidForm.reset();
  }

  submitBid() {
    if (this.bidForm.invalid || !this.activeTender) {
      this.bidForm.markAllAsTouched();
      return;
    }
    this.submitting = true;
    this.errorMsg   = '';

    const payload = {
      tenderId:     this.activeTender.id,
      bidAmount:    Number(this.bidForm.value.bidAmount),
      proposalText: String(this.bidForm.value.proposalText)
    };

    console.log('Submitting bid:', payload);

    this.bSvc.submit(payload).subscribe({
      next: res => {
        console.log('✅ Bid submitted:', res);
        this.submitting   = false;
        this.activeTender = null;
        this.bidForm.reset();
        this.successMsg   = 'Bid submitted successfully! Go to My Bids to track it.';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: e => {
        console.error('❌ Bid error:', e);
        this.submitting = false;
        this.errorMsg   = e?.error?.message
          || e?.error
          || 'Bid submission failed. You may have already submitted a bid on this tender.';
      }
    });
  }

  truncate(text: string|undefined, max: number): string {
    if (!text) return '';
    return text.length > max ? text.substring(0, max) + '...' : text;
  }
}
