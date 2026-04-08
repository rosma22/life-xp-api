"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.progressStore = void 0;
exports.awardXP = awardXP;
exports.updateStreak = updateStreak;
exports.getUserProgress = getUserProgress;
const calculateLevel_1 = require("./calculateLevel");
const dateUtils_1 = require("../../shared/dateUtils");
// In-memory store — exported so tests can reset it
exports.progressStore = new Map();
function getOrInitProgress(userId) {
    if (!exports.progressStore.has(userId)) {
        exports.progressStore.set(userId, {
            userId,
            totalXP: 0,
            currentLevel: 1,
            xpToNextLevel: 100, // level 2 threshold = 2*(2-1)/2*100 = 100
            streak: 0,
            lastActivityDate: new Date(0).toISOString(),
            updatedAt: new Date().toISOString(),
        });
    }
    return exports.progressStore.get(userId);
}
function computeXpToNextLevel(currentLevel, totalXP) {
    const nextLevel = currentLevel + 1;
    const nextLevelThreshold = (nextLevel * (nextLevel - 1)) / 2 * 100;
    return nextLevelThreshold - totalXP;
}
/**
 * Awards XP to a user and recalculates their level.
 * Requirement: 4.1, 4.2, 4.3, 4.4, 4.5
 */
function awardXP(userId, xpAmount) {
    const progress = getOrInitProgress(userId);
    const previousLevel = progress.currentLevel;
    const newTotalXP = progress.totalXP + xpAmount;
    const newLevel = (0, calculateLevel_1.calculateLevel)(newTotalXP);
    const xpToNextLevel = computeXpToNextLevel(newLevel, newTotalXP);
    const updated = {
        ...progress,
        totalXP: newTotalXP,
        currentLevel: newLevel,
        xpToNextLevel,
        updatedAt: new Date().toISOString(),
    };
    exports.progressStore.set(userId, updated);
    return {
        xpGained: xpAmount,
        newTotalXP,
        previousLevel,
        newLevel,
        leveledUp: newLevel > previousLevel,
        xpToNextLevel,
    };
}
/**
 * Updates the streak for a user based on their last activity date.
 * Requirement: 6.1, 6.2, 6.3, 6.4, 6.5
 */
function updateStreak(userId) {
    const progress = getOrInitProgress(userId);
    const now = new Date();
    const today = (0, dateUtils_1.toDateString)(now);
    const lastActivity = (0, dateUtils_1.toDateString)(new Date(progress.lastActivityDate));
    if (lastActivity === today) {
        return { currentStreak: progress.streak, increased: false };
    }
    const yesterday = (0, dateUtils_1.toDateString)((0, dateUtils_1.subtractDays)(now, 1));
    const newStreak = lastActivity === yesterday ? progress.streak + 1 : 1;
    // ASSERT newStreak >= 1
    if (newStreak < 1)
        throw new Error('Streak invariant violated: newStreak < 1');
    const updated = {
        ...progress,
        streak: newStreak,
        lastActivityDate: now.toISOString(),
        updatedAt: now.toISOString(),
    };
    exports.progressStore.set(userId, updated);
    return { currentStreak: newStreak, increased: true };
}
/**
 * Returns the current progress for a user, initializing if not present.
 * Requirement: 4.4, 7.1
 */
function getUserProgress(userId) {
    return getOrInitProgress(userId);
}
//# sourceMappingURL=progressService.js.map