"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.findProgress = findProgress;
exports.createProgress = createProgress;
exports.updateProgress = updateProgress;
const connection_1 = __importDefault(require("./connection"));
function toUserProgress(row) {
    return {
        userId: row.user_id,
        totalXP: row.total_xp,
        currentLevel: row.current_level,
        xpToNextLevel: row.xp_to_next_level,
        streak: row.streak,
        lastActivityDate: row.last_activity_date
            ? row.last_activity_date.toISOString()
            : new Date(0).toISOString(),
        updatedAt: row.updated_at.toISOString(),
    };
}
async function findProgress(userId) {
    const [rows] = await connection_1.default.query('SELECT * FROM user_progress WHERE user_id = ? LIMIT 1', [userId]);
    return rows.length ? toUserProgress(rows[0]) : null;
}
async function createProgress(progress) {
    await connection_1.default.query(`INSERT INTO user_progress
       (user_id, total_xp, current_level, xp_to_next_level, streak, last_activity_date, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`, [
        progress.userId,
        progress.totalXP,
        progress.currentLevel,
        progress.xpToNextLevel,
        progress.streak,
        progress.lastActivityDate ? new Date(progress.lastActivityDate) : null,
        new Date(progress.updatedAt),
    ]);
}
async function updateProgress(progress) {
    await connection_1.default.query(`UPDATE user_progress SET
       total_xp = ?, current_level = ?, xp_to_next_level = ?,
       streak = ?, last_activity_date = ?, updated_at = ?
     WHERE user_id = ?`, [
        progress.totalXP,
        progress.currentLevel,
        progress.xpToNextLevel,
        progress.streak,
        progress.lastActivityDate ? new Date(progress.lastActivityDate) : null,
        new Date(progress.updatedAt),
        progress.userId,
    ]);
}
//# sourceMappingURL=progressRepository.js.map