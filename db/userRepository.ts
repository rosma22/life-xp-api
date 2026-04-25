import pool from './connection'
import { User } from '../shared/types'

// Row shape returned by MySQL
interface UserRow {
  id: string
  email: string
  username: string
  password_hash: string
  description: string | null
  avatar_url: string | null
  created_at: Date
}

function toUser(row: UserRow): User {
  return {
    id:           row.id,
    email:        row.email,
    username:     row.username,
    passwordHash: row.password_hash,
    description:  row.description ?? undefined,
    createdAt:    row.created_at.toISOString(),
  }
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM users WHERE email = ? LIMIT 1',
    [email]
  )
  return rows.length ? toUser(rows[0] as UserRow) : null
}

export async function findUserById(id: string): Promise<User | null> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM users WHERE id = ? LIMIT 1',
    [id]
  )
  return rows.length ? toUser(rows[0] as UserRow) : null
}

export async function createUser(user: Omit<User, 'createdAt'>): Promise<User> {
  const now = new Date()
  await pool.query(
    `INSERT INTO users (id, email, username, password_hash, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [user.id, user.email, user.username, user.passwordHash, now]
  )
  return { ...user, createdAt: now.toISOString() }
}

export async function updateUsername(id: string, username: string): Promise<void> {
  await pool.query('UPDATE users SET username = ? WHERE id = ?', [username, id])
}

export async function updateDescription(id: string, description: string): Promise<void> {
  await pool.query('UPDATE users SET description = ? WHERE id = ?', [description, id])
}

export async function updatePassword(id: string, passwordHash: string): Promise<void> {
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id])
}

// Need mysql import for RowDataPacket type
import mysql from 'mysql2/promise'
