import { Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * Event artwork that never crops: the full poster sits centred (contain) over
 * a blurred, zoomed copy of itself, so landscape banners and portrait posters
 * both read correctly in any frame shape. Falls back to the event's gradient.
 */
@Component({
  selector: 'app-poster',
  standalone: true,
  template: `
    @if (src && natural) {
      <img class="nat" [src]="src" [alt]="alt" [attr.loading]="eager ? 'eager' : 'lazy'" (load)="measure($event)" />
    } @else if (src) {
      <img class="bg" [src]="src" alt="" aria-hidden="true" [attr.loading]="eager ? 'eager' : 'lazy'" />
      <img class="fg" [src]="src" [alt]="alt" [attr.loading]="eager ? 'eager' : 'lazy'" (load)="measure($event)" />
    }
  `,
  styles: [
    `
      /* position comes from the parent's class (absolute/relative/sticky) */
      :host {
        display: block;
        overflow: hidden;
        background: var(--poster-fallback, var(--ink));
      }
      img { position: absolute; inset: 0; width: 100%; height: 100%; }
      .bg { object-fit: cover; filter: blur(22px) saturate(1.1) brightness(0.8); transform: scale(1.2); }
      .fg { object-fit: contain; transition: transform 0.6s var(--ease); }
      :host(.is-natural) { aspect-ratio: auto !important; height: auto !important; }
      img.nat { position: static; display: block; height: auto; }
    `,
  ],
  host: { '[style.background]': 'fallback || null', '[class.is-natural]': 'natural && !!src' },
})
export class PosterComponent {
  @Input() src?: string;
  @Input() alt = '';
  /** CSS background used when there's no image (the event's accent). */
  @Input() fallback?: string;
  @Input() eager = false;
  /** Show the image at its own aspect ratio (frame grows to fit) instead of letterboxing. */
  @Input() natural = false;
  /** Emits the image's width / height once it has loaded. */
  @Output() ratio = new EventEmitter<number>();

  measure(ev: Event) {
    const img = ev.target as HTMLImageElement;
    if (img.naturalWidth && img.naturalHeight) this.ratio.emit(img.naturalWidth / img.naturalHeight);
  }
}
