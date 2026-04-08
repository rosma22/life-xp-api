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
export declare function calculateLevel(totalXP: number): number;
//# sourceMappingURL=calculateLevel.d.ts.map