import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/reveal.directive';
import { IconComponent } from '../../shared/icon.component';
import { FEATURES, TIERS } from '../../data/site-data';

/** Organiser-facing landing page - the secondary "Sell tickets" pitch. */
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

  audiences = [
    { icon: 'ticket', tone: 'lilac', title: 'Concert promoters', body: 'Run a multi-city tour with one link per date and live sales across every show.' },
    { icon: 'seat', tone: 'sun', title: 'Theatre & comedy', body: 'Seated shows with an interactive plan, blocked seats and offline bookings.' },
    { icon: 'spark', tone: 'mint', title: 'Community & cultural', body: 'Festivals, celebrations and fundraisers - simple to set up, easy for guests.' },
    { icon: 'chart', tone: 'mint', title: 'Conferences', body: 'Multiple ticket types, coupon codes and attendee exports for your team.' },
    { icon: 'globe', tone: 'lilac', title: 'Venues', body: 'All your events under one branded home, from club nights to banquets.' },
    { icon: 'shield', tone: 'sun', title: 'Agencies', body: 'A fully white-labelled ticketing portal on your own domain.' },
  ];

  steps = [
    {
      n: '1',
      tone: 'lilac',
      title: 'Build your event page',
      body: 'Tell us about your show and we\'ll have a polished, branded page ready - ticket types, seating plan and all.',
      points: ['Up to 5 ticket types', 'Optional interactive seating', 'Your logo, colours and domain'],
    },
    {
      n: '2',
      tone: 'sun',
      title: 'Share it and start selling',
      body: 'Publish your link and take secure payments straight away. Watch every sale land in real time.',
      points: ['Secure online checkout', 'Coupon & early-bird codes', 'Live sales dashboard'],
    },
    {
      n: '3',
      tone: 'mint',
      title: 'Scan guests in on the night',
      body: 'Every ticket is a unique QR code. Open the check-in app, scan, and the doors are sorted.',
      points: ['QR check-in app', 'Attendee lists & exports', 'Post-event reporting'],
    },
  ];

  faqs = [
    { q: 'How quickly can my event go live?', a: 'Most general-admission events can be selling the same day. Seated events with a custom seating plan usually take a little longer while we build your plan.' },
    { q: 'Do you support reserved seating?', a: 'Yes. CrowdPass Seating gives your guests an interactive plan to choose their seats, and gives you tools to block, release and book seats offline.' },
    { q: 'Can tickets be sold on my own website or domain?', a: 'Yes - choose a branded subdomain (yourbrand.crowdpass.co.uk) or a full white-label portal on your own domain.' },
    { q: 'How do guests get their tickets?', a: 'Tickets are emailed instantly as unique QR codes. Your team scans them at the door with the CrowdPass check-in app.' },
    { q: 'Are there setup fees or long contracts?', a: 'No setup fees and no long contracts. Every event is different, so we\'ll put together a plan that fits yours.' },
  ];
}
