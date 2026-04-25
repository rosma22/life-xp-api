import { AuthenticatedEvent, LambdaResponse } from '../middleware/auth';
interface PublicEvent {
    httpMethod: string;
    path: string;
    body?: string | null;
    headers?: Record<string, string | undefined>;
}
export declare function registerHandler(event: PublicEvent): Promise<LambdaResponse>;
export declare function loginHandler(event: PublicEvent): Promise<LambdaResponse>;
export declare const getProfileFunction: (event: AuthenticatedEvent) => Promise<LambdaResponse>;
interface PatchProfileEvent extends AuthenticatedEvent {
    body?: string | null;
}
export declare const updateProfileFunction: (event: PatchProfileEvent) => Promise<LambdaResponse>;
export declare const getProgressFunction: (event: AuthenticatedEvent) => Promise<LambdaResponse>;
interface ChangePasswordEvent extends AuthenticatedEvent {
    body?: string | null;
}
export declare const changePasswordFunction: (event: ChangePasswordEvent) => Promise<LambdaResponse>;
export {};
//# sourceMappingURL=users.d.ts.map