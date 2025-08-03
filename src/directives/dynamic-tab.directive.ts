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

      // Pass data to component if available
      if (this.tabData && this.componentRef.instance) {
        Object.assign(this.componentRef.instance, this.tabData);
      }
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
