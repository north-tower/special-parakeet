import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebase';

export interface Location {
  id?: string;
  latitude: number;
  longitude: number;
  description: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

// Add a new location
export async function addLocation(location: Omit<Location, 'id' | 'createdAt' | 'updatedAt'>) {
  try {
    console.log('➕ Starting to add location to Firestore...');
    console.log('➕ Location data:', location);
    console.log('➕ Firestore db instance:', db);
    
    const locationsCollection = collection(db, 'locations');
    console.log('➕ Locations collection reference:', locationsCollection);
    
    const locationData = {
      ...location,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    console.log('➕ Location data with timestamps:', locationData);
    
    console.log('➕ Adding document to Firestore...');
    const docRef = await addDoc(locationsCollection, locationData);
    console.log('➕ Document added successfully with ID:', docRef.id);
    
    return docRef.id;
  } catch (error) {
    console.error('❌ Error adding location:', error);
    console.error('❌ Error details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace'
    });
    throw error;
  }
}

// Get all locations
export async function getLocations(): Promise<Location[]> {
  try {
    console.log('📍 Starting to fetch locations from Firestore...');
    console.log('📍 Firestore db instance:', db);
    
    const locationsCollection = collection(db, 'locations');
    console.log('📍 Locations collection reference:', locationsCollection);
    
    // First, try a simple query without orderBy to test basic access
    console.log('📍 Testing basic collection access...');
    let basicSnapshot;
    try {
      const basicQuery = query(locationsCollection);
      basicSnapshot = await getDocs(basicQuery);
      console.log('📍 Basic query result:', {
        size: basicSnapshot.size,
        empty: basicSnapshot.empty,
        docs: basicSnapshot.docs.length
      });
      
      if (basicSnapshot.docs.length > 0) {
        console.log('📍 Sample document data:', basicSnapshot.docs[0].data());
        console.log('📍 Sample document ID:', basicSnapshot.docs[0].id);
      }
    } catch (basicError) {
      console.error('❌ Basic query failed:', basicError);
      throw basicError;
    }
    
    // Check if documents have createdAt field
    let hasCreatedAt = false;
    if (basicSnapshot.docs.length > 0) {
      const sampleDoc = basicSnapshot.docs[0];
      const sampleData = sampleDoc.data();
      hasCreatedAt = 'createdAt' in sampleData;
      console.log('📍 Sample document has createdAt:', hasCreatedAt);
    } else {
      console.log('📍 No documents found, skipping createdAt check');
    }
    
    let locations;
    
    if (hasCreatedAt) {
      // Use ordered query if createdAt exists
      console.log('📍 Testing ordered query...');
      const q = query(locationsCollection, orderBy('createdAt', 'desc'));
      console.log('📍 Query created:', q);
      
      console.log('📍 Executing ordered query...');
      const querySnapshot = await getDocs(q);
      console.log('📍 Ordered query executed successfully');
      console.log('📍 Query snapshot:', {
        size: querySnapshot.size,
        empty: querySnapshot.empty,
        docs: querySnapshot.docs.length
      });
      
      locations = querySnapshot.docs.map(doc => {
        const data = doc.data();
        console.log('📍 Processing doc:', {
          id: doc.id,
          data: data,
          hasLatitude: 'latitude' in data,
          hasLongitude: 'longitude' in data,
          hasDescription: 'description' in data,
          hasCreatedAt: 'createdAt' in data,
          createdAtType: data.createdAt ? typeof data.createdAt : 'undefined'
        });
        
        return {
          id: doc.id,
          ...data,
        } as Location;
      });
    } else {
      // Use basic query and sort manually
      console.log('📍 No createdAt field found, using basic query with manual sorting');
      locations = basicSnapshot.docs.map(doc => {
        const data = doc.data();
        console.log('📍 Processing doc:', {
          id: doc.id,
          data: data,
          hasLatitude: 'latitude' in data,
          hasLongitude: 'longitude' in data,
          hasDescription: 'description' in data
        });
        
        return {
          id: doc.id,
          ...data,
        } as Location;
      });
      
      // Sort by document ID (which is roughly chronological) if we have documents
      if (locations.length > 0) {
        locations.sort((a, b) => b.id!.localeCompare(a.id!));
      }
    }
    
    console.log('📍 Final locations array:', locations);
    console.log('📍 Total locations fetched:', locations.length);
    
    return locations;
  } catch (error) {
    console.error('❌ Error getting locations:', error);
    console.error('❌ Error details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace'
    });
    throw error;
  }
}

// Fallback function to get locations without orderBy (in case of index issues)
export async function getLocationsSimple(): Promise<Location[]> {
  try {
    console.log('📍 Fallback: Getting locations without orderBy...');
    const locationsCollection = collection(db, 'locations');
    const simpleQuery = query(locationsCollection, limit(50)); // Limit to avoid large reads
    const querySnapshot = await getDocs(simpleQuery);
    
    console.log('📍 Fallback query result:', {
      size: querySnapshot.size,
      empty: querySnapshot.empty,
      docs: querySnapshot.docs.length
    });
    
    const locations = querySnapshot.docs.map(doc => {
      const data = doc.data();
      console.log('📍 Fallback processing doc:', {
        id: doc.id,
        data: data,
        hasLatitude: 'latitude' in data,
        hasLongitude: 'longitude' in data,
        hasDescription: 'description' in data
      });
      
      return {
        id: doc.id,
        ...data,
      } as Location;
    });
    
    // Sort manually by createdAt if it exists
    locations.sort((a, b) => {
      if (a.createdAt && b.createdAt) {
        return b.createdAt.toMillis() - a.createdAt.toMillis();
      }
      return 0;
    });
    
    console.log('📍 Fallback locations:', locations);
    return locations;
  } catch (error) {
    console.error('❌ Fallback query also failed:', error);
    throw error;
  }
}
