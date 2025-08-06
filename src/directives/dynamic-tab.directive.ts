import {
  Directive,
  Input,
  ViewContainerRef,
  ComponentRef,
  OnInit,
  OnDestroy,
  Type,
  Injector,
} from '@angular/core';

@Directive({
  selector: '[appDynamicTab]',
  standalone: true,
})
export class DynamicTabDirective implements OnInit, OnDestroy {
  @Input() appDynamicTab!: Type<any>;
  @Input() tabData?: any;

  private componentRef?: ComponentRef<any>;

  constructor(
    private viewContainer: ViewContainerRef,
    private injector: Injector
  ) {}

  ngOnInit() {
    this.loadComponent();
  }

  private loadComponent() {
    if (this.appDynamicTab) {
      this.viewContainer.clear();
      this.componentRef = this.viewContainer.createComponent(
        this.appDynamicTab,
        { injector: this.createCustomInjector() }
      );

      const instance = this.componentRef.instance;

      // Dynamically assign all inputs from tabData.inputs
      if (this.tabData?.inputs) {
        Object.assign(instance, this.tabData.inputs);
      }

      // Dynamically assign all inputs from data (for backward compatibility)
      if (this.tabData?.data) {
        Object.assign(instance, this.tabData.data);
      }

      // Dynamically subscribe to all outputs (EventEmitter)
      Object.keys(instance).forEach((key) => {
        const prop = instance[key];
        if (prop && typeof prop.subscribe === 'function') {
          prop.subscribe((value: any) => {
            // You can handle output here, e.g., emit to parent, log, etc.
            // Optionally, use a callback map or pass a handler in tabData
            if (this.tabData?.outputHandlers?.[key]) {
              this.tabData.outputHandlers[key](value);
            }
          });
        }
      });
    }
  }

  private createCustomInjector(): Injector {
    return Injector.create({
      providers: [{ provide: 'TAB_DATA', useValue: this.tabData }],
      parent: this.injector,
    });
  }

  ngOnDestroy() {
    if (this.componentRef) {
      this.componentRef.destroy();
    }
  }
}
