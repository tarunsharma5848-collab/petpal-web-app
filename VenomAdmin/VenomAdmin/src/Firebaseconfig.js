// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";


// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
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


export const auth = getAuth(app);
export let db = getFirestore(app)


