export interface TypingMetrics {
  correctChars: number;
  incorrectChars: number;
  totalTyped: number;
  accuracy: number;
  wpm: number;
}

/**
 * Computes WPM using standard 5-character words based on correct characters
 * divided by elapsed minutes, and accuracy as correctChars / totalTyped.
 */
export function calculateTypingMetrics(
  target: string,
  typed: string,
  elapsedSeconds: number,
): TypingMetrics {
  const length = Math.min(target.length, typed.length);
  let correctChars = 0;

  for (let i = 0; i < length; i += 1) {
    if (typed[i] === target[i]) {
      correctChars += 1;
    }
  }

  const totalTyped = typed.length;
  const incorrectChars = Math.max(0, totalTyped - correctChars);
  const accuracy = totalTyped === 0 ? 100 : Math.round((correctChars / totalTyped) * 100);

  const elapsedMinutes = elapsedSeconds / 60;
  const wpm =
    elapsedSeconds <= 0 || correctChars === 0
      ? 0
      : Math.round(correctChars / 5 / elapsedMinutes);

  return {
    correctChars,
    incorrectChars,
    totalTyped,
    accuracy,
    wpm,
  };
}
