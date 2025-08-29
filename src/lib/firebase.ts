// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCNyW3mBGlKRvUpjcRUeXFLh20n5lVgAWM",
  authDomain: "pizza-bot-cehjyj.firebaseapp.com",
  databaseURL: "https://pizza-bot-cehjyj.firebaseio.com",
  projectId: "pizza-bot-cehjyj",
  storageBucket: "pizza-bot-cehjyj.appspot.com",
  messagingSenderId: "585662543218",
  appId: "1:585662543218:web:fc40bd91bb273cb81559eb"
};

// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

export { app };
