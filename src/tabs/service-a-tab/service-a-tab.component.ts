import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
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
        <mat-card-title>Payment Service - {{getStepTitle()}}</mat-card-title>
        <mat-card-subtitle>Step {{getCurrentStepNumber()}} of 3</mat-card-subtitle>
      </mat-card-header>
      
      <mat-card-content>
        <!-- Personal Info Step -->
        <div *ngIf="stepType === 'personal'">
          <h4>Personal Information</h4>
          <form [formGroup]="personalForm" (ngSubmit)="onPersonalSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>First Name</mat-label>
              <input matInput formControlName="firstName" required>
              <mat-error *ngIf="personalForm.get('firstName')?.invalid">First name is required</mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Last Name</mat-label>
              <input matInput formControlName="lastName" required>
              <mat-error *ngIf="personalForm.get('lastName')?.invalid">Last name is required</mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" type="email" required>
              <mat-error *ngIf="personalForm.get('email')?.invalid">Valid email is required</mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Phone</mat-label>
              <input matInput formControlName="phone" required>
            </mat-form-field>
          </form>
        </div>

        <!-- Payment Details Step -->
        <div *ngIf="stepType === 'payment'">
          <h4>Payment Details</h4>
          <form [formGroup]="paymentForm" (ngSubmit)="onPaymentSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Amount</mat-label>
              <input matInput formControlName="amount" type="number" required>
              <span matPrefix>$&nbsp;</span>
              <mat-error *ngIf="paymentForm.get('amount')?.invalid">Amount is required</mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Currency</mat-label>
              <mat-select formControlName="currency" required>
                <mat-option value="USD">USD</mat-option>
                <mat-option value="EUR">EUR</mat-option>
                <mat-option value="GBP">GBP</mat-option>
              </mat-select>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Card Number</mat-label>
              <input matInput formControlName="cardNumber" required>
              <mat-error *ngIf="paymentForm.get('cardNumber')?.invalid">Card number is required</mat-error>
            </mat-form-field>
            
            <div class="row">
              <mat-form-field appearance="outline" class="half-width">
                <mat-label>Expiry Month</mat-label>
                <mat-select formControlName="expiryMonth" required>
                  <mat-option *ngFor="let month of months" [value]="month.value">{{month.label}}</mat-option>
                </mat-select>
              </mat-form-field>
              
              <mat-form-field appearance="outline" class="half-width">
                <mat-label>Expiry Year</mat-label>
                <mat-select formControlName="expiryYear" required>
                  <mat-option *ngFor="let year of years" [value]="year">{{year}}</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
          </form>
        </div>

        <!-- Verification Step -->
        <div *ngIf="stepType === 'verification'">
          <h4>Verification</h4>
          <form [formGroup]="verificationForm" (ngSubmit)="onVerificationSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>CVV</mat-label>
              <input matInput formControlName="cvv" type="password" required>
              <mat-error *ngIf="verificationForm.get('cvv')?.invalid">CVV is required</mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Billing Address</mat-label>
              <textarea matInput formControlName="billingAddress" rows="3" required></textarea>
            </mat-form-field>
            
            <mat-checkbox formControlName="agreeTerms" required>
              I agree to the terms and conditions
            </mat-checkbox>
          </form>
          
          <div class="summary" *ngIf="getCurrentData()">
            <h5>Payment Summary</h5>
            <p><strong>Name:</strong> {{getCurrentData()?.personalInfo?.firstName}} {{getCurrentData()?.personalInfo?.lastName}}</p>
            <p><strong>Email:</strong> {{getCurrentData()?.personalInfo?.email}}</p>
            <p><strong>Amount:</strong> {{getCurrentData()?.paymentDetails?.amount}} {{getCurrentData()?.paymentDetails?.currency}}</p>
            <p><strong>Card:</strong> **** **** **** {{getCurrentData()?.paymentDetails?.cardNumber?.slice(-4)}}</p>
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
    
    .row {
      display: flex;
      gap: 16px;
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
  `]
})
export class ServiceATabComponent implements OnInit, OnDestroy {
  @Input() stepType: string = 'personal';
  @Input() isLastTab: boolean = false;
  @Output() dataChanged = new EventEmitter<any>();

  personalForm: FormGroup;
  paymentForm: FormGroup;
  verificationForm: FormGroup;
  
  months = [
    { value: '01', label: '01 - January' },
    { value: '02', label: '02 - February' },
    { value: '03', label: '03 - March' },
    { value: '04', label: '04 - April' },
    { value: '05', label: '05 - May' },
    { value: '06', label: '06 - June' },
    { value: '07', label: '07 - July' },
    { value: '08', label: '08 - August' },
    { value: '09', label: '09 - September' },
    { value: '10', label: '10 - October' },
    { value: '11', label: '11 - November' },
    { value: '12', label: '12 - December' }
  ];
  
  years: number[] = [];
  
  private destroy$ = new Subject<void>();
  private tabRegistry: any; // Will be injected

  constructor(private fb: FormBuilder) {
    this.personalForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required]
    });

    this.paymentForm = this.fb.group({
      amount: ['', [Validators.required, Validators.min(1)]],
      currency: ['USD', Validators.required],
      cardNumber: ['', Validators.required],
      expiryMonth: ['', Validators.required],
      expiryYear: ['', Validators.required]
    });

    this.verificationForm = this.fb.group({
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
      billingAddress: ['', Validators.required],
      agreeTerms: [false, Validators.requiredTrue]
    });

    // Generate years for the next 20 years
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 20; i++) {
      this.years.push(currentYear + i);
    }
  }

  ngOnInit() {
    console.log('ServiceATabComponent initialized with stepType:', this.stepType);
    
    // Subscribe to form changes and emit data
    this.personalForm.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(value => {
      if (this.stepType === 'personal') {
        this.dataChanged.emit(value);
      }
    });

    this.paymentForm.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(value => {
      if (this.stepType === 'payment') {
        this.dataChanged.emit(value);
      }
    });

    this.verificationForm.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(value => {
      if (this.stepType === 'verification') {
        this.dataChanged.emit(value);
      }
    });
  }

  getStepTitle(): string {
    const titles: { [key: string]: string } = {
      'personal': 'Personal Information',
      'payment': 'Payment Details',
      'verification': 'Verification'
    };
    return titles[this.stepType] || 'Unknown Step';
  }

  getCurrentStepNumber(): number {
    const stepNumbers: { [key: string]: number } = {
      'personal': 1,
      'payment': 2,
      'verification': 3
    };
    return stepNumbers[this.stepType] || 1;
  }

  getCurrentData(): any {
    // This should be injected from the service or passed as input
    // For now, return empty object
    return {};
  }

  onPersonalSubmit() {
    if (this.personalForm.valid) {
      this.dataChanged.emit(this.personalForm.value);
    }
  }

  onPaymentSubmit() {
    if (this.paymentForm.valid) {
      this.dataChanged.emit(this.paymentForm.value);
    }
  }

  onVerificationSubmit() {
    if (this.verificationForm.valid) {
      this.dataChanged.emit(this.verificationForm.value);
    }
  }

  ngOnDestroy() {
    console.log('ServiceATabComponent destroyed');
    this.destroy$.next();
    this.destroy$.complete();
  }
}
