import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'
import { getStorage, type FirebaseStorage } from 'firebase/storage'

let app: FirebaseApp
let auth: Auth
let db: Firestore
let storage: FirebaseStorage

export function initFirebase() {
  if (getApps().length) {
    app = getApps()[0]
  } else {
    const config = useRuntimeConfig()
    app = initializeApp({
      apiKey: config.public.firebaseApiKey,
      authDomain: config.public.firebaseAuthDomain,
      projectId: config.public.firebaseProjectId,
      storageBucket: config.public.firebaseStorageBucket,
      messagingSenderId: config.public.firebaseMessagingSenderId,
      appId: config.public.firebaseAppId,
    })
  }

  auth = getAuth(app)
  db = getFirestore(app)
  storage = getStorage(app)

  return { app, auth, db, storage }
}

export function useFirebaseApp() {
  if (!app) initFirebase()
  return { app, auth, db, storage }
}
