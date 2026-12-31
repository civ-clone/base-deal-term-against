# base-deal-term-against

What two players hold to together against a third, for as long as their agreement runs. It isn't a term of its own: each
kind is a package with a class of its own, such as
[base-deal-term-alliance-against](https://github.com/civ-clone/base-deal-term-alliance-against) and
[base-deal-term-embargo](https://github.com/civ-clone/base-deal-term-embargo).

- `AgainstTerm` is the class to extend. Both sign it, as they do any treaty, so a deal has it from each of them, against
  the same player, or not at all.
- `againstRules(prefix, game, Kind)` gives its rules: it can be against anybody else in the game, once each, and it ends,
  broken by nobody (`enemy-defeated`), as whoever it is against is defeated. The kind's own package registers them, and
  its class.
- `areAgainst(game, Kind, player, other, third)` says whether two have one with each other, `agreementsAgainst(game, Kind,
  player, third)` gives the agreements a player is in against somebody, and `againstIn(agreement, Kind)` whom one is
  against. Both players stay bound until the agreement ends, whoever's turns are up first.
- What it means to be bound, and to stop early, is the rule set's, as are whether a game has it (`TermInRules`), when, and
  against whom (`TermAvailable`), and for how long (`AgreementLength`).
- Two players may have several, each against somebody else, but a deal has one treaty at most, so each is a deal of its
  own. What else runs on that deal ends with it.
