
// ============================================
// F3GZ CHAT — FIREBASE CONFIGURATION
// ============================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getAuth,
    setPersistence,
    browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import {
    getStorage
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js";

// ============================================
// YOUR FIREBASE WEB APP CONFIG
// ============================================

const firebaseConfig = {
    apiKey: "AIzaSyAVpDXQ1yzSWznfcderJr0etKV8y6Jyofw",
    authDomain: "orbit-e6740.firebaseapp.com",
    projectId: "orbit-e6740",
    storageBucket: "orbit-e6740.firebasestorage.app",
    messagingSenderId: "91306561959",
    appId: "1:91306561959:web:f1a667fdb6cfe163a3a682",
    measurementId: "G-2GJX1V0459"
};

// ============================================
// INITIALIZE FIREBASE
// ============================================

const app = initializeApp(firebaseConfig);

// Authentication
export const auth = getAuth(app);

// Keep users signed in after refreshing
export const authPersistence = setPersistence(
    auth,
    browserLocalPersistence
);

// Firestore database
export const db = getFirestore(app);

// File storage
export const storage = getStorage(app);

// Firebase app
export { app };

console.log("F3GZ CHAT: Firebase initialized successfully.");
