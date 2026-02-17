# Poll App

A modern poll creation and voting application with user authentication.

## Features

- **User Authentication**: Register, login, and secure session management
- **Poll Creation**: Create polls with dynamic options (2-10 options)
- **Poll Listing**: Browse all available polls with preview information
- **Voting System**: Secure voting with one vote per user per poll
- **Results Display**: View real-time poll results after voting
- **Modern UI**: Clean, responsive design using Tailwind CSS

## Tech Stack

### Frontend
- React 18
- React Router for navigation
- Tailwind CSS for styling
- Lucide React for icons
- Axios for API calls

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)

### Installation

1. Clone the repository and navigate to the project directory:
```bash
cd poll-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:
```
MONGODB_URI=mongodb://localhost:27017/poll-app
JWT_SECRET=your-super-secret-jwt-key
PORT=5000
```

4. Start the development servers:

**Terminal 1 - Backend Server:**
```bash
npm run server
```

**Terminal 2 - Frontend Development Server:**
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:5173`

## Usage

1. **Register/Login**: Create an account or sign in to access the app
2. **Create Poll**: Click "Create Poll" to make a new poll with your question and options
3. **Browse Polls**: View all available polls on the main page
4. **Vote**: Click on any poll to view details and cast your vote
5. **View Results**: After voting, see real-time results with vote counts and percentages

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify JWT token

### Polls
- `GET /api/polls` - Get all polls
- `GET /api/polls/:id` - Get specific poll
- `POST /api/polls` - Create new poll (authenticated)
- `GET /api/polls/:id/vote-status` - Check if user has voted (authenticated)
- `POST /api/polls/:id/vote` - Submit vote (authenticated)

## Project Structure

```
poll-app/
├── src/
│   ├── components/
│   │   └── ui/          # Reusable UI components
│   ├── contexts/
│   │   └── AuthContext.jsx  # Authentication context
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── PollList.jsx
│   │   ├── PollDetail.jsx
│   │   └── CreatePoll.jsx
│   ├── lib/
│   │   └── utils.js     # Utility functions
│   ├── App.jsx          # Main app component
│   ├── main.jsx         # App entry point
│   └── index.css        # Global styles
├── server/
│   └── index.js         # Express server
├── package.json
├── vite.config.js
└── README.md
```

## Features in Detail

### Authentication
- Secure password hashing with bcryptjs
- JWT-based authentication
- Protected routes for authenticated users
- Automatic token verification

### Poll Creation
- Dynamic option management (add/remove options)
- Validation for minimum requirements
- Support for 2-10 options per poll
- Real-time form validation

### Voting System
- One vote per user per poll enforcement
- Real-time result updates
- Visual feedback for voted options
- Vote tracking and history

### UI/UX
- Responsive design for all screen sizes
- Loading states and error handling
- Smooth animations and transitions
- Accessible form controls
- Modern card-based layout

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.
