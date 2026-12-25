import { useRef, useState, type FormEvent } from 'react';
import { TrackIcon } from '../components/TrackIcon';
import { findTrack, nextLesson } from '../content';
import type { Lesson, Quiz } from '../content/types';
import { useText, type MessageKey } from '../i18n/ui';
import { getProgress, saveLesson } from '../state/progress';

interface QuestionProps {
  readonly item: Quiz;
  readonly number: number;
  readonly choice: number | undefined;
  readonly submitted: boolean;
  readonly onChoose: (option: number) => void;
}

function Question({ item, number, choice, submitted, onChoose }: QuestionProps) {
  const { ui, say } = useText();
  const markOf = (option: number): MessageKey | null => {
    if (!submitted) return null;
    if (option === item.answer) return 'rightAnswer';
    return option === choice ? 'yourAnswer' : null;
  };
  return (
    <fieldset className="question" disabled={submitted}>
      <legend>
        <span className="unseen">{ui('question', { number })}</span>
        <b aria-hidden="true">{number}</b>
        {say(item.question)}
      </legend>
      {item.options.map((option, index) => {
        const mark = markOf(index);
        return (
          <label key={index} data-mark={mark ?? undefined}>
            <input
              type="radio"
              name={`question-${number}`}
              checked={choice === index}
              onChange={() => onChoose(index)}
            />
            <span>{say(option)}</span>
            {mark && <em>{ui(mark)}</em>}
          </label>
        );
      })}
      {submitted && <p>{say(item.reason)}</p>}
    </fieldset>
  );
}

interface Props {
  readonly lesson: Lesson;
  readonly questions: readonly Quiz[];
}

export function QuizPage({ lesson, questions }: Props) {
  const { ui, say } = useText();
  const [choices, setChoices] = useState<Readonly<Record<number, number>>>({});
  const [submitted, setSubmitted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const track = findTrack(lesson.id);
  const following = nextLesson(lesson.id);
  const sameTrack = following && findTrack(following.id) === track;
  const total = questions.length;
  const count = Object.keys(choices).length;
  const score = questions.filter((item, index) => choices[index] === item.answer).length;

  const showTop = () => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (submitted || count < total) return;
    const record = getProgress().records[lesson.id];
    saveLesson(lesson.id, {
      code: record?.code ?? lesson.starter,
      quiz: Math.max(record?.quiz ?? 0, score),
    });
    setSubmitted(true);
    showTop();
  };

  const retry = () => {
    setChoices({});
    setSubmitted(false);
    showTop();
  };

  return (
    <main className="page quiz" id="content" tabIndex={-1}>
      <header>
        {track && <TrackIcon id={track.id} />}
        <h1 ref={heading} tabIndex={-1}>{say(lesson.title)}</h1>
        <p role="status">
          {submitted ? ui('score', { score, total }) : ui('answered', { count, total })}
        </p>
      </header>
      <form onSubmit={submit}>
        {questions.map((item, index) => (
          <Question
            key={index}
            item={item}
            number={index + 1}
            choice={choices[index]}
            submitted={submitted}
            onChoose={(option) => setChoices({ ...choices, [index]: option })}
          />
        ))}
        <div className="actions">
          {submitted ? (
            <>
              <a
                className="button primary large"
                href={following ? `#/learn/${following.id}` : '#/challenge'}
              >
                {following
                  ? `${ui(sameTrack ? 'nextLesson' : 'nextTrack')}: ${say(following.title)}`
                  : ui('challenge')}
              </a>
              <button type="button" className="large" onClick={retry}>{ui('retryQuiz')}</button>
            </>
          ) : (
            <>
              <button type="submit" className="primary large" disabled={count < total}>
                {ui('submit')}
              </button>
              <a className="button large" href={`#/learn/${lesson.id}`}>{ui('backToLesson')}</a>
            </>
          )}
        </div>
      </form>
    </main>
  );
}
