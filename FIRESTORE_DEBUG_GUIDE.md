# Firestore Debugging Guide

## Current Issue
The application is successfully connecting to Firebase but returning 0 results from the 'locations' collection, even though data exists in Firestore.

## Debugging Steps

### 1. Check Firestore Security Rules

Go to [Firebase Console](https://console.firebase.google.com/) → Your Project → Firestore Database → Rules

**Current rules might be too restrictive. Try this temporary rule for testing:**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write access to all documents for testing
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

**⚠️ WARNING: This rule allows anyone to read/write your database. Only use for testing!**

### 2. Check Data Structure

In Firebase Console → Firestore Database → Data, check if your documents have:

- `latitude` (number)
- `longitude` (number) 
- `description` (string)
- `createdAt` (timestamp)

### 3. Check Collection Name

Ensure the collection is named exactly `locations` (case-sensitive).

### 4. Check Index Requirements

If using `orderBy('createdAt', 'desc')`, you might need a composite index. Firebase will show an error link if an index is needed.

### 5. Test with Firebase Console

Try running a query directly in the Firebase Console to verify data exists and is accessible.

## Common Issues & Solutions

### Issue: Security Rules
**Symptom:** Query returns 0 results, no error
**Solution:** Update security rules to allow read access

### Issue: Missing Index
**Symptom:** Error about missing index
**Solution:** Click the error link to create the required index

### Issue: Wrong Data Type
**Symptom:** Documents exist but don't match expected structure
**Solution:** Check field names and data types match the interface

### Issue: Collection Name
**Symptom:** No documents found
**Solution:** Verify collection name is exactly `locations`

## Testing Commands

Run these in browser console to test:

```javascript
// Test basic collection access
import { collection, getDocs, query, limit } from 'firebase/firestore';
import { db } from './src/lib/firebase';

const testCollection = collection(db, 'locations');
const testQuery = query(testCollection, limit(5));
getDocs(testQuery).then(snapshot => {
  console.log('Test results:', snapshot.size, snapshot.docs.map(d => d.data()));
});
```

## Next Steps

1. Update security rules (temporarily)
2. Refresh the application
3. Check console logs for detailed debugging info
4. Verify data structure in Firebase Console
5. Test with the debug panel in the app
