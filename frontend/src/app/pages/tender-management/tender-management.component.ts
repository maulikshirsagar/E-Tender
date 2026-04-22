import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminSidebarComponent } from '../../components/admin/admin-sidebar.component';
import { TenderService } from '../../services/api.services';
import { Tender } from '../../models/models';

@Component({
  selector: 'app-tender-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AdminSidebarComponent],
  template: `
    <div class="app-layout">
      <app-admin-sidebar></app-admin-sidebar>
      <div class="main-content">

        <div class="top-navbar">
          <div class="page-title">Tender Management</div>
          <button class="btn btn-sm btn-primary-custom" (click)="openForm()">
            <i class="bi bi-plus-circle me-2"></i>New Tender
          </button>
        </div>

        <!-- Alerts -->
        <div *ngIf="msg" class="alert alert-success alert-custom">{{ msg }}</div>
        <div *ngIf="err" class="alert alert-danger  alert-custom">{{ err }}</div>

        <!-- Form Modal Inline -->
        <div *ngIf="showForm" class="form-card mb-4">
          <h6 style="font-weight:700;color:#1a3c5e;margin-bottom:20px">
            {{ editId ? 'Edit Tender' : 'Create New Tender' }}
          </h6>
          <form [formGroup]="form" (ngSubmit)="save()">
            <div class="row g-3">
              <div class="col-md-8">
                <label class="form-label">Title *</label>
                <input formControlName="title" class="form-control" placeholder="Tender title">
              </div>
              <div class="col-md-4">
                <label class="form-label">Category *</label>
                <select formControlName="category" class="form-select">
                  <option value="">Select category</option>
                  <option *ngFor="let c of categories" [value]="c">{{ c }}</option>
                </select>
              </div>
              <div class="col-12">
                <label class="form-label">Description</label>
                <textarea formControlName="description" class="form-control" rows="3"
                          placeholder="Detailed description..."></textarea>
              </div>
              <div class="col-md-4">
                <label class="form-label">Budget (₹)</label>
                <input type="number" formControlName="budget" class="form-control" placeholder="0.00">
              </div>
              <div class="col-md-4">
                <label class="form-label">Deadline *</label>
                <input type="datetime-local" formControlName="deadline" class="form-control">
              </div>
              <div class="col-md-4">
                <label class="form-label">Status</label>
                <select formControlName="status" class="form-select">
                  <option value="DRAFT">Draft</option>
                  <option value="OPEN">Open</option>
                  <option value="CLOSED">Closed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div class="col-12">
                <label class="form-label">Eligibility Criteria</label>
                <textarea formControlName="eligibility" class="form-control" rows="2"
                          placeholder="Who can apply?"></textarea>
              </div>
            </div>
            <div class="d-flex gap-2 mt-3">
              <button type="submit" class="btn btn-sm btn-primary-custom" [disabled]="saving">
                <span *ngIf="saving" class="spinner-border spinner-border-sm me-2"></span>
                {{ editId ? 'Update' : 'Create' }} Tender
              </button>
              <button type="button" class="btn btn-sm btn-outline-secondary" (click)="closeForm()">Cancel</button>
            </div>
          </form>
        </div>

        <!-- Tenders Table -->
        <div class="data-table">
          <div *ngIf="loading" class="text-center py-4">
            <div class="spinner-border text-primary"></div>
          </div>
          <table *ngIf="!loading">
            <thead>
              <tr>
                <th>#</th><th>Title</th><th>Category</th>
                <th>Budget</th><th>Deadline</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of tenders; let i = index">
                <td>{{ i+1 }}</td>
                <td style="font-weight:600;max-width:220px">{{ t.title }}</td>
                <td><span style="background:#e0f2fe;color:#075985;padding:2px 8px;border-radius:20px;font-size:11px">{{ t.category }}</span></td>
                <td>₹{{ (t.budget ?? 0) | number }}</td>
                <td style="font-size:12px">{{ t.deadline | date:'dd MMM yyyy, HH:mm' }}</td>
                <td><span class="status-badge" [class]="badgeClass(t.status)">{{ t.status }}</span></td>
                <td>
                  <button class="btn btn-sm me-1" style="background:#eff6ff;color:#2563a8;border:none" (click)="edit(t)">
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button class="btn btn-sm" style="background:#fee2e2;color:#991b1b;border:none" (click)="delete(t.id)">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
              <tr *ngIf="tenders.length === 0">
                <td colspan="7" class="empty-state"><i class="bi bi-inbox"></i><br>No tenders yet</td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </div>
  `
})
export class TenderManagementComponent implements OnInit {
  tenders:  Tender[] = [];
  form!:    FormGroup;
  showForm  = false;
  editId:   number | null = null;
  loading   = true;
  saving    = false;
  msg       = '';
  err       = '';

  categories = ['Infrastructure','Technology','Goods & Supplies','Energy','Healthcare','Education','Defense','Other'];

  constructor(private fb: FormBuilder, private svc: TenderService) {}

  ngOnInit() { this.loadTenders(); this.initForm(); }

  initForm() {
    this.form = this.fb.group({
      title:       ['', Validators.required],
      description: [''],
      category:    ['', Validators.required],
      budget:      [null],
      deadline:    ['', Validators.required],
      eligibility: [''],
      status:      ['DRAFT']
    });
  }

  loadTenders() {
    this.loading = true;
    this.svc.getAll().subscribe({ next: d => { this.tenders = d; this.loading = false; }, error: () => this.loading = false });
  }

  openForm() { this.editId = null; this.initForm(); this.showForm = true; }

  edit(t: Tender) {
    this.editId = t.id; this.showForm = true;
    this.form.patchValue({ ...t, deadline: t.deadline ? t.deadline.substring(0,16) : '' });
  }

  closeForm() { this.showForm = false; this.editId = null; }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true; this.msg = ''; this.err = '';
    const payload = { ...this.form.value, deadline: new Date(this.form.value.deadline).toISOString() };
    const req = this.editId ? this.svc.update(this.editId, payload) : this.svc.create(payload);
    req.subscribe({
      next: () => { this.saving = false; this.msg = `Tender ${this.editId ? 'updated' : 'created'} successfully!`; this.closeForm(); this.loadTenders(); },
      error: e  => { this.saving = false; this.err = e.error?.message || 'Operation failed'; }
    });
  }

  delete(id: number) {
    if (!confirm('Delete this tender?')) return;
    this.svc.delete(id).subscribe({ next: () => { this.msg = 'Tender deleted'; this.loadTenders(); } });
  }

  badgeClass(s: string) {
    const m: Record<string,string> = { OPEN:'badge-open', CLOSED:'badge-closed', DRAFT:'badge-draft', AWARDED:'badge-awarded', CANCELLED:'badge-closed' };
    return m[s] || '';
  }
}
