"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getActiveMissions = getActiveMissions;
exports.findMissionById = findMissionById;
exports.getDailyUserMissions = getDailyUserMissions;
exports.findUserMissionById = findUserMissionById;
exports.findUserMission = findUserMission;
exports.createUserMission = createUserMission;
exports.completeMissionRow = completeMissionRow;
exports.getUserMissions = getUserMissions;
exports.hasAssignmentsToday = hasAssignmentsToday;
exports.getAllActiveUsers = getAllActiveUsers;
const connection_1 = __importDefault(require("./connection"));
// ---------------------------------------------------------------------------
// Mappers
// ---------------------------------------------------------------------------
function toMission(row) {
    return {
        id: row.id,
        title: row.title,
        description: row.description ?? '',
        category: row.category,
        difficulty: row.difficulty,
        xpReward: row.xp_reward,
        estimatedMinutes: row.estimated_minutes ?? 0,
        isActive: row.is_active === 1,
        createdAt: row.created_at.toISOString(),
    };
}
function toUserMission(row) {
    const mission = {
        id: row.m_id,
        title: row.m_title,
        description: row.m_description ?? '',
        category: row.m_category,
        difficulty: row.m_difficulty,
        xpReward: row.m_xp_reward,
        estimatedMinutes: row.m_estimated_minutes ?? 0,
        isActive: row.m_is_active === 1,
        createdAt: row.m_created_at.toISOString(),
    };
    return {
        id: row.id,
        userId: row.user_id,
        missionId: row.mission_id,
        mission,
        status: row.status,
        assignedAt: row.assigned_at.toISOString(),
        completedAt: row.completed_at?.toISOString(),
        expiresAt: row.expires_at.toISOString(),
    };
}
// ---------------------------------------------------------------------------
// Mission catalog
// ---------------------------------------------------------------------------
async function getActiveMissions() {
    const [rows] = await connection_1.default.query('SELECT * FROM missions WHERE is_active = 1');
    return rows.map(toMission);
}
async function findMissionById(id) {
    const [rows] = await connection_1.default.query('SELECT * FROM missions WHERE id = ? LIMIT 1', [id]);
    return rows.length ? toMission(rows[0]) : null;
}
// ---------------------------------------------------------------------------
// User missions
// ---------------------------------------------------------------------------
const USER_MISSION_JOIN = `
  SELECT
    um.*,
    m.id               AS m_id,
    m.title            AS m_title,
    m.description      AS m_description,
    m.category         AS m_category,
    m.difficulty       AS m_difficulty,
    m.xp_reward        AS m_xp_reward,
    m.estimated_minutes AS m_estimated_minutes,
    m.is_active        AS m_is_active,
    m.created_at       AS m_created_at
  FROM user_missions um
  JOIN missions m ON m.id = um.mission_id
`;
async function getDailyUserMissions(userId, today) {
    const [rows] = await connection_1.default.query(`${USER_MISSION_JOIN}
     WHERE um.user_id = ? AND DATE(um.expires_at) = ?`, [userId, today]);
    return rows.map(toUserMission);
}
async function findUserMissionById(id) {
    const [rows] = await connection_1.default.query(`${USER_MISSION_JOIN} WHERE um.id = ? LIMIT 1`, [id]);
    return rows.length ? toUserMission(rows[0]) : null;
}
async function findUserMission(userId, missionId) {
    const [rows] = await connection_1.default.query(`${USER_MISSION_JOIN}
     WHERE um.user_id = ? AND um.mission_id = ?
     ORDER BY um.assigned_at DESC LIMIT 1`, [userId, missionId]);
    return rows.length ? toUserMission(rows[0]) : null;
}
async function createUserMission(um) {
    await connection_1.default.query(`INSERT IGNORE INTO user_missions
       (id, user_id, mission_id, status, assigned_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)`, [
        um.id,
        um.userId,
        um.missionId,
        um.status,
        new Date(um.assignedAt),
        new Date(um.expiresAt),
    ]);
}
async function completeMissionRow(id, completedAt) {
    await connection_1.default.query(`UPDATE user_missions SET status = 'completed', completed_at = ? WHERE id = ?`, [completedAt, id]);
}
async function getUserMissions(userId) {
    const [rows] = await connection_1.default.query(`${USER_MISSION_JOIN} WHERE um.user_id = ?`, [userId]);
    return rows.map(toUserMission);
}
async function hasAssignmentsToday(userId, today) {
    const [rows] = await connection_1.default.query(`SELECT 1 FROM user_missions WHERE user_id = ? AND DATE(expires_at) = ? LIMIT 1`, [userId, today]);
    return rows.length > 0;
}
// ---------------------------------------------------------------------------
// Active users
// ---------------------------------------------------------------------------
async function getAllActiveUsers() {
    const [rows] = await connection_1.default.query('SELECT * FROM users');
    return rows.map(r => ({
        id: r.id,
        email: r.email,
        username: r.username,
        passwordHash: r.password_hash,
        createdAt: r.created_at instanceof Date
            ? r.created_at.toISOString()
            : String(r.created_at),
    }));
}
//# sourceMappingURL=missionRepository.js.map