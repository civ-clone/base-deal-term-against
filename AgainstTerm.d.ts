import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/**
 * Something two players hold to together against a third, for as long as it runs. Both sign it, so a deal has it from each
 *  of them, against the same player, or not at all. Each kind is a class of its own.
 */
export declare abstract class AgainstTerm extends Term {
  private _against;
  constructor(from: Player, to: Player, against: Player);
  /** Whom it is against. */
  against(): Player;
  isSameAs(other: Term): boolean;
  isTreaty(): boolean;
  runs(): boolean;
}
/** A kind of `AgainstTerm`. */
export type AgainstType = new (
  from: Player,
  to: Player,
  against: Player
) => AgainstTerm;
export default AgainstTerm;
