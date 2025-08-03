import { Component, OnInit, OnDestroy } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared-imports';

@Component({
  selector: 'app-service-c-tab',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-icon mat-card-avatar color="warn">analytics</mat-icon>
        <mat-card-title>{{title || 'Analytics Service'}}</mat-card-title>
        <mat-card-subtitle>Data Analytics & Reporting</mat-card-subtitle>
      </mat-card-header>
      
      <mat-card-content>
        <h4>Analytics Dashboard</h4>
        <p>Independent analytics service with its own data processing logic.</p>
        
        <div class="analytics-grid">
          <div class="metric-card">
            <h5>Page Views</h5>
            <div class="metric-value">{{metrics.pageViews | number}}</div>
          </div>
          <div class="metric-card">
            <h5>Unique Visitors</h5>
            <div class="metric-value">{{metrics.uniqueVisitors | number}}</div>
          </div>
          <div class="metric-card">
            <h5>Conversion Rate</h5>
            <div class="metric-value">{{metrics.conversionRate}}%</div>
          </div>
          <div class="metric-card">
            <h5>Bounce Rate</h5>
            <div class="metric-value">{{metrics.bounceRate}}%</div>
          </div>
        </div>

        <div class="actions">
          <button mat-raised-button color="warn" (click)="generateReport()">
            Generate Report
          </button>
          <button mat-raised-button (click)="refreshMetrics()">
            Refresh Metrics
          </button>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .analytics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 16px;
      margin: 20px 0;
    }

    .metric-card {
      padding: 20px;
      background: linear-gradient(135deg, #ff6b6b, #ff8e53);
      color: white;
      border-radius: 8px;
      text-align: center;
    }

    .metric-card h5 {
      margin: 0 0 10px 0;
      opacity: 0.9;
    }

    .metric-value {
      font-size: 24px;
      font-weight: bold;
    }

    .actions {
      margin-top: 20px;
    }

    .actions button {
      margin-right: 12px;
    }
  `]
})
export class ServiceCTabComponent implements OnInit, OnDestroy {
  title?: string;
  color?: string;
  
  metrics = {
    pageViews: 12450,
    uniqueVisitors: 3280,
    conversionRate: 3.4,
    bounceRate: 45.2
  };

  ngOnInit() {
    console.log('ServiceCTabComponent initialized');
  }

  generateReport() {
    console.log('Generating analytics report...');
  }

  refreshMetrics() {
    this.metrics = {
      pageViews: Math.floor(Math.random() * 20000) + 5000,
      uniqueVisitors: Math.floor(Math.random() * 5000) + 1000,
      conversionRate: Math.round((Math.random() * 5 + 1) * 10) / 10,
      bounceRate: Math.round((Math.random() * 30 + 30) * 10) / 10
    };
    console.log('Analytics metrics refreshed');
  }

  ngOnDestroy() {
    console.log('ServiceCTabComponent destroyed');
  }
}
