import { CommonModule } from '@angular/common';
import { Component, AfterViewInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';

interface SearchableLocation {
  name: string;
  type: 'country' | 'city' | 'state' | 'branch';
  lat: number;
  lng: number;
  country: string;
  zoomLevel: number;
}
@Component({
  selector: 'app-map-searchable',
  imports: [CommonModule, FormsModule],
  templateUrl: './map-searchable.html',
  styleUrl: './map-searchable.scss',
})
export class MapSearchable implements AfterViewInit {
  private map!: L.Map;
  private countryMarkers: L.LayerGroup = L.layerGroup();
  private branchMarkers: L.LayerGroup = L.layerGroup();
  private currentZoomLevel: number = 2;
  private isInitialLoad: boolean = true;

  // Search functionality
  searchQuery: string = '';
  searchResults: SearchableLocation[] = [];
  showResults: boolean = false;

  // Searchable locations database
  private searchableLocations: SearchableLocation[] = [
    // Countries
    { name: 'India', type: 'country', lat: 20.5937, lng: 78.9629, country: 'India', zoomLevel: 4 },
    { name: 'USA', type: 'country', lat: 37.0902, lng: -95.7129, country: 'USA', zoomLevel: 3 },
    { name: 'United States', type: 'country', lat: 37.0902, lng: -95.7129, country: 'USA', zoomLevel: 3 },
    { name: 'Bangladesh', type: 'country', lat: 23.6850, lng: 90.3563, country: 'Bangladesh', zoomLevel: 6 },
    
    // Indian States/Cities
    { name: 'Delhi', type: 'city', lat: 28.7041, lng: 77.1025, country: 'India', zoomLevel: 10 },
    { name: 'New Delhi', type: 'city', lat: 28.6139, lng: 77.2090, country: 'India', zoomLevel: 10 },
    { name: 'Mumbai', type: 'city', lat: 19.0760, lng: 72.8777, country: 'India', zoomLevel: 10 },
    { name: 'Maharashtra', type: 'state', lat: 19.7515, lng: 75.7139, country: 'India', zoomLevel: 6 },
    { name: 'Karnataka', type: 'state', lat: 15.3173, lng: 75.7139, country: 'India', zoomLevel: 6 },
    { name: 'Tamil Nadu', type: 'state', lat: 11.1271, lng: 78.6569, country: 'India', zoomLevel: 6 },
    { name: 'Bangalore', type: 'city', lat: 12.9716, lng: 77.5946, country: 'India', zoomLevel: 10 },
    { name: 'Chennai', type: 'city', lat: 13.0827, lng: 80.2707, country: 'India', zoomLevel: 10 },
    { name: 'Kolkata', type: 'city', lat: 22.5726, lng: 88.3639, country: 'India', zoomLevel: 10 },
    { name: 'Hyderabad', type: 'city', lat: 17.3850, lng: 78.4867, country: 'India', zoomLevel: 10 },
    
    // USA States/Cities
    { name: 'California', type: 'state', lat: 36.7783, lng: -119.4179, country: 'USA', zoomLevel: 6 },
    { name: 'New York', type: 'state', lat: 40.7128, lng: -74.0060, country: 'USA', zoomLevel: 6 },
    { name: 'Texas', type: 'state', lat: 31.9686, lng: -99.9018, country: 'USA', zoomLevel: 6 },
    { name: 'Florida', type: 'state', lat: 27.6648, lng: -81.5158, country: 'USA', zoomLevel: 6 },
    { name: 'Los Angeles', type: 'city', lat: 34.0522, lng: -118.2437, country: 'USA', zoomLevel: 10 },
    { name: 'Chicago', type: 'city', lat: 41.8781, lng: -87.6298, country: 'USA', zoomLevel: 10 },
    { name: 'Houston', type: 'city', lat: 29.7604, lng: -95.3698, country: 'USA', zoomLevel: 10 },
    { name: 'Phoenix', type: 'city', lat: 33.4484, lng: -112.0740, country: 'USA', zoomLevel: 10 },
    
    // Bangladesh Cities
    { name: 'Dhaka', type: 'city', lat: 23.8103, lng: 90.4125, country: 'Bangladesh', zoomLevel: 10 },
    { name: 'Chittagong', type: 'city', lat: 22.3569, lng: 91.7832, country: 'Bangladesh', zoomLevel: 10 },
    { name: 'Khulna', type: 'city', lat: 22.8456, lng: 89.5403, country: 'Bangladesh', zoomLevel: 10 },
    { name: 'Rajshahi', type: 'city', lat: 24.3745, lng: 88.6042, country: 'Bangladesh', zoomLevel: 10 },

    // Branches (from your existing data)
    { name: 'India Headquarters', type: 'branch', lat: 20.5937, lng: 78.9629, country: 'India', zoomLevel: 12 },
    { name: 'Mumbai Branch', type: 'branch', lat: 19.0760, lng: 72.8777, country: 'India', zoomLevel: 12 },
    { name: 'Delhi Branch', type: 'branch', lat: 28.7041, lng: 77.1025, country: 'India', zoomLevel: 12 },
    { name: 'USA Office', type: 'branch', lat: 37.0902, lng: -95.7129, country: 'USA', zoomLevel: 12 },
    { name: 'New York Branch', type: 'branch', lat: 40.7128, lng: -74.0060, country: 'USA', zoomLevel: 12 },
    { name: 'California Branch', type: 'branch', lat: 34.0522, lng: -118.2437, country: 'USA', zoomLevel: 12 },
    { name: 'Bangladesh Main', type: 'branch', lat: 23.6850, lng: 90.3563, country: 'Bangladesh', zoomLevel: 12 },
    { name: 'Dhaka Branch', type: 'branch', lat: 23.8103, lng: 90.4125, country: 'Bangladesh', zoomLevel: 12 }
  ];

  // Country-level data
  private countryData = {
    "type": "FeatureCollection",
    "features": [
      {
        "type": "Feature",
        "properties": {
          "name": "India",
          "businessCount": 3,
          "type": "country"
        },
        "geometry": {
          "type": "Point",
          "coordinates": [78.9629, 20.5937]
        }
      },
      {
        "type": "Feature",
        "properties": {
          "name": "USA",
          "businessCount": 3,
          "type": "country"
        },
        "geometry": {
          "type": "Point",
          "coordinates": [-95.7129, 37.0902]
        }
      },
      {
        "type": "Feature",
        "properties": {
          "name": "Bangladesh",
          "businessCount": 2,
          "type": "country"
        },
        "geometry": {
          "type": "Point",
          "coordinates": [90.3563, 23.6850]
        }
      }
    ]
  };

  // Branch-level data
  private branchData = {
    "type": "FeatureCollection",
    "features": [
      {
        "type": "Feature",
        "properties": {
          "name": "India Headquarters",
          "country": "India",
          "type": "headquarters",
          "address": "Main headquarters"
        },
        "geometry": {
          "type": "Point",
          "coordinates": [78.9629, 20.5937]
        }
      },
      {
        "type": "Feature",
        "properties": {
          "name": "Mumbai Branch",
          "country": "India",
          "type": "branch",
          "address": "Mumbai City Center"
        },
        "geometry": {
          "type": "Point",
          "coordinates": [72.8777, 19.0760]
        }
      },
      {
        "type": "Feature",
        "properties": {
          "name": "Delhi Branch",
          "country": "India",
          "type": "branch",
          "address": "Delhi Business District"
        },
        "geometry": {
          "type": "Point",
          "coordinates": [77.1025, 28.7041]
        }
      },
      {
        "type": "Feature",
        "properties": {
          "name": "USA Office",
          "country": "USA",
          "type": "office",
          "address": "Main US office"
        },
        "geometry": {
          "type": "Point",
          "coordinates": [-95.7129, 37.0902]
        }
      },
      {
        "type": "Feature",
        "properties": {
          "name": "New York Branch",
          "country": "USA",
          "type": "branch",
          "address": "NY Downtown"
        },
        "geometry": {
          "type": "Point",
          "coordinates": [-74.0060, 40.7128]
        }
      },
      {
        "type": "Feature",
        "properties": {
          "name": "California Branch",
          "country": "USA",
          "type": "branch",
          "address": "LA Business Center"
        },
        "geometry": {
          "type": "Point",
          "coordinates": [-118.2437, 34.0522]
        }
      },
      {
        "type": "Feature",
        "properties": {
          "name": "Bangladesh Main",
          "country": "Bangladesh",
          "type": "headquarters",
          "address": "Dhaka Main Office"
        },
        "geometry": {
          "type": "Point",
          "coordinates": [90.3563, 23.6850]
        }
      },
      {
        "type": "Feature",
        "properties": {
          "name": "Dhaka Branch",
          "country": "Bangladesh",
          "type": "branch",
          "address": "Dhaka City Branch"
        },
        "geometry": {
          "type": "Point",
          "coordinates": [90.4125, 23.8103]
        }
      }
    ]
  };

  ngAfterViewInit(): void {
    this.initMap();
  }

  private initMap(): void {
    this.map = L.map('map', {
      center: [20, 0],
      zoom: 2,
      minZoom: 2,
      maxZoom: 18
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(this.map);

    this.countryMarkers = L.layerGroup();
    this.branchMarkers = L.layerGroup();

    this.addCountryMarkers();
    this.countryMarkers.addTo(this.map);

    this.map.on('zoomend', () => {
      this.handleZoomChange();
    });

    setTimeout(() => {
      this.fitMapToMarkers();
      this.isInitialLoad = false;
    }, 100);
  }

  // Search functionality
  onSearchInput(): void {
    if (this.searchQuery.length < 2) {
      this.searchResults = [];
      this.showResults = false;
      return;
    }

    const query = this.searchQuery.toLowerCase();
    this.searchResults = this.searchableLocations.filter(location =>
      location.name.toLowerCase().includes(query) ||
      location.country.toLowerCase().includes(query) ||
      location.type.toLowerCase().includes(query)
    ).slice(0, 8); // Limit to 8 results

    this.showResults = this.searchResults.length > 0;
  }

  onSearchResultClick(location: SearchableLocation): void {
    this.map.setView([location.lat, location.lng], location.zoomLevel);
    this.searchQuery = location.name;
    this.showResults = false;
    
    // Add a temporary highlight marker
    this.highlightLocation(location);
  }

  private highlightLocation(location: SearchableLocation): void {
    // Remove existing highlight
    this.map.eachLayer((layer) => {
      if (layer instanceof L.Marker && (layer as any)._highlight) {
        this.map.removeLayer(layer);
      }
    });

    // Create highlight marker
    const highlightIcon = L.divIcon({
      className: 'highlight-marker',
      html: `
        <div style="
          width: 60px; 
          height: 60px; 
          background: #ffeb3b; 
          border: 3px solid #ff9800; 
          border-radius: 50%; 
          box-shadow: 0 2px 10px rgba(0,0,0,0.3);
          animation: pulse-highlight 1.5s infinite;
        "></div>
      `,
      iconSize: [60, 60],
      iconAnchor: [30, 30]
    });

    const highlightMarker = L.marker([location.lat, location.lng], {
      icon: highlightIcon,
      zIndexOffset: 2000
    }).addTo(this.map);

    // Add custom property to identify highlight marker
    (highlightMarker as any)._highlight = true;

    // Auto-remove highlight after 5 seconds
    setTimeout(() => {
      if (this.map.hasLayer(highlightMarker)) {
        this.map.removeLayer(highlightMarker);
      }
    }, 5000);
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults = [];
    this.showResults = false;
  }

  onSearchBlur(): void {
    // Hide results after a short delay to allow click
    setTimeout(() => {
      this.showResults = false;
    }, 200);
  }

  // Existing methods (keep them as they were)
  private addCountryMarkers(): void {
    this.countryMarkers.clearLayers();
    const redCircleIcon = this.createRedCircleIcon();

    this.countryData.features.forEach((feature: any) => {
      const coords = feature.geometry.coordinates;
      const latlng = L.latLng(coords[1], coords[0]);
      
      const marker = L.marker(latlng, { 
        icon: redCircleIcon,
        zIndexOffset: 1000
      });

      if (feature.properties) {
        const popupContent = `
          <div style="padding: 10px; min-width: 150px;">
            <h3 style="margin: 0 0 8px 0; color: #d63031;">${feature.properties.name}</h3>
            <p style="margin: 4px 0;"><strong>Business Locations:</strong> ${feature.properties.businessCount}</p>
            <p style="margin: 4px 0; font-size: 12px; color: #666;">Zoom in to see branches</p>
          </div>
        `;
        marker.bindPopup(popupContent);
      }

      marker.on('click', (e) => {
        this.map.setView(marker.getLatLng(), 6);
      });

      this.countryMarkers.addLayer(marker);
    });
  }

  private addBranchMarkers(): void {
    this.branchMarkers.clearLayers();
    const greenCircleIcon = this.createGreenCircleIcon();

    this.branchData.features.forEach((feature: any) => {
      const coords = feature.geometry.coordinates;
      const latlng = L.latLng(coords[1], coords[0]);
      
      const marker = L.marker(latlng, { 
        icon: greenCircleIcon,
        zIndexOffset: 500
      });

      if (feature.properties) {
        const popupContent = `
          <div style="padding: 10px; min-width: 180px;">
            <h4 style="margin: 0 0 8px 0; color: #00b894;">${feature.properties.name}</h4>
            <p style="margin: 4px 0;"><strong>Country:</strong> ${feature.properties.country}</p>
            <p style="margin: 4px 0;"><strong>Type:</strong> ${feature.properties.type}</p>
            <p style="margin: 4px 0;"><strong>Address:</strong> ${feature.properties.address}</p>
          </div>
        `;
        marker.bindPopup(popupContent);
      }

      this.branchMarkers.addLayer(marker);
    });
  }

  private handleZoomChange(): void {
    if (this.isInitialLoad) return;
    const newZoomLevel = this.map.getZoom();
    
    if (newZoomLevel >= 6) {
      this.addBranchMarkers();
      this.branchMarkers.addTo(this.map);
      this.countryMarkers.removeFrom(this.map);
    } else {
      this.countryMarkers.addTo(this.map);
      this.branchMarkers.removeFrom(this.map);
    }
    
    this.currentZoomLevel = newZoomLevel;
  }

  private fitMapToMarkers(): void {
    const countryLatLngs: L.LatLng[] = [];
    this.countryMarkers.eachLayer((layer: any) => {
      if (layer instanceof L.Marker) {
        countryLatLngs.push(layer.getLatLng());
      }
    });

    if (countryLatLngs.length > 0) {
      const bounds = L.latLngBounds(countryLatLngs);
      this.map.fitBounds(bounds.pad(0.1));
    }
  }

  private createRedCircleIcon(): L.DivIcon {
    return L.divIcon({
      className: 'country-marker',
      html: `<div style="width: 50px; height: 50px; background: #ff0000; border: 3px solid white; border-radius: 50%; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
      iconSize: [50, 50],
      iconAnchor: [25, 25]
    });
  }

  private createGreenCircleIcon(): L.DivIcon {
    return L.divIcon({
      className: 'branch-marker',
      html: `<div style="width: 50px; height: 50px; background: #00b894; border: 2px solid white; border-radius: 50%; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>`,
      iconSize: [50, 50],
      iconAnchor: [25, 25]
    });
  }
}