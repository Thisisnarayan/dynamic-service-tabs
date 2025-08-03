import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { Subject } from 'rxjs';
import { takeUntil, map, distinctUntilChanged } from 'rxjs/operators';

import { TabRegistryService, TabConfig } from '../services/tab-registry.service';
import { SHARED_IMPORTS } from '../shared-imports';
import { DynamicTabDirective } from '../directives/dynamic-tab.directive';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [...SHARED_IMPORTS, DynamicTabDirective],
  template: `
    <div class="landing-container">
      <h1>Dynamic Service Tabs Demo</h1>
      
      <!-- Service Selection Controls -->
      <div class="controls">
        <h3>Available Services:</h3>
        <mat-chip-set aria-label="Service selection">
          <mat-chip-option 
            *ngFor="let tab of allAvailableTabs" 
            [selected]="isServiceActive(tab.serviceCode)"
            (click)="toggleService(tab.serviceCode)"
          >
            <mat-icon matChipAvatar>{{tab.icon}}</mat-icon>
            {{tab.label}}
          </mat-chip-option>
        </mat-chip-set>
        
        <p class="url-info">
          <strong>Current URL:</strong> 
          <code>{{getCurrentUrl()}}</code>
        </p>
      </div>

      <!-- Dynamic Tab Group -->
      <mat-tab-group 
        *ngIf="activeTabs.length > 0"
        [selectedIndex]="selectedTabIndex" 
        (selectedTabChange)="onTabChange($event)"
        class="dynamic-tabs"
      >
        <mat-tab 
          *ngFor="let tab of activeTabs; trackBy: trackByServiceCode" 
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
                [tabData]="tab.data"
              >
              </ng-container>
            </div>
          </ng-template>
        </mat-tab>
      </mat-tab-group>

      <!-- No Services Message -->
      <div *ngIf="activeTabs.length === 0" class="no-services">
        <mat-icon >info</mat-icon>
        <p>No services selected. Choose services from the chips above to see dynamic tabs.</p>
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

    .url-info {
      margin-top: 15px;
      font-size: 14px;
      color: #666;
    }

    .url-info code {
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
  activeTabs: TabConfig[] = [];
  allAvailableTabs: TabConfig[] = [];
  selectedTabIndex = 0;
  private activeServices: string[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tabRegistry: TabRegistryService
  ) {}

  ngOnInit() {
    this.allAvailableTabs = this.tabRegistry.getAllAvailableTabs();
    
    // Watch for URL parameter changes
    this.route.queryParams.pipe(
      takeUntil(this.destroy$),
      map(params => ({
        services: this.parseServiceCodes(params['services']),
        selectedTab: params['tab'] || ''
      })),
      distinctUntilChanged((a, b) => 
        JSON.stringify(a) === JSON.stringify(b)
      )
    ).subscribe(({ services, selectedTab }) => {
      this.activeServices = services;
      this.loadTabsForServices(services);
      this.updateSelectedTabFromUrl(selectedTab);
    });
  }

  private parseServiceCodes(servicesParam: string): string[] {
    return servicesParam ? servicesParam.split(',').filter(s => s.trim()) : [];
  }

  private loadTabsForServices(serviceCodes: string[]) {
    this.activeTabs = this.tabRegistry.getTabsForServices(serviceCodes);
  }

  private updateSelectedTabFromUrl(selectedTabCode: string) {
    if (selectedTabCode && this.activeTabs.length > 0) {
      const index = this.activeTabs.findIndex(tab => 
        tab.serviceCode === selectedTabCode
      );
      if (index !== -1) {
        this.selectedTabIndex = index;
      }
    }
  }

  onTabChange(event: MatTabChangeEvent) {
    if (this.activeTabs[event.index]) {
      const selectedTab = this.activeTabs[event.index];
      this.updateUrlWithSelectedTab(selectedTab.serviceCode);
    }
  }

  private updateUrlWithSelectedTab(serviceCode: string) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        services: this.activeServices.join(','),
        tab: serviceCode
      },
      queryParamsHandling: 'merge'
    });
  }

  toggleService(serviceCode: string) {
    const currentServices = [...this.activeServices];
    const index = currentServices.indexOf(serviceCode);
    
    if (index === -1) {
      currentServices.push(serviceCode);
    } else {
      currentServices.splice(index, 1);
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        services: currentServices.length > 0 ? currentServices.join(',') : null,
        tab: null // Reset selected tab when services change
      },
      queryParamsHandling: 'merge'
    });
  }

  isServiceActive(serviceCode: string): boolean {
    return this.activeServices.includes(serviceCode);
  }

  trackByServiceCode(index: number, tab: TabConfig): string {
    return tab.serviceCode;
  }

  getCurrentUrl(): string {
    return window.location.href;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
