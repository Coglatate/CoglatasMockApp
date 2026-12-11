import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

// Isolate the portable UI's global listeners, hash history and CSS from the
// Angular product routes. Keep this document alive throughout each journey.
@Component({
  selector: 'demo-app',
  standalone: true,
  template: '<iframe [title]="label()" [src]="url()" allow="fullscreen"></iframe>',
  styles: [':host,iframe { display:block; width:100%; height:100dvh; border:0; background:#0b141d }'],
})
export class MockAppComponent {
  private readonly sanitizer = inject(DomSanitizer);
  readonly start = input('home');
  readonly label = input('Coglatas');
  readonly persistent = input(false);
  readonly url = computed(() => {
    const path = this.start();
    const route = typeof path === 'string' && /^[a-zA-Z0-9-]+(?:\/[a-zA-Z0-9-]+)*$/.test(path) ? path : 'home';
    const query = this.persistent() ? '' : '?fixture=1';
    return this.sanitizer.bypassSecurityTrustResourceUrl('./demo.html' + query + '#/' + route);
  });
}
