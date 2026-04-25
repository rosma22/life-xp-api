import { Mission, UserMission, User } from '../shared/types';
export declare function getActiveMissions(): Promise<Mission[]>;
export declare function findMissionById(id: string): Promise<Mission | null>;
export declare function getDailyUserMissions(userId: string, today: string): Promise<UserMission[]>;
export declare function findUserMissionById(id: string): Promise<UserMission | null>;
export declare function findUserMission(userId: string, missionId: string): Promise<UserMission | null>;
export declare function createUserMission(um: Omit<UserMission, 'mission'>): Promise<void>;
export declare function completeMissionRow(id: string, completedAt: Date): Promise<void>;
export declare function getUserMissions(userId: string): Promise<UserMission[]>;
export declare function hasAssignmentsToday(userId: string, today: string): Promise<boolean>;
export declare function getAllActiveUsers(): Promise<User[]>;
//# sourceMappingURL=missionRepository.d.ts.map