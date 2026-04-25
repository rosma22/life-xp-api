import {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  changePassword,
  HttpError,
} from '../users/userService'
import { getUserProgress } from '../progress/progressService'
import { requireAuth, AuthenticatedEvent, HandlerContext, LambdaResponse } from '../middleware/auth'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function jsonResponse(statusCode: number, body: unknown): LambdaResponse {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}

function parseBody(body: string | null | undefined): Record<string, unknown> {
  try {
    return body ? (JSON.parse(body) as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

function handleError(err: unknown): LambdaResponse {
  if (err instanceof HttpError) {
    return jsonResponse(err.statusCode, { error: err.message })
  }
  console.error('[users] Unexpected error:', err)
  return jsonResponse(500, { error: 'Internal server error' })
}

// ---------------------------------------------------------------------------
// POST /auth/register
// Requirements: 1.1, 1.2
// ---------------------------------------------------------------------------

interface PublicEvent {
  httpMethod: string
  path: string
  body?: string | null
  headers?: Record<string, string | undefined>
}

export async function registerHandler(event: PublicEvent): Promise<LambdaResponse> {
  try {
    const body = parseBody(event.body)
    const { email, username, password } = body as {
      email?: string
      username?: string
      password?: string
    }

    if (!email || !username || !password) {
      return jsonResponse(400, { error: 'email, username and password are required' })
    }

    const result = await registerUser({ email, username, password })
    return jsonResponse(201, result)
  } catch (err) {
    return handleError(err)
  }
}

// ---------------------------------------------------------------------------
// POST /auth/login
// Requirements: 1.3, 1.4
// ---------------------------------------------------------------------------

export async function loginHandler(event: PublicEvent): Promise<LambdaResponse> {
  try {
    const body = parseBody(event.body)
    const { email, password } = body as { email?: string; password?: string }

    if (!email || !password) {
      return jsonResponse(400, { error: 'email and password are required' })
    }

    const result = await loginUser({ email, password })
    return jsonResponse(200, result)
  } catch (err) {
    return handleError(err)
  }
}

// ---------------------------------------------------------------------------
// GET /users/profile
// Requirements: 7.1, 7.2 — userId from JWT only, never from body
// ---------------------------------------------------------------------------

async function getProfileHandler(
  _event: AuthenticatedEvent,
  context: HandlerContext
): Promise<LambdaResponse> {
  try {
    const profile = await getUserProfile(context.userId)
    return jsonResponse(200, profile)
  } catch (err) {
    return handleError(err)
  }
}

export const getProfileFunction = requireAuth(getProfileHandler)

// ---------------------------------------------------------------------------
// PATCH /users/profile
// Requirements: 7.3 — userId from JWT only, never from body
// ---------------------------------------------------------------------------

interface PatchProfileEvent extends AuthenticatedEvent {
  body?: string | null
}

async function updateProfileHandler(
  event: PatchProfileEvent,
  context: HandlerContext
): Promise<LambdaResponse> {
  try {
    const body = parseBody(event.body)
    const { id: _id, passwordHash: _hash, ...safeData } = body as Record<string, unknown>
    const updated = await updateUserProfile(context.userId, safeData)
    return jsonResponse(200, updated)
  } catch (err) {
    return handleError(err)
  }
}

export const updateProfileFunction = requireAuth(updateProfileHandler)

// ---------------------------------------------------------------------------
// GET /users/progress
// ---------------------------------------------------------------------------

async function getProgressHandler(
  _event: AuthenticatedEvent,
  context: HandlerContext
): Promise<LambdaResponse> {
  try {
    const progress = await getUserProgress(context.userId)
    return jsonResponse(200, progress)
  } catch (err) {
    return handleError(err)
  }
}

export const getProgressFunction = requireAuth(getProgressHandler)

// ---------------------------------------------------------------------------
// PATCH /users/password
// ---------------------------------------------------------------------------

interface ChangePasswordEvent extends AuthenticatedEvent {
  body?: string | null
}

async function changePasswordHandler(
  event: ChangePasswordEvent,
  context: HandlerContext
): Promise<LambdaResponse> {
  try {
    const body = parseBody(event.body)
    const { currentPassword, newPassword } = body as {
      currentPassword?: string
      newPassword?: string
    }

    if (!currentPassword || !newPassword) {
      return jsonResponse(400, { error: 'currentPassword and newPassword are required' })
    }

    if (newPassword.length < 8) {
      return jsonResponse(400, { error: 'newPassword must be at least 8 characters' })
    }

    await changePassword(context.userId, currentPassword, newPassword)
    return jsonResponse(200, { message: 'Password updated successfully' })
  } catch (err) {
    return handleError(err)
  }
}

export const changePasswordFunction = requireAuth(changePasswordHandler)
