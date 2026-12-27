import type { ComponentProps } from 'react';
import { Text } from 'react-native';
import { betterMove } from '../core/variation';
import type { Evaluation, GameMove, Label, MoveReview } from '../core/types';
import { textStyle } from '../theme';
import { Card, CardLines } from './Card';
import { BestWas, LineButton, MoveTitle, type Watch } from './LineCards';

/** After these, the reply is what makes the move bad. */
const PUNISHED: Label[] = ['mistake', 'blunder'];

interface Props {
  move?: GameMove;
  review?: MoveReview;
  before?: Evaluation;
  after?: Evaluation;
  onWatch: Watch;
  /** Set while trying moves. `line` is the moves so far. */
  trying?: { line: string; failed: boolean };
  back?: ComponentProps<typeof Card>['back'];
}

/** What the engine thought of the move on the board, and what it would have played. */
export function MoveCard({ move, review, before, after, onWatch, trying, back }: Props) {
  if (!move) {
    return (
      <Card title={<Text style={textStyle.title}>Starting position</Text>}>
        <Text style={textStyle.detail}>Move a piece at any point to try your own idea.</Text>
      </Card>
    );
  }
  const better = betterMove(move, before);
  const reply = after?.lines[0];
  const punished = review && PUNISHED.includes(review.label);
  const pending = trying?.failed ? 'couldn’t be analyzed' : 'is being analyzed…';
  return (
    <Card title={<MoveTitle move={move} review={review} pending={pending} />} back={back}>
      {trying && <Text style={textStyle.detail} numberOfLines={2}>You’re trying {trying.line}</Text>}
      {review && (better || reply) && (
        <CardLines>
          {better && <BestWas move={move} line={better} onWatch={onWatch} />}
          {reply && (
            <LineButton
              lead={punished ? 'Punished by' : 'Best reply'}
              fen={move.after}
              line={reply}
              onPress={() => onWatch(punished ? 'How it’s punished' : 'The best reply', reply)}
            />
          )}
        </CardLines>
      )}
    </Card>
  );
}
