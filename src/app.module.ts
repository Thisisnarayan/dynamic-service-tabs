import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// Material Modules
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';

import { AppComponent } from './app.component';
import { LandingComponent } from './landing/landing.component';
import { DynamicTabDirective } from './directives/dynamic-tab.directive';

// Service Tab Components
import { ServiceATabComponent } from './tabs/service-a-tab/service-a-tab.component';
import { ServiceBTabComponent } from './tabs/service-b-tab/service-b-tab.component';
import { ServiceCTabComponent } from './tabs/service-c-tab/service-c-tab.component';
import { DecimalPipe } from '@angular/common';

@NgModule({
  declarations: [
    AppComponent,
    LandingComponent,
    DynamicTabDirective,
    ServiceATabComponent,
    ServiceBTabComponent,
    ServiceCTabComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    MatTabsModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatChipsModule,
    DecimalPipe,
    RouterModule.forRoot([
      { path: '', redirectTo: '/landing', pathMatch: 'full' },
      { path: 'landing', component: LandingComponent },
      { path: '**', redirectTo: '/landing' },
    ]),
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
