"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.changePasswordFunction = exports.getProgressFunction = exports.updateProfileFunction = exports.getProfileFunction = void 0;
exports.registerHandler = registerHandler;
exports.loginHandler = loginHandler;
const userService_1 = require("../users/userService");
const progressService_1 = require("../progress/progressService");
const auth_1 = require("../middleware/auth");
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function jsonResponse(statusCode, body) {
    return {
        statusCode,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    };
}
function parseBody(body) {
    try {
        return body ? JSON.parse(body) : {};
    }
    catch {
        return {};
    }
}
function handleError(err) {
    if (err instanceof userService_1.HttpError) {
        return jsonResponse(err.statusCode, { error: err.message });
    }
    console.error('[users] Unexpected error:', err);
    return jsonResponse(500, { error: 'Internal server error' });
}
async function registerHandler(event) {
    try {
        const body = parseBody(event.body);
        const { email, username, password } = body;
        if (!email || !username || !password) {
            return jsonResponse(400, { error: 'email, username and password are required' });
        }
        const result = await (0, userService_1.registerUser)({ email, username, password });
        return jsonResponse(201, result);
    }
    catch (err) {
        return handleError(err);
    }
}
// ---------------------------------------------------------------------------
// POST /auth/login
// Requirements: 1.3, 1.4
// ---------------------------------------------------------------------------
async function loginHandler(event) {
    try {
        const body = parseBody(event.body);
        const { email, password } = body;
        if (!email || !password) {
            return jsonResponse(400, { error: 'email and password are required' });
        }
        const result = await (0, userService_1.loginUser)({ email, password });
        return jsonResponse(200, result);
    }
    catch (err) {
        return handleError(err);
    }
}
// ---------------------------------------------------------------------------
// GET /users/profile
// Requirements: 7.1, 7.2 — userId from JWT only, never from body
// ---------------------------------------------------------------------------
async function getProfileHandler(_event, context) {
    try {
        const profile = await (0, userService_1.getUserProfile)(context.userId);
        return jsonResponse(200, profile);
    }
    catch (err) {
        return handleError(err);
    }
}
exports.getProfileFunction = (0, auth_1.requireAuth)(getProfileHandler);
async function updateProfileHandler(event, context) {
    try {
        const body = parseBody(event.body);
        const { id: _id, passwordHash: _hash, ...safeData } = body;
        const updated = await (0, userService_1.updateUserProfile)(context.userId, safeData);
        return jsonResponse(200, updated);
    }
    catch (err) {
        return handleError(err);
    }
}
exports.updateProfileFunction = (0, auth_1.requireAuth)(updateProfileHandler);
// ---------------------------------------------------------------------------
// GET /users/progress
// ---------------------------------------------------------------------------
async function getProgressHandler(_event, context) {
    try {
        const progress = await (0, progressService_1.getUserProgress)(context.userId);
        return jsonResponse(200, progress);
    }
    catch (err) {
        return handleError(err);
    }
}
exports.getProgressFunction = (0, auth_1.requireAuth)(getProgressHandler);
async function changePasswordHandler(event, context) {
    try {
        const body = parseBody(event.body);
        const { currentPassword, newPassword } = body;
        if (!currentPassword || !newPassword) {
            return jsonResponse(400, { error: 'currentPassword and newPassword are required' });
        }
        if (newPassword.length < 8) {
            return jsonResponse(400, { error: 'newPassword must be at least 8 characters' });
        }
        await (0, userService_1.changePassword)(context.userId, currentPassword, newPassword);
        return jsonResponse(200, { message: 'Password updated successfully' });
    }
    catch (err) {
        return handleError(err);
    }
}
exports.changePasswordFunction = (0, auth_1.requireAuth)(changePasswordHandler);
//# sourceMappingURL=users.js.map