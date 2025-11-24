import { Injectable } from '@angular/core';

export interface BusinessLocation {
  name: string;
  country: string;
  type: string;
  coordinates: [number, number]; // [lng, lat]
}

@Injectable({
  providedIn: 'root'
})
export class MapService {
  private locations: BusinessLocation[] = [
    { name: 'India Headquarters', country: 'India', type: 'headquarters', coordinates: [78.9629, 20.5937] },
    { name: 'USA Office', country: 'USA', type: 'office', coordinates: [-95.7129, 37.0902] },
    { name: 'Bangladesh Branch', country: 'Bangladesh', type: 'branch', coordinates: [90.3563, 23.6850] }
  ];

  getLocations(): BusinessLocation[] {
    return this.locations;
  }

  addLocation(location: BusinessLocation): void {
    this.locations.push(location);
  }

  getLocationsByCountry(country: string): BusinessLocation[] {
    return this.locations.filter(loc => loc.country === country);
  }
}