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
exports.requireAuth = requireAuth;
const jwt = __importStar(require("jsonwebtoken"));
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-in-production';
function jsonResponse(statusCode, body) {
    return {
        statusCode,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    };
}
function extractBearerToken(authHeader) {
    if (!authHeader)
        return null;
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer')
        return null;
    return parts[1];
}
// ---------------------------------------------------------------------------
// requireAuth middleware
// Requirements: 8.1, 8.2
// ---------------------------------------------------------------------------
/**
 * Higher-order function that wraps a handler with JWT authentication.
 *
 * - Rejects requests without a valid JWT with HTTP 401.
 * - Extracts `userId` from the token payload and propagates it to the handler
 *   via the context object.
 */
function requireAuth(handler) {
    return async (event) => {
        const authHeader = event.headers?.['Authorization'] ?? event.headers?.['authorization'];
        const token = extractBearerToken(authHeader);
        if (!token) {
            return jsonResponse(401, { error: 'Unauthorized' });
        }
        let userId;
        try {
            const payload = jwt.verify(token, JWT_SECRET);
            userId = payload.userId;
        }
        catch {
            return jsonResponse(401, { error: 'Unauthorized' });
        }
        // Propagate userId to the handler via context (Requirement 8.2)
        const context = { userId };
        return handler(event, context);
    };
}
//# sourceMappingURL=auth.js.map