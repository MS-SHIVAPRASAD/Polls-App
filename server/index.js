import pollRoutes from "./routes/pollRoutes.js";


import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
dotenv.config();
console.log("ENV URI:", process.env.MONGODB_URI);


const app = express()
const PORT = process.env.PORT || 5000
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// Middleware
app.use(cors())
app.use(express.json())
app.use("/api/polls", pollRoutes);

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("MongoDB error:", err));

/*
const db = mongoose.connection
db.on('error', console.error.bind(console, 'MongoDB connection error:'))
db.once('open', () => {
  console.log('Connected to MongoDB')
})
*/
// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
}, { timestamps: true })

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password)
}

const User = mongoose.model('User', userSchema)

/*// Poll Schema
const pollSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{
    text: { type: String, required: true },
    votes: { type: Number, default: 0 }
  }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  voters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true })

const Poll = mongoose.model('Poll', pollSchema)*/
/*
// Vote Schema (to track individual votes)
const voteSchema = new mongoose.Schema({
  poll: { type: mongoose.Schema.Types.ObjectId, ref: 'Poll', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  optionIndex: { type: Number, required: true },
  votedAt: { type: Date, default: Date.now }
})

const Vote = mongoose.model('Vote', voteSchema)
*/
// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ message: 'Access token required' })
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' })
    }
    req.user = user
    next()
  })
}

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body

    // Check if user already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' })
    }

    // Create new user
    const user = new User({ name, email, password })
    await user.save()

    // Generate JWT token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' })

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: { id: user._id, name: user.name, email: user.email }
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body

    // Find user
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' })
    }

    // Check password
    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' })
    }

    // Generate JWT token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' })

    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, name: user.name, email: user.email }
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

app.get('/api/auth/verify', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password')
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    res.json({ user: { id: user._id, name: user.name, email: user.email } })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// Poll Routes
app.get('/api/polls', async (req, res) => {
  try {
    const polls = await Poll.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
    res.json(polls)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

app.get('/api/polls/:id', async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id)
      .populate('createdBy', 'name email')
    
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' })
    }
    
    res.json(poll)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

app.post('/api/polls', authenticateToken, async (req, res) => {
  try {
    const { question, options } = req.body

    if (!question || !options || options.length < 2) {
      return res.status(400).json({ message: 'Question and at least 2 options are required' })
    }

    const poll = new Poll({
      question,
      options: options.map(text => ({ text, votes: 0 })),
      createdBy: req.user.userId
    })

    await poll.save()
    await poll.populate('createdBy', 'name email')

    res.status(201).json(poll)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

app.get('/api/polls/:id/vote-status', authenticateToken, async (req, res) => {
  try {
    const pollId = req.params.id
    const userId = req.user.userId

    const vote = await Vote.findOne({ poll: pollId, user: userId })
    
    if (vote) {
      const poll = await Poll.findById(pollId)
      const votedOption = poll.options[vote.optionIndex]._id
      res.json({ hasVoted: true, votedOption })
    } else {
      res.json({ hasVoted: false })
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

app.post('/api/polls/:id/vote', authenticateToken, async (req, res) => {
  try {
    const pollId = req.params.id
    const { optionId } = req.body
    const userId = req.user.userId

    // Check if user has already voted
    const existingVote = await Vote.findOne({ poll: pollId, user: userId })
    if (existingVote) {
      return res.status(400).json({ message: 'You have already voted on this poll' })
    }

    const poll = await Poll.findById(pollId)
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' })
    }

    // Find the option index
    const optionIndex = poll.options.findIndex(option => option._id.toString() === optionId)
    if (optionIndex === -1) {
      return res.status(400).json({ message: 'Invalid option' })
    }

    // Update vote count
    poll.options[optionIndex].votes += 1
    poll.voters.push(userId)

    // Save vote record
    const vote = new Vote({
      poll: pollId,
      user: userId,
      optionIndex
    })

    await Promise.all([
      poll.save(),
      vote.save()
    ])

    res.json({ message: 'Vote recorded successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
