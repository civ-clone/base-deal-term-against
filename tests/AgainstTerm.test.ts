import AgreementEnded from '@civ-clone/core-agreement/Rules/AgreementEnded';
import {
  AgreementEnding,
  DEFAULT_LENGTH,
  breakOff,
} from '@civ-clone/core-agreement/agreeing';
import { againstIn, agreementsAgainst, areAgainst } from '../against';
import AgainstTerm from '../AgainstTerm';
import Criterion from '@civ-clone/core-rule/Criterion';
import Deal from '@civ-clone/core-deal/Deal';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import { brokenAgreements } from '@civ-clone/core-agreement/BrokenAgreement';
import { carryOut } from '@civ-clone/core-deal/carryOut';
import { checkDeal } from '@civ-clone/core-deal/settle';
import { choicesOf } from '@civ-clone/core-deal/terms';
import { expect } from 'chai';
import { againstRules } from '../againstRules';
import { register as registerAgreements } from '@civ-clone/core-agreement/registerRules';

class PactTerm extends AgainstTerm {}

class OtherPactTerm extends AgainstTerm {}

const enemyOf = (agreement: Agreement): Player | null =>
  againstIn(agreement, PactTerm);

class LoanTerm extends Term {
  runs(): boolean {
    return true;
  }
}

const setUp = () => {
  const game = new Game(),
    [one, two, three, four] = [0, 1, 2, 3].map(() => new Player(game.rules));

  game.players.register(one, two, three, four);
  registerAgreements(game);
  game.classes.register(PactTerm);
  game.rules.register(...againstRules('test-pact', game, PactTerm));
  game.rules.register(new TermInRules(new Effect((): boolean => true)));

  return {
    game,
    one,
    two,
    three,
    four,
    pact: (
      player: Player,
      other: Player,
      against: Player,
      theirs: Player = against
    ): Deal =>
      new Deal(
        player,
        other,
        new PactTerm(player, other, against),
        new PactTerm(other, player, theirs)
      ),
  };
};

describe('AgainstTerm', (): void => {
  it('holds the two against a third, and nobody else', async (): Promise<void> => {
    const { game, one, two, three, four, pact } = setUp();

    expect(areAgainst(game, PactTerm, one, two, three)).equal(false);
    expect(checkDeal(pact(one, two, three), game.rules)).equal(null);
    await carryOut(pact(one, two, three), game.rules);

    expect(areAgainst(game, PactTerm, one, two, three)).equal(true);
    expect(areAgainst(game, PactTerm, two, one, three)).equal(true);
    expect(areAgainst(game, PactTerm, one, one, three)).equal(false);
    expect(areAgainst(game, PactTerm, one, two, four)).equal(false);
    expect(areAgainst(game, PactTerm, one, four, three)).equal(false);
    expect(agreementsAgainst(game, PactTerm, three, three)).length(0);
    expect(agreementsAgainst(game, PactTerm, one, three).map(enemyOf)).eql([
      three,
    ]);
  });

  it('is signed by both, against the same player', (): void => {
    const { game, one, two, three, four, pact } = setUp(),
      why = (deal: Deal): string | undefined =>
        checkDeal(deal, game.rules)?.reason;

    expect(why(new Deal(one, two, new PactTerm(one, two, three)))).equal(
      'treaty'
    );
    expect(why(pact(one, two, three, four))).equal('together');
  });

  it('can be against anybody else in the game, once each', async (): Promise<void> => {
    const { game, one, two, three, four, pact } = setUp(),
      against = (from: Player, to: Player): Player[] =>
        choicesOf(from, to, PactTerm, game.rules).map((term) =>
          (term as PactTerm).against()
        ),
      why = (enemy: Player): string | undefined =>
        checkDeal(pact(one, two, enemy), game.rules)?.reason;

    expect(against(one, two)).eql([three, four]);
    expect(why(one)).equal('invalid');
    expect(why(new Player(game.rules))).equal('invalid');

    await carryOut(pact(one, two, three), game.rules);
    expect(against(two, one)).eql([four]);
    expect(against(one, four)).eql([two, three]);
    expect(why(three)).equal('invalid');
    expect(why(four)).equal(undefined);
  });

  it('is the same term only against the same player', (): void => {
    const { one, two, three, four } = setUp(),
      term = new PactTerm(one, two, three);

    expect(term.isSameAs(new PactTerm(one, two, three))).equal(true);
    expect(term.isSameAs(new PactTerm(one, two, four))).equal(false);
    expect(term.isSameAs(new LoanTerm(one, two))).equal(false);
    expect(term.isSameAs(new OtherPactTerm(one, two, three))).equal(false);
  });

  it('runs out for both at once', async (): Promise<void> => {
    const { game, one, two, three, pact } = setUp();

    await carryOut(pact(one, two, three), game.rules);

    for (let i = 0; i < DEFAULT_LENGTH; i++) {
      [one, two].forEach((player) => {
        expect(areAgainst(game, PactTerm, one, two, three)).equal(true);
        expect(areAgainst(game, PactTerm, two, one, three)).equal(true);
        game.rules.process(TurnStart, player);
      });
    }

    expect(areAgainst(game, PactTerm, one, two, three)).equal(false);
  });

  it('ends for both as either breaks it off', async (): Promise<void> => {
    const { game, one, two, three, pact } = setUp();

    await carryOut(pact(one, two, three), game.rules);
    breakOff(game, game.extension(agreements).entries()[0], two);

    expect(areAgainst(game, PactTerm, one, two, three)).equal(false);
  });

  it('ends, broken by nobody, as whoever it is against is defeated', async (): Promise<void> => {
    const { game, one, two, three, four, pact } = setUp();

    await carryOut(pact(one, two, three), game.rules);
    await carryOut(pact(one, two, four), game.rules);
    await carryOut(new Deal(one, two, new LoanTerm(one, two)), game.rules);
    const reasons: string[] = [];

    game.rules.register(
      new AgreementEnded(
        new Effect((_: Agreement, { reason }: AgreementEnding): void => {
          reasons.push(reason);
        })
      )
    );
    game.rules.process(Defeated, three, null);
    expect(reasons).eql(['enemy-defeated']);

    expect(game.extension(agreements).entries().map(enemyOf)).eql([four, null]);
    expect(game.extension(brokenAgreements).entries()).length(0);
  });

  it('has no say in what else runs', async (): Promise<void> => {
    const { game, one, two, three, pact } = setUp();

    expect(choicesOf(one, two, LoanTerm, game.rules)).length(0);
    game.rules.register(
      new TermValid(
        new Criterion((term: Term): boolean => term instanceof LoanTerm),
        new Effect((): boolean => true)
      )
    );
    await carryOut(pact(one, two, three), game.rules);
    expect(
      checkDeal(new Deal(one, two, new LoanTerm(one, two)), game.rules)
    ).equal(null);
  });

  it('has each kind apart, in a game with several', async (): Promise<void> => {
    const { game, one, two, three, pact } = setUp(),
      ids = (prefix: string): string[] =>
        againstRules(prefix, game, OtherPactTerm).map((rule) => rule.id()!);

    expect(ids('other').every((id) => id.startsWith('other:'))).equal(true);
    game.rules.register(...againstRules('other', game, OtherPactTerm));
    await carryOut(pact(one, two, three), game.rules);

    expect(areAgainst(game, PactTerm, one, two, three)).equal(true);
    expect(areAgainst(game, OtherPactTerm, one, two, three)).equal(false);
  });

  it('tells whom it is against to whoever is sent it', (): void => {
    const { one, two, three } = setUp();

    expect(new PactTerm(one, two, three).keys()).include('against');
  });

  it('is known to a saved game', (): void => {
    expect(setUp().game.classes.get('PactTerm')).equal(PactTerm);
  });
});
