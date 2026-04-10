// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDiN-0t1mbM4VTsmfJDc8H4gryBaGFN9Vc",
  authDomain: "fastcart-13bda.firebaseapp.com",
  projectId: "fastcart-13bda",
  storageBucket: "fastcart-13bda.appspot.com",
  messagingSenderId: "482970771395",
  appId: "1:482970771395:web:938696edcc3fc2ae91e776"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);
