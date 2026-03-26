import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [NgIf],
  template: `
    <div *ngIf="visible">
      <div class="confirm-backdrop" (click)="onCancel()"></div>
      <div class="confirm-dialog">
        <div class="confirm-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
        </div>
        <h5 class="confirm-title">{{ title }}</h5>
        <p class="confirm-message">{{ message }}</p>
        <div class="confirm-actions">
          <button class="btn btn-light btn-sm px-4" (click)="onCancel()">Cancel</button>
          <button class="btn btn-danger btn-sm px-4" (click)="onConfirm()">{{ confirmText }}</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .confirm-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.4);
      backdrop-filter: blur(4px);
      z-index: 1050;
      animation: fadeIn 0.15s ease;
    }
    .confirm-dialog {
      position: fixed;
      top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      background: #fff;
      border-radius: 1rem;
      padding: 2rem;
      width: 380px;
      max-width: 90vw;
      z-index: 1051;
      text-align: center;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.18);
      animation: slideUp 0.2s ease;
    }
    .confirm-icon {
      width: 56px; height: 56px;
      margin: 0 auto 1rem;
      background: #fef2f2;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .confirm-title {
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: #0f172a;
    }
    .confirm-message {
      color: #64748b;
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
    }
    .confirm-actions {
      display: flex;
      gap: 0.75rem;
      justify-content: center;
    }
    .confirm-actions .btn { min-width: 100px; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp {
      from { opacity: 0; transform: translate(-50%, -45%); }
      to { opacity: 1; transform: translate(-50%, -50%); }
    }
  `]
})
export class ConfirmDialogComponent {
  @Input() visible = false;
  @Input() title = 'Confirm Delete';
  @Input() message = 'Are you sure? This action cannot be undone.';
  @Input() confirmText = 'Delete';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm() { this.confirmed.emit(); }
  onCancel() { this.cancelled.emit(); }
}
