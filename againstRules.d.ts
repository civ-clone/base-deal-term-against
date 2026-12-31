import { AgainstType } from './AgainstTerm';
import DealValid from '@civ-clone/core-deal/Rules/DealValid';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Game from '@civ-clone/core-game/Game';
import TermChoices from '@civ-clone/core-deal/Rules/TermChoices';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
/**
 * The rules of any `Kind` of term against a third player, with ids starting with `prefix`: it can be against anybody else
 *  in the game, once each, both sign the same one, and it ends, broken by nobody, as whoever it's against is defeated.
 */
export declare const againstRules: (
  prefix: string,
  game: Game,
  Kind: AgainstType
) => (DealValid | Defeated | TermChoices | TermValid)[];
export default againstRules;
