'use client';

import { useState, useEffect, useCallback } from 'react';
import { Location, getLocations, getLocationsSimple, addLocation } from '@/lib/database';

export function useLocations() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLocations = useCallback(async () => {
    try {
      console.log('🔄 useLocations: Starting to load locations...');
      setIsLoading(true);
      setError(null);
      
      console.log('🔄 useLocations: Calling getLocations()...');
      let data;
      try {
        data = await getLocations();
        console.log('🔄 useLocations: Received data from main query:', data);
      } catch (mainError) {
        console.warn('⚠️ Main query failed, trying fallback:', mainError);
        data = await getLocationsSimple();
        console.log('🔄 useLocations: Received data from fallback query:', data);
      }
      
      console.log('🔄 useLocations: Data length:', data.length);
      
      setLocations(data);
      console.log('🔄 useLocations: Locations state updated successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load locations';
      console.error('❌ useLocations: Error loading locations:', err);
      console.error('❌ useLocations: Error message:', errorMessage);
      setError(errorMessage);
    } finally {
      console.log('🔄 useLocations: Setting loading to false');
      setIsLoading(false);
    }
  }, []);

  const addNewLocation = useCallback(async (locationData: Omit<Location, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const id = await addLocation(locationData);
      // Reload locations to get the updated list with the new location
      await loadLocations();
      return id;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add location');
      throw err;
    }
  }, [loadLocations]);

  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  return {
    locations,
    isLoading,
    error,
    loadLocations,
    addNewLocation,
  };
}
