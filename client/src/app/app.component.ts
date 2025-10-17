import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatToolbarModule, MatIconModule],
  template: `
    <mat-toolbar color="primary">
      <span class="title">GitHub Integration App</span>
    </mat-toolbar>
    <router-outlet />
  `,
  styles: [`
    mat-toolbar {
      margin-bottom: 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      
      .title {
        margin-left: 12px;
        font-size: 20px;
        font-weight: 500;
      }
    }
  `]
})
export class AppComponent {
  title = 'GitHub Integration';
}
