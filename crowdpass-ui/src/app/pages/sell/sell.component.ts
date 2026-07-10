import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/reveal.directive';
import { IconComponent } from '../../shared/icon.component';
import { FEATURES, TIERS } from '../../data/site-data';

/**
 * Organiser-facing landing page — the "Sell Events" pitch for the CrowdPass
 * ticketing platform. This is the product marketing that used to live on the
 * home page, now that the home page leads with events instead.
 */
@Component({
  selector: 'app-sell',
  standalone: true,
  imports: [RouterLink, RevealDirective, IconComponent],
  templateUrl: './sell.component.html',
  styleUrl: './sell.component.scss',
})
export class SellComponent {
  features = FEATURES;
  tiers = TIERS;

  marquee = [
    'Club nights', 'Theatre', 'Conferences', 'Comedy', 'Concerts',
    'Workshops', 'Banquets', 'Networking', 'Festivals', 'Galas',
  ];

  steps = [
    { n: '01', title: 'Build your page', body: 'Add your event, set ticket types and (optionally) design a seating plan in minutes.' },
    { n: '02', title: 'Share & sell', body: 'Publish on your own subdomain or portal and start taking secure payments instantly.' },
    { n: '03', title: 'Scan & manage', body: 'Check guests in with QR codes and watch sales, revenue and attendance update live.' },
  ];
}
