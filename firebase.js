import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAVpDXQ1yzSWznfcderJr0etKV8y6Jyofw",
  authDomain: "orbit-e6740.firebaseapp.com",
  projectId: "orbit-e6740",
  storageBucket: "orbit-e6740.firebasestorage.app",
  messagingSenderId: "91306561959",
  appId: "1:91306561959:web:f1a667fdb6cfe163a3a682",
  measurementId: "G-2GJX1V0459"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
