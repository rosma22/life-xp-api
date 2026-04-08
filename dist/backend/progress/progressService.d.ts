import { UserProgress, ProgressResult, StreakResult } from '../../shared/types';
export declare const progressStore: Map<string, UserProgress>;
/**
 * Awards XP to a user and recalculates their level.
 * Requirement: 4.1, 4.2, 4.3, 4.4, 4.5
 */
export declare function awardXP(userId: string, xpAmount: number): ProgressResult;
/**
 * Updates the streak for a user based on their last activity date.
 * Requirement: 6.1, 6.2, 6.3, 6.4, 6.5
 */
export declare function updateStreak(userId: string): StreakResult;
/**
 * Returns the current progress for a user, initializing if not present.
 * Requirement: 4.4, 7.1
 */
export declare function getUserProgress(userId: string): UserProgress;
//# sourceMappingURL=progressService.d.ts.map