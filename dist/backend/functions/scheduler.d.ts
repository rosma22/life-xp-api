/**
 * Serverless cron handler that triggers the daily mission assignment.
 *
 * - Logs the full error on complete failure so the run can be re-triggered
 *   manually (idempotent — re-running the same day skips already-assigned users).
 * - Returns a structured result so the scheduler platform can inspect success/failure.
 */
export declare function schedulerHandler(): Promise<{
    statusCode: number;
    body: string;
}>;
//# sourceMappingURL=scheduler.d.ts.map