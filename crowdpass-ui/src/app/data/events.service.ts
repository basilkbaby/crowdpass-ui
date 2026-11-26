import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of } from 'rxjs';
import { EventItem, normaliseEvents } from './site-data';

/**
 * Loads event data from /public/events.json at runtime and exposes it as a
 * signal. Dates that have passed are marked ended automatically (an event
 * whose every date has passed moves to "past"). Edit events.json to add or change events - no rebuild required.
 */
@Injectable({ providedIn: 'root' })
export class EventsService {
  private http = inject(HttpClient);

  /** All events; empty array until the JSON has loaded (or if it fails). */
  readonly events = toSignal(
    this.http.get<EventItem[]>('events.json').pipe(
      map((raw) => normaliseEvents(raw)),
      catchError(() => of([] as EventItem[]))
    ),
    { initialValue: [] as EventItem[] }
  );
}
