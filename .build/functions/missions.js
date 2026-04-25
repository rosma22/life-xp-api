"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.selectMissionsFunction = exports.getAllMissionsFunction = exports.completeMissionFunction = exports.getDailyMissionsFunction = void 0;
const missionService_1 = require("../missions/missionService");
const auth_1 = require("../middleware/auth");
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function jsonResponse(statusCode, body) {
    return {
        statusCode,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    };
}
function handleError(err) {
    if (err instanceof missionService_1.HttpError) {
        return jsonResponse(err.statusCode, { error: err.message });
    }
    // Requirement 10.3 — never expose internal details on unexpected errors
    console.error('[missions] Unexpected error:', err);
    return jsonResponse(500, { error: 'Internal server error' });
}
async function getDailyMissionsHandler(_event, context) {
    try {
        const missions = await (0, missionService_1.getDailyMissions)(context.userId);
        return jsonResponse(200, missions);
    }
    catch (err) {
        return handleError(err);
    }
}
exports.getDailyMissionsFunction = (0, auth_1.requireAuth)(getDailyMissionsHandler);
async function completeMissionHandler(event, context) {
    try {
        let missionId;
        try {
            const body = event.body ? JSON.parse(event.body) : {};
            missionId = body.userMissionId;
        }
        catch {
            return jsonResponse(400, { error: 'Invalid JSON body' });
        }
        if (!missionId) {
            return jsonResponse(400, { error: 'userMissionId is required' });
        }
        const result = await (0, missionService_1.completeMission)(context.userId, missionId);
        return jsonResponse(200, result);
    }
    catch (err) {
        return handleError(err);
    }
}
exports.completeMissionFunction = (0, auth_1.requireAuth)(completeMissionHandler);
// ---------------------------------------------------------------------------
// GET /missions
// ---------------------------------------------------------------------------
async function getAllMissionsHandler(_event, _context) {
    try {
        const missions = await (0, missionService_1.getAllMissions)();
        return jsonResponse(200, missions);
    }
    catch (err) {
        return handleError(err);
    }
}
exports.getAllMissionsFunction = (0, auth_1.requireAuth)(getAllMissionsHandler);
async function selectMissionsHandler(event, context) {
    try {
        let missionIds;
        try {
            const body = event.body ? JSON.parse(event.body) : {};
            missionIds = body.missionIds;
        }
        catch {
            return jsonResponse(400, { error: 'Invalid JSON body' });
        }
        if (!Array.isArray(missionIds)) {
            return jsonResponse(400, { error: 'missionIds must be an array of strings' });
        }
        const result = await (0, missionService_1.saveMissionsForUser)(context.userId, missionIds);
        return jsonResponse(201, result);
    }
    catch (err) {
        return handleError(err);
    }
}
exports.selectMissionsFunction = (0, auth_1.requireAuth)(selectMissionsHandler);
//# sourceMappingURL=missions.js.map