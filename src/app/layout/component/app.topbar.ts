import { Component, OnInit, OnDestroy } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';

import { LayoutService } from '../service/layout.service';
import { animate, style, transition, trigger } from '@angular/animations';
import { interval, Subject, Subscription, takeUntil } from 'rxjs';


@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [RouterModule, CommonModule, StyleClassModule ],
  template: `
    <div class="layout-topbar">
        <div class="layout-topbar-logo-container">
            <a class="layout-topbar-logo" routerLink="/">
                <svg viewBox="0 0 54 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <!-- SVG content remains the same -->
                </svg>
                <span>BuilderzAssistant</span>
            </a>
        </div>
    </div>
  `,

  animations: [
    trigger('notificationAnimation', [
      transition(':enter', [
        style({ transform: 'translateX(100%)', opacity: 0 }),
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 }))
      ])
    ])
  ]
})
export class AppTopbar implements OnInit, OnDestroy {
  items!: MenuItem[];
  notifications: Notification[] = [];
  filteredNotifications: Notification[] = [];
  unreadCount: number = 0;
  activeTab: 'all' | 'comments' | 'mentions' = 'all';


  private destroy$ = new Subject<void>();
  private refreshSubscription: Subscription | null = null;

  constructor(
    public layoutService: LayoutService,
    private router: Router
  ) { }

  ngOnInit() {
    // Subscribe to user changes
    
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();

    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
  }

  toggleDarkMode() {
    this.layoutService.layoutConfig.update((state) => ({ ...state, darkTheme: !state.darkTheme }));
  }

 

  

  
}