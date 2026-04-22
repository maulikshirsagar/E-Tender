import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserSidebarComponent } from '../../components/user/user-sidebar.component';
import { DocumentService } from '../../services/api.services';

@Component({
  selector: 'app-my-documents',
  standalone: true,
  imports: [CommonModule, UserSidebarComponent],
  template: `
    <div class="app-layout">
      <app-user-sidebar></app-user-sidebar>
      <div class="main-content">

        <div class="top-navbar">
          <div class="page-title">My Documents</div>
          <label class="btn btn-sm btn-primary-custom"
                 style="cursor:pointer;margin:0">
            📎 Upload Document
            <input type="file" style="display:none" (change)="onFile($event)">
          </label>
        </div>

        <div *ngIf="msg"
             style="background:#d1fae5;color:#065f46;border:1px solid #a7f3d0;
                    border-radius:8px;padding:12px 16px;margin-bottom:14px;font-size:13px">
          ✅ {{ msg }}
        </div>
        <div *ngIf="err"
             style="background:#fee2e2;color:#991b1b;border:1px solid #fecaca;
                    border-radius:8px;padding:12px 16px;margin-bottom:14px;font-size:13px">
          ❌ {{ err }}
        </div>

        <div *ngIf="loading" class="text-center py-5">
          <div class="spinner-border text-primary"></div>
        </div>

        <div *ngIf="!loading" class="data-table">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>File Name</th>
                <th>File Type</th>
                <th>Verification Status</th>
                <th>Uploaded On</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let d of docs; let i = index">
                <td style="color:#94a3b8">{{ i + 1 }}</td>
                <td style="font-weight:600;color:#1a3c5e">
                  📄 {{ d.fileName }}
                </td>
                <td style="font-size:12px;color:#64748b">
                  {{ d.fileType || '—' }}
                </td>
                <td>
                  <span [style.background]="vBg(d.verificationStatus)"
                        [style.color]="vColor(d.verificationStatus)"
                        style="padding:3px 10px;border-radius:20px;
                               font-size:11px;font-weight:600">
                    {{ d.verificationStatus }}
                  </span>
                </td>
                <td style="font-size:12px;color:#475569">
                  {{ formatDate(d.uploadedAt) }}
                </td>
              </tr>
              <tr *ngIf="docs.length === 0">
                <td colspan="5"
                    style="text-align:center;padding:50px;color:#94a3b8">
                  <div style="font-size:40px;margin-bottom:10px">📁</div>
                  <div>No documents uploaded yet.</div>
                  <div style="font-size:12px;margin-top:4px">
                    Click "Upload Document" to add one.
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </div>
  `
})
export class MyDocumentsComponent implements OnInit {
  docs:    any[] = [];
  loading  = true;
  msg      = '';
  err      = '';

  constructor(private svc: DocumentService) {}

  ngOnInit() {
    this.svc.getAll().subscribe({
      next: data => { this.docs = data; this.loading = false; },
      error: ()   => { this.loading = false; }
    });
  }

  onFile(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    this.msg = '';
    this.err = '';
    this.svc.upload(fd).subscribe({
      next: () => {
        this.msg = 'File uploaded! Waiting for admin verification.';
        this.ngOnInit();
      },
      error: () => { this.err = 'Upload failed. Please try again.'; }
    });
  }

  formatDate(raw: any): string {
    if (!raw) return '—';
    try {
      let d: Date;
      if (Array.isArray(raw)) {
        d = new Date(raw[0], raw[1] - 1, raw[2], raw[3] || 0, raw[4] || 0, raw[5] || 0);
      } else {
        d = new Date(raw);
      }
      if (isNaN(d.getTime())) return '—';
      return d.toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
      });
    } catch { return '—'; }
  }

  vBg(s: string): string {
    return s === 'VERIFIED' ? '#d1fae5' : s === 'REJECTED' ? '#fee2e2' : '#fef3c7';
  }
  vColor(s: string): string {
    return s === 'VERIFIED' ? '#065f46' : s === 'REJECTED' ? '#991b1b' : '#92400e';
  }
}
