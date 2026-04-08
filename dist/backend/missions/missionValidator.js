"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateMission = validateMission;
const XP_RANGES = {
    easy: [10, 30],
    medium: [31, 70],
    hard: [71, 150],
};
function validateMission(mission) {
    const errors = [];
    if (!mission.title || mission.title.trim().length === 0) {
        errors.push('Title cannot be empty');
    }
    else if (mission.title.length > 120) {
        errors.push('Title cannot exceed 120 characters');
    }
    if (mission.xpReward <= 0) {
        errors.push('xpReward must be greater than 0');
    }
    else {
        const [min, max] = XP_RANGES[mission.difficulty];
        if (mission.xpReward < min || mission.xpReward > max) {
            errors.push(`xpReward for difficulty "${mission.difficulty}" must be between ${min} and ${max}`);
        }
    }
    return { valid: errors.length === 0, errors };
}
//# sourceMappingURL=missionValidator.js.map