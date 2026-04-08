"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.awardXP = awardXP;
exports.updateStreak = updateStreak;
exports.getUserProgress = getUserProgress;
const calculateLevel_1 = require("./calculateLevel");
const dateUtils_1 = require("../../shared/dateUtils");
const progressRepository_1 = require("../db/progressRepository");
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function computeXpToNextLevel(currentLevel, totalXP) {
    const nextLevel = currentLevel + 1;
    const nextLevelThreshold = (nextLevel * (nextLevel - 1)) / 2 * 100;
    return nextLevelThreshold - totalXP;
}
async function getOrInitProgress(userId) {
    const existing = await (0, progressRepository_1.findProgress)(userId);
    if (existing)
        return existing;
    const now = new Date();
    const initial = {
        userId,
        totalXP: 0,
        currentLevel: 1,
        xpToNextLevel: 100,
        streak: 0,
        lastActivityDate: new Date(0).toISOString(),
        updatedAt: now.toISOString(),
    };
    await (0, progressRepository_1.createProgress)(initial);
    return initial;
}
// ---------------------------------------------------------------------------
// awardXP — Requirements: 4.1, 4.2, 4.3, 4.4, 4.5
// ---------------------------------------------------------------------------
async function awardXP(userId, xpAmount) {
    const progress = await getOrInitProgress(userId);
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
    await (0, progressRepository_1.updateProgress)(updated);
    return {
        xpGained: xpAmount,
        newTotalXP,
        previousLevel,
        newLevel,
        leveledUp: newLevel > previousLevel,
        xpToNextLevel,
    };
}
// ---------------------------------------------------------------------------
// updateStreak — Requirements: 6.1, 6.2, 6.3, 6.4, 6.5
// ---------------------------------------------------------------------------
async function updateStreak(userId) {
    const progress = await getOrInitProgress(userId);
    const now = new Date();
    const today = (0, dateUtils_1.toDateString)(now);
    const lastActivity = (0, dateUtils_1.toDateString)(new Date(progress.lastActivityDate));
    if (lastActivity === today) {
        return { currentStreak: progress.streak, increased: false };
    }
    const yesterday = (0, dateUtils_1.toDateString)((0, dateUtils_1.subtractDays)(now, 1));
    const newStreak = lastActivity === yesterday ? progress.streak + 1 : 1;
    const updated = {
        ...progress,
        streak: newStreak,
        lastActivityDate: now.toISOString(),
        updatedAt: now.toISOString(),
    };
    await (0, progressRepository_1.updateProgress)(updated);
    return { currentStreak: newStreak, increased: true };
}
// ---------------------------------------------------------------------------
// getUserProgress — Requirements: 4.4, 7.1
// ---------------------------------------------------------------------------
async function getUserProgress(userId) {
    return getOrInitProgress(userId);
}
//# sourceMappingURL=progressService.js.map