import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBao1PEa5hdod1b36Q4HC4oMgyLeQHEbGY",
  authDomain: "replikas-4db29.firebaseapp.com",
  projectId: "replikas-4db29",
  storageBucket: "replikas-4db29.firebasestorage.app",
  messagingSenderId: "438576904340",
  appId: "1:438576904340:web:61d1484ccab2b137709c81",
  measurementId: "G-6YWB3G9Y3X"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);