import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';

/**
 * Something two players hold to together against a third, for as long as it runs. Both sign it, so a deal has it from each
 *  of them, against the same player, or not at all. Each kind is a class of its own.
 */
export abstract class AgainstTerm extends Term {
  private _against: Player;

  constructor(from: Player, to: Player, against: Player) {
    super(from, to);

    this._against = against;

    this.addKey('against');
  }

  /** Whom it is against. */
  against(): Player {
    return this._against;
  }

  isSameAs(other: Term): boolean {
    return (
      super.isSameAs(other) &&
      (other as AgainstTerm).against() === this._against
    );
  }

  isTreaty(): boolean {
    return true;
  }

  runs(): boolean {
    return true;
  }
}

/** A kind of `AgainstTerm`. */
export type AgainstType = new (
  from: Player,
  to: Player,
  against: Player
) => AgainstTerm;

export default AgainstTerm;
