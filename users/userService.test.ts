import * as jwt from 'jsonwebtoken'
import {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  userStore,
  HttpError,
} from './userService'

// Reset store before each test
beforeEach(() => {
  userStore.clear()
})

// ---------------------------------------------------------------------------
// registerUser
// ---------------------------------------------------------------------------

describe('registerUser', () => {
  it('creates a user and returns a valid JWT (Req 1.1)', async () => {
    const result = await registerUser({ email: 'a@test.com', username: 'alice', password: 'pass123' })

    expect(result.token).toBeTruthy()
    const decoded = jwt.decode(result.token) as { userId: string }
    expect(decoded.userId).toBeTruthy()
  })

  it('returns a UserProfile without passwordHash (Req 1.5, 8.4)', async () => {
    const result = await registerUser({ email: 'a@test.com', username: 'alice', password: 'pass123' })

    expect(result.user).not.toHaveProperty('passwordHash')
    expect(result.user.username).toBe('alice')
  })

  it('stores a hashed password, never plain text (Req 1.5)', async () => {
    await registerUser({ email: 'a@test.com', username: 'alice', password: 'pass123' })

    const stored = [...userStore.values()][0]
    expect(stored.passwordHash).not.toBe('pass123')
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$/)  // bcrypt hash prefix
  })

  it('throws HTTP 409 when email already exists (Req 1.2)', async () => {
    await registerUser({ email: 'dup@test.com', username: 'alice', password: 'pass123' })

    await expect(
      registerUser({ email: 'dup@test.com', username: 'bob', password: 'other' })
    ).rejects.toMatchObject({ statusCode: 409 })
  })

  it('409 error is an HttpError instance', async () => {
    await registerUser({ email: 'dup@test.com', username: 'alice', password: 'pass123' })

    const err = await registerUser({ email: 'dup@test.com', username: 'bob', password: 'other' })
      .catch(e => e)
    expect(err).toBeInstanceOf(HttpError)
  })
})

// ---------------------------------------------------------------------------
// loginUser
// ---------------------------------------------------------------------------

describe('loginUser', () => {
  beforeEach(async () => {
    await registerUser({ email: 'user@test.com', username: 'testuser', password: 'secret' })
  })

  it('returns a valid JWT for correct credentials (Req 1.3)', async () => {
    const result = await loginUser({ email: 'user@test.com', password: 'secret' })

    expect(result.token).toBeTruthy()
    const decoded = jwt.decode(result.token) as { userId: string }
    expect(decoded.userId).toBeTruthy()
  })

  it('returned profile does not contain passwordHash (Req 8.4)', async () => {
    const result = await loginUser({ email: 'user@test.com', password: 'secret' })

    expect(result.user).not.toHaveProperty('passwordHash')
  })

  it('throws HTTP 401 for wrong password (Req 1.4)', async () => {
    await expect(
      loginUser({ email: 'user@test.com', password: 'wrong' })
    ).rejects.toMatchObject({ statusCode: 401 })
  })

  it('throws HTTP 401 for unknown email (Req 1.4)', async () => {
    await expect(
      loginUser({ email: 'nobody@test.com', password: 'secret' })
    ).rejects.toMatchObject({ statusCode: 401 })
  })
})

// ---------------------------------------------------------------------------
// getUserProfile
// ---------------------------------------------------------------------------

describe('getUserProfile', () => {
  it('returns UserProfile without passwordHash (Req 7.1, 8.4)', async () => {
    const { user } = await registerUser({ email: 'p@test.com', username: 'profuser', password: 'pw' })

    const profile = getUserProfile(user.id)

    expect(profile.id).toBe(user.id)
    expect(profile.username).toBe('profuser')
    expect(profile).not.toHaveProperty('passwordHash')
  })

  it('throws HTTP 404 for unknown userId', () => {
    expect(() => getUserProfile('nonexistent')).toThrow(HttpError)
    expect(() => getUserProfile('nonexistent')).toThrow(expect.objectContaining({ statusCode: 404 }))
  })
})

// ---------------------------------------------------------------------------
// updateUserProfile
// ---------------------------------------------------------------------------

describe('updateUserProfile', () => {
  it('updates username and returns updated profile (Req 7.3)', async () => {
    const { user } = await registerUser({ email: 'u@test.com', username: 'oldname', password: 'pw' })

    const updated = updateUserProfile(user.id, { username: 'newname' })

    expect(updated.username).toBe('newname')
    expect(updated).not.toHaveProperty('passwordHash')
  })

  it('persists the update in the store', async () => {
    const { user } = await registerUser({ email: 'u@test.com', username: 'oldname', password: 'pw' })

    updateUserProfile(user.id, { username: 'newname' })

    const stored = userStore.get(user.id)
    expect(stored?.username).toBe('newname')
  })

  it('throws HTTP 404 for unknown userId', () => {
    expect(() => updateUserProfile('ghost', { username: 'x' })).toThrow(
      expect.objectContaining({ statusCode: 404 })
    )
  })

  it('userId comes from the service argument, not from data body (Req 7.2)', async () => {
    const { user } = await registerUser({ email: 'u@test.com', username: 'original', password: 'pw' })

    // Passing an id in data should NOT change the stored user id
    const updated = updateUserProfile(user.id, { id: 'hacked-id', username: 'changed' } as Partial<import('./userService').AuthResult['user']>)

    expect(updated.id).toBe(user.id)
  })
})
