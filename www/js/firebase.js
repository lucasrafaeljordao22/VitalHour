// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
 
// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAmRFDRbZFEKL_yg-aF-e-ReCRPPslTVRg",
  authDomain: "vitalhour---base-de-dados.firebaseapp.com",
  projectId: "vitalhour---base-de-dados",
  storageBucket: "vitalhour---base-de-dados.firebasestorage.app",
  messagingSenderId: "687051362748",
  appId: "1:687051362748:web:283af0fa3fa38bd23c1bb9",
  measurementId: "G-LTVPJTJNTK"
};
 
// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);