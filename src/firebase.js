import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAoAEcLuL7O6b62YrG3XPWqbM3XxitW1N4",
  authDomain: "civic-report-4f400.firebaseapp.com",
  projectId: "civic-report-4f400",
  storageBucket: "civic-report-4f400.firebasestorage.app",
  messagingSenderId: "166320355061",
  appId: "1:166320355061:web:fe00aa8938c81e611bf7bc",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
