"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toDateString = toDateString;
exports.toLocalDateString = toLocalDateString;
exports.endOfDayUTC = endOfDayUTC;
exports.subtractDays = subtractDays;
/**
 * Returns a date string in YYYY-MM-DD format (UTC).
 */
function toDateString(date) {
    return date.toISOString().slice(0, 10);
}
/**
 * Returns a date string in YYYY-MM-DD format using local timezone.
 */
function toLocalDateString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}
/**
 * Returns a new Date representing the end of the given day in UTC (23:59:59.999 UTC).
 */
function endOfDayUTC(date) {
    const end = new Date(date);
    end.setUTCHours(23, 59, 59, 999);
    return end;
}
/**
 * Returns a new Date with the given number of days subtracted.
 */
function subtractDays(date, days) {
    const result = new Date(date);
    result.setUTCDate(result.getUTCDate() - days);
    return result;
}
//# sourceMappingURL=dateUtils.js.map