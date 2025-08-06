import { Injectable, Type } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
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
  inputs?: any;
  outputHandlers?: { [key: string]: (value: any) => void };
  order?: number;
}

export interface ServiceConfig {
  serviceCode: string;
  serviceName: string;
  tabs: TabConfig[];
  mainRequest: any;
}

@Injectable({
  providedIn: 'root'
})
export class TabRegistryService {
  private serviceConfigurations: Map<string, ServiceConfig> = new Map();
  private currentRequestSubject = new BehaviorSubject<any>({});
  public currentRequest$ = this.currentRequestSubject.asObservable();

  constructor() {
    this.initializeServices();
  }

  private initializeServices() {
    // Service A - Payment Processing
    this.registerService('SERVICE_A', {
      serviceCode: 'SERVICE_A',
      serviceName: 'Payment Processing',
      mainRequest: {
        serviceCode: 'SERVICE_A',
        personalInfo: {},
        paymentDetails: {},
        verification: {},
        amount: 0,
        currency: 'USD'
      },
      tabs: [
        {
          label: 'Personal Info',
          component: ServiceATabComponent,
          serviceCode: 'SERVICE_A',
          icon: 'person',
          order: 1,
          inputs: { stepType: 'personal' },
          outputHandlers: {
            dataChanged: (data: any) => this.updateMainRequest('personalInfo', data)
          }
        },
        {
          label: 'Payment Details',
          component: ServiceATabComponent,
          serviceCode: 'SERVICE_A',
          icon: 'payment',
          order: 2,
          inputs: { stepType: 'payment' },
          outputHandlers: {
            dataChanged: (data: any) => this.updateMainRequest('paymentDetails', data)
          }
        },
        {
          label: 'Verification',
          component: ServiceATabComponent,
          serviceCode: 'SERVICE_A',
          icon: 'verified',
          order: 3,
          inputs: { stepType: 'verification', isLastTab: true },
          outputHandlers: {
            dataChanged: (data: any) => this.updateMainRequest('verification', data)
          }
        }
      ]
    });

    // Service B - User Management
    this.registerService('SERVICE_B', {
      serviceCode: 'SERVICE_B',
      serviceName: 'User Management',
      mainRequest: {
        serviceCode: 'SERVICE_B',
        userInfo: {},
        permissions: {},
        settings: {}
      },
      tabs: [
        {
          label: 'User Info',
          component: ServiceBTabComponent,
          serviceCode: 'SERVICE_B',
          icon: 'person',
          order: 1,
          inputs: { stepType: 'userinfo' },
          outputHandlers: {
            dataChanged: (data: any) => this.updateMainRequest('userInfo', data)
          }
        },
        {
          label: 'Permissions',
          component: ServiceBTabComponent,
          serviceCode: 'SERVICE_B',
          icon: 'security',
          order: 2,
          inputs: { stepType: 'permissions', isLastTab: true },
          outputHandlers: {
            dataChanged: (data: any) => this.updateMainRequest('permissions', data)
          }
        }
      ]
    });

    // Service C - Analytics
    this.registerService('SERVICE_C', {
      serviceCode: 'SERVICE_C',
      serviceName: 'Analytics Dashboard',
      mainRequest: {
        serviceCode: 'SERVICE_C',
        reportConfig: {},
        filters: {},
        dateRange: {}
      },
      tabs: [
        {
          label: 'Report Config',
          component: ServiceCTabComponent,
          serviceCode: 'SERVICE_C',
          icon: 'settings',
          order: 1,
          inputs: { stepType: 'config' },
          outputHandlers: {
            dataChanged: (data: any) => this.updateMainRequest('reportConfig', data)
          }
        },
        {
          label: 'Filters',
          component: ServiceCTabComponent,
          serviceCode: 'SERVICE_C',
          icon: 'filter_list',
          order: 2,
          inputs: { stepType: 'filters' },
          outputHandlers: {
            dataChanged: (data: any) => this.updateMainRequest('filters', data)
          }
        },
        {
          label: 'Generate Report',
          component: ServiceCTabComponent,
          serviceCode: 'SERVICE_C',
          icon: 'analytics',
          order: 3,
          inputs: { stepType: 'generate', isLastTab: true },
          outputHandlers: {
            dataChanged: (data: any) => this.updateMainRequest('dateRange', data)
          }
        }
      ]
    });
  }

  registerService(serviceCode: string, config: ServiceConfig) {
    this.serviceConfigurations.set(serviceCode, config);
  }

  getServiceConfig(serviceCode: string): ServiceConfig | undefined {
    return this.serviceConfigurations.get(serviceCode);
  }

  getTabsForService(serviceCode: string): TabConfig[] {
    const service = this.serviceConfigurations.get(serviceCode);
    return service ? service.tabs.sort((a, b) => (a.order || 0) - (b.order || 0)) : [];
  }

  getAllServices(): ServiceConfig[] {
    return Array.from(this.serviceConfigurations.values());
  }

  initializeMainRequest(serviceCode: string) {
    const service = this.serviceConfigurations.get(serviceCode);
    if (service) {
      this.currentRequestSubject.next({ ...service.mainRequest });
    }
  }

  updateMainRequest(field: string, data: any) {
    const currentRequest = this.currentRequestSubject.value;
    const updatedRequest = {
      ...currentRequest,
      [field]: data
    };
    this.currentRequestSubject.next(updatedRequest);
  }

  getCurrentRequest(): any {
    return this.currentRequestSubject.value;
  }

  submitRequest(taskCode: string): Observable<any> {
    const request = this.getCurrentRequest();
    console.log('Submitting request:', request, 'Task Code:', taskCode);
    
    // Simulate API call
    return new Observable(observer => {
      setTimeout(() => {
        observer.next({ 
          success: true, 
          message: 'Request submitted successfully',
          requestId: Math.random().toString(36).substr(2, 9)
        });
        observer.complete();
      }, 1000);
    });
  }

  // Legacy methods for backward compatibility
  registerTab(serviceCode: string, config: TabConfig) {
    // This method is kept for backward compatibility but not used in new structure
  }

  getTabsForServices(serviceCodes: string[]): TabConfig[] {
    return serviceCodes.flatMap(code => this.getTabsForService(code));
  }

  getAllAvailableTabs(): TabConfig[] {
    return Array.from(this.serviceConfigurations.values())
      .flatMap(service => service.tabs);
  }
}
