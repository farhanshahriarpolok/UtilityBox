import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TypingSpeedTestTool } from '@/features/tools/typing-speed-test/components/TypingSpeedTestTool';
import { calculateTypingMetrics } from '@/features/tools/typing-speed-test/engine';

describe('typing speed test', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('calculates WPM and accuracy accurately', () => {
    // 25 correct chars = 5 standard words in 30s (0.5 min) = 10 WPM
    const metrics = calculateTypingMetrics('hello world test passage!', 'hello world test passage!', 30);
    expect(metrics.correctChars).toBe(25);
    expect(metrics.incorrectChars).toBe(0);
    expect(metrics.accuracy).toBe(100);
    expect(metrics.wpm).toBe(10);

    const partial = calculateTypingMetrics('abcd', 'abxy', 60);
    expect(partial.correctChars).toBe(2);
    expect(partial.incorrectChars).toBe(2);
    expect(partial.accuracy).toBe(50);
  });

  it('starts timer on first character, counts down, restarts, and cleans up intervals', () => {
    const clearSpy = vi.spyOn(window, 'clearInterval');
    const { unmount } = render(<TypingSpeedTestTool />);

    const input = screen.getByLabelText(/Start typing below/i);
    expect(screen.getByText('30s', { selector: 'p' })).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'C' } });

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText('25s')).toBeInTheDocument();

    // Duration buttons are disabled while running
    expect(screen.getByRole('button', { name: '60s' })).toBeDisabled();

    // Restart resets timer and input
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));
    expect(screen.getByText('30s', { selector: 'p' })).toBeInTheDocument();

    unmount();
    expect(clearSpy).toHaveBeenCalled();
  });
});
