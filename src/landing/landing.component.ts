import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { Subject } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';

import { TabRegistryService, TabConfig, ServiceConfig } from '../services/tab-registry.service';
import { SHARED_IMPORTS } from '../shared-imports';
import { DynamicTabDirective } from '../directives/dynamic-tab.directive';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [...SHARED_IMPORTS, DynamicTabDirective],
  template: `
    <div class="landing-container">
      <h1>Dynamic Service Tabs Demo</h1>
      
      <!-- Service Selection and URL Display -->
      <div class="controls" *ngIf="!currentServiceCode">
        <h3>Available Services:</h3>
        <mat-chip-set aria-label="Service selection">
          <mat-chip-option 
            *ngFor="let service of allServices" 
            (click)="selectService(service.serviceCode)"
          >
            <mat-icon matChipAvatar>{{getServiceIcon(service.serviceCode)}}</mat-icon>
            {{service.serviceName}}
          </mat-chip-option>
        </mat-chip-set>
        
        <div class="demo-info">
          <p><strong>URL Format:</strong> <code>serviceCode/number/taskCode</code></p>
          <p><strong>Examples:</strong></p>
          <ul>
            <li><code>SERVICE_A/123/0</code> - New Payment Processing</li>
            <li><code>SERVICE_B/456/1</code> - Edit User Management</li>
            <li><code>SERVICE_C/789/0</code> - New Analytics Report</li>
          </ul>
        </div>
      </div>

      <!-- Current Service Display -->
      <div *ngIf="currentServiceCode" class="service-header">
        <button mat-icon-button (click)="goBack()" class="back-button">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h2>{{currentService?.serviceName}}</h2>
        <p class="url-info">
          <strong>Current URL:</strong> 
          <code>{{getCurrentUrl()}}</code>
        </p>
        <p class="request-info">
          <strong>Number:</strong> {{currentNumber}} | 
          <strong>Task Code:</strong> {{currentTaskCode}} 
          {{currentTaskCode === '0' ? '(New)' : '(Edit)'}}
        </p>
      </div>

      <!-- Dynamic Tab Group for Service -->
      <mat-tab-group 
        *ngIf="currentServiceTabs.length > 0"
        [selectedIndex]="selectedTabIndex" 
        (selectedTabChange)="onTabChange($event)"
        class="dynamic-tabs"
      >
        <mat-tab 
          *ngFor="let tab of currentServiceTabs; let i = index; trackBy: trackByServiceCode" 
          [disabled]="tab.disabled"
        >
          <ng-template mat-tab-label>
            <mat-icon class="tab-icon">{{tab.icon}}</mat-icon>
            {{tab.label}}
          </ng-template>
          
          <ng-template matTabContent>
            <div class="tab-content">
              <ng-container 
                #dynamicTabContainer 
                [appDynamicTab]="tab.component" 
                [tabData]="tab"
              >
              </ng-container>
              
              <!-- Tab Navigation -->
              <div class="tab-actions">
                <button 
                  mat-raised-button 
                  color="primary" 
                  *ngIf="i < currentServiceTabs.length - 1"
                  (click)="nextTab()"
                  [disabled]="!canProceedToNext"
                >
                  Next
                </button>
                
                <button 
                  mat-raised-button 
                  color="accent" 
                  *ngIf="i === currentServiceTabs.length - 1 && currentTaskCode === '0'"
                  (click)="submitRequest()"
                  [disabled]="submitting"
                >
                  {{submitting ? 'Submitting...' : 'Submit'}}
                </button>
                
                <button 
                  mat-raised-button 
                  color="accent" 
                  *ngIf="i === currentServiceTabs.length - 1 && currentTaskCode !== '0'"
                  (click)="performAction()"
                  [disabled]="submitting"
                >
                  {{submitting ? 'Processing...' : getActionLabel()}}
                </button>
              </div>
            </div>
          </ng-template>
        </mat-tab>
      </mat-tab-group>

      <!-- Current Request Display -->
      <div *ngIf="currentServiceCode" class="request-display">
        <h3>Current Request Data:</h3>
        <pre>{{getCurrentRequestJson()}}</pre>
      </div>

      <!-- No Service Message -->
      <div *ngIf="!currentServiceCode" class="no-services">
        <mat-icon>info</mat-icon>
        <p>Select a service above to start processing.</p>
      </div>
    </div>
  `,
  styles: [`
    .landing-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .controls {
      margin-bottom: 30px;
      padding: 20px;
      background: #f5f5f5;
      border-radius: 8px;
    }

    .controls h3 {
      margin: 0 0 15px 0;
      color: #333;
    }

    .demo-info {
      margin-top: 20px;
      padding: 15px;
      background: #e3f2fd;
      border-radius: 4px;
      border-left: 4px solid #2196f3;
    }

    .demo-info ul {
      margin: 10px 0;
      padding-left: 20px;
    }

    .service-header {
      display: flex;
      align-items: center;
      margin-bottom: 20px;
      padding: 15px;
      background: #fff3e0;
      border-radius: 8px;
      gap: 15px;
    }

    .back-button {
      flex-shrink: 0;
    }

    .service-header h2 {
      margin: 0;
      flex-grow: 1;
    }

    .url-info, .request-info {
      font-size: 14px;
      color: #666;
      margin: 0;
    }

    .url-info code, .demo-info code {
      background: #e0e0e0;
      padding: 2px 6px;
      border-radius: 4px;
      font-family: 'Courier New', monospace;
    }

    .dynamic-tabs {
      margin-top: 20px;
    }

    .tab-icon {
      margin-right: 8px;
    }

    .tab-content {
      padding: 20px;
      min-height: 300px;
    }

    .tab-actions {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #eee;
      text-align: right;
    }

    .request-display {
      margin-top: 30px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .request-display h3 {
      margin: 0 0 15px 0;
    }

    .request-display pre {
      background: #fff;
      padding: 15px;
      border-radius: 4px;
      border: 1px solid #ddd;
      overflow-x: auto;
      font-size: 12px;
    }

    .no-services {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    .no-services mat-icon {
      font-size: 48px;
      margin-bottom: 16px;
      opacity: 0.5;
    }

    mat-chip-option {
      margin: 4px;
      cursor: pointer;
    }
  `]
})
export class LandingComponent implements OnInit, OnDestroy {
  currentServiceCode: string = '';
  currentNumber: string = '';
  currentTaskCode: string = '';
  currentService?: ServiceConfig;
  currentServiceTabs: TabConfig[] = [];
  allServices: ServiceConfig[] = [];
  selectedTabIndex = 0;
  canProceedToNext = true;
  submitting = false;
  
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tabRegistry: TabRegistryService
  ) {}

  ngOnInit() {
    this.allServices = this.tabRegistry.getAllServices();
    
    // Debug URL and route information
    console.log('Current URL:', window.location.href);
    console.log('Route snapshot params:', this.route.snapshot.paramMap);
    console.log('Route snapshot URL:', this.route.snapshot.url);
    
    // Watch for URL parameter changes - format: serviceCode/number/taskCode
    this.route.params.pipe(
      takeUntil(this.destroy$)
    ).subscribe(params => {
      console.log('Route params:', params); // Debug log
      console.log('Available param keys:', Object.keys(params)); // Debug log
      
      if (params['serviceCode'] && params['number'] && params['taskCode'] !== undefined) {
        this.currentServiceCode = params['serviceCode'];
        this.currentNumber = params['number'];
        this.currentTaskCode = params['taskCode'];
        console.log('Loading service tabs for:', this.currentServiceCode, this.currentNumber, this.currentTaskCode);
        this.loadServiceTabs();
      } else {
        console.log('No service parameters found, showing home page');
        console.log('serviceCode:', params['serviceCode']);
        console.log('number:', params['number']);
        console.log('taskCode:', params['taskCode']);
        this.currentServiceCode = '';
        this.currentNumber = '';
        this.currentTaskCode = '';
        this.currentServiceTabs = [];
      }
    });

    // Subscribe to current request changes
    this.tabRegistry.currentRequest$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(request => {
      // Handle request updates if needed
    });
  }

  private loadServiceTabs() {
    this.currentService = this.tabRegistry.getServiceConfig(this.currentServiceCode);
    if (this.currentService) {
      this.currentServiceTabs = this.tabRegistry.getTabsForService(this.currentServiceCode);
      this.tabRegistry.initializeMainRequest(this.currentServiceCode);
      
      // Update main request with current number and task code
      this.tabRegistry.updateMainRequest('number', this.currentNumber);
      this.tabRegistry.updateMainRequest('taskCode', this.currentTaskCode);
      
      // Load existing data if taskCode is not 0 (edit mode)
      if (this.currentTaskCode !== '0') {
        this.loadExistingData();
      }
    }
  }

  private loadExistingData() {
    // Simulate loading existing data for edit mode
    const mockData = this.getMockDataForService(this.currentServiceCode);
    Object.keys(mockData).forEach(key => {
      this.tabRegistry.updateMainRequest(key, mockData[key]);
    });
  }

  private getMockDataForService(serviceCode: string): any {
    const mockData: { [key: string]: any } = {
      'SERVICE_A': {
        personalInfo: { 
          firstName: 'John', 
          lastName: 'Doe', 
          email: 'john.doe@example.com' 
        },
        paymentDetails: { 
          amount: 1000, 
          currency: 'USD', 
          cardNumber: '**** **** **** 1234' 
        }
      },
      'SERVICE_B': {
        userInfo: { 
          username: 'johndoe', 
          role: 'admin', 
          department: 'IT' 
        },
        permissions: { 
          canRead: true, 
          canWrite: true, 
          canDelete: false 
        }
      },
      'SERVICE_C': {
        reportConfig: { 
          reportType: 'monthly', 
          format: 'PDF' 
        },
        filters: { 
          dateFrom: '2024-01-01', 
          dateTo: '2024-12-31' 
        }
      }
    };
    return mockData[serviceCode] || {};
  }

  selectService(serviceCode: string) {
    // Navigate to service with default number and taskCode 0 (new)
    const randomNumber = Math.floor(Math.random() * 1000) + 100;
    this.router.navigate(['/landing', serviceCode, randomNumber, '0']);
  }

  goBack() {
    this.router.navigate(['/landing']);
  }

  onTabChange(event: MatTabChangeEvent) {
    this.selectedTabIndex = event.index;
  }

  nextTab() {
    if (this.selectedTabIndex < this.currentServiceTabs.length - 1) {
      this.selectedTabIndex++;
    }
  }

  submitRequest() {
    this.submitting = true;
    this.tabRegistry.submitRequest(this.currentTaskCode).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        console.log('Submit response:', response);
        alert(`Request submitted successfully! Request ID: ${response.requestId}`);
        this.submitting = false;
        // Optionally navigate back or to a success page
        this.goBack();
      },
      error: (error) => {
        console.error('Submit error:', error);
        alert('Error submitting request. Please try again.');
        this.submitting = false;
      }
    });
  }

  performAction() {
    this.submitting = true;
    // Simulate different actions based on taskCode
    const action = this.getActionForTaskCode(this.currentTaskCode);
    
    setTimeout(() => {
      console.log(`Performed action: ${action}`);
      alert(`${action} completed successfully!`);
      this.submitting = false;
      this.goBack();
    }, 1500);
  }

  getActionLabel(): string {
    const actions: { [key: string]: string } = {
      '1': 'Update & Submit',
      '2': 'Approve',
      '3': 'Reject',
      '4': 'Cancel'
    };
    return actions[this.currentTaskCode] || 'Submit';
  }

  private getActionForTaskCode(taskCode: string): string {
    const actions: { [key: string]: string } = {
      '1': 'Update & Submit',
      '2': 'Approval',
      '3': 'Rejection', 
      '4': 'Cancellation'
    };
    return actions[taskCode] || 'Action';
  }

  getServiceIcon(serviceCode: string): string {
    const icons: { [key: string]: string } = {
      'SERVICE_A': 'payment',
      'SERVICE_B': 'person',
      'SERVICE_C': 'analytics'
    };
    return icons[serviceCode] || 'business';
  }

  trackByServiceCode(index: number, tab: TabConfig): string {
    return tab.serviceCode + '_' + index;
  }

  getCurrentUrl(): string {
    return window.location.href;
  }

  getCurrentRequestJson(): string {
    return JSON.stringify(this.tabRegistry.getCurrentRequest(), null, 2);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
