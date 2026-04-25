import { v4 as uuidv4 } from 'uuid'
import { Mission, User, UserMission, CompletionResult, AssignmentSummary, Difficulty } from '../shared/types'
import { toDateString, toLocalDateString, endOfDayUTC } from '../shared/dateUtils'
import { awardXP, updateStreak } from '../progress/progressService'
import {
  getActiveMissions,
  findMissionById,
  getDailyUserMissions,
  getUserMissions,
  findUserMission,
  findUserMissionById,
  createUserMission,
  completeMissionRow,
  hasAssignmentsToday,
  getAllActiveUsers,
} from '../db/missionRepository'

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
// getAllMissions — GET /missions
// ---------------------------------------------------------------------------

export async function getAllMissions(): Promise<Mission[]> {
  return getActiveMissions()
}

// ---------------------------------------------------------------------------
// saveMissionsForUser — POST /missions/select
// Assigns a specific list of missionIds to the authenticated user for today.
// Skips any already assigned. Returns the created UserMissions.
// ---------------------------------------------------------------------------

export async function saveMissionsForUser(
  userId: string,
  missionIds: string[]
): Promise<UserMission[]> {
  if (!missionIds || missionIds.length === 0) {
    throw new HttpError(400, 'missionIds array is required and cannot be empty')
  }

  const today = toDateString(new Date())
  const created: UserMission[] = []

  for (const missionId of missionIds) {
    const mission = await findMissionById(missionId)
    if (!mission) {
      throw new HttpError(404, `Mission not found: ${missionId}`)
    }

    // Skip if already assigned today
    const existing = await findUserMission(userId, missionId)
    if (existing) continue

    const now = new Date()
    const um = {
      id:         uuidv4(),
      userId,
      missionId,
      status:     'pending' as const,
      assignedAt: now.toISOString(),
      expiresAt:  endOfDayUTC(now).toISOString(),
    }
    await createUserMission(um)

    created.push({ ...um, mission })
  }

  return created
}

// ---------------------------------------------------------------------------
// selectMissionsForUser — Requirements: 2.2, 9.4
// ---------------------------------------------------------------------------

export function selectMissionsForUser(user: User, catalog: Mission[]): Mission[] {
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard']
  const selected: Mission[] = []

  for (const difficulty of difficulties) {
    const available = catalog.filter(m => m.isActive && m.difficulty === difficulty)

    if (available.length === 0) {
      console.warn(
        `[MissionService] No active missions for difficulty "${difficulty}" (userId: ${user.id})`
      )
      continue
    }

    const pick = available[Math.floor(Math.random() * available.length)]
    selected.push(pick)
  }

  return selected
}

// ---------------------------------------------------------------------------
// assignDailyMissions — Requirements: 2.1, 2.2, 2.3, 2.4, 2.5
// ---------------------------------------------------------------------------

export async function assignDailyMissions(): Promise<AssignmentSummary> {
  const users   = await getAllActiveUsers()
  const catalog = await getActiveMissions()
  const today   = toDateString(new Date())
  let totalAssigned = 0
  const errors: Array<{ userId: string; error: string }> = []

  for (const user of users) {
    try {
      const alreadyAssigned = await hasAssignmentsToday(user.id, today)
      if (alreadyAssigned) continue

      const missions = selectMissionsForUser(user, catalog)

      for (const mission of missions) {
        const now = new Date()
        await createUserMission({
          id:        uuidv4(),
          userId:    user.id,
          missionId: mission.id,
          status:    'pending',
          assignedAt: now.toISOString(),
          expiresAt:  endOfDayUTC(now).toISOString(),
        })
        totalAssigned++
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      console.error(`[MissionService] Error assigning to user ${user.id}: ${message}`)
      errors.push({ userId: user.id, error: message })
    }
  }

  return { totalUsers: users.length, totalAssigned, errors }
}

// ---------------------------------------------------------------------------
// getDailyMissions — Requirement: 3.1
// Returns all missions assigned to the user regardless of date.
// ---------------------------------------------------------------------------

export async function getDailyMissions(userId: string): Promise<UserMission[]> {
  return getUserMissions(userId)
}

// ---------------------------------------------------------------------------
// completeMission — Requirements: 3.2–3.6, 8.3, 10.1
// ---------------------------------------------------------------------------

export async function completeMission(userId: string, userMissionId: string): Promise<CompletionResult> {
  if (!userId || !userMissionId) {
    throw new HttpError(400, 'userId and userMissionId are required')
  }

  const userMission = await findUserMissionById(userMissionId)
  if (!userMission) {
    throw new HttpError(404, 'Mission not found')
  }

  if (userMission.userId !== userId) {
    throw new HttpError(403, 'Forbidden')
  }

  if (userMission.status === 'completed') {
    throw new HttpError(409, 'Mission already completed')
  }

  const mission = await findMissionById(userMission.missionId)
  if (!mission) {
    throw new HttpError(404, 'Mission not found')
  }

  const now = new Date()
  await completeMissionRow(userMission.id, now)

  const progressResult = await awardXP(userId, mission.xpReward)
  const streakResult   = await updateStreak(userId)

  return {
    missionId:  userMission.missionId,
    xpGained:   progressResult.xpGained,
    newTotalXP: progressResult.newTotalXP,
    newLevel:   progressResult.newLevel,
    leveledUp:  progressResult.leveledUp,
    streak:     streakResult.currentStreak,
  }
}
