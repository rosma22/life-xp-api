"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpError = void 0;
exports.getAllMissions = getAllMissions;
exports.saveMissionsForUser = saveMissionsForUser;
exports.selectMissionsForUser = selectMissionsForUser;
exports.assignDailyMissions = assignDailyMissions;
exports.getDailyMissions = getDailyMissions;
exports.completeMission = completeMission;
const uuid_1 = require("uuid");
const dateUtils_1 = require("../shared/dateUtils");
const progressService_1 = require("../progress/progressService");
const missionRepository_1 = require("../db/missionRepository");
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
// getAllMissions — GET /missions
// ---------------------------------------------------------------------------
async function getAllMissions() {
    return (0, missionRepository_1.getActiveMissions)();
}
// ---------------------------------------------------------------------------
// saveMissionsForUser — POST /missions/select
// Assigns a specific list of missionIds to the authenticated user for today.
// Skips any already assigned. Returns the created UserMissions.
// ---------------------------------------------------------------------------
async function saveMissionsForUser(userId, missionIds) {
    if (!missionIds || missionIds.length === 0) {
        throw new HttpError(400, 'missionIds array is required and cannot be empty');
    }
    const today = (0, dateUtils_1.toDateString)(new Date());
    const created = [];
    for (const missionId of missionIds) {
        const mission = await (0, missionRepository_1.findMissionById)(missionId);
        if (!mission) {
            throw new HttpError(404, `Mission not found: ${missionId}`);
        }
        // Skip if already assigned today
        const existing = await (0, missionRepository_1.findUserMission)(userId, missionId);
        if (existing)
            continue;
        const now = new Date();
        const um = {
            id: (0, uuid_1.v4)(),
            userId,
            missionId,
            status: 'pending',
            assignedAt: now.toISOString(),
            expiresAt: (0, dateUtils_1.endOfDayUTC)(now).toISOString(),
        };
        await (0, missionRepository_1.createUserMission)(um);
        created.push({ ...um, mission });
    }
    return created;
}
// ---------------------------------------------------------------------------
// selectMissionsForUser — Requirements: 2.2, 9.4
// ---------------------------------------------------------------------------
function selectMissionsForUser(user, catalog) {
    const difficulties = ['easy', 'medium', 'hard'];
    const selected = [];
    for (const difficulty of difficulties) {
        const available = catalog.filter(m => m.isActive && m.difficulty === difficulty);
        if (available.length === 0) {
            console.warn(`[MissionService] No active missions for difficulty "${difficulty}" (userId: ${user.id})`);
            continue;
        }
        const pick = available[Math.floor(Math.random() * available.length)];
        selected.push(pick);
    }
    return selected;
}
// ---------------------------------------------------------------------------
// assignDailyMissions — Requirements: 2.1, 2.2, 2.3, 2.4, 2.5
// ---------------------------------------------------------------------------
async function assignDailyMissions() {
    const users = await (0, missionRepository_1.getAllActiveUsers)();
    const catalog = await (0, missionRepository_1.getActiveMissions)();
    const today = (0, dateUtils_1.toDateString)(new Date());
    let totalAssigned = 0;
    const errors = [];
    for (const user of users) {
        try {
            const alreadyAssigned = await (0, missionRepository_1.hasAssignmentsToday)(user.id, today);
            if (alreadyAssigned)
                continue;
            const missions = selectMissionsForUser(user, catalog);
            for (const mission of missions) {
                const now = new Date();
                await (0, missionRepository_1.createUserMission)({
                    id: (0, uuid_1.v4)(),
                    userId: user.id,
                    missionId: mission.id,
                    status: 'pending',
                    assignedAt: now.toISOString(),
                    expiresAt: (0, dateUtils_1.endOfDayUTC)(now).toISOString(),
                });
                totalAssigned++;
            }
        }
        catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            console.error(`[MissionService] Error assigning to user ${user.id}: ${message}`);
            errors.push({ userId: user.id, error: message });
        }
    }
    return { totalUsers: users.length, totalAssigned, errors };
}
// ---------------------------------------------------------------------------
// getDailyMissions — Requirement: 3.1
// Returns all missions assigned to the user regardless of date.
// ---------------------------------------------------------------------------
async function getDailyMissions(userId) {
    return (0, missionRepository_1.getUserMissions)(userId);
}
// ---------------------------------------------------------------------------
// completeMission — Requirements: 3.2–3.6, 8.3, 10.1
// ---------------------------------------------------------------------------
async function completeMission(userId, userMissionId) {
    if (!userId || !userMissionId) {
        throw new HttpError(400, 'userId and userMissionId are required');
    }
    const userMission = await (0, missionRepository_1.findUserMissionById)(userMissionId);
    if (!userMission) {
        throw new HttpError(404, 'Mission not found');
    }
    if (userMission.userId !== userId) {
        throw new HttpError(403, 'Forbidden');
    }
    if (userMission.status === 'completed') {
        throw new HttpError(409, 'Mission already completed');
    }
    const mission = await (0, missionRepository_1.findMissionById)(userMission.missionId);
    if (!mission) {
        throw new HttpError(404, 'Mission not found');
    }
    const now = new Date();
    await (0, missionRepository_1.completeMissionRow)(userMission.id, now);
    const progressResult = await (0, progressService_1.awardXP)(userId, mission.xpReward);
    const streakResult = await (0, progressService_1.updateStreak)(userId);
    return {
        missionId: userMission.missionId,
        xpGained: progressResult.xpGained,
        newTotalXP: progressResult.newTotalXP,
        newLevel: progressResult.newLevel,
        leveledUp: progressResult.leveledUp,
        streak: streakResult.currentStreak,
    };
}
//# sourceMappingURL=missionService.js.map