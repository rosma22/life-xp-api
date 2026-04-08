"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toDateString = toDateString;
exports.endOfDayUTC = endOfDayUTC;
exports.subtractDays = subtractDays;
/**
 * Returns a date string in YYYY-MM-DD format (UTC).
 */
function toDateString(date) {
    return date.toISOString().slice(0, 10);
}
/**
 * Returns a new Date representing the end of the given day in UTC (23:59:59.999).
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