import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBUDGOTS9ZM6SUmf_uEu6qfbeNsu3ZKX5A",
  authDomain: "iot-app-a7c3d.firebaseapp.com",
  projectId: "iot-app-a7c3d",
  storageBucket: "iot-app-a7c3d.firebasestorage.app",
  messagingSenderId: "534001156425",
  appId: "1:534001156425:web:49be1a4a2289c8ced71a98",
  measurementId: "G-E9QP20VB96"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Analytics is only available in environments that support it (like web), 
// so we wrap it in a try-catch for React Native compatibility
let analytics = null;
try {

} catch (error) {
  console.log("Firebase Analytics initialization skipped.", error);
}

export { analytics, app, db, auth, firebaseConfig };
