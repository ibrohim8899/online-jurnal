import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';

const firebaseConfig = {
  apiKey: "AIzaSyC8IVzo4BLkU-uV0nSYytBPv4pQu-Rgdgs",
  authDomain: "jurnal-480fe.firebaseapp.com",
  projectId: "jurnal-480fe",
  storageBucket: "jurnal-480fe.firebasestorage.app",
  messagingSenderId: "27160100980",
  appId: "1:27160100980:web:f59f23bcd95f74f34fd121",
  measurementId: "G-645PCF1DH8"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);
