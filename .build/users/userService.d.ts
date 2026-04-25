import { User, UserMission, UserProfile } from '../shared/types';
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
    missions: UserMission[];
}
export declare class HttpError extends Error {
    statusCode: number;
    constructor(statusCode: number, message: string);
}
export declare const userStore: Map<string, User>;
export declare function registerUser(data: RegisterInput): Promise<AuthResult>;
export declare function loginUser(credentials: Credentials): Promise<AuthResult>;
export declare function getUserProfile(userId: string): Promise<UserProfile>;
export declare function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
export declare function updateUserProfile(userId: string, data: Partial<UserProfile>): Promise<UserProfile>;
//# sourceMappingURL=userService.d.ts.map