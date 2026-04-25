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
exports.changePassword = changePassword;
exports.updateUserProfile = updateUserProfile;
const bcrypt = __importStar(require("bcryptjs"));
const jwt = __importStar(require("jsonwebtoken"));
const uuid_1 = require("uuid");
const userRepository_1 = require("../db/userRepository");
const missionRepository_1 = require("../db/missionRepository");
// ---------------------------------------------------------------------------
// Custom HTTP errors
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
// In-memory store (used in tests; production uses DB repositories)
// ---------------------------------------------------------------------------
exports.userStore = new Map();
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-in-production';
const BCRYPT_ROUNDS = 10;
function signToken(userId) {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}
function buildProfileFromUser(user) {
    return {
        id: user.id,
        username: user.username,
        description: user.description,
        level: 1,
        totalXP: 0,
        streak: 0,
    };
}
// ---------------------------------------------------------------------------
// registerUser — Requirements: 1.1, 1.2, 1.5, 8.4
// ---------------------------------------------------------------------------
async function registerUser(data) {
    const { email, username, password } = data;
    const existing = await (0, userRepository_1.findUserByEmail)(email);
    if (existing) {
        throw new HttpError(409, 'Email already registered');
    }
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await (0, userRepository_1.createUser)({
        id: (0, uuid_1.v4)(),
        email,
        username,
        passwordHash,
    });
    const token = signToken(user.id);
    const profile = buildProfileFromUser(user);
    return { user: profile, token, missions: [] };
}
// ---------------------------------------------------------------------------
// loginUser — Requirements: 1.3, 1.4
// ---------------------------------------------------------------------------
async function loginUser(credentials) {
    const { email, password } = credentials;
    const user = await (0, userRepository_1.findUserByEmail)(email);
    if (!user) {
        throw new HttpError(401, 'Invalid credentials');
    }
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
        throw new HttpError(401, 'Invalid credentials');
    }
    const token = signToken(user.id);
    const profile = buildProfileFromUser(user);
    const missions = await (0, missionRepository_1.getUserMissions)(user.id);
    return { user: profile, token, missions };
}
// ---------------------------------------------------------------------------
// getUserProfile — Requirements: 7.1, 7.2, 8.4
// ---------------------------------------------------------------------------
async function getUserProfile(userId) {
    const user = await (0, userRepository_1.findUserById)(userId);
    if (!user) {
        throw new HttpError(404, 'User not found');
    }
    return buildProfileFromUser(user);
}
// ---------------------------------------------------------------------------
// changePassword — PATCH /users/password
// ---------------------------------------------------------------------------
async function changePassword(userId, currentPassword, newPassword) {
    const user = await (0, userRepository_1.findUserById)(userId);
    if (!user)
        throw new HttpError(404, 'User not found');
    const match = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!match)
        throw new HttpError(401, 'Current password is incorrect');
    const hash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await (0, userRepository_1.updatePassword)(userId, hash);
}
async function updateUserProfile(userId, data) {
    const user = await (0, userRepository_1.findUserById)(userId);
    if (!user) {
        throw new HttpError(404, 'User not found');
    }
    if (data.username) {
        await (0, userRepository_1.updateUsername)(userId, data.username);
        user.username = data.username;
    }
    if (data.description !== undefined) {
        await (0, userRepository_1.updateDescription)(userId, data.description);
        user.description = data.description;
    }
    return buildProfileFromUser(user);
}
//# sourceMappingURL=userService.js.map