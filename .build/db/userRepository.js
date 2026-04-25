"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.findUserByEmail = findUserByEmail;
exports.findUserById = findUserById;
exports.createUser = createUser;
exports.updateUsername = updateUsername;
exports.updateDescription = updateDescription;
exports.updatePassword = updatePassword;
const connection_1 = __importDefault(require("./connection"));
function toUser(row) {
    return {
        id: row.id,
        email: row.email,
        username: row.username,
        passwordHash: row.password_hash,
        description: row.description ?? undefined,
        createdAt: row.created_at.toISOString(),
    };
}
async function findUserByEmail(email) {
    const [rows] = await connection_1.default.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    return rows.length ? toUser(rows[0]) : null;
}
async function findUserById(id) {
    const [rows] = await connection_1.default.query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    return rows.length ? toUser(rows[0]) : null;
}
async function createUser(user) {
    const now = new Date();
    await connection_1.default.query(`INSERT INTO users (id, email, username, password_hash, created_at)
     VALUES (?, ?, ?, ?, ?)`, [user.id, user.email, user.username, user.passwordHash, now]);
    return { ...user, createdAt: now.toISOString() };
}
async function updateUsername(id, username) {
    await connection_1.default.query('UPDATE users SET username = ? WHERE id = ?', [username, id]);
}
async function updateDescription(id, description) {
    await connection_1.default.query('UPDATE users SET description = ? WHERE id = ?', [description, id]);
}
async function updatePassword(id, passwordHash) {
    await connection_1.default.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);
}
//# sourceMappingURL=userRepository.js.map