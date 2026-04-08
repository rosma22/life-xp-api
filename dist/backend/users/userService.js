"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.userStore = exports.HttpError = void 0;
exports.registerUser = registerUser;
exports.loginUser = loginUser;
exports.getUserProfile = getUserProfile;
exports.updateUserProfile = updateUserProfile;
const bcrypt = __importStar(require("bcryptjs"));
const jwt = __importStar(require("jsonwebtoken"));
// ---------------------------------------------------------------------------
// Custom HTTP errors (mirrors missionService pattern)
// ---------------------------------------------------------------------------
class HttpError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        this.name = 'HttpError';
    }
}
exports.HttpError = HttpError;
// ---------------------------------------------------------------------------
// In-memory store — exported so tests can reset it
// ---------------------------------------------------------------------------
exports.userStore = new Map();
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-in-production';
const BCRYPT_ROUNDS = 10;
function generateId() {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
function signToken(userId) {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}
function toUserProfile(user, level = 1, totalXP = 0, streak = 0) {
    return {
        id: user.id,
        username: user.username,
        level,
        totalXP,
        streak,
    };
}
// ---------------------------------------------------------------------------
// 7.1 registerUser
// Requirements: 1.1, 1.2, 1.5, 8.4
// ---------------------------------------------------------------------------
/**
 * Registers a new user.
 * Throws HttpError 409 if the email is already taken.
 * Hashes the password before storing — never stores plain text.
 * Returns a JWT on success.
 */
async function registerUser(data) {
    const { email, username, password } = data;
    // Requirement 1.2 — reject duplicate email (HTTP 409)
    const emailExists = [...exports.userStore.values()].some(u => u.email === email);
    if (emailExists) {
        throw new HttpError(409, 'Email already registered');
    }
    // Requirement 1.5 / 8.4 — hash password, never store plain text
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const now = new Date().toISOString();
    const user = {
        id: generateId(),
        email,
        username,
        passwordHash,
        createdAt: now,
    };
    exports.userStore.set(user.id, user);
    // Requirement 1.1 — return JWT on successful registration
    const token = signToken(user.id);
    const profile = toUserProfile(user);
    return { user: profile, token };
}
// ---------------------------------------------------------------------------
// 7.2 loginUser
// Requirements: 1.3, 1.4
// ---------------------------------------------------------------------------
/**
 * Authenticates a user with email + password.
 * Throws HttpError 401 if credentials are incorrect.
 * Returns a JWT on success.
 */
async function loginUser(credentials) {
    const { email, password } = credentials;
    // Find user by email
    const user = [...exports.userStore.values()].find(u => u.email === email);
    // Requirement 1.4 — HTTP 401 for incorrect credentials (same message for both
    // missing user and wrong password to avoid user enumeration)
    if (!user) {
        throw new HttpError(401, 'Invalid credentials');
    }
    const passwordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatch) {
        throw new HttpError(401, 'Invalid credentials');
    }
    // Requirement 1.3 — return valid JWT
    const token = signToken(user.id);
    const profile = toUserProfile(user);
    return { user: profile, token };
}
// ---------------------------------------------------------------------------
// 7.3 getUserProfile
// Requirements: 7.1, 7.2, 8.4
// ---------------------------------------------------------------------------
/**
 * Returns the public UserProfile for the given userId.
 * userId MUST come from the JWT — never from the request body.
 * passwordHash is never included in the response.
 */
function getUserProfile(userId) {
    const user = exports.userStore.get(userId);
    if (!user) {
        throw new HttpError(404, 'User not found');
    }
    // Lazily import progress to avoid circular deps; fall back to defaults
    try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { getUserProgress } = require('../progress/progressService');
        const progress = getUserProgress(userId);
        return toUserProfile(user, progress.currentLevel, progress.totalXP, progress.streak);
    }
    catch {
        return toUserProfile(user);
    }
}
// ---------------------------------------------------------------------------
// 7.3 updateUserProfile
// Requirements: 7.3, 8.4
// ---------------------------------------------------------------------------
/**
 * Updates mutable profile fields (username, avatarUrl) for the given userId.
 * userId MUST come from the JWT — never from the request body.
 * passwordHash is never included in the response.
 */
function updateUserProfile(userId, data) {
    const user = exports.userStore.get(userId);
    if (!user) {
        throw new HttpError(404, 'User not found');
    }
    // Only allow safe, mutable fields — never id, passwordHash, etc.
    const updated = {
        ...user,
        username: data.username ?? user.username,
    };
    exports.userStore.set(userId, updated);
    // Re-fetch profile with live progress data
    return getUserProfile(userId);
}
//# sourceMappingURL=userService.js.map