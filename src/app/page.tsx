'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import MapComponent, { MapComponentRef } from '@/components/MapComponent';
import LoadingSpinner from '@/components/LoadingSpinner';
import DebugPanel from '@/components/DebugPanel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Plus, CheckCircle, Navigation, Loader2 } from 'lucide-react';
import { Location } from '@/lib/database';
import { useLocations } from '@/hooks/useLocations';

export default function Home() {
  const { locations, isLoading, addNewLocation, error } = useLocations();
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [newLocation, setNewLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [disableAutoFocus, setDisableAutoFocus] = useState(false);
  const mapRef = React.useRef<MapComponentRef>(null);

  // Debug selectedLocation changes
  React.useEffect(() => {
    console.log('🏠 Main page - selectedLocation changed:', selectedLocation?.id);
  }, [selectedLocation]);

  const handleMapClick = (lngLat: { lng: number; lat: number }) => {
    setNewLocation(lngLat);
    setSelectedLocation(null);
    setDisableAutoFocus(true); // Disable auto-focus when user manually clicks
  };

  const handleLocationClick = (location: Location | null) => {
    console.log('🏠 Main page - Location clicked:', {
      clickedLocation: location?.id,
      currentSelected: selectedLocation?.id,
      willDeselect: selectedLocation?.id === location?.id
    });
    
    setSelectedLocation(selectedLocation?.id === location?.id ? null : location);
    setNewLocation(null);
    // Disable focus mode when deselecting
    if (!location) {
      setFocusMode(false);
    }
  };

  const handleFocusModeToggle = (enabled: boolean) => {
    setFocusMode(enabled);
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      return;
    }

    setIsGettingLocation(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setNewLocation({ lat: latitude, lng: longitude });
        setSelectedLocation(null);
        setIsGettingLocation(false);
        setLocationError(null);
        
        // Focus map on current location
        setDisableAutoFocus(true); // Disable auto-focus when using current location
        setTimeout(() => {
          if (mapRef.current) {
            mapRef.current.flyTo({
              center: [longitude, latitude],
              zoom: 15,
              duration: 1000
            });
          }
        }, 100);
      },
      (error) => {
        let errorMessage = 'Unable to retrieve your location.';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied by user.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }
        setLocationError(errorMessage);
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocation || !description.trim()) return;

    setIsSubmitting(true);
    try {
      await addNewLocation({
        latitude: newLocation.lat,
        longitude: newLocation.lng,
        description: description.trim(),
      });
      
      setDescription('');
      setNewLocation(null);
      setShowSuccess(true);
      
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error adding location:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <LoadingSpinner size="lg" text="Loading locations..." />
          </div>
        </main>
        <DebugPanel isOpen={showDebug} onToggle={() => setShowDebug(!showDebug)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mx-4 mt-4">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-red-700">
                <strong>Error loading locations:</strong> {error}
              </p>
            </div>
          </div>
        </div>
      )}
      
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Map Section */}
          <div className="lg:col-span-2">
            <Card className="h-[600px]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Location Map
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 h-[calc(100%-4rem)]">
                <MapComponent
                  ref={mapRef}
                  locations={locations}
                  onLocationClick={handleLocationClick}
                  onMapClick={handleMapClick}
                  selectedLocation={selectedLocation}
                  focusMode={focusMode}
                  onFocusModeToggle={handleFocusModeToggle}
                  newLocation={newLocation}
                  autoFocusOnLoad={!disableAutoFocus}
                  className="h-full rounded-b-lg"
                />
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Add Location Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Add New Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                {showSuccess && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-800">
                    <CheckCircle className="w-4 h-4" />
                    Location added successfully!
                  </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="description" className="block text-sm font-medium mb-2">
                      Description
                    </label>
                    <Input
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Enter location description..."
                      required
                    />
                  </div>

                  {/* Location Selection */}
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={getCurrentLocation}
                        disabled={isGettingLocation}
                        className="flex-1"
                      >
                        {isGettingLocation ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Getting Location...
                          </>
                        ) : (
                          <>
                            <Navigation className="w-4 h-4 mr-2" />
                            Use Current Location
                          </>
                        )}
                      </Button>
                    </div>

                    <div className="text-center text-sm text-muted-foreground">
                      or click on the map to select a location
                    </div>
                  </div>

                  {/* Location Error */}
                  {locationError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-800">{locationError}</p>
                    </div>
                  )}
                  
                  {newLocation && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                        <p className="text-sm font-medium text-blue-900">Location Selected</p>
                      </div>
                      <p className="text-sm text-blue-800">
                        Coordinates: {newLocation.lat.toFixed(6)}, {newLocation.lng.toFixed(6)}
                      </p>
                      <p className="text-xs text-blue-700 mt-1">
                        ✓ Pin placed on map - check if this is correct
                      </p>
                    </div>
                  )}
                  
                  <Button 
                    type="submit" 
                    disabled={!newLocation || !description.trim() || isSubmitting}
                    className="w-full"
                  >
                    {isSubmitting ? 'Adding...' : 'Add Location'}
                  </Button>
                </form>
                
                <p className="text-xs text-muted-foreground mt-3">
                  Click on the map to select a location, then add a description and submit.
                </p>
              </CardContent>
            </Card>

            {/* Recent Locations */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Locations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {locations.slice(0, 5).map((location) => {
                    const isSelected = selectedLocation?.id === location.id || 
                      (selectedLocation?.id && location.id && String(selectedLocation.id) === String(location.id));
                    
                    return (
                      <div
                        key={location.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-300'
                            : 'hover:bg-accent'
                        }`}
                        onClick={() => handleLocationClick(location)}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            isSelected ? 'bg-blue-500' : 'bg-red-500'
                          }`} />
                          <h4 className="font-medium text-sm">{location.description}</h4>
                        </div>
                        <p className="text-xs text-muted-foreground ml-4">
                          {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                        </p>
                      </div>
                    );
                  })}
                  {locations.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No locations added yet. Click on the map to add your first location!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      
      <DebugPanel isOpen={showDebug} onToggle={() => setShowDebug(!showDebug)} />
    </div>
  );
}
