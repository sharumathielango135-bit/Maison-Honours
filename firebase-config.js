import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Paste your values from Firebase console → Project settings → Your apps
export const firebaseConfig = {
  apiKey: "AIzaSyBT-sxEcVVDLgImbN9h6HO8iraYG7IcluM",
  authDomain: "boxy-thrift.firebaseapp.com",
  projectId: "boxy-thrift",
  storageBucket: "boxy-thrift.firebasestorage.app",
  messagingSenderId: "1001617201983",
  appId: "1:1001617201983:web:53e2c3cfeb51519a90d18a"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
