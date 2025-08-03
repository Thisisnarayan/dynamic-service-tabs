import { Injectable, Type } from '@angular/core';
import { ServiceATabComponent } from '../tabs/service-a-tab/service-a-tab.component';
import { ServiceBTabComponent } from '../tabs/service-b-tab/service-b-tab.component';
import { ServiceCTabComponent } from '../tabs/service-c-tab/service-c-tab.component';

export interface TabConfig {
  label: string;
  component: Type<any>;
  serviceCode: string;
  icon?: string;
  disabled?: boolean;
  data?: any;
}

@Injectable({
  providedIn: 'root'
})
export class TabRegistryService {
  private tabConfigurations: Map<string, TabConfig> = new Map();

  constructor() {
    this.initializeTabs();
  }

  private initializeTabs() {
    this.registerTab('SERVICE_A', {
      label: 'Payment Service',
      component: ServiceATabComponent,
      serviceCode: 'SERVICE_A',
      icon: 'payment',
      data: { title: 'Payment Processing', color: 'primary' }
    });

    this.registerTab('SERVICE_B', {
      label: 'User Management',
      component: ServiceBTabComponent,
      serviceCode: 'SERVICE_B',
      icon: 'person',
      data: { title: 'User Administration', color: 'accent' }
    });

    this.registerTab('SERVICE_C', {
      label: 'Analytics',
      component: ServiceCTabComponent,
      serviceCode: 'SERVICE_C',
      icon: 'analytics',
      data: { title: 'Data Analytics', color: 'warn' }
    });
  }

  registerTab(serviceCode: string, config: TabConfig) {
    this.tabConfigurations.set(serviceCode, config);
  }

  getTabsForServices(serviceCodes: string[]): TabConfig[] {
    return serviceCodes
      .map(code => this.tabConfigurations.get(code))
      .filter(config => config !== undefined) as TabConfig[];
  }

  getAllAvailableTabs(): TabConfig[] {
    return Array.from(this.tabConfigurations.values());
  }
}
