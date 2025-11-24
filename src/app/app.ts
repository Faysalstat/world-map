import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MapComponent } from './map/map';
import { MapSearchable } from './map-searchable/map-searchable';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [CommonModule,MapComponent,MapSearchable],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  // protected readonly title = signal('mapp');
  title = 'Your App Name';
  showHeader = true; // Set to false if you don't want header
  showContent = true; // Set to false if you don't want content below map

  // Optional: Add methods for dynamic height control
  getMapHeight(): number {
    if (window.innerWidth < 480) {
      return 300;
    } else if (window.innerWidth < 768) {
      return 400;
    } else {
      return 400;
    }
  }
}
