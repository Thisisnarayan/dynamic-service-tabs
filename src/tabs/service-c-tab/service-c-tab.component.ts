import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SHARED_IMPORTS } from '../../shared-imports';

@Component({
  selector: 'app-service-c-tab',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-icon mat-card-avatar color="warn">analytics</mat-icon>
        <mat-card-title>Analytics Service - {{getStepTitle()}}</mat-card-title>
        <mat-card-subtitle>Step {{getCurrentStepNumber()}} of 3</mat-card-subtitle>
      </mat-card-header>
      
      <mat-card-content>
        <!-- Report Config Step -->
        <div *ngIf="stepType === 'config'">
          <h4>Report Configuration</h4>
          <form [formGroup]="configForm" (ngSubmit)="onConfigSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Report Name</mat-label>
              <input matInput formControlName="reportName" required>
              <mat-error *ngIf="configForm.get('reportName')?.invalid">Report name is required</mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Report Type</mat-label>
              <mat-select formControlName="reportType" required>
                <mat-option value="daily">Daily Report</mat-option>
                <mat-option value="weekly">Weekly Report</mat-option>
                <mat-option value="monthly">Monthly Report</mat-option>
                <mat-option value="quarterly">Quarterly Report</mat-option>
                <mat-option value="yearly">Yearly Report</mat-option>
              </mat-select>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Output Format</mat-label>
              <mat-select formControlName="format" required>
                <mat-option value="PDF">PDF</mat-option>
                <mat-option value="Excel">Excel</mat-option>
                <mat-option value="CSV">CSV</mat-option>
                <mat-option value="JSON">JSON</mat-option>
              </mat-select>
            </mat-form-field>
            
            <div class="metrics-selection">
              <h5>Select Metrics to Include:</h5>
              <mat-checkbox formControlName="includePageViews">Page Views</mat-checkbox>
              <mat-checkbox formControlName="includeUserMetrics">User Metrics</mat-checkbox>
              <mat-checkbox formControlName="includeConversions">Conversions</mat-checkbox>
              <mat-checkbox formControlName="includeRevenue">Revenue</mat-checkbox>
            </div>
          </form>
        </div>

        <!-- Filters Step -->
        <div *ngIf="stepType === 'filters'">
          <h4>Report Filters</h4>
          <form [formGroup]="filtersForm" (ngSubmit)="onFiltersSubmit()">
            <div class="date-range">
              <mat-form-field appearance="outline" class="half-width">
                <mat-label>From Date</mat-label>
                <input matInput [matDatepicker]="fromPicker" formControlName="dateFrom" required>
                <mat-datepicker-toggle matSuffix [for]="fromPicker"></mat-datepicker-toggle>
                <mat-datepicker #fromPicker></mat-datepicker>
              </mat-form-field>
              
              <mat-form-field appearance="outline" class="half-width">
                <mat-label>To Date</mat-label>
                <input matInput [matDatepicker]="toPicker" formControlName="dateTo" required>
                <mat-datepicker-toggle matSuffix [for]="toPicker"></mat-datepicker-toggle>
                <mat-datepicker #toPicker></mat-datepicker>
              </mat-form-field>
            </div>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Data Source</mat-label>
              <mat-select formControlName="dataSource" required>
                <mat-option value="web">Web Analytics</mat-option>
                <mat-option value="mobile">Mobile App</mat-option>
                <mat-option value="social">Social Media</mat-option>
                <mat-option value="email">Email Marketing</mat-option>
                <mat-option value="all">All Sources</mat-option>
              </mat-select>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>User Segments</mat-label>
              <mat-select formControlName="userSegments" multiple>
                <mat-option value="new">New Users</mat-option>
                <mat-option value="returning">Returning Users</mat-option>
                <mat-option value="premium">Premium Users</mat-option>
                <mat-option value="enterprise">Enterprise Users</mat-option>
              </mat-select>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Geographic Region</mat-label>
              <mat-select formControlName="region">
                <mat-option value="">All Regions</mat-option>
                <mat-option value="north-america">North America</mat-option>
                <mat-option value="europe">Europe</mat-option>
                <mat-option value="asia">Asia</mat-option>
                <mat-option value="other">Other</mat-option>
              </mat-select>
            </mat-form-field>
          </form>
        </div>

        <!-- Generate Step -->
        <div *ngIf="stepType === 'generate'">
          <h4>Generate Report</h4>
          <form [formGroup]="generateForm" (ngSubmit)="onGenerateSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email Recipients</mat-label>
              <mat-chip-grid #chipGrid aria-label="Email selection">
                <mat-chip-row *ngFor="let email of emails" (removed)="removeEmail(email)">
                  {{email}}
                  <mat-icon matChipRemove>cancel</mat-icon>
                </mat-chip-row>
                <input
                  placeholder="Add email..."
                  [matChipInputFor]="chipGrid"
                  [matChipInputSeparatorKeyCodes]="separatorKeysCodes"
                  (matChipInputTokenEnd)="addEmail($event)">
              </mat-chip-grid>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Schedule</mat-label>
              <mat-select formControlName="schedule">
                <mat-option value="now">Generate Now</mat-option>
                <mat-option value="daily">Daily at 9 AM</mat-option>
                <mat-option value="weekly">Weekly on Monday</mat-option>
                <mat-option value="monthly">Monthly on 1st</mat-option>
              </mat-select>
            </mat-form-field>
            
            <mat-checkbox formControlName="includeCharts">Include Charts and Graphs</mat-checkbox>
            <mat-checkbox formControlName="includeRawData">Include Raw Data</mat-checkbox>
            <mat-checkbox formControlName="autoArchive">Auto-archive after 30 days</mat-checkbox>
          </form>
          
          <div class="summary" *ngIf="getCurrentData()">
            <h5>Report Summary</h5>
            <p><strong>Name:</strong> {{getCurrentData()?.reportConfig?.reportName}}</p>
            <p><strong>Type:</strong> {{getCurrentData()?.reportConfig?.reportType}}</p>
            <p><strong>Format:</strong> {{getCurrentData()?.reportConfig?.format}}</p>
            <p><strong>Date Range:</strong> {{getCurrentData()?.filters?.dateFrom}} to {{getCurrentData()?.filters?.dateTo}}</p>
            <p><strong>Data Source:</strong> {{getCurrentData()?.filters?.dataSource}}</p>
          </div>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
    
    .half-width {
      width: calc(50% - 8px);
      margin-bottom: 16px;
    }
    
    .date-range {
      display: flex;
      gap: 16px;
    }
    
    .metrics-selection {
      margin: 20px 0;
      padding: 16px;
      border: 1px solid #ddd;
      border-radius: 8px;
    }
    
    .metrics-selection h5 {
      margin: 0 0 12px 0;
    }
    
    .metrics-selection mat-checkbox {
      display: block;
      margin-bottom: 8px;
    }
    
    .summary {
      margin-top: 20px;
      padding: 16px;
      background: #f5f5f5;
      border-radius: 8px;
    }
    
    .summary h5 {
      margin: 0 0 12px 0;
    }
    
    .summary p {
      margin: 4px 0;
    }
    
    mat-chip-grid {
      max-width: 100%;
    }
  `]
})
export class ServiceCTabComponent implements OnInit, OnDestroy {
  @Input() stepType: string = 'config';
  @Input() isLastTab: boolean = false;
  @Output() dataChanged = new EventEmitter<any>();

  configForm: FormGroup;
  filtersForm: FormGroup;
  generateForm: FormGroup;
  
  emails: string[] = [];
  separatorKeysCodes: number[] = [13, 188]; // Enter and comma
  
  private destroy$ = new Subject<void>();

  constructor(private fb: FormBuilder) {
    this.configForm = this.fb.group({
      reportName: ['', Validators.required],
      reportType: ['monthly', Validators.required],
      format: ['PDF', Validators.required],
      includePageViews: [true],
      includeUserMetrics: [true],
      includeConversions: [false],
      includeRevenue: [false]
    });

    this.filtersForm = this.fb.group({
      dateFrom: ['', Validators.required],
      dateTo: ['', Validators.required],
      dataSource: ['web', Validators.required],
      userSegments: [[]],
      region: ['']
    });

    this.generateForm = this.fb.group({
      schedule: ['now'],
      includeCharts: [true],
      includeRawData: [false],
      autoArchive: [true]
    });
  }

  ngOnInit() {
    console.log('ServiceCTabComponent initialized with stepType:', this.stepType);
    
    // Set default date range to last 30 days
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - (30 * 24 * 60 * 60 * 1000));
    
    this.filtersForm.patchValue({
      dateFrom: thirtyDaysAgo,
      dateTo: today
    });
    
    // Subscribe to form changes and emit data
    this.configForm.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(value => {
      if (this.stepType === 'config') {
        this.dataChanged.emit(value);
      }
    });

    this.filtersForm.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(value => {
      if (this.stepType === 'filters') {
        this.dataChanged.emit(value);
      }
    });

    this.generateForm.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(value => {
      if (this.stepType === 'generate') {
        this.dataChanged.emit({ ...value, emails: this.emails });
      }
    });
  }

  getStepTitle(): string {
    const titles: { [key: string]: string } = {
      'config': 'Report Configuration',
      'filters': 'Filters & Parameters',
      'generate': 'Generate & Schedule'
    };
    return titles[this.stepType] || 'Unknown Step';
  }

  getCurrentStepNumber(): number {
    const stepNumbers: { [key: string]: number } = {
      'config': 1,
      'filters': 2,
      'generate': 3
    };
    return stepNumbers[this.stepType] || 1;
  }

  getCurrentData(): any {
    // This should be injected from the service or passed as input
    // For now, return empty object
    return {};
  }

  addEmail(event: any): void {
    const value = (event.value || '').trim();
    if (value && this.isValidEmail(value)) {
      this.emails.push(value);
      this.emitEmailChanges();
    }
    event.chipInput!.clear();
  }

  removeEmail(email: string): void {
    const index = this.emails.indexOf(email);
    if (index >= 0) {
      this.emails.splice(index, 1);
      this.emitEmailChanges();
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private emitEmailChanges(): void {
    if (this.stepType === 'generate') {
      this.dataChanged.emit({ ...this.generateForm.value, emails: this.emails });
    }
  }

  onConfigSubmit() {
    if (this.configForm.valid) {
      this.dataChanged.emit(this.configForm.value);
    }
  }

  onFiltersSubmit() {
    if (this.filtersForm.valid) {
      this.dataChanged.emit(this.filtersForm.value);
    }
  }

  onGenerateSubmit() {
    if (this.generateForm.valid) {
      this.dataChanged.emit({ ...this.generateForm.value, emails: this.emails });
    }
  }

  ngOnDestroy() {
    console.log('ServiceCTabComponent destroyed');
    this.destroy$.next();
    this.destroy$.complete();
  }
}
