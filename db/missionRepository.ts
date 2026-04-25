import mysql from 'mysql2/promise'
import pool from './connection'
import { Mission, UserMission, MissionStatus, User } from '../shared/types'

// ---------------------------------------------------------------------------
// Row shapes
// ---------------------------------------------------------------------------

interface MissionRow {
  id:                string
  title:             string
  description:       string | null
  category:          string
  difficulty:        string
  xp_reward:         number
  estimated_minutes: number | null
  is_active:         number
  created_at:        Date
}

interface UserMissionRow {
  id:           string
  user_id:      string
  mission_id:   string
  status:       string
  assigned_at:  Date
  completed_at: Date | null
  expires_at:   Date
  // joined mission fields
  m_id:                string
  m_title:             string
  m_description:       string | null
  m_category:          string
  m_difficulty:        string
  m_xp_reward:         number
  m_estimated_minutes: number | null
  m_is_active:         number
  m_created_at:        Date
}

interface UserRow {
  id: string
}

// ---------------------------------------------------------------------------
// Mappers
// ---------------------------------------------------------------------------

function toMission(row: MissionRow): Mission {
  return {
    id:               row.id,
    title:            row.title,
    description:      row.description ?? '',
    category:         row.category as Mission['category'],
    difficulty:       row.difficulty as Mission['difficulty'],
    xpReward:         row.xp_reward,
    estimatedMinutes: row.estimated_minutes ?? 0,
    isActive:         row.is_active === 1,
    createdAt:        row.created_at.toISOString(),
  }
}

function toUserMission(row: UserMissionRow): UserMission {
  const mission: Mission = {
    id:               row.m_id,
    title:            row.m_title,
    description:      row.m_description ?? '',
    category:         row.m_category as Mission['category'],
    difficulty:       row.m_difficulty as Mission['difficulty'],
    xpReward:         row.m_xp_reward,
    estimatedMinutes: row.m_estimated_minutes ?? 0,
    isActive:         row.m_is_active === 1,
    createdAt:        row.m_created_at.toISOString(),
  }
  return {
    id:          row.id,
    userId:      row.user_id,
    missionId:   row.mission_id,
    mission,
    status:      row.status as MissionStatus,
    assignedAt:  row.assigned_at.toISOString(),
    completedAt: row.completed_at?.toISOString(),
    expiresAt:   row.expires_at.toISOString(),
  }
}

// ---------------------------------------------------------------------------
// Mission catalog
// ---------------------------------------------------------------------------

export async function getActiveMissions(): Promise<Mission[]> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM missions WHERE is_active = 1'
  )
  return (rows as MissionRow[]).map(toMission)
}

export async function findMissionById(id: string): Promise<Mission | null> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM missions WHERE id = ? LIMIT 1',
    [id]
  )
  return rows.length ? toMission(rows[0] as MissionRow) : null
}

// ---------------------------------------------------------------------------
// User missions
// ---------------------------------------------------------------------------

const USER_MISSION_JOIN = `
  SELECT
    um.*,
    m.id               AS m_id,
    m.title            AS m_title,
    m.description      AS m_description,
    m.category         AS m_category,
    m.difficulty       AS m_difficulty,
    m.xp_reward        AS m_xp_reward,
    m.estimated_minutes AS m_estimated_minutes,
    m.is_active        AS m_is_active,
    m.created_at       AS m_created_at
  FROM user_missions um
  JOIN missions m ON m.id = um.mission_id
`

export async function getDailyUserMissions(userId: string, today: string): Promise<UserMission[]> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `${USER_MISSION_JOIN}
     WHERE um.user_id = ? AND DATE(um.expires_at) = ?`,
    [userId, today]
  )
  return (rows as UserMissionRow[]).map(toUserMission)
}

export async function findUserMissionById(id: string): Promise<UserMission | null> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `${USER_MISSION_JOIN} WHERE um.id = ? LIMIT 1`,
    [id]
  )
  return rows.length ? toUserMission(rows[0] as UserMissionRow) : null
}

export async function findUserMission(userId: string, missionId: string): Promise<UserMission | null> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `${USER_MISSION_JOIN}
     WHERE um.user_id = ? AND um.mission_id = ?
     ORDER BY um.assigned_at DESC LIMIT 1`,
    [userId, missionId]
  )
  return rows.length ? toUserMission(rows[0] as UserMissionRow) : null
}

export async function createUserMission(um: Omit<UserMission, 'mission'>): Promise<void> {
  await pool.query(
    `INSERT IGNORE INTO user_missions
       (id, user_id, mission_id, status, assigned_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      um.id,
      um.userId,
      um.missionId,
      um.status,
      new Date(um.assignedAt),
      new Date(um.expiresAt),
    ]
  )
}

export async function completeMissionRow(id: string, completedAt: Date): Promise<void> {
  await pool.query(
    `UPDATE user_missions SET status = 'completed', completed_at = ? WHERE id = ?`,
    [completedAt, id]
  )
}

export async function getUserMissions(userId: string): Promise<UserMission[]> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `${USER_MISSION_JOIN} WHERE um.user_id = ?`,
    [userId]
  )
  return (rows as UserMissionRow[]).map(toUserMission)
}

export async function hasAssignmentsToday(userId: string, today: string): Promise<boolean> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT 1 FROM user_missions WHERE user_id = ? AND DATE(expires_at) = ? LIMIT 1`,
    [userId, today]
  )
  return (rows as unknown[]).length > 0
}

// ---------------------------------------------------------------------------
// Active users
// ---------------------------------------------------------------------------

export async function getAllActiveUsers(): Promise<User[]> {
  const [rows] = await pool.query<mysql.RowDataPacket[]>('SELECT * FROM users')
  return (rows as UserRow[]).map(r => ({
    id:           r.id,
    email:        (r as any).email,
    username:     (r as any).username,
    passwordHash: (r as any).password_hash,
    createdAt:    (r as any).created_at instanceof Date
      ? (r as any).created_at.toISOString()
      : String((r as any).created_at),
  }))
}
