import mysql from 'mysql2/promise'
import pool from './connection'
import { UserProgress } from '../shared/types'

interface ProgressRow {
  user_id:            string
  total_xp:           number
  current_level:      number
  xp_to_next_level:   number
  streak:             number
  last_activity_date: Date | null
  updated_at:         Date
}

function toUserProgress(row: ProgressRow): UserProgress {
  return {
    userId:           row.user_id,
    totalXP:          row.total_xp,
    currentLevel:     row.current_level,
    xpToNextLevel:    row.xp_to_next_level,
    streak:           row.streak,
    lastActivityDate: row.last_activity_date
      ? row.last_activity_date.toISOString()
      : new Date(0).toISOString(),
    updatedAt:        row.updated_at.toISOString(),
  }
}

export async function findProgress(userId: string): Promise<UserProgress | null> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM user_progress WHERE user_id = ? LIMIT 1',
    [userId]
  )
  return rows.length ? toUserProgress(rows[0] as ProgressRow) : null
}

export async function createProgress(progress: UserProgress): Promise<void> {
  await pool.query(
    `INSERT INTO user_progress
       (user_id, total_xp, current_level, xp_to_next_level, streak, last_activity_date, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      progress.userId,
      progress.totalXP,
      progress.currentLevel,
      progress.xpToNextLevel,
      progress.streak,
      progress.lastActivityDate ? new Date(progress.lastActivityDate) : null,
      new Date(progress.updatedAt),
    ]
  )
}

export async function updateProgress(progress: UserProgress): Promise<void> {
  await pool.query(
    `UPDATE user_progress SET
       total_xp = ?, current_level = ?, xp_to_next_level = ?,
       streak = ?, last_activity_date = ?, updated_at = ?
     WHERE user_id = ?`,
    [
      progress.totalXP,
      progress.currentLevel,
      progress.xpToNextLevel,
      progress.streak,
      progress.lastActivityDate ? new Date(progress.lastActivityDate) : null,
      new Date(progress.updatedAt),
      progress.userId,
    ]
  )
}
