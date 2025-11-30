# 💪 FitTrack - Workout Planner & Tracker

**Legendary Gains Await**

A comprehensive fitness tracking application built with React, TypeScript, and Firebase that helps users plan, track, and achieve their fitness goals.

---

## 🌟 Features

### 🎯 Personalized Workout Plans
- **Goal Types**: Muscle Gain, Weight Loss, Endurance, General Fitness
- **Experience Levels**: Beginner, Intermediate, Advanced
- **Preset Plans**: Pre-built 4-week workout programs tailored to your goals
- **Custom Plans**: Create and customize your own workout routines

### 📊 Workout Tracking
- **Exercise Library**: Comprehensive database of exercises with muscle groups and equipment
- **Real-time Tracking**: Log sets, reps, weight, and duration during workouts
- **Workout History**: View and analyze past workout sessions
- **Progress Metrics**: Track calories burned, volume, personal records, and streaks

### 📅 Smart Scheduling
- **Weekly View**: Visualize your workout plan week by week
- **Progress Tracking**: Mark days as completed
- **Flexible Planning**: Adjust workouts to fit your schedule

### 📈 Analytics Dashboard
- **Performance Metrics**: View detailed statistics and progress charts
- **Goal-Specific Insights**: Get recommendations based on your fitness goal
- **Workout Trends**: Analyze patterns in your training

### 👤 User Profiles
- **Onboarding Flow**: Personalized setup based on fitness goals
- **Profile Management**: Update personal information and preferences
- **Goal-Based Recommendations**: Customized tips and workout focus areas

---

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

### Backend
- **Firebase Authentication** - User authentication
- **Cloud Firestore** - Database
- **Firebase Hosting** - Deployment

### State Management
- **React Context API** - Global state management
- **React Hooks** - Local state management

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Firebase account

### Installation

1. **Clone the repository**
```bash
git clone https://csegitlab.engineering.unt.edu/csce-3444/fall2025/s1-t6.git
cd s1-t6
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up Firebase**
   - Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
   - Enable Authentication (Email/Password)
   - Create a Firestore database
   - Copy your Firebase configuration

4. **Configure Firebase**
   
   Create a `.env` file in the root directory:
   ```env
   REACT_APP_FIREBASE_API_KEY=your_api_key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain
   REACT_APP_FIREBASE_PROJECT_ID=your_project_id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   REACT_APP_FIREBASE_APP_ID=your_app_id
   ```

5. **Set up Firestore Security Rules**
   
   Copy the following rules to your Firestore:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // User documents
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       
       // User workouts
       match /users/{userId}/workouts/{workoutId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
         
         match /exerciseItems/{exerciseId} {
           allow read, write: if request.auth != null && request.auth.uid == userId;
         }
       }
       
       // User plans
       match /users/{userId}/plans/{planId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
         
         match /{document=**} {
           allow read, write: if request.auth != null && request.auth.uid == userId;
         }
       }
       
       // Global exercises
       match /exercises/{exerciseId} {
         allow read: if request.auth != null;
       }
       
       // Preset plans (read-only)
       match /musclegainplans/{planId} {
         allow read: if request.auth != null;
         match /{document=**} {
           allow read: if request.auth != null;
         }
       }
       
       match /weightlossplans/{planId} {
         allow read: if request.auth != null;
         match /{document=**} {
           allow read: if request.auth != null;
         }
       }
       
       match /enduranceplans/{planId} {
         allow read: if request.auth != null;
         match /{document=**} {
           allow read: if request.auth != null;
         }
       }
       
       match /generalfitnessplans/{planId} {
         allow read: if request.auth != null;
         match /{document=**} {
           allow read: if request.auth != null;
         }
       }
       
       match /athleticperformanceplans/{planId} {
         allow read: if request.auth != null;
         match /{document=**} {
           allow read: if request.auth != null;
         }
       }
     }
   }
   ```

7. **Run the development server**
```bash
npm start
```

8. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## Key Features Explained

### Goal-Based Configuration
Each fitness goal has a custom configuration with:
- Motivational messages
- Primary metrics to track
- Recommended sets/reps ranges
- Workout focus descriptions
- Personalized tips

### Preset Workout Plans
- Pre-built 4-week programs for each goal and experience level
- Structured with weeks, days, and specific exercises
- Automatically assigned during onboarding
- Can be switched at any time

### Workout Tracking Flow
1. User starts a new workout (custom or from plan)
2. Adds exercises from the library
3. Logs sets, reps, weight during workout
4. Saves workout to history
5. Data syncs to Firebase in real-time

---

