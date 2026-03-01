import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  // TODO: Replace these values with the fresh config from your Firebase Console
  apiKey: "PASTE_YOUR_NEW_API_KEY_HERE",
  authDomain: "donorlistt.firebaseapp.com",
  databaseURL: "https://donorlistt-default-rtdb.firebaseio.com",
  projectId: "donorlistt",
  storageBucket: "donorlistt.firebasestorage.app",
  messagingSenderId: "827271882309",
  appId: "1:827271882309:web:e8d3baac06f3c5c00f652c",
  measurementId: "G-CBNW9YSBVC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Auth and Realtime Database instances
export const auth = getAuth(app);
export const db = getDatabase(app);
