import { AuthenticatedEvent, LambdaResponse } from '../middleware/auth';
interface DailyMissionsEvent extends AuthenticatedEvent {
    httpMethod: string;
    path: string;
}
export declare const getDailyMissionsFunction: (event: DailyMissionsEvent) => Promise<LambdaResponse>;
interface CompleteMissionEvent extends AuthenticatedEvent {
    httpMethod: string;
    path: string;
    pathParameters?: Record<string, string | undefined>;
}
export declare const completeMissionFunction: (event: CompleteMissionEvent) => Promise<LambdaResponse>;
export declare const getAllMissionsFunction: (event: AuthenticatedEvent) => Promise<LambdaResponse>;
interface SelectMissionsEvent extends AuthenticatedEvent {
    body?: string | null;
}
export declare const selectMissionsFunction: (event: SelectMissionsEvent) => Promise<LambdaResponse>;
export {};
//# sourceMappingURL=missions.d.ts.map