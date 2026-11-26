/* ===========================================================================
   Content models + static marketing copy for the CrowdPass site.
   Event data itself lives in /public/events.json and is loaded at runtime
   by EventsService - edit the JSON to add/change events (no rebuild needed).
   =========================================================================== */

export type EventStatus = 'on-sale' | 'selling-fast' | 'sold-out' | 'coming-soon';

/** Where an event sits in its lifecycle. */
export type EventPhase = 'upcoming' | 'tba' | 'past';

/** A single date/city of an event, with its own ticket link. */
export interface EventShow {
  city: string;
  venue: string;
  date: string;        // human-readable (or "Date to be announced")
  /** Doors / show time, e.g. "Gates 5:00 PM · Show 6:00 PM". */
  time?: string;
  /** External ticketing page for this date/city. Omit when tickets aren't live. */
  url?: string;
  status: EventStatus;
  /** Set at runtime: this date has already happened. */
  ended?: boolean;
}

export interface EventItem {
  id: string;
  title: string;
  category: string;
  seating: boolean;
  /** CSS gradient used for the card artwork (and as a fallback behind images). */
  accent: string;
  /** Optional poster image; when present it's shown instead of the gradient. */
  image?: string;
  /** Optional short blurb. */
  description?: string;
  /** Promoter / organiser shown as "Presented by …". */
  presenter?: string;
  /** Lowest ticket price, e.g. "£12" - shown as "From £12". */
  priceFrom?: string;
  /**
   * Set false for general events (galas, private functions...) that should be
   * listed but never take the home page hero / featured block / top banner.
   */
  spotlight?: boolean;
  /**
   * upcoming = on sale / coming soon with confirmed dates.
   * tba      = announced, dates not yet confirmed (register interest).
   * past     = finished / no longer on sale.
   */
  phase: EventPhase;
  /**
   * Tickets are on sale RIGHT NOW - these events get the showcase treatment
   * (hero banner / spotlight cards). Events without it are "coming soon".
   */
  live?: boolean;
  /**
   * One show  = a single, general event (the card links straight out).
   * Many shows = the same act touring multiple cities, shown as ONE card
   *              that expands to reveal a separate link per city.
   */
  shows: EventShow[];
}

/** True when an event runs in more than one city (a tour). */
export function isTour(event: EventItem): boolean {
  return event.shows.length > 1;
}

export type ShowAction = 'tickets' | 'register' | 'ended' | 'sold-out' | 'soon';

/** What a single show row should offer, given its event's phase + status. */
export function showAction(event: EventItem, show: EventShow): ShowAction {
  if (event.phase === 'past' || show.ended) return 'ended';
  if (show.status === 'sold-out') return 'sold-out';
  if (!show.url) return 'soon';
  if (event.phase === 'tba') return 'register';
  if (show.status === 'coming-soon') return 'soon';
  return 'tickets';
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Parses "Fri 4 Dec 2026" style dates; null for "Date to be announced" etc. */
export function parseShowDate(date: string): Date | null {
  const m = /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/.exec(date ?? '');
  if (!m) return null;
  const month = MONTHS.indexOf(m[2].toLowerCase());
  if (month < 0) return null;
  return new Date(+m[3], month, +m[1]);
}

/**
 * Applies the calendar to raw events.json data: shows whose date has passed
 * are flagged `ended`, and an event whose dated shows have all passed (with no
 * undated ones left) becomes `past` automatically.
 */
export function normaliseEvents(raw: EventItem[], today = new Date()): EventItem[] {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return raw.map((e) => {
    const shows = e.shows.map((s) => {
      const d = parseShowDate(s.date);
      return d && d < start ? { ...s, ended: true } : { ...s };
    });
    const allDone = shows.length > 0 && shows.every((s) => s.ended);
    const phase: EventPhase = allDone ? 'past' : e.phase;
    return { ...e, shows, phase, live: phase === 'past' ? false : e.live };
  }).sort((a, b) => nextDate(a) - nextDate(b));
}

/** Timestamp of an event's next (or, if finished, last) dated show; undated sort last. */
function nextDate(e: EventItem): number {
  const pool = e.phase === 'past' ? [...e.shows].reverse() : e.shows.filter((s) => !s.ended);
  const d = pool.map((s) => parseShowDate(s.date)).find((x): x is Date => !!x);
  if (!d) return Number.MAX_SAFE_INTEGER;
  // finished events: most recent first
  return e.phase === 'past' ? 4e15 - d.getTime() : d.getTime();
}

/** Shows still to come (or undated), in data order. */
export function upcomingShows(e: EventItem): EventShow[] {
  return e.shows.filter((s) => !s.ended);
}

/** Distinct, real city names (drops "TBC"/blank). */
export function eventCities(e: EventItem, onlyUpcoming = false): string[] {
  const shows = onlyUpcoming && e.phase !== 'past' ? upcomingShows(e) : e.shows;
  return [...new Set(shows.map((s) => s.city).filter((c) => !!c && c !== 'TBC'))];
}

/** Short "4 Dec – 20 Dec 2026" style range for an event's remaining dates. */
export function dateRange(e: EventItem): string {
  const shows = e.phase === 'past' ? e.shows : upcomingShows(e);
  const dates = shows.map((s) => parseShowDate(s.date)).filter((d): d is Date => !!d);
  if (!dates.length) return shows[0]?.date ?? 'Dates to be announced';
  const fmt = (d: Date, y: boolean) =>
    d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(y ? { year: 'numeric' } : {}) });
  const first = dates[0];
  const last = dates[dates.length - 1];
  if (dates.length === 1 || first.getTime() === last.getTime()) return fmt(first, true);
  return `${fmt(first, false)} – ${fmt(last, true)}`;
}

const STATUS_LABELS: Record<EventStatus, string> = {
  'on-sale': 'On sale',
  'selling-fast': 'Selling fast',
  'sold-out': 'Sold out',
  'coming-soon': 'Coming soon',
};

export function statusLabel(status: EventStatus): string {
  return STATUS_LABELS[status];
}

export interface Tier {
  id: string;
  name: string;
  tagline: string;
  suitableFor: string[];
  features: string[];
  /** Highlight as the "popular" option. */
  highlight?: boolean;
  example?: string;
}

export const TIERS: Tier[] = [
  {
    id: 'no-seating',
    name: 'CrowdPass Event',
    tagline: 'General admission, done beautifully.',
    suitableFor: ['Parties', 'Workshops', 'Conferences', 'Networking', 'Club nights'],
    features: [
      'Branded event page',
      'Online ticket sales',
      'Up to 5 ticket types',
      'QR code tickets',
      'Check-in app',
      'Sales reports & attendee exports',
      'Coupon codes',
    ],
  },
  {
    id: 'seating',
    name: 'CrowdPass Seating',
    tagline: 'Reserved seating with a live, interactive plan.',
    suitableFor: ['Theatre', 'Concerts', 'Comedy shows', 'Banquets'],
    features: [
      'Everything in CrowdPass Event',
      'Interactive seating plan',
      'Seat selection & blocking',
      'Offline bookings',
      'Live seat availability',
    ],
    highlight: true,
  },
  {
    id: 'subdomain',
    name: 'Branded Subdomain',
    tagline: 'All your events under one branded home.',
    example: 'yourbrand.crowdpass.co.uk',
    suitableFor: ['Promoters', 'Venues', 'Multi-event organisers'],
    features: [
      'Dedicated branded subdomain',
      'Multi-event management',
      'Seating & non-seating events',
      'QR ticketing & check-in app',
      'Sales reporting',
      'Coupon & discount management',
    ],
  },
  {
    id: 'white-label',
    name: 'White-Label Platform',
    tagline: 'Your own fully-branded ticketing portal.',
    example: 'tickets.yourcompany.co.uk',
    suitableFor: ['Event companies', 'Organisations', 'Agencies'],
    features: [
      'Fully branded portal on your domain',
      'Manage multiple events',
      'Full event & customer management',
      'Reserved seating management',
      'Coupons & discount campaigns',
      'Secure hosting, updates & support',
      'Optional marketing website add-on',
    ],
  },
];

export interface Feature {
  title: string;
  body: string;
  icon: string; // key used by the icon component
}

export const FEATURES: Feature[] = [
  {
    icon: 'ticket',
    title: 'Sell in minutes',
    body: 'Spin up a polished event page with multiple ticket types and start taking secure payments today.',
  },
  {
    icon: 'seat',
    title: 'Interactive seating',
    body: 'Build interactive seat maps, block & release seats, and manage offline bookings - all in real time.',
  },
  {
    icon: 'qr',
    title: 'QR check-in',
    body: 'Every ticket is a unique QR code. Scan guests in fast with the CrowdPass check-in app.',
  },
  {
    icon: 'chart',
    title: 'Live reporting',
    body: 'Track sales, revenue and attendance live, then export attendee lists whenever you need them.',
  },
  {
    icon: 'tag',
    title: 'Coupons & discounts',
    body: 'Reward early birds and partners with coupon codes and targeted discount campaigns.',
  },
  {
    icon: 'globe',
    title: 'Your brand, your domain',
    body: 'From a branded subdomain to a full white-label portal on your own domain - own the experience.',
  },
];
