import { Mission, User, UserMission, CompletionResult, AssignmentSummary } from '../../shared/types';
export declare class HttpError extends Error {
    statusCode: number;
    constructor(statusCode: number, message: string);
}
export declare function selectMissionsForUser(user: User, catalog: Mission[]): Mission[];
export declare function assignDailyMissions(): Promise<AssignmentSummary>;
export declare function getDailyMissions(userId: string): Promise<UserMission[]>;
export declare function completeMission(userId: string, missionId: string): Promise<CompletionResult>;
//# sourceMappingURL=missionService.d.ts.map