import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB64B0L6Is3Jiw4-yYnHxzIcjqRhqAcpeY",
  authDomain: "dishdiary-8b309.firebaseapp.com",
  projectId: "dishdiary-8b309",
  storageBucket: "dishdiary-8b309.firebasestorage.app",
  messagingSenderId: "286012604048",
  appId: "1:286012604048:web:993cbdc6bbe934464d2215",
  measurementId: "G-M2YSR2X1NE"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;