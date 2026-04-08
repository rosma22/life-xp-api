import * as jwt from 'jsonwebtoken'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AuthenticatedEvent {
  headers?: Record<string, string | undefined>
  [key: string]: unknown
}

export interface HandlerContext {
  userId: string
  [key: string]: unknown
}

export type Handler<TEvent = AuthenticatedEvent, TResult = unknown> = (
  event: TEvent,
  context: HandlerContext
) => Promise<TResult>

export interface LambdaResponse {
  statusCode: number
  headers: Record<string, string>
  body: string
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-in-production'

function jsonResponse(statusCode: number, body: unknown): LambdaResponse {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}

function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader) return null
  const parts = authHeader.split(' ')
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') return null
  return parts[1]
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
export function requireAuth<TEvent extends AuthenticatedEvent, TResult>(
  handler: Handler<TEvent, TResult>
): (event: TEvent) => Promise<TResult | LambdaResponse> {
  return async (event: TEvent): Promise<TResult | LambdaResponse> => {
    const authHeader =
      event.headers?.['Authorization'] ?? event.headers?.['authorization']

    const token = extractBearerToken(authHeader)

    if (!token) {
      return jsonResponse(401, { error: 'Unauthorized' }) as LambdaResponse
    }

    let userId: string
    try {
      const payload = jwt.verify(token, JWT_SECRET) as { userId: string }
      userId = payload.userId
    } catch {
      return jsonResponse(401, { error: 'Unauthorized' }) as LambdaResponse
    }

    // Propagate userId to the handler via context (Requirement 8.2)
    const context: HandlerContext = { userId }
    return handler(event, context)
  }
}
