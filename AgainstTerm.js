"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgainstTerm = void 0;
const Term_1 = require("@civ-clone/core-deal/Term");
/**
 * Something two players hold to together against a third, for as long as it runs. Both sign it, so a deal has it from each
 *  of them, against the same player, or not at all. Each kind is a class of its own.
 */
class AgainstTerm extends Term_1.default {
    constructor(from, to, against) {
        super(from, to);
        this._against = against;
        this.addKey('against');
    }
    /** Whom it is against. */
    against() {
        return this._against;
    }
    isSameAs(other) {
        return (super.isSameAs(other) &&
            other.against() === this._against);
    }
    isTreaty() {
        return true;
    }
    runs() {
        return true;
    }
}
exports.AgainstTerm = AgainstTerm;
exports.default = AgainstTerm;
//# sourceMappingURL=AgainstTerm.js.map