import { CommonModule } from '@angular/common';
import { Component, AfterViewInit } from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-map',
  templateUrl: './map.html',
  imports: [CommonModule],
  styleUrls: ['./map.scss']
})
export class MapComponent implements AfterViewInit {
  private map!: L.Map;
  private countryMarkers: L.LayerGroup = L.layerGroup();
  private branchMarkers: L.LayerGroup = L.layerGroup();
  currentZoomLevel: number = 2;
  private isInitialLoad: boolean = true;

  // Country-level data (one marker per country)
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

  // Branch-level data (detailed locations)
  private branchData = {
    "type": "FeatureCollection",
    "features": [
      // India Branches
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
      // USA Branches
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
      // Bangladesh Branches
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
    // Initialize the map
    this.map = L.map('map', {
      center: [20, 0],
      zoom: 2,
      minZoom: 2,
      maxZoom: 18
    });

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(this.map);

    // Initialize layer groups (don't add to map yet)
    this.countryMarkers = L.layerGroup();
    this.branchMarkers = L.layerGroup();

    // Add initial country markers
    this.addCountryMarkers();
    this.countryMarkers.addTo(this.map);

    // Listen to zoom events
    this.map.on('zoomend', () => {
      this.handleZoomChange();
    });

    // Fit bounds to show all countries
    setTimeout(() => {
      this.fitMapToMarkers();
      this.isInitialLoad = false;
    }, 100);
  }

  private addCountryMarkers(): void {
    // Clear existing country markers
    this.countryMarkers.clearLayers();

    // Create red circle icon for countries
    const redCircleIcon = this.createRedCircleIcon();

    // Add country markers individually to track bounds
    this.countryData.features.forEach((feature: any) => {
      const coords = feature.geometry.coordinates;
      const latlng = L.latLng(coords[1], coords[0]); // Convert [lng, lat] to [lat, lng]
      
      const marker = L.marker(latlng, { 
        icon: redCircleIcon,
        zIndexOffset: 1000
      });

      // Add popup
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

      // Add click event to zoom to country
      marker.on('click', (e) => {
        this.map.setView(marker.getLatLng(), 6);
      });

      this.countryMarkers.addLayer(marker);
    });
  }

  private addBranchMarkers(): void {
    // Clear existing branch markers
    this.branchMarkers.clearLayers();

    // Create green circle icon for branches
    const greenCircleIcon = this.createGreenCircleIcon();

    // Add branch markers individually
    this.branchData.features.forEach((feature: any) => {
      const coords = feature.geometry.coordinates;
      const latlng = L.latLng(coords[1], coords[0]); // Convert [lng, lat] to [lat, lng]
      
      const marker = L.marker(latlng, { 
        icon: greenCircleIcon,
        zIndexOffset: 500
      });

      // Add popup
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
    
    console.log(`Zoom changed from ${this.currentZoomLevel} to ${newZoomLevel}`);
    
    if (newZoomLevel >= 6) {
      // Zoomed in - show branches, hide country markers
      console.log('Showing branches, hiding country markers');
      this.addBranchMarkers();
      this.branchMarkers.addTo(this.map);
      this.countryMarkers.removeFrom(this.map);
    } else {
      // Zoomed out - show country markers, hide branches
      console.log('Showing country markers, hiding branches');
      this.countryMarkers.addTo(this.map);
      this.branchMarkers.removeFrom(this.map);
    }
    
    this.currentZoomLevel = newZoomLevel;
  }

  private fitMapToMarkers(): void {
    // Get all country marker positions
    const countryLatLngs: L.LatLng[] = [];
    
    this.countryMarkers.eachLayer((layer: any) => {
      if (layer instanceof L.Marker) {
        countryLatLngs.push(layer.getLatLng());
      }
    });

    // Create bounds from all country positions
    if (countryLatLngs.length > 0) {
      const bounds = L.latLngBounds(countryLatLngs);
      this.map.fitBounds(bounds.pad(0.1)); // Add 10% padding
    }
  }

  private createRedCircleIcon(): L.DivIcon {
    return L.divIcon({
      className: 'country-marker',
      html: `
        <div style="
          width: 70px; 
          height: 70px; 
          background: #ff0000; 
          border: 3px solid white; 
          border-radius: 50%; 
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        "></div>
      `,
      iconSize: [70, 70],
      iconAnchor: [35, 35]
    });
  }

  private createGreenCircleIcon(): L.DivIcon {
    return L.divIcon({
      className: 'branch-marker',
      html: `
        <div style="
          width: 50px; 
          height: 50px; 
          background: #00b894; 
          border: 2px solid white; 
          border-radius: 50%; 
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        "></div>
      `,
      iconSize: [50, 50],
      iconAnchor: [25, 25]
    });
  }

  // Public method to zoom to specific country
  zoomToCountry(countryName: string): void {
    const country = this.countryData.features.find(f => f.properties.name === countryName);
    if (country) {
      const coords = country.geometry.coordinates;
      const latlng = L.latLng(coords[1], coords[0]);
      this.map.setView(latlng, 6);
    }
  }

  // Public method to zoom to specific branch
  zoomToBranch(branchName: string): void {
    const branch = this.branchData.features.find(f => f.properties.name === branchName);
    if (branch) {
      const coords = branch.geometry.coordinates;
      const latlng = L.latLng(coords[1], coords[0]);
      this.map.setView(latlng, 12);
    }
  }

  // Debug method to check current layers
  debugLayers(): void {
    console.log('Country markers on map:', this.map.hasLayer(this.countryMarkers));
    console.log('Branch markers on map:', this.map.hasLayer(this.branchMarkers));
    console.log('Current zoom:', this.map.getZoom());
  }
}