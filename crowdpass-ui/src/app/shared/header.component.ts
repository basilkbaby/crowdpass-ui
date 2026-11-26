import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { EventsService } from '../data/events.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent],
  template: `
    @if (announce(); as a) {
      <a class="bar" routerLink="/events">
        <span class="bar__dot"></span>
        <span><strong>On sale now:</strong> {{ a }}</span>
        <app-icon name="arrow" [size]="14" />
      </a>
    }

    <header class="hdr" [class.scrolled]="scrolled()">
      <div class="container hdr__inner">
        <a routerLink="/" class="brand" (click)="close()" aria-label="CrowdPass home">
          <span class="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="32" height="32">
              <rect width="32" height="32" rx="9" fill="#2a1b3d" />
              <path d="M7 11.5h18v3a2 2 0 0 0 0 3v3H7v-3a2 2 0 0 0 0-3z" fill="#f5b82e" />
              <path d="M19 12.5v7" stroke="#2a1b3d" stroke-width="1.4" stroke-dasharray="1.6 1.6" />
            </svg>
          </span>
          <span class="brand__name">CrowdPass</span>
        </a>

        <nav class="nav" [class.open]="open()" aria-label="Primary">
          <a routerLink="/events" routerLinkActive="active" (click)="close()">What's on</a>
          <a routerLink="/sell" routerLinkActive="active" (click)="close()">For organisers</a>
          <a routerLink="/about" routerLinkActive="active" (click)="close()">About</a>
          <a routerLink="/contact" routerLinkActive="active" (click)="close()">Contact</a>
          <span class="nav__actions">
            <a routerLink="/sell" class="btn btn--ghost btn--sm" (click)="close()">Sell tickets</a>
            <a routerLink="/events" class="btn btn--sm" (click)="close()">Find events</a>
          </span>
        </nav>

        <button class="burger" [class.open]="open()" (click)="toggle()" aria-label="Toggle menu" [attr.aria-expanded]="open()">
          <span></span><span></span><span></span>
        </button>
      </div>
    </header>
  `,
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private events = inject(EventsService).events;

  scrolled = signal(false);
  open = signal(false);

  /** Title of the first event on sale right now, for the announcement bar. */
  announce = computed(() => this.events().find((e) => e.live && e.phase !== 'past' && e.spotlight !== false)?.title ?? null);

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled.set(window.scrollY > 8);
  }

  toggle() { this.open.update((v) => !v); }
  close() { this.open.set(false); }
}
