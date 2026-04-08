import { Mission, User, UserMission, CompletionResult, AssignmentSummary } from '../../shared/types';
export declare const missionCatalogStore: Map<string, Mission>;
export declare const userMissionStore: Map<string, UserMission>;
export declare const activeUsersStore: User[];
/**
 * Selects exactly 1 mission per difficulty (easy, medium, hard) from the catalog.
 * Logs a warning if no missions are available for a given difficulty.
 */
export declare function selectMissionsForUser(user: User, catalog: Mission[]): Mission[];
/**
 * Assigns daily missions to all active users.
 * Idempotent: skips users who already have missions assigned today.
 * Errors for individual users are captured without stopping the batch.
 */
export declare function assignDailyMissions(): Promise<AssignmentSummary>;
/**
 * Returns all UserMissions assigned to the given user for today (UTC).
 */
export declare function getDailyMissions(userId: string): UserMission[];
export declare class HttpError extends Error {
    statusCode: number;
    constructor(statusCode: number, message: string);
}
/**
 * Marks a mission as completed for a user, awards XP, and updates the streak.
 *
 * Throws HttpError with appropriate status codes:
 *   400 — userId or missionId is null/empty
 *   404 — mission not found in catalog, or not assigned to user
 *   409 — mission already completed
 *   410 — mission expired
 */
export declare function completeMission(userId: string, missionId: string): CompletionResult;
//# sourceMappingURL=missionService.d.ts.map