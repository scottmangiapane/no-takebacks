import { type Href, useIsFocused } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GOOD_LOSS, MISTAKE_LOSS, reviewMove } from '../core/classify';
import { shortDate } from '../core/dates';
import { parseGame } from '../core/pgn';
import { SIDE } from '../core/squares';
import type { Evaluation } from '../core/types';
import { evaluationAfter } from '../core/variation';
import { openShared } from '../state/games';
import { record, type Puzzle } from '../state/practice';
import { useExplorer } from '../state/useExplorer';
import { useOpening } from '../state/useOpening';
import { useVariation } from '../state/useVariation';
import { STACK_GAP, textStyle } from '../theme';
import { BoardLayout, useBoardSize } from '../components/BoardLayout';
import { Button } from '../components/Button';
import { Card, CardLines } from '../components/Card';
import { ExplorerBoard } from '../components/ExplorerBoard';
import { BestWas, PreviewCard } from '../components/LineCards';
import { MoveCard } from '../components/MoveCard';
import { RetryError } from '../components/RetryError';

interface Props {
  puzzle: Puzzle;
  /** How many are left, or how the search for them is going. */
  status: string;
  onNext: () => void;
}

/** One of the person's own mistakes, in the game it's from, to find a better move for. */
export function PracticeScreen({ puzzle, status, onNext }: Props) {
  const { id, pgn, ply, before, after, player, opponent, time, done } = puzzle;
  const { wide, size } = useBoardSize();
  const focused = useIsFocused();
  const game = useMemo(() => parseGame(pgn), [pgn]);
  const explorer = useExplorer(game, ply);
  const { nav, move, preview, goTo, watch } = explorer;

  /** What's already known about the game, by ply. */
  const evals = useMemo(() => {
    const known: (Evaluation | undefined)[] = [];
    known[ply] = before;
    known[ply + 1] = after;
    return known;
  }, [ply, before, after]);
  const mistake = game.moves[ply];
  const tried = nav.at > 0 || nav.ply > ply;
  /** The good moves are known too, so they're right straight away. */
  const known = !tried ? before : nav.at ? move && evaluationAfter(before, move.uci) : after;
  const variation = useVariation(game, nav, { evals, active: focused && !preview && !known });
  const evaluation = known ?? variation.evaluation;
  const review = !tried || !move ? undefined
    : known ? reviewMove({ move, before, after: known, prev: game.moves[ply - 1] }) : variation.reviews[0];

  /** Not only by the best move, because others can be as good. */
  const solved = !!review && review.loss <= GOOD_LOSS;
  /** Neither right nor wrong. */
  const close = !!review && !solved && review.loss <= MISTAKE_LOSS;
  const graded = !!review && !preview && !close;
  /** From then on, any move can be tried, and nothing is a secret. */
  const over = done || solved;
  // Not on Next, because the person may leave first.
  useEffect(() => {
    if (graded) record(id, solved);
  }, [id, graded, solved]);

  const [best] = before.lines;
  const showBest = () => watch('The best line', best, tried);
  const showAnswer = () => {
    record(id, false, true);
    showBest();
  };
  const when = `against ${opponent} on ${shortDate(new Date(time))}`;
  // Naming their move any sooner would give away that it's wrong.
  const from = review && move?.uci === mistake.uci ? 'You played this in the game too.'
    : over ? `You played ${mistake.san} ${when}.${tried ? '' : ' Play any move to see how it compares.'}` : `From your game ${when}.`;
  const back = { title: 'Back to puzzle', onPress: () => goTo(ply) };
  const { opening, open } = useOpening();
  const reviewGame = () => open(id, async () => `${await openShared(pgn, player)}?move=${ply + 1}` as Href);

  return (
    <BoardLayout
      wide={wide}
      height={size}
      heading={{ title: 'Practice your mistakes', detail: status }}
      board={
        <ExplorerBoard
          // One move at a time: it has to be taken back before another.
          explorer={tried ? { ...explorer, legal: [] } : explorer}
          size={size}
          flipped={mistake.color === 'b'}
          evaluation={evaluation}
          arrow={over && !tried ? best : undefined}
          label={review?.label}
          hideEvaluation={!tried && !over}
        />
      }
      controls={
        <View style={styles.row}>
          {over ? (
            <>
              <Button title="Review game" busy={!!opening} onPress={() => void reviewGame()} style={styles.button} />
              <Button title="Next" primary onPress={onNext} style={styles.button} />
            </>
          ) : (
            <>
              <Button title="Show answer" onPress={showAnswer} style={styles.button} />
              {tried && <Button title="Try again" primary disabled={!review} onPress={back.onPress} style={styles.button} />}
            </>
          )}
        </View>
      }
    >
      {preview ? <PreviewCard preview={{ ...preview, backTitle: back.title, close: back.onPress }} /> : (
        <>
          {tried ? (
            // The best move is a secret until it's over.
            <MoveCard move={move} review={review} before={over ? before : undefined} after={evaluation} onWatch={watch} back={over ? back : undefined} />
          ) : (
            <Card title={<Text style={textStyle.title}>{over ? 'The answer' : `Find a better move for ${SIDE[mistake.color]}`}</Text>}>
              {over && <CardLines><BestWas move={mistake} line={best} onWatch={showBest} /></CardLines>}
            </Card>
          )}
          {variation.error && <RetryError message={variation.error} onRetry={variation.retry} />}
          <Text style={textStyle.detail}>{close && !over ? 'Close, but there’s something better.' : from}</Text>
        </>
      )}
    </BoardLayout>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: STACK_GAP },
  button: { flex: 1 },
});
