import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// c:\Users\fayiz\Documents\codex\donorlist\donation-app\src\firebase.js

const firebaseConfig = {
  // 👇 Paste the real key here (e.g., "AIzaSy...")
  apiKey: "AIzaSyDsC5VvTeWipBewiT2K2fxvN12QivgT_vA", 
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
