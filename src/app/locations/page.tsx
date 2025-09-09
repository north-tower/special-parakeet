'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import MapComponent from '@/components/MapComponent';
import LocationCard from '@/components/LocationCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Search, Grid, List } from 'lucide-react';
import Link from 'next/link';
import { Location, getLocations } from '@/lib/database';

export default function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isLoading, setIsLoading] = useState(true);
  const [focusMode, setFocusMode] = useState(false);

  const loadLocations = async () => {
    try {
      setIsLoading(true);
      const data = await getLocations();
      setLocations(data);
    } catch (error) {
      console.error('Error loading locations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterLocations = useCallback(() => {
    if (!searchTerm.trim()) {
      setFilteredLocations(locations);
      return;
    }
    
    const filtered = locations.filter(location =>
      location.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredLocations(filtered);
  }, [locations, searchTerm]);

  useEffect(() => {
    loadLocations();
  }, []);

  useEffect(() => {
    filterLocations();
  }, [filterLocations]);

  const handleLocationClick = (location: Location | null) => {
    if (location === null) {
      setSelectedLocation(null);
      setFocusMode(false);
      return;
    }
    setSelectedLocation(selectedLocation?.id === location.id ? null : location);
    // Disable focus mode when deselecting
    if (selectedLocation?.id === location.id) {
      setFocusMode(false);
    }
  };

  const handleFocusModeToggle = (enabled: boolean) => {
    setFocusMode(enabled);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading locations...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">All Locations</h1>
          <p className="text-muted-foreground">
            Browse and explore all saved locations ({locations.length} total)
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Locations List/Grid */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Locations
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={viewMode === 'grid' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('grid')}
                    >
                      <Grid className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={viewMode === 'list' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('list')}
                    >
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Search */}
                <div className="relative mb-6">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search locations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Locations Grid/List */}
                {filteredLocations.length === 0 ? (
                  <div className="text-center py-12">
                    <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">
                      {searchTerm ? 'No locations found' : 'No locations yet'}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {searchTerm 
                        ? `No locations match "${searchTerm}"`
                        : 'Start by adding your first location!'
                      }
                    </p>
                    {!searchTerm && (
                      <Button asChild>
                        <Link href="/add">Add Location</Link>
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className={
                    viewMode === 'grid' 
                      ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4' 
                      : 'space-y-3'
                  }>
                    {filteredLocations.map((location) => (
                      <LocationCard
                        key={location.id}
                        location={location}
                        onClick={() => handleLocationClick(location)}
                        isSelected={selectedLocation?.id === location.id}
                        viewMode={viewMode}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Map Preview */}
          <div>
            <Card className="h-[600px]">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Map Preview</CardTitle>
                  {selectedLocation && (
                    <div className="text-sm text-muted-foreground">
                      {locations.length} total locations
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-0 h-[calc(100%-4rem)]">
                <MapComponent
                  locations={locations}
                  onLocationClick={handleLocationClick}
                  selectedLocation={selectedLocation}
                  showCurrentLocation={false}
                  focusMode={focusMode}
                  onFocusModeToggle={handleFocusModeToggle}
                  autoFocusOnLoad={true}
                  className="h-full rounded-b-lg"
                />
              </CardContent>
            </Card>
            
            {/* Selected Location Details */}
            {selectedLocation && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-blue-500" />
                    Selected Location
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-semibold text-lg">{selectedLocation.description}</h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Latitude:</span>
                        <p className="font-mono">{selectedLocation.latitude.toFixed(6)}</p>
                      </div>
                      <div>
                        <span className="font-medium">Longitude:</span>
                        <p className="font-mono">{selectedLocation.longitude.toFixed(6)}</p>
                      </div>
                    </div>
                    
                    {selectedLocation.createdAt && (
                      <div className="text-sm">
                        <span className="font-medium">Added:</span>
                        <p>{new Date(selectedLocation.createdAt.toDate()).toLocaleString()}</p>
                      </div>
                    )}
                    
                    <div className="space-y-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setSelectedLocation(null)}
                        className="w-full"
                      >
                        Clear Selection
                      </Button>
                      
                      <Button 
                        variant={focusMode ? "default" : "outline"}
                        size="sm" 
                        onClick={() => setFocusMode(!focusMode)}
                        className="w-full"
                      >
                        {focusMode ? "Show All Locations" : "Focus on This Location"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
