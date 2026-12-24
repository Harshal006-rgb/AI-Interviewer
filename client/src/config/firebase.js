import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";


const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "interview-helper-a0a09.firebaseapp.com",
  projectId: "interview-helper-a0a09",
  storageBucket: "interview-helper-a0a09.firebasestorage.app",
  messagingSenderId: "735809434276",
  appId: "1:735809434276:web:b9807336bb6c07ea2dec31"
};

const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();