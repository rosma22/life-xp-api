"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpError = exports.activeUsersStore = exports.userMissionStore = exports.missionCatalogStore = void 0;
exports.selectMissionsForUser = selectMissionsForUser;
exports.assignDailyMissions = assignDailyMissions;
exports.getDailyMissions = getDailyMissions;
exports.completeMission = completeMission;
const dateUtils_1 = require("../../shared/dateUtils");
const progressService_1 = require("../progress/progressService");
// In-memory stores — exported so tests can reset them
exports.missionCatalogStore = new Map();
exports.userMissionStore = new Map();
exports.activeUsersStore = [];
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function generateId() {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
// ---------------------------------------------------------------------------
// 6.1 selectMissionsForUser
// Requirement: 2.2, 9.4
// ---------------------------------------------------------------------------
/**
 * Selects exactly 1 mission per difficulty (easy, medium, hard) from the catalog.
 * Logs a warning if no missions are available for a given difficulty.
 */
function selectMissionsForUser(user, catalog) {
    const difficulties = ['easy', 'medium', 'hard'];
    const selected = [];
    for (const difficulty of difficulties) {
        const available = catalog.filter(m => m.isActive && m.difficulty === difficulty);
        if (available.length === 0) {
            console.warn(`[MissionService] No active missions found for difficulty "${difficulty}" (userId: ${user.id})`);
            continue;
        }
        // Pick a random mission from the available ones for this difficulty
        const pick = available[Math.floor(Math.random() * available.length)];
        selected.push(pick);
    }
    return selected;
}
// ---------------------------------------------------------------------------
// 6.3 assignDailyMissions
// Requirement: 2.1, 2.2, 2.3, 2.4, 2.5
// ---------------------------------------------------------------------------
/**
 * Assigns daily missions to all active users.
 * Idempotent: skips users who already have missions assigned today.
 * Errors for individual users are captured without stopping the batch.
 */
async function assignDailyMissions() {
    const users = [...exports.activeUsersStore];
    const catalog = [...exports.missionCatalogStore.values()];
    const today = (0, dateUtils_1.toDateString)(new Date());
    let totalAssigned = 0;
    const errors = [];
    for (const user of users) {
        try {
            // Idempotency check: skip if user already has missions today
            const alreadyAssigned = [...exports.userMissionStore.values()].some(um => um.userId === user.id && (0, dateUtils_1.toDateString)(new Date(um.assignedAt)) === today);
            if (alreadyAssigned) {
                continue;
            }
            const missions = selectMissionsForUser(user, catalog);
            for (const mission of missions) {
                const now = new Date();
                const userMission = {
                    id: generateId(),
                    userId: user.id,
                    missionId: mission.id,
                    mission,
                    status: 'pending',
                    assignedAt: now.toISOString(),
                    expiresAt: (0, dateUtils_1.endOfDayUTC)(now).toISOString(),
                };
                exports.userMissionStore.set(userMission.id, userMission);
                totalAssigned++;
            }
        }
        catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            console.error(`[MissionService] Error assigning missions to user ${user.id}: ${message}`);
            errors.push({ userId: user.id, error: message });
        }
    }
    return { totalUsers: users.length, totalAssigned, errors };
}
// ---------------------------------------------------------------------------
// 6.5 getDailyMissions
// Requirement: 3.1
// ---------------------------------------------------------------------------
/**
 * Returns all UserMissions assigned to the given user for today (UTC).
 */
function getDailyMissions(userId) {
    const today = (0, dateUtils_1.toDateString)(new Date());
    return [...exports.userMissionStore.values()].filter(um => um.userId === userId && (0, dateUtils_1.toDateString)(new Date(um.assignedAt)) === today);
}
// ---------------------------------------------------------------------------
// Custom HTTP errors
// ---------------------------------------------------------------------------
class HttpError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        this.name = 'HttpError';
    }
}
exports.HttpError = HttpError;
// ---------------------------------------------------------------------------
// 6.6 completeMission
// Requirement: 3.2, 3.3, 3.4, 3.5, 3.6, 8.3, 10.1
// ---------------------------------------------------------------------------
/**
 * Marks a mission as completed for a user, awards XP, and updates the streak.
 *
 * Throws HttpError with appropriate status codes:
 *   400 — userId or missionId is null/empty
 *   404 — mission not found in catalog, or not assigned to user
 *   409 — mission already completed
 *   410 — mission expired
 */
function completeMission(userId, missionId) {
    // Validate inputs (HTTP 400)
    if (!userId || !missionId) {
        throw new HttpError(400, 'userId and missionId are required');
    }
    // Verify mission exists in catalog (HTTP 404)
    const mission = exports.missionCatalogStore.get(missionId);
    if (!mission) {
        throw new HttpError(404, 'Mission not found');
    }
    // Verify mission is assigned to this user (HTTP 404)
    const userMission = [...exports.userMissionStore.values()].find(um => um.userId === userId && um.missionId === missionId);
    if (!userMission) {
        throw new HttpError(404, 'Mission not assigned to user');
    }
    // Verify not already completed (HTTP 409)
    if (userMission.status === 'completed') {
        throw new HttpError(409, 'Mission already completed');
    }
    // Verify not expired (HTTP 410)
    if (new Date() > new Date(userMission.expiresAt)) {
        throw new HttpError(410, 'Mission expired');
    }
    // Mark as completed
    const now = new Date();
    const updated = {
        ...userMission,
        status: 'completed',
        completedAt: now.toISOString(),
    };
    exports.userMissionStore.set(userMission.id, updated);
    // Award XP and update streak
    const progressResult = (0, progressService_1.awardXP)(userId, mission.xpReward);
    const streakResult = (0, progressService_1.updateStreak)(userId);
    return {
        missionId,
        xpGained: progressResult.xpGained,
        newTotalXP: progressResult.newTotalXP,
        newLevel: progressResult.newLevel,
        leveledUp: progressResult.leveledUp,
        streak: streakResult.currentStreak,
    };
}
//# sourceMappingURL=missionService.js.map