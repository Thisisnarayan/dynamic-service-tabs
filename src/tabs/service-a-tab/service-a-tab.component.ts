import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject, interval } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SHARED_IMPORTS } from '../../shared-imports';

@Component({
  selector: 'app-service-a-tab',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-icon mat-card-avatar color="primary">payment</mat-icon>
        <mat-card-title>{{title || 'Payment Service'}}</mat-card-title>
        <mat-card-subtitle>Isolated Payment Processing Logic</mat-card-subtitle>
      </mat-card-header>
      
      <mat-card-content>
        <h4>Payment Processing Dashboard</h4>
        <p>This component is completely isolated from other service tabs.</p>
        
        <div class="stats">
          <div class="stat-item">
            <strong>Active Payments:</strong> {{paymentStats.active}}
          </div>
          <div class="stat-item">
            <strong>Completed Today:</strong> {{paymentStats.completed}}
          </div>
          <div class="stat-item">
            <strong>Total Revenue:</strong> {{ paymentStats.revenue | currency }}
          </div>
        </div>

        <div class="actions">
          <button mat-raised-button color="primary" (click)="processPayment()">
            Process New Payment
          </button>
          <button mat-raised-button (click)="refreshStats()">
            Refresh Stats
          </button>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .stats {
      margin: 20px 0;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .stat-item {
      padding: 16px;
      background: #f0f0f0;
      border-radius: 8px;
      text-align: center;
    }

    .actions {
      margin-top: 20px;
    }

    .actions button {
      margin-right: 12px;
    }
  `]
})
export class ServiceATabComponent implements OnInit, OnDestroy {
  title?: string;
  color?: string;
  
  paymentStats = {
    active: 15,
    completed: 42,
    revenue: 15750
  };

  private destroy$ = new Subject<void>();

  ngOnInit() {
    console.log('ServiceATabComponent initialized');
    
    // Simulate real-time updates
    interval(3000).pipe(
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.updateStats();
    });
  }

  private updateStats() {
    this.paymentStats.active = Math.floor(Math.random() * 30) + 10;
    this.paymentStats.completed = Math.floor(Math.random() * 100) + 20;
    this.paymentStats.revenue = Math.floor(Math.random() * 50000) + 10000;
  }

  processPayment() {
    this.paymentStats.active++;
    console.log('Processing new payment...');
  }

  refreshStats() {
    this.updateStats();
    console.log('Payment stats refreshed');
  }

  ngOnDestroy() {
    console.log('ServiceATabComponent destroyed');
    this.destroy$.next();
    this.destroy$.complete();
  }
}
