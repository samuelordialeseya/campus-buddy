# Firebase setup for Campus Buddy AI

Follow these steps once to connect authentication and cloud data.

## 1. Create a Firebase project

1. Open [Firebase Console](https://console.firebase.google.com/) and click **Add project**.
2. Name the project (for example `campus-buddy-ai`) and continue through the prompts.

## 2. Register a web app

1. In the project overview, click the **Web** icon (`</>`) to add a web app.
2. Register the app with a nickname and copy the **firebaseConfig** object values.

## 3. Add environment variables

1. Copy `.env.example` to `.env` in the project root.
2. Fill in all `VITE_FIREBASE_*` keys using the config from step 2:

   - `apiKey` → `VITE_FIREBASE_API_KEY`
   - `authDomain` → `VITE_FIREBASE_AUTH_DOMAIN`
   - `projectId` → `VITE_FIREBASE_PROJECT_ID`
   - `storageBucket` → `VITE_FIREBASE_STORAGE_BUCKET`
   - `messagingSenderId` → `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `appId` → `VITE_FIREBASE_APP_ID`

3. Add `VITE_OPENAI_API_KEY` for the AI assistant (from [OpenAI API keys](https://platform.openai.com/api-keys)).
4. Restart the dev server after changing `.env`.

## 4. Enable Authentication

1. In Firebase Console go to **Build → Authentication → Get started**.
2. Under **Sign-in method**, enable **Email/Password**.
3. Enable **Google** and set a support email when prompted (required for Google sign-in).

### Authorized domains (for production)

Under **Authentication → Settings → Authorized domains**, add your production domain (for example your Firebase Hosting domain). `localhost` is allowed by default for development.

## 5. Create Firestore database

1. Go to **Build → Firestore Database → Create database**.
2. Start in **production mode** (you will paste rules below).
3. Pick a location close to your users.

## 6. Security rules

In **Firestore → Rules**, replace the default rules with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /tasks/{taskId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      match /subjects/{subjectId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      match /chatMessages/{messageId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

Click **Publish**. These rules ensure each signed-in user can only read and write their own data.

## 7. Deploy (optional)

From the project folder:

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

Point Hosting to the `dist` folder Vite generates.

## Troubleshooting

- **Blank screen / “Missing VITE_FIREBASE…”**: All Firebase env vars must be set in `.env` and the dev server restarted.
- **Permission denied** in the browser console: Rules in step 6 must be published; user must be signed in.
- **Google sign-in popup blocked**: Allow popups for `localhost` or your domain.
- **AI errors**: Ensure `VITE_OPENAI_API_KEY` is set and has billing enabled on the OpenAI account if required.
