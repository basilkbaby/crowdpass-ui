import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { RevealDirective } from '../../shared/reveal.directive';
import { IconComponent } from '../../shared/icon.component';
import { EventListingComponent } from '../../shared/event-listing.component';
import { EventItem, eventCities } from '../../data/site-data';
import { EventsService } from '../../data/events.service';

type View = 'all' | 'onsale' | 'soon' | 'past';

/** Which tab an event belongs to. */
function viewOf(e: EventItem): 'onsale' | 'soon' | 'past' {
  if (e.phase === 'past') return 'past';
  return e.live ? 'onsale' : 'soon';
}

/** "What's on" - every event with its dates; filter by status, city or text. */
@Component({
  selector: 'app-events',
  standalone: true,
  imports: [RouterLink, RevealDirective, IconComponent, EventListingComponent],
  templateUrl: './events.component.html',
  styleUrl: './events.component.scss',
})
export class EventsComponent {
  private all = inject(EventsService).events;
  private router = inject(Router);
  private params = toSignal(inject(ActivatedRoute).queryParamMap);

  query = signal('');

  view = computed<View>(() => {
    const v = this.params()?.get('view');
    return v === 'onsale' || v === 'soon' || v === 'past' ? v : 'all';
  });
  city = computed(() => this.params()?.get('city') ?? '');

  tabs: { id: View; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'onsale', label: 'On sale' },
    { id: 'soon', label: 'Coming soon' },
    { id: 'past', label: 'Past events' },
  ];

  /** Cities with something not yet finished. */
  cities = computed(() => {
    const set = new Set<string>();
    this.all()
      .filter((e) => e.phase !== 'past')
      .forEach((e) => eventCities(e, true).forEach((c) => set.add(c)));
    return [...set].sort();
  });

  private matches(e: EventItem, view: View, city: string, q: string): boolean {
    if (view !== 'all' && viewOf(e) !== view) return false;
    if (city && !eventCities(e, true).includes(city)) return false;
    if (q) {
      const hay = [e.title, e.category, e.description, ...e.shows.flatMap((s) => [s.city, s.venue])]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  /** Visible events: live/upcoming first, then TBA, then past. */
  visible = computed(() => {
    const order = { onsale: 0, soon: 1, past: 2 } as const;
    const q = this.query().trim().toLowerCase();
    // stable sort keeps the service's date order within each group
    return this.all()
      .filter((e) => this.matches(e, this.view(), this.city(), q))
      .sort((a, b) => order[viewOf(a)] - order[viewOf(b)]);
  });

  countFor(view: View): number {
    return this.all().filter((e) => this.matches(e, view, this.city(), '')).length;
  }

  setView(view: View) {
    this.navigate({ view: view === 'all' ? null : view });
  }

  setCity(city: string) {
    this.navigate({ city: city || null });
  }

  clear() {
    this.query.set('');
    this.navigate({ view: null, city: null });
  }

  private navigate(queryParams: Record<string, string | null>) {
    this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
