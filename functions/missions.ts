import { getDailyMissions, completeMission, getAllMissions, saveMissionsForUser, HttpError } from '../missions/missionService'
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

function handleError(err: unknown): LambdaResponse {
  if (err instanceof HttpError) {
    return jsonResponse(err.statusCode, { error: err.message })
  }
  // Requirement 10.3 — never expose internal details on unexpected errors
  console.error('[missions] Unexpected error:', err)
  return jsonResponse(500, { error: 'Internal server error' })
}

// ---------------------------------------------------------------------------
// GET /missions/daily
// Requirements: 3.1, 8.1
// ---------------------------------------------------------------------------

interface DailyMissionsEvent extends AuthenticatedEvent {
  httpMethod: string
  path: string
}

async function getDailyMissionsHandler(
  _event: DailyMissionsEvent,
  context: HandlerContext
): Promise<LambdaResponse> {
  try {
    const missions = await getDailyMissions(context.userId)
    return jsonResponse(200, missions)
  } catch (err) {
    return handleError(err)
  }
}

export const getDailyMissionsFunction = requireAuth(getDailyMissionsHandler)

// ---------------------------------------------------------------------------
// POST /missions/{id}/complete
// Requirements: 3.2, 8.1, 10.1, 10.2, 10.3
// ---------------------------------------------------------------------------

interface CompleteMissionEvent extends AuthenticatedEvent {
  httpMethod: string
  path: string
  body?: string | null
}

async function completeMissionHandler(
  event: CompleteMissionEvent,
  context: HandlerContext
): Promise<LambdaResponse> {
  try {
    let missionId: string | undefined
    try {
      const body = event.body ? JSON.parse(event.body) : {}
      missionId = body.userMissionId
    } catch {
      return jsonResponse(400, { error: 'Invalid JSON body' })
    }

    if (!missionId) {
      return jsonResponse(400, { error: 'userMissionId is required' })
    }

    const result = await completeMission(context.userId, missionId)
    return jsonResponse(200, result)
  } catch (err) {
    return handleError(err)
  }
}

export const completeMissionFunction = requireAuth(completeMissionHandler)

// ---------------------------------------------------------------------------
// GET /missions
// ---------------------------------------------------------------------------

async function getAllMissionsHandler(
  _event: AuthenticatedEvent,
  _context: HandlerContext
): Promise<LambdaResponse> {
  try {
    const missions = await getAllMissions()
    return jsonResponse(200, missions)
  } catch (err) {
    return handleError(err)
  }
}

export const getAllMissionsFunction = requireAuth(getAllMissionsHandler)

// ---------------------------------------------------------------------------
// POST /missions/select
// Body: { missionIds: string[] }
// ---------------------------------------------------------------------------

interface SelectMissionsEvent extends AuthenticatedEvent {
  body?: string | null
}

async function selectMissionsHandler(
  event: SelectMissionsEvent,
  context: HandlerContext
): Promise<LambdaResponse> {
  try {
    let missionIds: string[]
    try {
      const body = event.body ? JSON.parse(event.body) : {}
      missionIds = body.missionIds
    } catch {
      return jsonResponse(400, { error: 'Invalid JSON body' })
    }

    if (!Array.isArray(missionIds)) {
      return jsonResponse(400, { error: 'missionIds must be an array of strings' })
    }

    const result = await saveMissionsForUser(context.userId, missionIds)
    return jsonResponse(201, result)
  } catch (err) {
    return handleError(err)
  }
}

export const selectMissionsFunction = requireAuth(selectMissionsHandler)
