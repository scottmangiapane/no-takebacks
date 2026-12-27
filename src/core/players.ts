/** How many of someone's games each player was in, likeliest to be "me" first. */
export type PlayerCounts = Map<string, number>;

type Headers = Record<string, string>;

export type Site = 'chesscom' | 'lichess';

/** Where a game was played, if it's somewhere that people have usernames. */
export function siteOf({ Site: site = '' }: Headers): Site | undefined {
  if (/chess\.com/i.test(site)) return 'chesscom';
  return /lichess\.org/i.test(site) ? 'lichess' : undefined;
}

/** The site's own ID for a game, which is the end of its address. Chess.com and Lichess put that in different places. */
export function siteIdOf(headers: Headers): string | undefined {
  const site = siteOf(headers);
  const address = site === 'lichess' ? headers.Site : site && headers.Link;
  return address?.match(/([a-z\d]+)\/?$/i)?.[1];
}

/** Takes the newest game first. If players are in as many games, the ones in the newest go first. */
export function countPlayers(games: Headers[]): PlayerCounts {
  const counts: PlayerCounts = new Map();
  for (const { White, Black } of games) {
    for (const name of [Black, White]) if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return new Map([...counts].sort((a, b) => b[1] - a[1]));
}

/** Whoever is in more games than anyone else. Nobody after only one game, because it could be either player. */
export function clearLeader(counts: PlayerCounts): string | undefined {
  const [first, second] = counts;
  return first?.[1] > (second?.[1] ?? 1) ? first[0] : undefined;
}

/**
 * Whether to open the game from Black's side. Whoever has been in more games is taken to be the
 * person using this device. If that's a tie, `hint` is a name from the link or typed in.
 */
export function playsBlack({ White = '', Black = '' }: Headers, counts: PlayerCounts, hint?: string): boolean {
  const [white, black] = [counts.get(White) ?? 0, counts.get(Black) ?? 0];
  if (white !== black) return black > white;
  return !!hint && hint.toLowerCase() === Black.toLowerCase();
}
