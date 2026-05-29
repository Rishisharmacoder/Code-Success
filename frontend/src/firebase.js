import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAbVMYueMGBnPBOfVd5uS5h0NzI7SsKYb4",
  authDomain: "code-success-394bf.firebaseapp.com",
  projectId: "code-success-394bf",
  storageBucket: "code-success-394bf.firebasestorage.app",
  messagingSenderId: "70124492772",
  appId: "1:70124492772:web:c7bf517fb729cfde09d9f1",
  measurementId: "G-Z9N8E3V0VL"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };
};

export { auth };
