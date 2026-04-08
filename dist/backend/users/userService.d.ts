import { User, UserProfile } from '../../shared/types';
export interface RegisterInput {
    email: string;
    username: string;
    password: string;
}
export interface Credentials {
    email: string;
    password: string;
}
export interface AuthResult {
    user: UserProfile;
    token: string;
}
export declare class HttpError extends Error {
    statusCode: number;
    constructor(statusCode: number, message: string);
}
export declare const userStore: Map<string, User>;
/**
 * Registers a new user.
 * Throws HttpError 409 if the email is already taken.
 * Hashes the password before storing — never stores plain text.
 * Returns a JWT on success.
 */
export declare function registerUser(data: RegisterInput): Promise<AuthResult>;
/**
 * Authenticates a user with email + password.
 * Throws HttpError 401 if credentials are incorrect.
 * Returns a JWT on success.
 */
export declare function loginUser(credentials: Credentials): Promise<AuthResult>;
/**
 * Returns the public UserProfile for the given userId.
 * userId MUST come from the JWT — never from the request body.
 * passwordHash is never included in the response.
 */
export declare function getUserProfile(userId: string): UserProfile;
/**
 * Updates mutable profile fields (username, avatarUrl) for the given userId.
 * userId MUST come from the JWT — never from the request body.
 * passwordHash is never included in the response.
 */
export declare function updateUserProfile(userId: string, data: Partial<UserProfile>): UserProfile;
//# sourceMappingURL=userService.d.ts.map