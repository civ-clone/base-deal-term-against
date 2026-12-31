import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import { AgainstType } from './AgainstTerm';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';

/** Whom `agreement` holds its two players to a `Kind` against, or `null` if it doesn't. */
export const againstIn = (
  agreement: Agreement,
  Kind: AgainstType
): Player | null => {
  const term = agreement.running().find((term) => term instanceof Kind);

  return (term as InstanceType<AgainstType> | undefined)?.against() ?? null;
};

// Both are bound until the agreement ends: the turns of one of them are up before the other's.
/** The agreements that hold `player` to a `Kind` against `third`, for now. */
export const agreementsAgainst = (
  game: Pick<Game, 'extension'>,
  Kind: AgainstType,
  player: Player,
  third: Player
): Agreement[] =>
  game
    .extension(agreements)
    .getByPlayer(player)
    .filter((agreement) => againstIn(agreement, Kind) === third);

/** Whether `player` and `other` have a `Kind` with each other against `third`, for now. */
export const areAgainst = (
  game: Pick<Game, 'extension'>,
  Kind: AgainstType,
  player: Player,
  other: Player,
  third: Player
): boolean =>
  player !== other &&
  agreementsAgainst(game, Kind, player, third).some((agreement) =>
    agreement.players().includes(other)
  );
