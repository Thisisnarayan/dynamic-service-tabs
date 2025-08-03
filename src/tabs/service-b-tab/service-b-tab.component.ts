import { Component, OnInit, OnDestroy } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared-imports';

@Component({
  selector: 'app-service-b-tab',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-icon mat-card-avatar color="accent">person</mat-icon>
        <mat-card-title>{{title || 'User Management'}}</mat-card-title>
        <mat-card-subtitle>Independent User Administration</mat-card-subtitle>
      </mat-card-header>
      
      <mat-card-content>
        <h4>User Management Dashboard</h4>
        <p>This service operates independently with its own data and logic.</p>
        
        <div class="user-list">
          <h5>Recent Users:</h5>
          <div *ngFor="let user of users" class="user-item">
            <mat-icon>account_circle</mat-icon>
            <span>{{user.name}} - {{user.role}}</span>
            <button mat-icon-button (click)="editUser(user)">
              <mat-icon>edit</mat-icon>
            </button>
          </div>
        </div>

        <div class="actions">
          <button mat-raised-button color="accent" (click)="addUser()">
            Add New User
          </button>
          <button mat-raised-button (click)="loadUsers()">
            Refresh Users
          </button>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [
    `
    .user-list {
      margin: 20px 0;
    }

    .user-item {
      display: flex;
      align-items: center;
      padding: 12px;
      border-bottom: 1px solid #eee;
    }

    .user-item mat-icon:first-child {
      margin-right: 12px;
      color: #666;
    }

    .user-item span {
      flex: 1;
    }

    .actions {
      margin-top: 20px;
    }

    .actions button {
      margin-right: 12px;
    }
  `,
  ],
})
export class ServiceBTabComponent implements OnInit, OnDestroy {
  title?: string;
  color?: string;

  users = [
    { id: 1, name: 'John Doe', role: 'Admin' },
    { id: 2, name: 'Jane Smith', role: 'User' },
    { id: 3, name: 'Bob Johnson', role: 'Moderator' },
  ];

  ngOnInit() {
    console.log('ServiceBTabComponent initialized');
  }

  addUser() {
    const newUser = {
      id: this.users.length + 1,
      name: `User ${this.users.length + 1}`,
      role: 'User',
    };
    this.users.push(newUser);
    console.log('New user added:', newUser);
  }

  editUser(user: any) {
    console.log('Editing user:', user);
  }

  loadUsers() {
    console.log('Loading users...');
    // Simulate loading
  }

  ngOnDestroy() {
    console.log('ServiceBTabComponent destroyed');
  }
}
