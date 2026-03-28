// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {getAuth} from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
   apiKey: "AIzaSyAUSnCMv33OctmUOoX7zd2ty0TW665pHjg",
  authDomain: "petpal-18b74.firebaseapp.com",
  projectId: "petpal-18b74",
  storageBucket: "petpal-18b74.firebasestorage.app",
  messagingSenderId: "82599963605",
  appId: "1:82599963605:web:f6f69fa4f0b39548bfab5c"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);


export let auth = getAuth(app)
export let db = getFirestore(app)
export let storage = getStorage(app)
