import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="tagline">
      <div class="container tagline__inner">
        <p class="tagline__text">You bring the crowd. <span>We'll bring the pass.</span></p>
      </div>
    </section>

    <footer class="ft">
      <div class="container">
        <div class="ft__grid">
          <div class="ft__brand">
            <a routerLink="/" class="ft__logo">CrowdPass</a>
            <p>Concerts, live shows and cultural nights across the UK &amp; Ireland - and the ticketing behind them.</p>
            <a href="mailto:info@crowdpass.co.uk" class="ft__mail">info&#64;crowdpass.co.uk</a>
          </div>

          <div class="ft__col">
            <h4>Going out</h4>
            <a routerLink="/events">What's on</a>
            <a routerLink="/events" [queryParams]="{ view: 'onsale' }">On sale now</a>
            <a routerLink="/events" [queryParams]="{ view: 'soon' }">Coming soon</a>
            <a routerLink="/events" [queryParams]="{ view: 'past' }">Past events</a>
          </div>

          <div class="ft__col">
            <h4>For organisers</h4>
            <a routerLink="/sell">Sell tickets</a>
            <a routerLink="/sell" fragment="solutions">Seated events</a>
            <a routerLink="/sell" fragment="solutions">Branded sites</a>
            <a routerLink="/contact">Book a call</a>
          </div>

          <div class="ft__col">
            <h4>Company</h4>
            <a routerLink="/about">About us</a>
            <a routerLink="/contact">Contact</a>
            <span>United Kingdom</span>
          </div>
        </div>

        <div class="ft__base">
          <span>© {{ year }} CrowdPass. All rights reserved.</span>
          <div class="ft__base-links">
            <a routerLink="/">Privacy</a>
            <a routerLink="/">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  `,
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  year = new Date().getFullYear();
}
