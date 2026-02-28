import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
    apiKey: "AIzaSyB5-Hssw2AdcRznlt2Pspofq5k3QhUViko",
    authDomain: "trans-sync-pro.firebaseapp.com",
    databaseURL: "https://trans-sync-pro-default-rtdb.firebaseio.com",
    projectId: "trans-sync-pro",
    storageBucket: "trans-sync-pro.firebasestorage.app",
    messagingSenderId: "1005806828743",
    appId: "1:1005806828743:web:e013e84b62971ccdc992e2",
    measurementId: "G-CKMK13NME8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
