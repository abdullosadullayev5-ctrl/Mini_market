import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBrdORTqzat0iuO9DTJhMTugbhFon8UVHI",
  authDomain: "mini-market-6f181.firebaseapp.com",
  databaseURL: "https://mini-market-6f181-default-rtdb.firebaseio.com",
  projectId: "mini-market-6f181",
  storageBucket: "mini-market-6f181.firebasestorage.app",
  messagingSenderId: "570787836044",
  appId: "1:570787836044:web:5620c04d1a63db6a7ccba9",
  measurementId: "G-822FJYMZ9Q",
};

export const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const storage = getStorage(app);

// Analytics analitika faqat qo'llab-quvvatlanadigan brauzerda ishga tushadi
isSupported()
  .then((ok) => {
    if (ok) getAnalytics(app);
  })
  .catch(() => {
    /* analitika ixtiyoriy */
  });
