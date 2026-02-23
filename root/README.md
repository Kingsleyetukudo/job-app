# Job Application Assistant 🚀

A full-stack MERN application with PWA capabilities that helps job seekers tailor their resumes using AI and track their job applications.

## ✨ Features

- 🤖 **AI-Powered Resume Tailoring**: Automatically rewrite your resume to match job descriptions
- 📊 **Application Tracker**: Keep track of all your job applications in one place
- 📱 **Progressive Web App**: Install on your device and use offline
- 🔄 **Offline Support**: Continue working without internet connection
- 🎨 **Modern UI**: Beautiful, responsive design with Material-UI
- 🔐 **Secure Authentication**: JWT-based auth system

## 🛠️ Tech Stack

- **Frontend**: React, Material-UI, PWA (Service Workers)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **AI**: OpenAI GPT-4 API
- **Authentication**: JWT, bcrypt

## 📦 Installation

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)
- OpenAI API key

### Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
```

### Frontend Setup
```bash
cd client
npm install
npm start
```

## 🚀 Deployment

### Backend (Render/Heroku)
```bash
cd server
npm start
```

### Frontend (Netlify/Vercel)
```bash
cd client
npm run build
# Deploy the build folder
```

## 📱 PWA Features

- Installable on mobile and desktop
- Offline support with IndexedDB
- Background sync for offline actions
- Push notifications (coming soon)

## 🔮 Future Plans

- React Native mobile app
- Job board integration
- Advanced analytics
- Team collaboration features

## 📄 License

MIT

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- MongoDB Atlas for database
- Material-UI for components
