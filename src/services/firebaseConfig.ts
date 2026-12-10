import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';

// إعدادات ربط مشروع Firebase القائم في ملف مستقل
// هذه القيم خاصة بتعريف تطبيق الويب العام، بينما الحماية الفعلية تتم عبر قواعد Firebase Security Rules.
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCwEe57wyZVqPKfH8bhvAj9d50QiBYj39s',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'lessons-65787.firebaseapp.com',
  databaseURL:
    import.meta.env.VITE_FIREBASE_DATABASE_URL ||
    'https://lessons-65787-default-rtdb.firebaseio.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'lessons-65787',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'lessons-65787.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '717657000730',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:717657000730:web:e3587df694dad7779ebaa3',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-G3YZPYB3W1',
};

export interface FirebaseConnectionStatus {
  isConfigured: boolean;
  projectId: string;
  databaseType: 'realtime';
  databaseURL: string;
  note: string;
}

export const FIREBASE_CONNECTION_STATUS: FirebaseConnectionStatus = {
  isConfigured: true,
  projectId: firebaseConfig.projectId,
  databaseType: 'realtime',
  databaseURL: firebaseConfig.databaseURL,
  note: 'تم الربط بوضع القراءة مع قاعدة بيانات Firebase Realtime Database القائمة (lessons-65787) مع الحفاظ التام على العقدة القديمة /notifications.',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const firebaseApp = app;
export const auth = getAuth(app);
export const rtdb = getDatabase(app);
export const storage = getStorage(app);
