import { UserProgress, ProgressResult, StreakResult } from '../shared/types'
import { calculateLevel } from './calculateLevel'
import { toDateString, subtractDays } from '../shared/dateUtils'
import {
  findProgress,
  createProgress,
  updateProgress,
} from '../db/progressRepository'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function computeXpToNextLevel(currentLevel: number, totalXP: number): number {
  const nextLevel = currentLevel + 1
  const nextLevelThreshold = (nextLevel * (nextLevel - 1)) / 2 * 100
  return nextLevelThreshold - totalXP
}

async function getOrInitProgress(userId: string): Promise<UserProgress> {
  const existing = await findProgress(userId)
  if (existing) return existing

  const now = new Date()
  const initial: UserProgress = {
    userId,
    totalXP:          0,
    currentLevel:     1,
    xpToNextLevel:    100,
    streak:           0,
    lastActivityDate: new Date(0).toISOString(),
    updatedAt:        now.toISOString(),
  }
  await createProgress(initial)
  return initial
}

// ---------------------------------------------------------------------------
// awardXP — Requirements: 4.1, 4.2, 4.3, 4.4, 4.5
// ---------------------------------------------------------------------------

export async function awardXP(userId: string, xpAmount: number): Promise<ProgressResult> {
  const progress = await getOrInitProgress(userId)

  const previousLevel = progress.currentLevel
  const newTotalXP    = progress.totalXP + xpAmount
  const newLevel      = calculateLevel(newTotalXP)
  const xpToNextLevel = computeXpToNextLevel(newLevel, newTotalXP)

  const updated: UserProgress = {
    ...progress,
    totalXP:      newTotalXP,
    currentLevel: newLevel,
    xpToNextLevel,
    updatedAt:    new Date().toISOString(),
  }

  await updateProgress(updated)

  return {
    xpGained:      xpAmount,
    newTotalXP,
    previousLevel,
    newLevel,
    leveledUp:     newLevel > previousLevel,
    xpToNextLevel,
  }
}

// ---------------------------------------------------------------------------
// updateStreak — Requirements: 6.1, 6.2, 6.3, 6.4, 6.5
// ---------------------------------------------------------------------------

export async function updateStreak(userId: string): Promise<StreakResult> {
  const progress = await getOrInitProgress(userId)
  const now       = new Date()
  const today     = toDateString(now)
  const lastActivity = toDateString(new Date(progress.lastActivityDate))

  if (lastActivity === today) {
    return { currentStreak: progress.streak, increased: false }
  }

  const yesterday = toDateString(subtractDays(now, 1))
  const newStreak = lastActivity === yesterday ? progress.streak + 1 : 1

  const updated: UserProgress = {
    ...progress,
    streak:           newStreak,
    lastActivityDate: now.toISOString(),
    updatedAt:        now.toISOString(),
  }

  await updateProgress(updated)
  return { currentStreak: newStreak, increased: true }
}

// ---------------------------------------------------------------------------
// getUserProgress — Requirements: 4.4, 7.1
// ---------------------------------------------------------------------------

export async function getUserProgress(userId: string): Promise<UserProgress> {
  return getOrInitProgress(userId)
}
