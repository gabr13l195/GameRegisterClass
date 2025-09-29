import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDNdf7mR656APkrvjX9vibGUwofw53UPO0",
  authDomain: "mensajeria-online-1d774.firebaseapp.com",
  databaseURL: "https://mensajeria-online-1d774-default-rtdb.firebaseio.com",
  projectId: "mensajeria-online-1d774",
  storageBucket: "mensajeria-online-1d774.firebasestorage.app",
  messagingSenderId: "410326677864",
  appId: "1:410326677864:web:74d2e1c0f1d985769c3edd"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app)
export const auth = getAuth()