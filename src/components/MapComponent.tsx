'use client';

import React, { useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { Map, Marker, Popup } from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MapPin, Navigation, Focus, Eye, Plus, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Location } from '@/lib/database';

interface MapComponentProps {
  locations: Location[];
  onLocationClick?: (location: Location | null) => void;
  onMapClick?: (lngLat: { lng: number; lat: number }) => void;
  selectedLocation?: Location | null;
  showCurrentLocation?: boolean;
  focusMode?: boolean; // New prop for focus mode
  onFocusModeToggle?: (enabled: boolean) => void; // Callback for focus mode toggle
  newLocation?: { lat: number; lng: number } | null; // New prop for temporary location being added
  autoFocusOnLoad?: boolean; // Whether to auto-focus on locations when map loads
  className?: string;
}

export interface MapComponentRef {
  flyTo: (options: { center: [number, number]; zoom: number; duration?: number }) => void;
}

const MapComponent = forwardRef<MapComponentRef, MapComponentProps>(({
  locations,
  onLocationClick,
  onMapClick,
  selectedLocation,
  showCurrentLocation = true,
  focusMode = false,
  onFocusModeToggle,
  newLocation = null,
  autoFocusOnLoad = true,
  className = '',
}, ref) => {
  const [viewport, setViewport] = useState({
    latitude: 40.7128,
    longitude: -74.0060,
    zoom: 11,
  });
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const mapInstanceRef = React.useRef<unknown>(null);
  
  const setMapRef = React.useCallback((map: unknown) => {
    mapInstanceRef.current = map;
  }, []);

  // Calculate optimal bounds for all locations
  const calculateOptimalBounds = useCallback((locations: Location[]) => {
    if (locations.length === 0) {
      return {
        center: [-74.0060, 40.7128] as [number, number],
        zoom: 11
      };
    }

    if (locations.length === 1) {
      return {
        center: [locations[0].longitude, locations[0].latitude] as [number, number],
        zoom: 15
      };
    }

    // Calculate bounds
    const lats = locations.map(loc => loc.latitude);
    const lngs = locations.map(loc => loc.longitude);
    
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    
    // Calculate center
    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;
    
    // Calculate zoom level based on bounds
    const latDiff = maxLat - minLat;
    const lngDiff = maxLng - minLng;
    const maxDiff = Math.max(latDiff, lngDiff);
    
    let zoom = 11;
    if (maxDiff > 10) zoom = 4;
    else if (maxDiff > 5) zoom = 6;
    else if (maxDiff > 2) zoom = 8;
    else if (maxDiff > 1) zoom = 10;
    else if (maxDiff > 0.5) zoom = 12;
    else if (maxDiff > 0.1) zoom = 14;
    else zoom = 16;
    
    return {
      center: [centerLng, centerLat] as [number, number],
      zoom
    };
  }, []);

  // Auto-focus on locations when they change (only if autoFocusOnLoad is enabled)
  React.useEffect(() => {
    if (autoFocusOnLoad && locations.length > 0 && mapInstanceRef.current) {
      const bounds = calculateOptimalBounds(locations);
      // Small delay to ensure map is ready
      setTimeout(() => {
        if (mapInstanceRef.current) {
          const map = mapInstanceRef.current as { flyTo: (options: { center: [number, number]; zoom: number; duration?: number }) => void };
          map.flyTo({
            center: bounds.center,
            zoom: bounds.zoom,
            duration: 1500
          });
        }
      }, 500);
    }
  }, [locations, calculateOptimalBounds, autoFocusOnLoad]);

  // Expose map methods to parent component
  useImperativeHandle(ref, () => ({
    flyTo: (options: { center: [number, number]; zoom: number; duration?: number }) => {
      if (mapInstanceRef.current) {
        const map = mapInstanceRef.current as { flyTo: (options: { center: [number, number]; zoom: number; duration?: number }) => void };
        map.flyTo(options);
      }
    }
  }));

  const getCurrentLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentLocation({ lat: latitude, lng: longitude });
          setViewport(prev => ({
            ...prev,
            latitude,
            longitude,
          }));
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  }, []);

  const handleMapClick = useCallback((event: { lngLat: { lng: number; lat: number } }) => {
    if (onMapClick) {
      const { lngLat } = event;
      onMapClick(lngLat);
    }
  }, [onMapClick]);

  const focusOnAllLocations = useCallback(() => {
    if (locations.length > 0 && mapInstanceRef.current) {
      const bounds = calculateOptimalBounds(locations);
      const map = mapInstanceRef.current as { flyTo: (options: { center: [number, number]; zoom: number; duration?: number }) => void };
      map.flyTo({
        center: bounds.center,
        zoom: bounds.zoom,
        duration: 1000
      });
    }
  }, [locations, calculateOptimalBounds]);

  return (
    <div className={`relative ${className}`}>
      <Map
        ref={setMapRef}
        {...viewport}
        onMove={evt => setViewport(evt.viewState)}
        onClick={handleMapClick}
        mapStyle="mapbox://styles/mapbox/streets-v12"
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
        style={{ width: '100%', height: '100%' }}
      >
        {/* Current location marker */}
        {currentLocation && showCurrentLocation && (
          <Marker
            latitude={currentLocation.lat}
            longitude={currentLocation.lng}
            anchor="center"
          >
            <div className="flex items-center justify-center w-8 h-8 bg-blue-500 rounded-full border-2 border-white shadow-lg">
              <Navigation className="w-4 h-4 text-white" />
            </div>
          </Marker>
        )}

        {/* Location markers */}
        {(focusMode && selectedLocation ? [selectedLocation] : locations).map((location) => {
          const isSelected = selectedLocation?.id === location.id || 
            (selectedLocation?.id && location.id && String(selectedLocation.id) === String(location.id));
          
          // Debug logging
          if (process.env.NODE_ENV === 'development') {
            console.log('📍 MapComponent - Rendering marker:', {
              locationId: location.id,
              selectedLocationId: selectedLocation?.id,
              isSelected,
              focusMode,
              locationType: typeof location.id,
              selectedType: typeof selectedLocation?.id
            });
          }
          
          return (
            <Marker
              key={location.id}
              latitude={location.latitude}
              longitude={location.longitude}
              anchor="bottom"
              onClick={() => onLocationClick?.(location)}
            >
              <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 border-white shadow-lg cursor-pointer hover:scale-110 transition-transform ${
                isSelected 
                  ? 'bg-blue-500 scale-110' 
                  : 'bg-red-500'
              }`}>
                <MapPin className="w-4 h-4 text-white" />
              </div>
            </Marker>
          );
        })}

        {/* New location marker (temporary pin for location being added) */}
        {newLocation && (
          <Marker
            latitude={newLocation.lat}
            longitude={newLocation.lng}
            anchor="bottom"
          >
            <div className="flex items-center justify-center w-10 h-10 bg-green-500 rounded-full border-3 border-white shadow-lg animate-pulse">
              <Plus className="w-5 h-5 text-white" />
            </div>
          </Marker>
        )}

        {/* Popup for new location */}
        {newLocation && (
          <Popup
            latitude={newLocation.lat}
            longitude={newLocation.lng}
            closeButton={false}
            closeOnClick={false}
            anchor="top"
          >
            <Card className="w-48">
              <CardContent className="p-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <h3 className="font-semibold text-sm text-green-800">New Location</h3>
                </div>
                <p className="text-xs text-muted-foreground">
                  Lat: {newLocation.lat.toFixed(6)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Lng: {newLocation.lng.toFixed(6)}
                </p>
                <p className="text-xs text-green-700 mt-1">
                  ✓ Ready to add
                </p>
              </CardContent>
            </Card>
          </Popup>
        )}

        {/* Popup for selected location */}
        {selectedLocation && (
          <Popup
            latitude={selectedLocation.latitude}
            longitude={selectedLocation.longitude}
            onClose={() => onLocationClick?.(null)}
            closeButton={true}
            closeOnClick={false}
            anchor="top"
          >
            <Card className="w-64">
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-2">{selectedLocation.description}</h3>
                <p className="text-sm text-muted-foreground">
                  Lat: {selectedLocation.latitude.toFixed(6)}
                </p>
                <p className="text-sm text-muted-foreground">
                  Lng: {selectedLocation.longitude.toFixed(6)}
                </p>
              </CardContent>
            </Card>
          </Popup>
        )}
      </Map>

      {/* Map control buttons */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        {/* Focus on all locations button */}
        {locations.length > 0 && (
          <Button
            onClick={focusOnAllLocations}
            className="shadow-lg"
            size="icon"
            variant="secondary"
            title="Focus on all locations"
          >
            <Target className="w-4 h-4" />
          </Button>
        )}
        
        {/* Focus mode toggle */}
        {selectedLocation && onFocusModeToggle && (
          <Button
            onClick={() => onFocusModeToggle(!focusMode)}
            className="shadow-lg"
            size="icon"
            variant={focusMode ? "default" : "secondary"}
            title={focusMode ? "Show all locations" : "Focus on selected location"}
          >
            {focusMode ? <Eye className="w-4 h-4" /> : <Focus className="w-4 h-4" />}
          </Button>
        )}
        
        {/* Current location button */}
        {showCurrentLocation && (
          <Button
            onClick={getCurrentLocation}
            className="shadow-lg"
            size="icon"
            variant="secondary"
            title="Go to current location"
          >
            <Navigation className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
});

MapComponent.displayName = 'MapComponent';

export default MapComponent;
