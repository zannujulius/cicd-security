import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../../config/env.js';
import { HttpError } from '../../middleware/error.js';
import * as User from './auth.model.js';
import { loginSchema, registerSchema } from './auth.validation.js';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: config.cookieSecure,
  maxAge: 60 * 60 * 1000,
};

function startSession(res, user) {
  const token = jwt.sign({ email: user.email }, config.jwtSecret, {
    subject: String(user.id),
    expiresIn: config.jwtExpiresIn,
  });
  res.cookie(config.cookieName, token, cookieOptions);
}

const publicUser = ({ id, email, name }) => ({ id, email, name });

export async function register(req, res) {
  const { email, name, password } = registerSchema.parse(req.body);
  if (await User.findByEmail(email)) throw new HttpError(409, 'Email already registered');
  const user = await User.create({ email, name, passwordHash: await bcrypt.hash(password, 10) });
  startSession(res, user);
  res.status(201).json({ user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findByEmail(email);
  // same error for unknown email / wrong password to avoid user enumeration
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new HttpError(401, 'Invalid email or password');
  }
  startSession(res, user);
  res.json({ user: publicUser(user) });
}

export function logout(req, res) {
  res.clearCookie(config.cookieName, { ...cookieOptions, maxAge: undefined });
  res.status(204).end();
}

export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(401, 'User no longer exists');
  res.json({ user });
}
