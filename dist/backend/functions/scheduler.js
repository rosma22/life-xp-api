"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.schedulerHandler = schedulerHandler;
const missionService_1 = require("../missions/missionService");
// ---------------------------------------------------------------------------
// Cron handler: Daily mission assignment
// Requirements: 2.1, 10.4
// ---------------------------------------------------------------------------
/**
 * Serverless cron handler that triggers the daily mission assignment.
 *
 * - Logs the full error on complete failure so the run can be re-triggered
 *   manually (idempotent — re-running the same day skips already-assigned users).
 * - Returns a structured result so the scheduler platform can inspect success/failure.
 */
async function schedulerHandler() {
    try {
        const summary = await (0, missionService_1.assignDailyMissions)();
        const hasErrors = summary.errors.length > 0;
        if (hasErrors) {
            console.warn(`[Scheduler] Assignment completed with ${summary.errors.length} error(s):`, JSON.stringify(summary.errors));
        }
        console.info(`[Scheduler] Daily missions assigned — users: ${summary.totalUsers}, missions: ${summary.totalAssigned}, errors: ${summary.errors.length}`);
        return {
            statusCode: 200,
            body: JSON.stringify(summary),
        };
    }
    catch (err) {
        // Requirement 10.4 — log the full failure so a manual re-run is possible
        console.error('[Scheduler] assignDailyMissions failed completely:', err);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Scheduler failed — safe to re-run (idempotent)' }),
        };
    }
}
//# sourceMappingURL=scheduler.js.map