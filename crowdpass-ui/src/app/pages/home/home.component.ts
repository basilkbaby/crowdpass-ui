import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/reveal.directive';
import { IconComponent } from '../../shared/icon.component';
import { EventsService } from '../../data/events.service';
import { EventItem } from '../../data/site-data';

/**
 * Event-first home page: a bold statement, one cinematic featured event,
 * then upcoming events as an editorial list. The organiser pitch lives on /sell.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, RevealDirective, IconComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private eventsService = inject(EventsService);

  /** Tickets on sale right now — the showcase events, in data order. */
  private onSale = computed(() =>
    this.eventsService.events().filter((e) => e.live && e.phase !== 'past')
  );

  /** The cinematic banner — the first on-sale event (if any). */
  featured = computed<EventItem | null>(() => this.onSale()[0] ?? null);

  /** The other on-sale events, shown as large spotlight cards. */
  spotlight = computed(() => this.onSale().slice(1));

  /** Announced but not yet on sale — the "coming soon" list. */
  comingSoon = computed(() =>
    this.eventsService.events().filter((e) => !e.live && e.phase !== 'past')
  );

  /** A short "date · city" line for an event, from its first show. */
  metaLine(e: EventItem): string {
    const s = e.shows[0];
    if (!s) return '';
    const city = s.city && s.city !== 'TBC' ? s.city : '';
    return [s.date, city].filter(Boolean).join(' · ');
  }

  /** "6 cities" / "1 city" tag for a tour row. */
  citiesLabel(e: EventItem): string {
    const n = new Set(e.shows.map((s) => s.city).filter((c) => !!c && c !== 'TBC')).size;
    return n > 1 ? `${n} cities` : e.shows[0]?.city ?? '';
  }

  /** Quiet reassurance strip. */
  perks = [
    { icon: 'shield', text: 'Secure checkout' },
    { icon: 'qr', text: 'Instant QR tickets' },
    { icon: 'seat', text: 'Seated & standing' },
  ];
}
