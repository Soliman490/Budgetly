import { Component, inject } from '@angular/core';
import {
  Router,
  RouterOutlet,
  RouterLink,
  RouterLinkActive,
  NavigationEnd
} from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private router = inject(Router);
  isAuthPage = false;

  constructor() {
    this.updateLayout();

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => this.updateLayout());
  }

  private updateLayout(): void {
    const url = this.router.url;
    this.isAuthPage = url.startsWith('/login') ||
                      url.startsWith('/register');
  }

  logout(): void {
    localStorage.removeItem('budgetly_token');
    this.router.navigate(['/login']);
  }
}
