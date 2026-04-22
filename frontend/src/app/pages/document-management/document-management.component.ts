import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminSidebarComponent } from '../../components/admin/admin-sidebar.component';
import { DocumentService } from '../../services/api.services';

@Component({
  selector: 'app-document-management',
  standalone: true,
  imports: [CommonModule, AdminSidebarComponent],
  template: `
    <div class="app-layout">
      <app-admin-sidebar></app-admin-sidebar>
      <div class="main-content">
        <div class="top-navbar"><div class="page-title">Document Management</div></div>
        <div *ngIf="msg" class="alert alert-success alert-custom">{{ msg }}</div>
        <div class="data-table">
          <div *ngIf="loading" class="text-center py-4"><div class="spinner-border text-primary"></div></div>
          <table *ngIf="!loading">
            <thead>
              <tr><th>#</th><th>File Name</th><th>Type</th><th>Uploaded By</th><th>Tender ID</th><th>Bid ID</th><th>Status</th><th>Uploaded At</th><th>Actions</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let d of docs; let i = index">
                <td>{{ i+1 }}</td>
                <td style="font-weight:600">{{ d.fileName }}</td>
                <td style="font-size:12px;color:#64748b">{{ d.fileType }}</td>
                <td>{{ d.uploadedBy }}</td>
                <td>{{ d.tenderId ?? '—' }}</td>
                <td>{{ d.bidId ?? '—' }}</td>
                <td><span class="status-badge" [class]="badgeClass(d.verificationStatus)">{{ d.verificationStatus }}</span></td>
                <td style="font-size:12px">{{ d.uploadedAt | date:'dd MMM yyyy' }}</td>
                <td>
                  <button *ngIf="d.verificationStatus === 'PENDING'"
                          class="btn btn-sm me-1" style="background:#d1fae5;color:#065f46;border:none"
                          (click)="verify(d.id, 'VERIFIED')">Verify</button>
                  <button *ngIf="d.verificationStatus === 'PENDING'"
                          class="btn btn-sm" style="background:#fee2e2;color:#991b1b;border:none"
                          (click)="verify(d.id, 'REJECTED')">Reject</button>
                  <button class="btn btn-sm ms-1" style="background:#fee2e2;color:#991b1b;border:none" (click)="delete(d.id)">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
              <tr *ngIf="docs.length === 0">
                <td colspan="9" class="empty-state"><i class="bi bi-folder2-open"></i><br>No documents uploaded</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class DocumentManagementComponent implements OnInit {
  docs: any[] = [];
  loading = true;
  msg = '';

  constructor(private svc: DocumentService) {}
  ngOnInit() {
    this.svc.getAll().subscribe({ next: d => { this.docs = d; this.loading = false; }, error: () => this.loading = false });
  }
  verify(id: number, status: string) {
    this.svc.verify(id, status).subscribe({ next: () => { this.msg = `Document ${status.toLowerCase()}`; this.ngOnInit(); } });
  }
  delete(id: number) {
    if (!confirm('Delete document?')) return;
    this.svc.delete(id).subscribe({ next: () => { this.msg = 'Deleted'; this.ngOnInit(); } });
  }
  badgeClass(s: string) {
    return s === 'VERIFIED' ? 'badge-verified' : s === 'REJECTED' ? 'badge-rejected' : 'badge-pending';
  }
}
