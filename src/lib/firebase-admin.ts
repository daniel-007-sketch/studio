import admin from 'firebase-admin';
import type { ServiceAccount } from 'firebase-admin';
import { config } from 'dotenv';

// Load environment variables from .env file
config();

// Check if the app is already initialized to prevent errors
if (!admin.apps.length) {
  // This is a Service Account key that you can generate in your Firebase project settings.
  // We are using environment variables to keep your credentials secure.
  const serviceAccount: ServiceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    // The private key must be correctly formatted with newlines.
    // Replace the `\\n` in your .env file with actual newlines.
    privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  };

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

export const db = admin.firestore();
export default admin;
