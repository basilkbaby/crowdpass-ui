import { Component, Input } from '@angular/core';
import { IconComponent } from './icon.component';
import { PosterComponent } from './poster.component';
import {
  EventItem,
  EventShow,
  dateRange,
  parseShowDate,
  showAction,
  upcomingShows,
} from '../data/site-data';

/**
 * One event, laid out as poster + details + a ticket row per date.
 * Used for the featured event on the home page and every event on /events.
 */
@Component({
  selector: 'app-event-listing',
  standalone: true,
  imports: [IconComponent, PosterComponent],
  template: `
    <article class="feature" [class.feature--past]="event.phase === 'past'">
      <app-poster class="feature__media" [natural]="true" [src]="event.image" [alt]="event.title" [fallback]="event.accent" />

      <div class="feature__body">
        <div class="feature__tags">
          <span class="pill pill--hot">{{ event.category }}</span>
          @switch (event.phase) {
            @case ('past') { <span class="pill pill--past">Ended</span> }
            @case ('tba') { <span class="pill pill--soon">Dates coming soon</span> }
            @default {
              @if (event.live) { <span class="pill pill--live">● On sale</span> }
              @else { <span class="pill pill--soon">Coming soon</span> }
            }
          }
          <span class="pill">{{ dateRange(event) }}</span>
          @if (event.priceFrom && event.phase !== 'past') { <span class="pill pill--price">From {{ event.priceFrom }}</span> }
        </div>
        <h3 class="feature__title">{{ event.title }}</h3>
        @if (event.presenter) { <p class="feature__by">Presented by <strong>{{ event.presenter }}</strong></p> }
        @if (event.description) { <p class="feature__desc">{{ event.description }}</p> }

        <ul class="dates">
          @for (s of shows; track $index) {
            <li class="date" [class.date--ended]="showAction(event, s) === 'ended'">
              @if (tile(s); as t) {
                <span class="date__tile"><small>{{ t.dow }}</small><b>{{ t.day }}</b><small>{{ t.mon }}</small></span>
              } @else {
                <span class="date__tile date__tile--tba" [class.date__tile--done]="event.phase === 'past'"><b>{{ event.phase === 'past' ? '✓' : 'TBC' }}</b></span>
              }
              <span class="date__info">
                <strong>{{ s.city === 'TBC' ? 'City to be announced' : s.city }}</strong>
                <span>{{ s.venue || s.date }}@if (s.time) { · {{ s.time }} }</span>
              </span>
              @switch (showAction(event, s)) {
                @case ('tickets') {
                  <a class="btn btn--sm btn--marigold" [href]="s.url" target="_blank" rel="noopener">Get tickets</a>
                }
                @case ('register') {
                  <a class="btn btn--sm btn--ghost" [href]="s.url" target="_blank" rel="noopener">Register interest</a>
                }
                @case ('sold-out') { <span class="pill pill--past">Sold out</span> }
                @case ('ended') { <span class="pill pill--past">Ended</span> }
                @default { <span class="pill pill--soon">Coming soon</span> }
              }
            </li>
          }
        </ul>
      </div>
    </article>
  `,
  styleUrl: './event-listing.component.scss',
})
export class EventListingComponent {
  @Input({ required: true }) event!: EventItem;

  dateRange = dateRange;
  showAction = showAction;

  /** Upcoming dates for live events; every date for finished ones. */
  get shows(): EventShow[] {
    return this.event.phase === 'past' ? this.event.shows : upcomingShows(this.event);
  }

  tile(s: EventShow): { dow: string; day: string; mon: string } | null {
    const d = parseShowDate(s.date);
    if (!d) return null;
    return {
      dow: d.toLocaleDateString('en-GB', { weekday: 'short' }),
      day: String(d.getDate()),
      mon: d.toLocaleDateString('en-GB', { month: 'short' }),
    };
  }
}
