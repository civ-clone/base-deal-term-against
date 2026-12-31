"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.againstRules = void 0;
const against_1 = require("./against");
const criteria_1 = require("@civ-clone/core-deal/criteria");
const DealValid_1 = require("@civ-clone/core-deal/Rules/DealValid");
const Defeated_1 = require("@civ-clone/core-player/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TermChoices_1 = require("@civ-clone/core-deal/Rules/TermChoices");
const TermValid_1 = require("@civ-clone/core-deal/Rules/TermValid");
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
const agreeing_1 = require("@civ-clone/core-agreement/agreeing");
/**
 * The rules of any `Kind` of term against a third player, with ids starting with `prefix`: it can be against anybody else
 *  in the game, once each, both sign the same one, and it ends, broken by nobody, as whoever it's against is defeated.
 */
const againstRules = (prefix, game, Kind) => {
    const canSign = (from, to, against) => new Set([from, to, against]).size === 3 &&
        game.players.entries().includes(against) &&
        !(0, against_1.areAgainst)(game, Kind, from, to, against);
    return [
        new TermChoices_1.default(`${prefix}:choices`, (0, criteria_1.choosing)(Kind), new Effect_1.default((from, to) => game.players
            .entries()
            .filter((against) => canSign(from, to, against))
            .map((against) => new Kind(from, to, against)))),
        new TermValid_1.default(`${prefix}:valid`, (0, criteria_1.termIs)(Kind), new Effect_1.default((term) => canSign(term.from(), term.to(), term.against()))),
        // Each signs the same one, not one of their own.
        new DealValid_1.default(`${prefix}:deal/valid/same-enemy`, new Effect_1.default((deal) => new Set(deal
            .terms()
            .filter((term) => term instanceof Kind)
            .map((term) => term.against())).size < 2)),
        new Defeated_1.default(`${prefix}:player/defeated/end`, new Effect_1.default((player) => game
            .extension(Agreement_1.agreements)
            .entries()
            .filter((agreement) => (0, against_1.againstIn)(agreement, Kind) === player)
            .forEach((agreement) => (0, agreeing_1.endAgreement)(game, agreement, {
            brokenBy: null,
            // Not `defeated`, which is one of the two themselves.
            reason: 'enemy-defeated',
        })))),
    ];
};
exports.againstRules = againstRules;
exports.default = exports.againstRules;
//# sourceMappingURL=againstRules.js.map