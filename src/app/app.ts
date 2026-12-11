import { Component, signal, AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import * as Cesium from 'cesium';
import { TravelMemoryService, TravelMemory } from './services/travel-memory';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PhotoService, UnsplashPhoto } from './services/photo-service';
import {
  DestinationInsightService,
  DestinationInsight
} from './services/destination-insight-service';
import { CESIUM_ACCESS_TOKEN } from './cesium-config';

interface SavedPlace {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  memory: string;
}

interface LocationSearchResult {
  place_id: number;
  name: string;
  display_name: string;
  lat: string;
  lon: string;
}

@Component({
  imports: [RouterOutlet, CommonModule, FormsModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})

export class App implements OnInit, AfterViewInit, OnDestroy {
    protected readonly isGlobeLoading = signal(true);

    protected memoryText = signal('');
    protected savedMemory = signal('');

  private viewer?: Cesium.Viewer;
  private selectedLocationMarker?: Cesium.Entity;

  protected selectedCity = signal<string | null>(null);
  protected clickedCoordinates = signal<string | null>(null);
  protected clickedPlace = signal<string | null>(null);
  protected selectedMemoryKey = signal<string | null>(null);
  protected selectedLatitude = signal<number | null>(null);
protected selectedLongitude = signal<number | null>(null);

protected savedPlaces = signal<SavedPlace[]>([]);

protected selectedPhoto = signal<File | null>(null);
protected photoPreviewUrl = signal<string | null>(null);
protected isUploadingPhoto = signal(false);

// Location search
protected searchQuery = signal('');
protected searchResults = signal<LocationSearchResult[]>([]);
protected isSearching = signal(false);
protected searchError = signal('');

protected isPhotoPanelOpen = signal(false);
protected photoQuery = signal('');
protected photos = signal<UnsplashPhoto[]>([]);
protected isLoadingPhotos = signal(false);
protected photoError = signal('');

// AI destination insights
protected destinationInsight = signal<DestinationInsight | null>(null);
protected isLoadingInsights = signal(false);
protected insightError = signal('');
  
  async ngAfterViewInit(): Promise<void> {
    const container = document.getElementById('cesiumContainer');

    if (!container) {
      return;
    }
    
    (window as any).CESIUM_BASE_URL = '/assets/cesium/';
    
    Cesium.Ion.defaultAccessToken = CESIUM_ACCESS_TOKEN;

    this.viewer = new Cesium.Viewer(container, {
      animation: false,
      timeline: false,
      baseLayerPicker: false,
      geocoder: false,
      homeButton: true,
      sceneModePicker: false,
      navigationHelpButton: false,
       selectionIndicator: false,
       infoBox: false,

       requestRenderMode: true,
maximumRenderTimeChange: Infinity,
    });

   this.restoreMemoryMarkers();


    this.viewer.scene.globe.tileLoadProgressEvent.addEventListener(
  (remaining) => {
    if (remaining === 0) {
      this.isGlobeLoading.set(false);
    }
  },
);

   
this.viewer.camera.flyTo({
  destination: Cesium.Cartesian3.fromDegrees(2.3522, 48.8566, 5000000),
  duration: 2,
});

    



const handler = new Cesium.ScreenSpaceEventHandler(
  this.viewer.scene.canvas,
);




handler.setInputAction((event: { position: Cesium.Cartesian2 }) => {
  const pickedObject = this.viewer?.scene.pick(event.position);



const pickedEntity = pickedObject?.id;

if (
  pickedEntity instanceof Cesium.Entity &&
  pickedEntity.id.startsWith('saved-place-')
) {
  const placeId = pickedEntity.id.substring(
    'saved-place-'.length,
  );

  const place = this.savedPlaces().find(
    (p) => p.id === placeId,
  );

 if (place) {
  this.selectedMemoryKey.set(`database-${place.id}`);
  this.selectedCity.set(place.name);

  this.selectedLatitude.set(place.latitude);
  this.selectedLongitude.set(place.longitude);

  this.clickedCoordinates.set(
    `Latitude: ${place.latitude.toFixed(4)}, Longitude: ${place.longitude.toFixed(4)}`,
  );

  this.clickedPlace.set(place.name);

 this.loadMemory();

 console.log('Journal loaded:', this.selectedMemoryKey(), this.memoryText());
}

  return;
}

 const viewer = this.viewer;

if (!viewer) {
  return;
}

const ray = viewer.camera.getPickRay(event.position);

if (!ray) {
  return;
}

const pickedPosition = viewer.scene.globe.pick(
  ray,
  viewer.scene,
);

  if (pickedPosition) {
    const cartographic =
      Cesium.Cartographic.fromCartesian(pickedPosition);

    const longitude = Cesium.Math.toDegrees(
      cartographic.longitude,
    );

    const latitude = Cesium.Math.toDegrees(
      cartographic.latitude,
    );

this.selectedLatitude.set(latitude);
this.selectedLongitude.set(longitude);

    // Create a stable key for this selected location.
const locationKey =
  `location-${latitude.toFixed(4)}-${longitude.toFixed(4)}`;

this.selectedMemoryKey.set(locationKey);
this.selectedCity.set('Looking up place...');
this.loadMemory();


    // Remove the previous selection marker.
if (this.selectedLocationMarker) {
  viewer.entities.remove(this.selectedLocationMarker);
}

// Add a marker at the newly selected location.
this.selectedLocationMarker = viewer.entities.add({
  name: 'Selected location',
  position: Cesium.Cartesian3.fromDegrees(
    longitude,
    latitude,
  ),
  point: {
    pixelSize: 14,
    color: Cesium.Color.DODGERBLUE,
    outlineColor: Cesium.Color.WHITE,
    outlineWidth: 2,
  },
});

viewer.camera.flyTo({
  destination: Cesium.Cartesian3.fromDegrees(
    longitude,
    latitude,
    2000000,
  ),
  duration: 1.5,
});

  this.clickedCoordinates.set(
  `Latitude: ${latitude.toFixed(4)}, Longitude: ${longitude.toFixed(4)}`,
);

this.clickedPlace.set('Looking up place...');

fetch(
  `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
)
  .then((response) => {
    if (!response.ok) {
      throw new Error('Place lookup failed');
    }

    return response.json();
  })
  .then((data) => {
const address = data.address;

const city =
  address?.city ||
  address?.town ||
  address?.village ||
  address?.municipality ||
  address?.hamlet;

const country = address?.country;

const placeName = city
  ? country
    ? `${city}, ${country}`
    : city
  : data.name || data.display_name || 'No place name found';

this.clickedPlace.set(placeName);
this.selectedCity.set(placeName);

  })
  .catch(() => {
    this.clickedPlace.set('Could not find this place. Try again.');
    this.selectedCity.set('Selected location');
  });

  }
}, Cesium.ScreenSpaceEventType.LEFT_CLICK);



  }

  protected async searchLocations(event: Event): Promise<void> {
  event.preventDefault();

  const query = this.searchQuery().trim();

  if (!query) {
    this.searchResults.set([]);
    return;
  }

  this.isSearching.set(true);
  this.searchError.set('');
  this.searchResults.set([]);

  try {
    const params = new URLSearchParams({
      q: query,
      format: 'jsonv2',
      addressdetails: '1',
      limit: '5'
    });

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?${params}`
    );

    if (!response.ok) {
      throw new Error('Location search failed.');
    }

    const data = await response.json();

    const results: LocationSearchResult[] = data.map(
      (place: any) => ({
        ...place,
        name: place.name || place.display_name.split(',')[0]
      })
    );

    this.searchResults.set(results);

    if (results.length === 0) {
      this.searchError.set('No matching locations found.');
    }

  } catch (error) {
    console.error('Location search error:', error);
    this.searchError.set('Could not search locations. Please try again.');
  } finally {
    this.isSearching.set(false);
  }
}


protected clearLocationSearch(): void {
  this.searchQuery.set('');
  this.searchResults.set([]);
  this.searchError.set('');
}

protected selectSearchResult(place: LocationSearchResult): void {
  if (!this.viewer) {
    return;
  }

  const latitude = Number(place.lat);
  const longitude = Number(place.lon);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return;
  }

  const placeName = place.name || place.display_name;

  this.selectedLatitude.set(latitude);
  this.selectedLongitude.set(longitude);

  this.selectedCity.set(placeName);
  this.clickedPlace.set(placeName);

  this.clickedCoordinates.set(
    `Latitude: ${latitude.toFixed(4)}, Longitude: ${longitude.toFixed(4)}`
  );

  const locationKey =
    `location-${latitude.toFixed(4)}-${longitude.toFixed(4)}`;

  this.selectedMemoryKey.set(locationKey);

  // Load any existing local draft for this location.
  this.loadMemory();

  // Remove the previous temporary marker.
  if (this.selectedLocationMarker) {
    this.viewer.entities.remove(this.selectedLocationMarker);
  }

  // Add a temporary marker for the searched location.
  this.selectedLocationMarker = this.viewer.entities.add({
    name: placeName,
    position: Cesium.Cartesian3.fromDegrees(longitude, latitude),
    point: {
      pixelSize: 14,
      color: Cesium.Color.DODGERBLUE,
      outlineColor: Cesium.Color.WHITE,
      outlineWidth: 2
    }
  });

  // Fly the globe to the selected location.
  this.viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(
      longitude,
      latitude,
      2000000
    ),
    duration: 1.5
  });

  // Close the dropdown. 
  this.searchResults.set([]);
  this.searchError.set('');
  this.searchQuery.set(placeName);
}

  private addSavedPlaceMarker(place: SavedPlace): void {
  if (!this.viewer) {
    return;
  }

  const markerId = `saved-place-${place.id}`;

  // Avoid creating the same marker twice.
  if (this.viewer.entities.getById(markerId)) {
    return;
  }

  this.viewer.entities.add({
    id: markerId,
    name: place.name,
    position: Cesium.Cartesian3.fromDegrees(
      place.longitude,
      place.latitude,
    ),
    point: {
      pixelSize: 14,
      color: Cesium.Color.DODGERBLUE,
      outlineColor: Cesium.Color.WHITE,
      outlineWidth: 2,
    },
    label: {
      text: place.name,
      font: '14px sans-serif',
      fillColor: Cesium.Color.WHITE,
      outlineColor: Cesium.Color.BLACK,
      outlineWidth: 2,
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      pixelOffset: new Cesium.Cartesian2(0, -20),
    },
  });
}

private restoreMemoryMarkers(): void {
  // Convert database records into the format used by the globe.
  const places: SavedPlace[] = this.memories.map((memory) => ({
    id: String(memory.id),
    name: memory.placeName,
    latitude: memory.latitude,
    longitude: memory.longitude,
    memory: memory.memoryText
  }));

  // Keep the frontend list synchronized with the database.
  this.savedPlaces.set(places);

  // The viewer might not exist yet.
  // If it doesn't, ngAfterViewInit will call this method again.
  if (!this.viewer) {
    return;
  }

  // Add each database location to the globe.
  for (const place of places) {
    this.addSavedPlaceMarker(place);
  }
}

protected saveMemory(): void {

  console.log('Selected city:', this.selectedCity());
console.log('Selected memory key:', this.selectedMemoryKey());


  const text = this.memoryText().trim();
  const placeName = this.selectedCity();
  const latitude = this.selectedLatitude();
  const longitude = this.selectedLongitude();
  const key = this.selectedMemoryKey();

  console.log('Journal text:', text);
console.log('Selected city:', placeName);
console.log('Latitude:', latitude);
console.log('Longitude:', longitude);
console.log('Selected key:', key);


  if (
    !text ||
    !placeName ||
    latitude === null ||
    longitude === null ||
    !key
  ) {
    console.warn('Missing memory or location information.');
    return;
  }

  const memoryData = {
    placeName,
    latitude,
    longitude,
    memoryText: text
  };

// Existing database record: update it.
if (key.startsWith('database-')) {
  const id = Number(key.replace('database-', ''));

  this.travelMemoryService.updateMemory(id, memoryData).subscribe({
    next: (saved) => {
      this.updateSavedMemory(saved);

      const photo = this.selectedPhoto();

      if (photo) {
        this.uploadJournalPhoto(saved.id, photo);
      }

      console.log('Memory updated:', saved);
    },
    error: (error) => {
      console.error('Could not update memory:', error);
    }
  });

  return;
}

// New location: create a database record.
this.travelMemoryService.addMemory(memoryData).subscribe({
  next: (saved) => {
    this.updateSavedMemory(saved);

    const photo = this.selectedPhoto();

    if (photo) {
      this.uploadJournalPhoto(saved.id, photo);
    }

    console.log('New memory saved:', saved);
  },
  error: (error) => {
    console.error('Could not save memory:', error);
  }
});

}


protected onPhotoSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) {
    return;
  }

  if (!file.type.startsWith('image/')) {
    console.warn('Please select an image file.');
    input.value = '';
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    console.warn('Photo must be smaller than 5 MB.');
    input.value = '';
    return;
  }

  this.selectedPhoto.set(file);

  const previewUrl = URL.createObjectURL(file);
  this.photoPreviewUrl.set(previewUrl);
}


protected uploadJournalPhoto(id: number, file: File): void {
  this.isUploadingPhoto.set(true);

  this.travelMemoryService.uploadPhoto(id, file).subscribe({
    next: (result) => {
      this.photoPreviewUrl.set(result.photoPath);

      this.memories = this.memories.map(memory =>
  memory.id === id
    ? { ...memory, photoPath: result.photoPath }
    : memory
);

this.savedPlaces.update(places =>
  places.map(place =>
    place.id === String(id)
      ? { ...place, memory: this.memoryText() }
      : place
  )
);

      this.selectedPhoto.set(null);
      this.isUploadingPhoto.set(false);

      console.log('Photo uploaded:', result.photoPath);
    },
    error: (error) => {
      console.error('Photo upload failed:', error);
      this.isUploadingPhoto.set(false);
    }
  });
}

private updateSavedMemory(saved: TravelMemory): void {
  const place: SavedPlace = {
    id: String(saved.id),
    name: saved.placeName,
    latitude: saved.latitude,
    longitude: saved.longitude,
    memory: saved.memoryText
  };

  // Update the in-memory database records.
  this.memories = [
    ...this.memories.filter(m => m.id !== saved.id),
    saved
  ];

  // Update the globe's saved-place list.
  this.savedPlaces.set([
    ...this.savedPlaces().filter(p => p.id !== place.id),
    place
  ]);

  // Keep the actual database ID for future edits.
  this.selectedMemoryKey.set(`database-${saved.id}`);

  this.selectedCity.set(saved.placeName);
  this.selectedLatitude.set(saved.latitude);
  this.selectedLongitude.set(saved.longitude);

  this.memoryText.set(saved.memoryText);
  this.savedMemory.set(saved.memoryText);

  this.addSavedPlaceMarker(place);
}

protected closeCityCard(): void {
  this.selectedCity.set(null);
  this.selectedMemoryKey.set(null);
  this.memoryText.set('');
  this.savedMemory.set('');
  this.clickedCoordinates.set(null);
  this.clickedPlace.set(null);
}


memories: TravelMemory[] = [];

  newPlaceName = '';
  newLatitude: number | null = null;
  newLongitude: number | null = null;
  newMemoryText = '';

constructor(
  private travelMemoryService: TravelMemoryService,
  private photoService: PhotoService,
    private destinationInsightService: DestinationInsightService
) {}

ngOnInit(): void {
  this.travelMemoryService.getMemories().subscribe({
    next: (data) => {
      this.memories = data;
      this.restoreMemoryMarkers();

      console.log('Travel memories loaded:', data);
    },
    error: (error) => {
      console.error('Could not load travel memories:', error);
    }
  });
}


private loadMemory(): void {
  const key = this.selectedMemoryKey();

  if (!key) {
    this.memoryText.set('');
    this.savedMemory.set('');
    this.photoPreviewUrl.set(null);
    this.selectedPhoto.set(null);
    return;
  }

  if (key.startsWith('database-')) {
    const id = Number(key.replace('database-', ''));

    const savedEntry = this.memories.find(
      entry => entry.id === id
    );

    const text = savedEntry?.memoryText ?? '';

    this.memoryText.set(text);
    this.savedMemory.set(text);

    this.photoPreviewUrl.set(savedEntry?.photoPath ?? null);

    console.log('Restored photo URL:', savedEntry?.photoPath, this.photoPreviewUrl());
    
  } else {
    const memory = localStorage.getItem(
      `travelsphere-${key}-memory`
    );

    this.memoryText.set(memory ?? '');
    this.savedMemory.set(memory ?? '');
    this.photoPreviewUrl.set(null);
  }

  this.selectedPhoto.set(null);
}


  ngOnDestroy(): void {
    this.viewer?.destroy();
  }

  protected openPhotoPanel(): void {
  this.isPhotoPanelOpen.set(true);

  // Use the selected destination as the initial search.
  const destination = this.selectedCity();

  if (destination) {
    this.photoQuery.set(destination);
    this.searchDestinationPhotos();
  }
}

protected closePhotoPanel(): void {
  this.isPhotoPanelOpen.set(false);
}

protected searchDestinationPhotos(): void {
  const query = this.photoQuery().trim();

  if (!query) {
    this.photos.set([]);
    this.photoError.set('Please enter a destination.');
    return;
  }

  this.isLoadingPhotos.set(true);
  this.photoError.set('');

  void this.flyToPhotoDestination(query);

  this.photoService.searchPhotos(query).subscribe({
    next: (photos) => {
      this.photos.set(photos);

      if (photos.length === 0) {
        this.photoError.set('No photos found for this destination.');
      }

      this.isLoadingPhotos.set(false);
    },
    error: (error) => {
      console.error('Photo search error:', error);
      this.photoError.set('Could not load photos. Please try again.');
      this.isLoadingPhotos.set(false);
    }
  });
}

private async flyToPhotoDestination(query: string): Promise<void> {
  if (!this.viewer) {
    return;
  }

  try {
    const params = new URLSearchParams({
      q: query,
      format: 'jsonv2',
      limit: '1'
    });

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?${params}`
    );

    if (!response.ok) {
      throw new Error('Location lookup failed.');
    }

    const results = await response.json();

    if (results.length === 0) {
      return;
    }

    const latitude = Number(results[0].lat);
    const longitude = Number(results[0].lon);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return;
    }

    // Remove the previous temporary marker.
    if (this.selectedLocationMarker) {
      this.viewer.entities.remove(this.selectedLocationMarker);
    }

    // Add a marker at the searched destination.
    this.selectedLocationMarker = this.viewer.entities.add({
      name: query,
      position: Cesium.Cartesian3.fromDegrees(longitude, latitude),
      point: {
        pixelSize: 16,
        color: Cesium.Color.DODGERBLUE,
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 3
      }
    });

    // Fly the globe to the destination.
    this.viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(
        longitude,
        latitude,
        1500000
      ),
      duration: 2.5
    });

  } catch (error) {
    console.error('Destination map lookup error:', error);
  }
}


protected loadDestinationInsights(): void {
  const destination = this.photoQuery().trim() || this.selectedCity() || '';

  if (!destination) {
    this.insightError.set('Please select a destination first.');
    return;
  }

  this.isLoadingInsights.set(true);
  this.insightError.set('');
  this.destinationInsight.set(null);

  this.destinationInsightService.getInsights(destination).subscribe({
    next: (insight) => {
      this.destinationInsight.set(insight);
      this.isLoadingInsights.set(false);
    },
    error: (error) => {
      console.error('Destination insight error:', error);
      this.insightError.set(
        'Could not load destination insights. Please try again.'
      );
      this.isLoadingInsights.set(false);
    }
  });
}

}
