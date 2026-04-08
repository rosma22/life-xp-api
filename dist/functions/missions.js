"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.completeMissionFunction = exports.getDailyMissionsFunction = void 0;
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
        const missionId = event.pathParameters?.id;
        // Requirement 10.1 — HTTP 400 for missing missionId
        if (!missionId) {
            return jsonResponse(400, { error: 'missionId is required' });
        }
        const result = await (0, missionService_1.completeMission)(context.userId, missionId);
        return jsonResponse(200, result);
    }
    catch (err) {
        return handleError(err);
    }
}
exports.completeMissionFunction = (0, auth_1.requireAuth)(completeMissionHandler);
//# sourceMappingURL=missions.js.map