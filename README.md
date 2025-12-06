# Media Player Synchronized Sharing Platform

A web-based application for uploading, storing, and sharing video/audio files in private rooms with synchronized playback across multiple devices.

## Features

- **User Authentication**: Register, login, and guest access modes
- **Media Upload & Storage**: Upload and manage video/audio files (up to 500MB)
- **Private Rooms**: Create and join rooms for synchronized media playback
- **Real-time Synchronization**: Master-slave architecture with drift detection and automatic correction
- **Chat System**: Real-time messaging within rooms
- **Reactions**: Send emoji reactions that appear as animated overlays
- **Multi-device Support**: Responsive design for phones, tablets, and desktops
- **PWA Support**: Progressive Web App with offline capabilities

## Technology Stack

- **Frontend**: Vue.js 3, HTML5, CSS3, JavaScript
- **Backend**: Firebase Realtime Database, Firebase Authentication
- **Storage**: Firebase Storage
- **Media**: HTML5 Audio/Video APIs
- **Platform**: Progressive Web Application (PWA) with Service Workers

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Firebase project with Realtime Database, Authentication, and Storage enabled

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Firebase:
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password)
   - Enable Realtime Database
   - Enable Storage
   - Copy your Firebase configuration
   - Update `src/services/firebase.js` with your Firebase config

4. Set up Firebase Security Rules:

   **Realtime Database Rules:**
   ```json
   {
     "rules": {
       "users": {
         "$userId": {
           ".read": "$userId === auth.uid",
           ".write": "$userId === auth.uid"
         }
       },
       "rooms": {
         ".read": true,
         ".write": "auth != null || data.child('participants').hasChild(auth.uid)"
       },
       "mediaFiles": {
         ".read": true,
         ".write": "auth != null && (!data.exists() || data.child('ownerId').val() === auth.uid)"
       }
     }
   }
   ```

   **Storage Rules:**
   ```
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /mediaFiles/{userId}/{allPaths=**} {
         allow read: if true;
         allow write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```

5. Run the development server:
   ```bash
   npm run serve
   ```

6. Build for production:
   ```bash
   npm run build
   ```

## Project Structure

```
mediaPlayerProject/
├── public/
│   ├── index.html
│   ├── manifest.json
│   └── sw.js (Service Worker)
├── src/
│   ├── assets/
│   │   └── styles/
│   │       └── main.css
│   ├── components/
│   │   ├── Auth/
│   │   │   ├── Login.vue
│   │   │   └── Register.vue
│   │   ├── Room/
│   │   ├── Player/
│   │   │   ├── MediaPlayer.vue
│   │   │   └── PlayerControls.vue
│   │   ├── Chat/
│   │   │   └── ChatPanel.vue
│   │   ├── Reactions/
│   │   │   └── ReactionOverlay.vue
│   │   └── Upload/
│   │       └── MediaUpload.vue
│   ├── services/
│   │   ├── firebase.js
│   │   ├── auth.js
│   │   ├── storage.js
│   │   ├── rooms.js
│   │   ├── sync.js
│   │   ├── driftDetection.js
│   │   ├── chat.js
│   │   ├── reactions.js
│   │   ├── session.js
│   │   └── download.js
│   ├── stores/
│   │   └── auth.js
│   ├── views/
│   │   ├── Home.vue
│   │   ├── Dashboard.vue
│   │   ├── Room.vue
│   │   └── NotFound.vue
│   ├── router/
│   │   └── index.js
│   ├── App.vue
│   └── main.js
├── package.json
└── README.md
```

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Upload Media**: Go to Dashboard > My Media > Upload Media
3. **Create Room**: Click "Create Room" on the Dashboard
4. **Select Media**: In the room, select a media file to play (room owner only)
5. **Synchronized Playback**: All participants will see synchronized playback
6. **Chat & Reactions**: Use the chat panel and reaction buttons to interact

## Synchronization Features

- **Master-Slave Architecture**: Room creator acts as master, controlling playback
- **Drift Detection**: Automatically detects and corrects playback drift (>500ms threshold)
- **Network Quality Assessment**: Adapts sync frequency based on network conditions
- **Automatic Correction**: Smoothly corrects time differences without abrupt jumps

## Browser Compatibility

- Chrome (recommended)
- Edge
- Firefox
- Safari
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

This project is for educational purposes.

## Notes

- Firebase configuration is required before running the application
- Service Worker registration happens automatically when the app is served over HTTPS
- Guest users can join rooms but cannot upload media or create rooms

