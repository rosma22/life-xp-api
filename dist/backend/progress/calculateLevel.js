"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateLevel = calculateLevel;
/**
 * Calculates the user level based on total accumulated XP.
 *
 * Progression curve: level n requires n*(n-1)/2 * 100 XP
 *   Level 1:   0 XP
 *   Level 2: 100 XP
 *   Level 3: 300 XP
 *   Level n: n*(n-1)/2 * 100 XP
 *
 * @param totalXP - Total accumulated XP (must be >= 0)
 * @returns Integer level >= 1
 */
function calculateLevel(totalXP) {
    let level = 1;
    let xpThreshold = 0;
    while (xpThreshold + level * 100 <= totalXP) {
        xpThreshold += level * 100;
        level++;
    }
    return level;
}
//# sourceMappingURL=calculateLevel.js.map