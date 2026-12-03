import { Router } from 'express';
import bcrypt from 'bcrypt';
import User from '../../models/User.js';
import { signToken } from '../../utils/auth.js';


const router = Router();


// POST /api/users/register
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  const user = await User.create({ username, email, password });

  const token = signToken(user);

  res.status(201).json({ token, user });
});

// POST /api/users/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return res.status(401).json({ message: 'Incorrect email or password' });
  }

  const isCorrectPassword = await bcrypt.compare(password, user.password);

  if (!isCorrectPassword) {
    return res.status(401).json({ message: 'Incorrect email or password' });
  }

  const token = signToken(user);

  res.json({ message: 'Login successful', token, user });
});

export default router;