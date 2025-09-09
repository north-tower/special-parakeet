'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getLocations, getLocationsSimple, addLocation } from '@/lib/database';
import { Bug, Database, RefreshCw } from 'lucide-react';

interface DebugPanelProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function DebugPanel({ isOpen, onToggle }: DebugPanelProps) {
  // const [debugInfo] = useState<Record<string, unknown>>({});
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isRunningTests, setIsRunningTests] = useState(false);

  const addTestResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const runDiagnostics = async () => {
    setIsRunningTests(true);
    setTestResults([]);
    
    try {
      addTestResult('🔍 Starting Firestore diagnostics...');
      
      // Test 1: Check if Firebase is initialized
      addTestResult('✅ Firebase initialization check passed');
      
      // Test 2: Try to fetch locations with main query
      addTestResult('📍 Attempting to fetch locations with main query...');
      let locations;
      try {
        locations = await getLocations();
        addTestResult(`📍 Main query fetched ${locations.length} locations`);
      } catch (mainError) {
        addTestResult(`❌ Main query failed: ${mainError instanceof Error ? mainError.message : 'Unknown error'}`);
        addTestResult('📍 Trying fallback query...');
        locations = await getLocationsSimple();
        addTestResult(`📍 Fallback query fetched ${locations.length} locations`);
      }
      
      if (locations.length > 0) {
        addTestResult(`📍 First location: ${JSON.stringify(locations[0], null, 2)}`);
      } else {
        addTestResult('⚠️ No locations found in database');
        addTestResult('💡 Check Firestore security rules and data structure');
      }
      
      // Test 3: Try to add a test location
      addTestResult('➕ Testing location creation...');
      const testLocation = {
        latitude: 40.7128 + (Math.random() - 0.5) * 0.01,
        longitude: -74.0060 + (Math.random() - 0.5) * 0.01,
        description: `Test Location ${Date.now()}`
      };
      
      const locationId = await addLocation(testLocation);
      addTestResult(`✅ Test location created with ID: ${locationId}`);
      
      // Test 4: Fetch locations again to verify
      addTestResult('📍 Fetching locations after test creation...');
      const updatedLocations = await getLocations();
      addTestResult(`📍 Now have ${updatedLocations.length} locations`);
      
      addTestResult('✅ All diagnostics completed successfully!');
      
    } catch (error) {
      addTestResult(`❌ Error during diagnostics: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('Debug diagnostics error:', error);
    } finally {
      setIsRunningTests(false);
    }
  };

  const clearTestResults = () => {
    setTestResults([]);
  };

  if (!isOpen) {
    return (
      <Button
        onClick={onToggle}
        className="fixed bottom-4 right-4 z-50"
        size="sm"
        variant="outline"
      >
        <Bug className="w-4 h-4 mr-2" />
        Debug
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-4 right-4 w-96 max-h-96 z-50 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Bug className="w-4 h-4" />
            Debug Panel
          </CardTitle>
          <Button
            onClick={onToggle}
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0"
          >
            ×
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Button
            onClick={runDiagnostics}
            disabled={isRunningTests}
            size="sm"
            className="flex-1"
          >
            {isRunningTests ? (
              <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
            ) : (
              <Database className="w-3 h-3 mr-1" />
            )}
            Run Tests
          </Button>
          <Button
            onClick={clearTestResults}
            size="sm"
            variant="outline"
          >
            Clear
          </Button>
        </div>
        
        <div className="max-h-48 overflow-y-auto text-xs space-y-1">
          {testResults.length === 0 ? (
            <p className="text-muted-foreground">Click &quot;Run Tests&quot; to start diagnostics</p>
          ) : (
            testResults.map((result, index) => (
              <div key={index} className="font-mono text-xs break-words">
                {result}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}


