import * as bcrypt from 'bcryptjs'
import * as jwt from 'jsonwebtoken'
import { v4 as uuidv4 } from 'uuid'
import { User, UserMission, UserProfile } from '../shared/types'
import {
  findUserByEmail,
  findUserById,
  createUser,
  updateUsername,
  updateDescription,
  updatePassword,
} from '../db/userRepository'
import { getUserMissions } from '../db/missionRepository'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RegisterInput {
  email: string
  username: string
  password: string
}

export interface Credentials {
  email: string
  password: string
}

export interface AuthResult {
  user: UserProfile
  token: string
  missions: UserMission[]
}

// ---------------------------------------------------------------------------
// Custom HTTP errors
// ---------------------------------------------------------------------------

export class HttpError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message)
    this.name = 'HttpError'
  }
}

// ---------------------------------------------------------------------------
// In-memory store (used in tests; production uses DB repositories)
// ---------------------------------------------------------------------------

export const userStore = new Map<string, User>()

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-in-production'
const BCRYPT_ROUNDS = 10

function signToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' })
}

function buildProfileFromUser(user: User): UserProfile {
  return {
    id:          user.id,
    username:    user.username,
    description: user.description,
    level:       1,
    totalXP:     0,
    streak:      0,
  }
}

// ---------------------------------------------------------------------------
// registerUser — Requirements: 1.1, 1.2, 1.5, 8.4
// ---------------------------------------------------------------------------

export async function registerUser(data: RegisterInput): Promise<AuthResult> {
  const { email, username, password } = data

  const existing = await findUserByEmail(email)
  if (existing) {
    throw new HttpError(409, 'Email already registered')
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
  const user = await createUser({
    id: uuidv4(),
    email,
    username,
    passwordHash,
  })

  const token   = signToken(user.id)
  const profile = buildProfileFromUser(user)
  return { user: profile, token, missions: [] }
}

// ---------------------------------------------------------------------------
// loginUser — Requirements: 1.3, 1.4
// ---------------------------------------------------------------------------

export async function loginUser(credentials: Credentials): Promise<AuthResult> {
  const { email, password } = credentials

  const user = await findUserByEmail(email)
  if (!user) {
    throw new HttpError(401, 'Invalid credentials')
  }

  const match = await bcrypt.compare(password, user.passwordHash)
  if (!match) {
    throw new HttpError(401, 'Invalid credentials')
  }

  const token    = signToken(user.id)
  const profile  = buildProfileFromUser(user)
  const missions = await getUserMissions(user.id)
  return { user: profile, token, missions }
}

// ---------------------------------------------------------------------------
// getUserProfile — Requirements: 7.1, 7.2, 8.4
// ---------------------------------------------------------------------------

export async function getUserProfile(userId: string): Promise<UserProfile> {
  const user = await findUserById(userId)
  if (!user) {
    throw new HttpError(404, 'User not found')
  }
  return buildProfileFromUser(user)
}

// ---------------------------------------------------------------------------
// changePassword — PATCH /users/password
// ---------------------------------------------------------------------------

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = await findUserById(userId)
  if (!user) throw new HttpError(404, 'User not found')

  const match = await bcrypt.compare(currentPassword, user.passwordHash)
  if (!match) throw new HttpError(401, 'Current password is incorrect')

  const hash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS)
  await updatePassword(userId, hash)
}

export async function updateUserProfile(
  userId: string,
  data: Partial<UserProfile>
): Promise<UserProfile> {
  const user = await findUserById(userId)
  if (!user) {
    throw new HttpError(404, 'User not found')
  }

  if (data.username) {
    await updateUsername(userId, data.username)
    user.username = data.username
  }

  if (data.description !== undefined) {
    await updateDescription(userId, data.description)
    user.description = data.description
  }

  return buildProfileFromUser(user)
}
