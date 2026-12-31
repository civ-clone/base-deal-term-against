import { AgainstTerm, AgainstType } from './AgainstTerm';
import { againstIn, areAgainst } from './against';
import { choosing, termIs } from '@civ-clone/core-deal/criteria';
import Deal from '@civ-clone/core-deal/Deal';
import DealValid from '@civ-clone/core-deal/Rules/DealValid';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import TermChoices from '@civ-clone/core-deal/Rules/TermChoices';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import { agreements } from '@civ-clone/core-agreement/Agreement';
import { endAgreement } from '@civ-clone/core-agreement/agreeing';

/**
 * The rules of any `Kind` of term against a third player, with ids starting with `prefix`: it can be against anybody else
 *  in the game, once each, both sign the same one, and it ends, broken by nobody, as whoever it's against is defeated.
 */
export const againstRules = (
  prefix: string,
  game: Game,
  Kind: AgainstType
): (DealValid | Defeated | TermChoices | TermValid)[] => {
  const canSign = (from: Player, to: Player, against: Player): boolean =>
    new Set([from, to, against]).size === 3 &&
    game.players.entries().includes(against) &&
    !areAgainst(game, Kind, from, to, against);

  return [
    new TermChoices(
      `${prefix}:choices`,
      choosing(Kind),
      new Effect((from: Player, to: Player): Term[] =>
        game.players
          .entries()
          .filter((against) => canSign(from, to, against))
          .map((against) => new Kind(from, to, against))
      )
    ),
    new TermValid(
      `${prefix}:valid`,
      termIs(Kind),
      new Effect((term: Term): boolean =>
        canSign(term.from(), term.to(), (term as AgainstTerm).against())
      )
    ),
    // Each signs the same one, not one of their own.
    new DealValid(
      `${prefix}:deal/valid/same-enemy`,
      new Effect(
        (deal: Deal): boolean =>
          new Set(
            deal
              .terms()
              .filter((term) => term instanceof Kind)
              .map((term) => (term as AgainstTerm).against())
          ).size < 2
      )
    ),
    new Defeated(
      `${prefix}:player/defeated/end`,
      new Effect((player: Player): void =>
        game
          .extension(agreements)
          .entries()
          .filter((agreement) => againstIn(agreement, Kind) === player)
          .forEach((agreement) =>
            endAgreement(game, agreement, {
              brokenBy: null,
              // Not `defeated`, which is one of the two themselves.
              reason: 'enemy-defeated',
            })
          )
      )
    ),
  ];
};

export default againstRules;
