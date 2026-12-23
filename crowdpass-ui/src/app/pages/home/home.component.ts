import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/reveal.directive';
import { IconComponent } from '../../shared/icon.component';
import { EventListingComponent } from '../../shared/event-listing.component';
import { PosterComponent } from '../../shared/poster.component';
import { EventsService } from '../../data/events.service';
import {
  EventItem,
  dateRange,
  eventCities,
  parseShowDate,
  showAction,
  upcomingShows,
} from '../../data/site-data';

/**
 * Event-first home page. Leads with what's on sale, then what's coming and
 * what's just happened; the organiser pitch is a secondary band at the end
 * (full version lives on /sell).
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, RevealDirective, IconComponent, EventListingComponent, PosterComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private events = inject(EventsService).events;

  private onSale = computed(() => this.events().filter((e) => e.live && e.phase !== 'past'));

  /** Headline shows/tours eligible for the hero + featured block (not general events). */
  private spotlight = computed(() =>
    this.events().filter((e) => e.phase !== 'past' && e.spotlight !== false)
  );

  /** Lead event: first on-sale spotlight event (falls back to any upcoming spotlight one). */
  featured = computed<EventItem | null>(
    () => this.spotlight().find((e) => e.live) ?? this.spotlight()[0] ?? null
  );

  /** Full listings (with per-date ticket rows): the lead event + every other on-sale headline show. */
  listings = computed(() => {
    const lead = this.featured();
    if (!lead) return [];
    return [lead, ...this.onSale().filter((e) => e.id !== lead.id && e.spotlight !== false)];
  });

  /** Remaining on-sale events (general events) as compact cards. */
  moreOnSale = computed(() => {
    const shown = new Set(this.listings().map((e) => e.id));
    return this.onSale().filter((e) => !shown.has(e.id));
  });

  /** Announced, not yet on sale. */
  comingSoon = computed(() =>
    this.events().filter((e) => !e.live && e.phase !== 'past' && e.id !== this.featured()?.id)
  );

  /** Measured poster aspect ratios (width / height), keyed by event id. */
  private ratios = signal<Record<string, number>>({});

  /**
   * Hero collage: up to three spotlight events with artwork, lead event first.
   * Once posters load, portrait ones take the two tall slots and landscape
   * ones drop to the front "wide" slot, so every shape sits naturally.
   */
  heroCards = computed(() => {
    const lead = this.featured();
    const pool = this.spotlight().filter((e) => !!e.image);
    const ordered = lead && pool.includes(lead) ? [lead, ...pool.filter((e) => e !== lead)] : pool;
    const r = this.ratios();
    const wide = (e: EventItem) => (r[e.id] ?? 0.75) > 1.1;
    return ordered
      .slice(0, 3)
      .map((e, i) => ({ e, i, wide: wide(e) }))
      .sort((a, b) => Number(a.wide) - Number(b.wide) || a.i - b.i)
      .map(({ e, wide }, slot) => ({ e, wide, slot: slot + 1 }));
  });

  /** Compact date for poster tags: "3 Jan", "From 4 Dec", "Feb 2027". */
  shortWhen(e: EventItem): string {
    const dates = upcomingShows(e).map((s) => parseShowDate(s.date)).filter((d): d is Date => !!d);
    if (!dates.length) return 'Dates soon';
    const d = dates[0];
    if (!e.live) return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
    const day = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    return dates.length > 1 ? `From ${day}` : day;
  }

  setRatio(id: string, ratio: number) {
    if (this.ratios()[id] !== ratio) this.ratios.update((m) => ({ ...m, [id]: ratio }));
  }

  past = computed(() => this.events().filter((e) => e.phase === 'past'));

  /** Cities with something coming up - used for the "near you" chips. */
  cities = computed(() => {
    const set = new Set<string>();
    this.events()
      .filter((e) => e.phase !== 'past')
      .forEach((e) => eventCities(e, true).forEach((c) => set.add(c)));
    return [...set];
  });

  /** Total upcoming dates across everything on sale (hero stat). */
  liveDates = computed(() =>
    this.onSale().reduce((n, e) => n + upcomingShows(e).filter((s) => showAction(e, s) === 'tickets').length, 0)
  );

  upcoming = upcomingShows;
  dateRange = dateRange;
  showAction = showAction;

  citiesLine(e: EventItem): string {
    const c = eventCities(e, true);
    if (!c.length) return 'Venues to be announced';
    return c.length > 3 ? `${c.slice(0, 3).join(', ')} + ${c.length - 3} more` : c.join(', ');
  }

  perks = [
    { icon: 'shield', title: 'Secure checkout', body: 'Pay safely in a few taps - card details never touch the organiser.', tone: 'lilac' },
    { icon: 'qr', title: 'Instant QR tickets', body: 'Your tickets land in your inbox straight away. Just show them at the door.', tone: 'sun' },
    { icon: 'seat', title: 'Pick your seats', body: 'For seated shows, choose exactly where you sit on a live seating plan.', tone: 'mint' },
  ];
}
