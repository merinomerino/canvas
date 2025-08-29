// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "canvas-composer-cf2b3",
  "appId": "1:487348006050:web:0c0b27ae3fd3399d407bfb",
  "storageBucket": "canvas-composer-cf2b3.firebasestorage.app",
  "apiKey": "AIzaSyBvWyK3dIxcVuX72NLo0UaXeOAFqXNCsos",
  "authDomain": "canvas-composer-cf2b3.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "487348006050"
};

// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

export { app };
