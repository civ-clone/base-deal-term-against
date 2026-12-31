import { Agreement } from '@civ-clone/core-agreement/Agreement';
import { AgainstType } from './AgainstTerm';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
/** Whom `agreement` holds its two players to a `Kind` against, or `null` if it doesn't. */
export declare const againstIn: (
  agreement: Agreement,
  Kind: AgainstType
) => Player | null;
/** The agreements that hold `player` to a `Kind` against `third`, for now. */
export declare const agreementsAgainst: (
  game: Pick<Game, 'extension'>,
  Kind: AgainstType,
  player: Player,
  third: Player
) => Agreement[];
/** Whether `player` and `other` have a `Kind` with each other against `third`, for now. */
export declare const areAgainst: (
  game: Pick<Game, 'extension'>,
  Kind: AgainstType,
  player: Player,
  other: Player,
  third: Player
) => boolean;
