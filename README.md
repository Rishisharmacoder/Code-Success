# LeetcodeFinal - Competitive Programming Platform

A full-stack competitive programming platform combining coding challenges with gamification, real-time collaboration, and AI-powered learning. It's designed as a next-generation alternative to traditional coding practice sites like LeetCode.

## 🎯 Overview

**LeetcodeFinal** is an integrated learning and practice environment for Data Structures & Algorithms (DSA) with real-time interview simulations, competitive contests, community discussions, and AI tutoring.

### Key Highlights

- 💻 Full DSA problem library with multiple languages
- 🤖 AI-powered learning with Google Gemini integration
- 🎮 Gamification system with XP, levels, streaks, and badges
- 🎤 Real-time mock interview preparation (8 different tracks)
- 🏆 Competitive contests with leaderboards
- 💬 Community features (forum + real-time chat)
- 👨‍💼 Admin panel for content management
- 📊 Detailed user statistics and progress tracking

---

## 🏗️ Architecture

### Technology Stack

#### Backend

- **Runtime**: Node.js
- **Framework**: Express.js v5.1.0
- **Database**: MongoDB + Mongoose v8.14.0
- **Caching**: Redis v5.0.0
- **Authentication**: JWT (jsonwebtoken v9.0.2), bcrypt v5.1.1
- **Real-time**: WebSocket (ws v8.21.0)
- **File Storage**: Cloudinary v2.6.1
- **AI Integration**: Google Gemini AI (@google/genai v1.3.0)
- **File Upload**: Multer v2.1.1

#### Frontend

- **Framework**: React 19.1.0 + React Router 7
- **State Management**: Redux + React-Redux v9.2.0, @reduxjs/toolkit v2.8.2
- **Styling**: Tailwind CSS v4.1.7 + daisyUI v5.0.35
- **Code Editor**: Monaco Editor v4.7.0
- **Forms**: React Hook Form v7.56.4 + Zod validation
- **Animation**: Framer Motion v12.40.0, GSAP v3.15.0
- **3D Graphics**: Three.js v0.184.0
- **Build Tool**: Vite v6.3.5
- **Authentication**: Firebase v12.12.0

---

## 📁 Project Structure

```
LeetcodeFinal/
├── backend/
│   ├── src/
│   │   ├── index.js                  # Main Express server
│   │   ├── interviewServer.js        # AI interview WebSocket server
│   │   ├── communityChatServer.js    # Community chat WebSocket server
│   │   ├── config/
│   │   │   ├── db.js                 # MongoDB connection
│   │   │   ├── redis.js              # Redis configuration
│   │   │   └── cloudinary.js         # Cloudinary setup
│   │   ├── controllers/
│   │   │   ├── userAuthent.js        # User authentication logic
│   │   │   ├── userProblem.js        # Problem CRUD operations
│   │   │   ├── userSubmission.js     # Code submission handling
│   │   │   ├── userStatsController.js # User statistics
│   │   │   ├── contestController.js  # Contest management
│   │   │   ├── discussionController.js # Forum discussions
│   │   │   ├── communityChatController.js # Chat message handling
│   │   │   ├── solveDoubt.js         # AI doubt-solving
│   │   │   └── videoSection.js       # Solution video management
│   │   ├── models/
│   │   │   ├── user.js               # User schema
│   │   │   ├── problem.js            # Problem schema
│   │   │   ├── submission.js         # Submission schema
│   │   │   ├── contest.js            # Contest schema
│   │   │   ├── discussion.js         # Discussion schema
│   │   │   ├── chatMessage.js        # Chat message schema
│   │   │   └── solutionVideo.js      # Solution video schema
│   │   ├── routes/
│   │   │   ├── userAuth.js           # Auth endpoints
│   │   │   ├── problemCreator.js     # Problem endpoints
│   │   │   ├── submit.js             # Submission endpoints
│   │   │   ├── aiChatting.js         # AI chat endpoints
│   │   │   ├── videoCreator.js       # Video endpoints
│   │   │   ├── discuss.js            # Discussion endpoints
│   │   │   ├── community.js          # Community endpoints
│   │   │   └── contest.js            # Contest endpoints
│   │   ├── middleware/
│   │   │   ├── userMiddleware.js     # JWT verification
│   │   │   ├── adminMiddleware.js    # Admin authorization
│   │   │   └── upload.js             # File upload configuration
│   │   └── utils/
│   │       ├── validator.js          # Input validation
│   │       └── problemUtility.js     # Problem helpers
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── main.jsx                  # App entry point
│   │   ├── App.jsx                   # Root component
│   │   ├── App.css                   # Global styles
│   │   ├── firebase.js               # Firebase config
│   │   ├── authSlice.js              # Auth Redux slice
│   │   ├── themeSlice.js             # Theme Redux slice
│   │   ├── pages/
│   │   │   ├── Landing.jsx           # Homepage
│   │   │   ├── Login.jsx             # Login page
│   │   │   ├── Signup.jsx            # Registration page
│   │   │   ├── Problems.jsx          # Problem list
│   │   │   ├── ProblemPage.jsx       # Problem solver interface
│   │   │   ├── Contests.jsx          # Contest browser
│   │   │   ├── InterviewPrep.jsx     # Interview topics
│   │   │   ├── InterviewSession.jsx  # Mock interview
│   │   │   ├── Discuss.jsx           # Discussion forum
│   │   │   ├── CommunityChat.jsx     # Real-time chat
│   │   │   ├── Profile.jsx           # User profile
│   │   │   ├── LearningDashboard.jsx # User dashboard
│   │   │   ├── Leaderboard.jsx       # Global rankings
│   │   │   ├── GameMode.jsx          # Mini-games
│   │   │   └── Admin.jsx             # Admin dashboard
│   │   ├── components/
│   │   │   ├── layout/               # Layout components
│   │   │   ├── stitch/               # Styled components
│   │   │   ├── games/                # Gamified challenges
│   │   │   ├── ui/                   # Reusable UI components
│   │   │   ├── AdminPanel.jsx        # Admin management
│   │   │   ├── ChatAi.jsx            # AI chat interface
│   │   │   ├── Editorial.jsx         # Solution explanations
│   │   │   ├── SubmissionHistory.jsx # Past submissions
│   │   │   └── ProtectedRoute.jsx    # Auth guard
│   │   ├── store/
│   │   │   └── store.js              # Redux store configuration
│   │   └── utils/
│   │       ├── axiosClient.js        # API client
│   │       ├── difficulty.js         # Helper functions
│   │       └── gameData.js           # Game data
│   ├── vite.config.js                # Vite configuration
│   ├── index.html                    # HTML template
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🚀 Features

### 1. Problem-Solving Platform

- Comprehensive DSA problem library (Easy, Medium, Hard)
- Support for multiple programming languages (JavaScript, C++, Java, Python)
- Template starter code for each language
- Visible and hidden test cases
- Reference solutions with detailed explanations
- Real-time code execution and testing with runtime/memory tracking

### 2. AI-Powered Learning

- **Google Gemini Integration** - Intelligent doubt-solving chatbot
- Context-aware help tied to specific problems
- Code review and complexity analysis
- Hint generation and problem guidance

### 3. Real-Time Interview Preparation

- **Mock Interview Mode** - AI generates role-specific questions
- **8 Interview Tracks**:
  - Full-stack Development
  - Frontend Development
  - Backend Development
  - AI/ML
  - Mobile Development
  - DevOps/Cloud
  - Data Science
  - Cybersecurity
- Max 5 questions per session
- Streaming responses via Gemini AI
- WebSocket-based real-time Q&A

### 4. Competitive Contests

- Admin-created contests with multiple problems
- User registration and participation tracking
- Contest timelines and leaderboards
- Detailed contest descriptions and images

### 5. Community Features

- **Discussion Forum** - Topic-based discussions with replies and upvotes
- **Real-Time Chat** - WebSocket-based community chat with multiple channels
- Channel-based messaging (general, random, help, etc.)
- Online user count per channel
- Persistent message history

### 6. Gamification System

- **XP System** - Earn experience points for solving problems
- **Coins** - Achievement-based currency
- **Streak Tracking** - Consecutive days of activity
- **Level System** - Calculated from total XP
- **Achievement Badges** - Unlockable milestones
- **Global Leaderboard** - Ranked by XP and streaks

### 7. Admin Dashboard

- Problem CRUD operations (Create, Read, Update, Delete)
- Contest management and configuration
- Solution video uploads to Cloudinary
- Bulk operations and analytics

### 8. User Profiles

- Customizable bios and social links (GitHub, LinkedIn, Portfolio)
- Avatar uploads and management
- Theme preferences (dark/light mode)
- Editor font customization
- Public statistics viewable by community

### 9. Content Management

- Solution video uploads with Cloudinary CDN
- Video metadata (duration, thumbnail, secure URL)
- Editorial explanations for problems
- Media delivery optimization

### 10. Gamified Challenges

- **BugBash** - Find and fix bugs in code
- **CodeSprint** - Speed coding challenges
- **CodeTyper** - Typing accuracy for code
- **QuizBlitz** - Quick DSA quizzes

---

## 🔐 Authentication & Authorization

### Authentication Flow

1. **Registration** - Password hashing with bcrypt, MongoDB storage
2. **Login** - Credentials verification, JWT token generation (60-minute expiry)
3. **Token Management** - HttpOnly cookies, JWT payload extraction
4. **Social Login** - Firebase OAuth integration (Google, GitHub, etc.)
5. **Logout** - Token invalidation via Redis blocklist

### Authorization Levels

- **User Role** - Access problems, submit code, join contests, participate in community
- **Admin Role** - Full CRUD on problems, contests, videos, and analytics access
- **Protected Routes** - Frontend verification via Redux auth state and middleware

### Middleware Protection

- `userMiddleware` - JWT verification + Redis blocklist check
- `adminMiddleware` - JWT verification + role-based access control
- Token payload extraction and user context injection

---

## 💾 Database Schema

### User Model

```javascript
{
  firstName, lastName, email, password (hashed),
  bio, avatar (Cloudinary URL),
  role: 'user' | 'admin',
  xp, coins, streak, level,
  badges: [String],
  socialLinks: { github, linkedin, website },
  themePreference: 'light' | 'dark',
  editorFont: String,
  createdAt, updatedAt
}
```

### Problem Model

```javascript
{
  title, description, difficulty: 'easy' | 'medium' | 'hard',
  tags: ['array', 'linkedList', 'graph', 'dp', ...],
  testCases: [{ input, output, visible: boolean }],
  languageTemplates: { js, cpp, java, python },
  referenceCode, explanation,
  constraints, examples,
  createdAt, updatedAt
}
```

### Submission Model

```javascript
{
  userId, problemId, code, language: 'js' | 'cpp' | 'java' | 'python',
  status: 'pending' | 'accepted' | 'wrong' | 'error',
  runtime, memory,
  testResults: [{ passed, message }],
  createdAt
}
```

### Contest Model

```javascript
{
  title, description, problems: [problemId],
  registeredUsers: [userId],
  startTime, endTime,
  image, createdBy,
  createdAt, updatedAt
}
```

### Discussion Model

```javascript
{
  title, category, content, author,
  replies: [{ content, author, upvotes }],
  upvotes, createdAt, updatedAt
}
```

### ChatMessage Model

```javascript
{
  (channel, content, author, createdAt);
}
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account
- Redis instance
- Cloudinary account
- Google Gemini API key
- Firebase project

### Backend Setup

1. Navigate to backend directory:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Create `.env` file:

```env
PORT=5000
DB_CONNECT_STRING=your_mongodb_uri
REDIS_URL=your_redis_url
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GEMINI_API_KEY=your_gemini_key
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

4. Start the server:

```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Create `.env` file:

```env
VITE_API_URL=http://localhost:5000
VITE_FIREBASE_CONFIG=your_firebase_config
```

4. Start development server:

```bash
npm run dev
```

---

## 📝 API Documentation

### Authentication Endpoints

- `POST /user/register` - Register new user
- `POST /user/login` - User login
- `POST /user/logout` - User logout
- `POST /user/social-login` - Firebase OAuth login
- `GET /user/profile` - Get user profile
- `PUT /user/profile` - Update profile
- `PUT /user/avatar` - Upload avatar

### Problem Endpoints

- `GET /problem/all` - Fetch all problems
- `GET /problem/:id` - Get specific problem
- `POST /problem/create` - Create problem (admin)
- `PUT /problem/:id` - Update problem (admin)
- `DELETE /problem/:id` - Delete problem (admin)

### Submission Endpoints

- `POST /submission/submit` - Submit code
- `GET /submission/history` - Get submission history
- `GET /submission/:id` - Get specific submission

### Contest Endpoints

- `GET /contest/all` - List all contests
- `POST /contest/create` - Create contest (admin)
- `POST /contest/:id/register` - Register for contest
- `GET /contest/:id` - Get contest details

### Discussion Endpoints

- `GET /discuss/all` - Get all discussions
- `POST /discuss/create` - Create discussion
- `POST /discuss/:id/reply` - Add reply
- `POST /discuss/:id/upvote` - Upvote post

### AI Chat Endpoints

- `POST /ai/chat` - Send message to AI
- `POST /ai/interview` - Start mock interview

### Community Chat (WebSocket)

- Join room: `ws://localhost:5000/community`
- Message events: `message`, `user-joined`, `user-left`

---

## 🛠️ Development

### Running Tests

```bash
npm test
```

### Build for Production

```bash
# Backend
cd backend && npm run build

# Frontend
cd frontend && npm run build
```

### Code Style

- ESLint configured for both frontend and backend
- Prettier for code formatting
- Follow existing code patterns and conventions

---

## 📊 Submission & Testing

- Supports multiple programming languages
- Visible test cases for practice
- Hidden test cases for validation
- Real-time code execution
- Error tracking and debugging support
- Runtime and memory profiling

---

## 🎯 Key Architectural Decisions

1. **Dual Server Pattern** - Separate WebSocket servers for interviews and community chat
2. **JWT + Redis** - Token-based authentication with Redis for logout invalidation
3. **Cloudinary CDN** - Offload media hosting for better performance
4. **MongoDB References** - Relational-style data structure in NoSQL database
5. **Monaco Editor** - Professional code editor for optimal UX
6. **Google Gemini AI** - Advanced conversational AI for tutoring
7. **Redux State Management** - Centralized, predictable state handling
8. **Tailwind CSS** - Utility-first styling for rapid UI development

---

## 🚀 Deployment

### Environment Variables Required

- `PORT` - Server port (default: 5000)
- `DB_CONNECT_STRING` - MongoDB Atlas connection string
- `REDIS_URL` - Redis connection URL
- `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` - Cloudinary credentials
- `GEMINI_API_KEY` - Google Gemini API key
- `JWT_SECRET` - Secret key for JWT signing
- `CLIENT_URL` - Frontend URL for CORS

### Deployment Platforms

- **Backend**: Heroku, Railway, Render, AWS EC2
- **Frontend**: Vercel, Netlify, AWS S3 + CloudFront
- **Database**: MongoDB Atlas
- **Cache**: Redis Cloud
- **CDN**: Cloudinary

---

## 📈 Future Enhancements

- [ ] Video streaming for mock interviews
- [ ] Real-time code collaboration
- [ ] More programming language support
- [ ] Advanced analytics and insights
- [ ] Machine learning for problem recommendations
- [ ] Mobile app development
- [ ] Payment integration for premium features
- [ ] Mentorship system
- [ ] Corporate challenges

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 📞 Support

For support, email support@leetcodefinal.com or create an issue in the GitHub repository.

---

## 👥 Team

- **Developer**: Rishi Sharma
- **GitHub**: [Rishisharmacoder](https://github.com/Rishisharmacoder)

---

## 🙏 Acknowledgments

- MongoDB & Mongoose for database
- Express.js community
- React team and ecosystem
- Google Gemini AI
- Cloudinary for CDN services
- All open-source contributors

---

**Last Updated**: May 2026

For more information, visit [Code Success](https://github.com/Rishisharmacoder/Code-Success)
