import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SHARED_IMPORTS } from '../../shared-imports';

@Component({
  selector: 'app-service-b-tab',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-icon mat-card-avatar color="accent">person</mat-icon>
        <mat-card-title>User Management - {{getStepTitle()}}</mat-card-title>
        <mat-card-subtitle>Step {{getCurrentStepNumber()}} of 2</mat-card-subtitle>
      </mat-card-header>
      
      <mat-card-content>
        <!-- User Info Step -->
        <div *ngIf="stepType === 'userinfo'">
          <h4>User Information</h4>
          <form [formGroup]="userForm" (ngSubmit)="onUserSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Username</mat-label>
              <input matInput formControlName="username" required>
              <mat-error *ngIf="userForm.get('username')?.invalid">Username is required</mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" type="email" required>
              <mat-error *ngIf="userForm.get('email')?.invalid">Valid email is required</mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>First Name</mat-label>
              <input matInput formControlName="firstName" required>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Last Name</mat-label>
              <input matInput formControlName="lastName" required>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Department</mat-label>
              <mat-select formControlName="department" required>
                <mat-option value="IT">Information Technology</mat-option>
                <mat-option value="HR">Human Resources</mat-option>
                <mat-option value="Finance">Finance</mat-option>
                <mat-option value="Marketing">Marketing</mat-option>
                <mat-option value="Operations">Operations</mat-option>
              </mat-select>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Role</mat-label>
              <mat-select formControlName="role" required>
                <mat-option value="admin">Administrator</mat-option>
                <mat-option value="manager">Manager</mat-option>
                <mat-option value="user">Standard User</mat-option>
                <mat-option value="viewer">Viewer</mat-option>
              </mat-select>
            </mat-form-field>
          </form>
        </div>

        <!-- Permissions Step -->
        <div *ngIf="stepType === 'permissions'">
          <h4>User Permissions</h4>
          <form [formGroup]="permissionsForm" (ngSubmit)="onPermissionsSubmit()">
            <div class="permissions-section">
              <h5>System Permissions</h5>
              <mat-checkbox formControlName="canRead">Can Read Data</mat-checkbox>
              <mat-checkbox formControlName="canWrite">Can Write Data</mat-checkbox>
              <mat-checkbox formControlName="canDelete">Can Delete Data</mat-checkbox>
              <mat-checkbox formControlName="canExport">Can Export Data</mat-checkbox>
            </div>
            
            <div class="permissions-section">
              <h5>Administrative Permissions</h5>
              <mat-checkbox formControlName="canManageUsers">Can Manage Users</mat-checkbox>
              <mat-checkbox formControlName="canManageRoles">Can Manage Roles</mat-checkbox>
              <mat-checkbox formControlName="canViewReports">Can View Reports</mat-checkbox>
              <mat-checkbox formControlName="canManageSystem">Can Manage System Settings</mat-checkbox>
            </div>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Access Level</mat-label>
              <mat-select formControlName="accessLevel" required>
                <mat-option value="basic">Basic Access</mat-option>
                <mat-option value="intermediate">Intermediate Access</mat-option>
                <mat-option value="advanced">Advanced Access</mat-option>
                <mat-option value="full">Full Access</mat-option>
              </mat-select>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Additional Notes</mat-label>
              <textarea matInput formControlName="notes" rows="3"></textarea>
            </mat-form-field>
          </form>
          
          <div class="summary" *ngIf="getCurrentData()">
            <h5>User Summary</h5>
            <p><strong>Username:</strong> {{getCurrentData()?.userInfo?.username}}</p>
            <p><strong>Email:</strong> {{getCurrentData()?.userInfo?.email}}</p>
            <p><strong>Department:</strong> {{getCurrentData()?.userInfo?.department}}</p>
            <p><strong>Role:</strong> {{getCurrentData()?.userInfo?.role}}</p>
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
    
    .permissions-section {
      margin: 20px 0;
      padding: 16px;
      border: 1px solid #ddd;
      border-radius: 8px;
    }
    
    .permissions-section h5 {
      margin: 0 0 12px 0;
      color: #333;
    }
    
    .permissions-section mat-checkbox {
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
  `]
})
export class ServiceBTabComponent implements OnInit, OnDestroy {
  @Input() stepType: string = 'userinfo';
  @Input() isLastTab: boolean = false;
  @Output() dataChanged = new EventEmitter<any>();

  userForm: FormGroup;
  permissionsForm: FormGroup;
  
  private destroy$ = new Subject<void>();

  constructor(private fb: FormBuilder) {
    this.userForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      department: ['', Validators.required],
      role: ['', Validators.required]
    });

    this.permissionsForm = this.fb.group({
      canRead: [true],
      canWrite: [false],
      canDelete: [false],
      canExport: [false],
      canManageUsers: [false],
      canManageRoles: [false],
      canViewReports: [true],
      canManageSystem: [false],
      accessLevel: ['basic', Validators.required],
      notes: ['']
    });
  }

  ngOnInit() {
    console.log('ServiceBTabComponent initialized with stepType:', this.stepType);
    
    // Subscribe to form changes and emit data
    this.userForm.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(value => {
      if (this.stepType === 'userinfo') {
        this.dataChanged.emit(value);
      }
    });

    this.permissionsForm.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(value => {
      if (this.stepType === 'permissions') {
        this.dataChanged.emit(value);
      }
    });
  }

  getStepTitle(): string {
    const titles: { [key: string]: string } = {
      'userinfo': 'User Information',
      'permissions': 'Permissions Setup'
    };
    return titles[this.stepType] || 'Unknown Step';
  }

  getCurrentStepNumber(): number {
    const stepNumbers: { [key: string]: number } = {
      'userinfo': 1,
      'permissions': 2
    };
    return stepNumbers[this.stepType] || 1;
  }

  getCurrentData(): any {
    // This should be injected from the service or passed as input
    // For now, return empty object
    return {};
  }

  onUserSubmit() {
    if (this.userForm.valid) {
      this.dataChanged.emit(this.userForm.value);
    }
  }

  onPermissionsSubmit() {
    if (this.permissionsForm.valid) {
      this.dataChanged.emit(this.permissionsForm.value);
    }
  }

  ngOnDestroy() {
    console.log('ServiceBTabComponent destroyed');
    this.destroy$.next();
    this.destroy$.complete();
  }
}
