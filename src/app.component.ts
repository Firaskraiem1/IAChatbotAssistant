import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PrimeNG } from 'primeng/config';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  template: `
    <div class="app-container">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [`
    .app-container {
      width: 100%;
      height: 100vh;
      overflow: hidden;
      background: linear-gradient(135deg, #2a2a91ff 0%, #140721ff 100%);
    }
  `]
})
export class AppComponent implements OnInit {
  title = 'Builderz AI Assistant';
  
  private primeng = inject(PrimeNG);

  constructor() {}

  ngOnInit() {
    this.primeng.ripple.set(true);
  }
}
