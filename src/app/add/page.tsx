'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import MapComponent, { MapComponentRef } from '@/components/MapComponent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Plus, CheckCircle, ArrowLeft, Navigation, Loader2 } from 'lucide-react';
import { addLocation } from '@/lib/database';

export default function AddLocationPage() {
  const router = useRouter();
  const [newLocation, setNewLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const mapRef = React.useRef<MapComponentRef>(null);

  const handleMapClick = (lngLat: { lng: number; lat: number }) => {
    setNewLocation(lngLat);
    setLocationError(null); // Clear any previous errors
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
        setIsGettingLocation(false);
        setLocationError(null);
        
        // Focus map on current location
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
      await addLocation({
        latitude: newLocation.lat,
        longitude: newLocation.lng,
        description: description.trim(),
      });
      
      setDescription('');
      setNewLocation(null);
      setShowSuccess(true);
      
      setTimeout(() => {
        router.push('/locations');
      }, 2000);
    } catch (error) {
      console.error('Error adding location:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Button 
            variant="outline" 
            onClick={() => router.back()}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-3xl font-bold mb-2">Add New Location</h1>
          <p className="text-muted-foreground">
            Click on the map to select a location and add a description
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Map Section */}
          <div className="lg:col-span-2">
            <Card className="h-[600px]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Select Location
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 h-[calc(100%-4rem)]">
                <MapComponent
                  ref={mapRef}
                  locations={[]}
                  onMapClick={handleMapClick}
                  selectedLocation={null}
                  newLocation={newLocation}
                  className="h-full rounded-b-lg"
                />
              </CardContent>
            </Card>
          </div>

          {/* Form Section */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Location Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                {showSuccess && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-800">
                    <CheckCircle className="w-4 h-4" />
                    Location added successfully! Redirecting...
                  </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label htmlFor="description" className="block text-sm font-medium mb-2">
                      Description *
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
                    <Button
                      type="button"
                      variant="outline"
                      onClick={getCurrentLocation}
                      disabled={isGettingLocation}
                      className="w-full"
                    >
                      {isGettingLocation ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Getting Your Location...
                        </>
                      ) : (
                        <>
                          <Navigation className="w-4 h-4 mr-2" />
                          Use My Current Location
                        </>
                      )}
                    </Button>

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
                  
                  {newLocation ? (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                        <h4 className="font-medium text-blue-900">Location Selected</h4>
                      </div>
                      <p className="text-sm text-blue-800">
                        Latitude: {newLocation.lat.toFixed(6)}
                      </p>
                      <p className="text-sm text-blue-800">
                        Longitude: {newLocation.lng.toFixed(6)}
                      </p>
                      <p className="text-xs text-blue-700 mt-2">
                        ✓ Pin placed on map - check if this is correct
                      </p>
                    </div>
                  ) : (
                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                      <p className="text-sm text-gray-600">
                        Click on the map or use &quot;Use My Current Location&quot; to select a location
                      </p>
                    </div>
                  )}
                  
                  <div className="space-y-3">
                    <Button 
                      type="submit" 
                      disabled={!newLocation || !description.trim() || isSubmitting}
                      className="w-full"
                    >
                      {isSubmitting ? 'Adding Location...' : 'Add Location'}
                    </Button>
                    
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => router.push('/locations')}
                      className="w-full"
                    >
                      View All Locations
                    </Button>
                  </div>
                </form>
                
                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h4 className="font-medium text-yellow-900 mb-2">Instructions</h4>
                  <ol className="text-sm text-yellow-800 space-y-1">
                    <li>1. Use &quot;Use My Current Location&quot; or click on the map to select a location</li>
                    <li>2. Enter a description for the location</li>
                    <li>3. Click &quot;Add Location&quot; to save</li>
                  </ol>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
