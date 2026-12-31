"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.areAgainst = exports.agreementsAgainst = exports.againstIn = void 0;
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
/** Whom `agreement` holds its two players to a `Kind` against, or `null` if it doesn't. */
const againstIn = (agreement, Kind) => {
    var _a;
    const term = agreement.running().find((term) => term instanceof Kind);
    return (_a = term === null || term === void 0 ? void 0 : term.against()) !== null && _a !== void 0 ? _a : null;
};
exports.againstIn = againstIn;
// Both are bound until the agreement ends: the turns of one of them are up before the other's.
/** The agreements that hold `player` to a `Kind` against `third`, for now. */
const agreementsAgainst = (game, Kind, player, third) => game
    .extension(Agreement_1.agreements)
    .getByPlayer(player)
    .filter((agreement) => (0, exports.againstIn)(agreement, Kind) === third);
exports.agreementsAgainst = agreementsAgainst;
/** Whether `player` and `other` have a `Kind` with each other against `third`, for now. */
const areAgainst = (game, Kind, player, other, third) => player !== other &&
    (0, exports.agreementsAgainst)(game, Kind, player, third).some((agreement) => agreement.players().includes(other));
exports.areAgainst = areAgainst;
//# sourceMappingURL=against.js.map