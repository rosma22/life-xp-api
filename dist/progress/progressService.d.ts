import { UserProgress, ProgressResult, StreakResult } from '../../shared/types';
export declare function awardXP(userId: string, xpAmount: number): Promise<ProgressResult>;
export declare function updateStreak(userId: string): Promise<StreakResult>;
export declare function getUserProgress(userId: string): Promise<UserProgress>;
//# sourceMappingURL=progressService.d.ts.map