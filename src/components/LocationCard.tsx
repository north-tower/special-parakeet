'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Calendar, Navigation, Clock } from 'lucide-react';
import { Location } from '@/lib/database';

interface LocationCardProps {
  location: Location;
  onClick?: () => void;
  isSelected?: boolean;
  viewMode?: 'grid' | 'list';
}

export default function LocationCard({ 
  location, 
  onClick, 
  isSelected = false,
  viewMode = 'grid'
}: LocationCardProps) {
  const formatDate = (timestamp: unknown) => {
    if (!timestamp) return 'Unknown date';
    
    // Handle Firestore Timestamp
    if (typeof timestamp === 'object' && timestamp !== null && 'toDate' in timestamp) {
      const firestoreTimestamp = timestamp as { toDate: () => Date };
      const date = firestoreTimestamp.toDate();
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    
    // Handle regular Date or string
    const date = new Date(timestamp as string | number | Date);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCoordinates = (lat: number, lng: number) => {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  };

  const getLocationType = (lat: number) => {
    // Simple location type detection based on coordinates
    if (lat > 0) return 'Northern';
    if (lat < 0) return 'Southern';
    return 'Equatorial';
  };

  if (viewMode === 'list') {
    return (
      <Card 
        className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
          isSelected 
            ? 'ring-2 ring-blue-500 bg-blue-50 border-blue-200' 
            : 'hover:scale-[1.02]'
        }`}
        onClick={onClick}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-full ${
                isSelected ? 'bg-blue-100' : 'bg-red-100'
              }`}>
                <MapPin className={`w-4 h-4 ${
                  isSelected ? 'text-blue-600' : 'text-red-500'
                }`} />
              </div>
              <div>
                <h3 className="font-semibold text-base">{location.description}</h3>
                <p className="text-sm text-muted-foreground">
                  {formatCoordinates(location.latitude, location.longitude)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {getLocationType(location.latitude)}
              </Badge>
              {location.createdAt && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  {formatDate(location.createdAt)}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
        isSelected 
          ? 'ring-2 ring-blue-500 bg-blue-50 border-blue-200 scale-105' 
          : 'hover:scale-105'
      }`}
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <div className={`p-1.5 rounded-full ${
            isSelected ? 'bg-blue-100' : 'bg-red-100'
          }`}>
            <MapPin className={`w-4 h-4 ${
              isSelected ? 'text-blue-600' : 'text-red-500'
            }`} />
          </div>
          <span className="truncate">{location.description}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Navigation className="w-4 h-4 text-muted-foreground" />
            <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
              {formatCoordinates(location.latitude, location.longitude)}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="text-xs">
              {getLocationType(location.latitude)}
            </Badge>
            {location.createdAt && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                <span>{formatDate(location.createdAt)}</span>
              </div>
            )}
          </div>
          
          {isSelected && (
            <div className="mt-2 p-2 bg-blue-100 rounded text-xs text-blue-800">
              <strong>Selected:</strong> Click on the map to view this location
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
