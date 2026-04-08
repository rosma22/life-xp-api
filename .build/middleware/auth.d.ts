export interface AuthenticatedEvent {
    headers?: Record<string, string | undefined>;
    [key: string]: unknown;
}
export interface HandlerContext {
    userId: string;
    [key: string]: unknown;
}
export type Handler<TEvent = AuthenticatedEvent, TResult = unknown> = (event: TEvent, context: HandlerContext) => Promise<TResult>;
export interface LambdaResponse {
    statusCode: number;
    headers: Record<string, string>;
    body: string;
}
/**
 * Higher-order function that wraps a handler with JWT authentication.
 *
 * - Rejects requests without a valid JWT with HTTP 401.
 * - Extracts `userId` from the token payload and propagates it to the handler
 *   via the context object.
 */
export declare function requireAuth<TEvent extends AuthenticatedEvent, TResult>(handler: Handler<TEvent, TResult>): (event: TEvent) => Promise<TResult | LambdaResponse>;
//# sourceMappingURL=auth.d.ts.map