import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCogqLtbhf9YaPOEl1xy5yfV4SRcvpaBq8",
  authDomain: "netflix-2-0-8dae9.firebaseapp.com",
  projectId: "netflix-2-0-8dae9",
  storageBucket: "netflix-2-0-8dae9.appspot.com",
  messagingSenderId: "374341612266",
  appId: "1:374341612266:web:494f87e04375d03ae9dd93",
  measurementId: "G-MKXLY53K4N"
};

// Initialize Firebase
console.log('🔥 Initializing Firebase with config:', {
  ...firebaseConfig,
  apiKey: firebaseConfig.apiKey.substring(0, 10) + '...' // Log partial key for security
});

const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// Add connection debugging
console.log('🔥 Firestore initialized:', db);

// Test Firestore connection
const testConnection = async () => {
  try {
    console.log('🔥 Testing Firestore connection...');
    // This will help us verify the connection works
    const { collection } = await import('firebase/firestore');
    collection(db, 'test');
    console.log('🔥 Firestore connection test collection created');
  } catch (error) {
    console.error('🔥 Firestore connection test failed:', error);
  }
};

// Run connection test in development
if (process.env.NODE_ENV === 'development') {
  testConnection();
}

export default app;
