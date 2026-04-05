# EduRoom

Nuxt 4 classroom platform with Firebase Auth, Firestore, and Storage.

## Local setup

1. Install dependencies.
2. Copy `.env.example` to `.env`.
3. Fill in the Firebase web app keys for your project.
4. Enable Email/Password sign-in in Firebase Authentication.
5. Deploy the Firebase rules in this repo before testing signup or uploads.

The `NUXT_PUBLIC_FIREBASE_*` values are client-side Firebase config and will be visible in the browser. Do not place admin credentials or private API secrets in these variables.

## Run locally

```bash
npm install
npm run dev
```

The app runs at `http://localhost:3000`.

## Firebase rules

This app depends on Firestore and Storage security rules. Without them, signup will fail when the app tries to create `users/{uid}` and Firebase will return `Missing or insufficient permissions`.

Files included in this repo:

- `firestore.rules`
- `storage.rules`
- `firebase.json`

Deploy them with the Firebase CLI:

```bash
firebase login
firebase use <your-project-id>
firebase deploy --only firestore:rules,storage
```

## Notes

- Signup creates a Firebase Auth user and then writes the matching profile to Firestore.
- Teachers can create classes and assignments.
- Students can join classes and submit work.
