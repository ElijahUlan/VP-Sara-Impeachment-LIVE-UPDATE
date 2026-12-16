export const PHILIPPINE_TIMEZONE = 'Asia/Manila';

export interface CountdownParts {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

/**
 * Formats an ISO timestamp or Date in Philippine Time (Asia/Manila, UTC+8).
 */
export function formatPhilippineDateTime(
  input: Date | string,
  options?: { includeSeconds?: boolean; shortDate?: boolean },
): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return 'Unavailable';
  }

  const formatter = new Intl.DateTimeFormat('en-PH', {
    timeZone: PHILIPPINE_TIMEZONE,
    year: 'numeric',
    month: options?.shortDate ? 'short' : 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    ...(options?.includeSeconds ? { second: '2-digit' } : {}),
    hour12: true,
  });

  return `${formatter.format(date)} PHT`;
}

/**
 * Returns separate formatted Philippine date and time strings for the live clock.
 */
export function getPhilippineClockParts(now: Date): {
  dateLabel: string;
  timeLabel: string;
  weekdayLabel: string;
} {
  const dateFormatter = new Intl.DateTimeFormat('en-PH', {
    timeZone: PHILIPPINE_TIMEZONE,
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const weekdayFormatter = new Intl.DateTimeFormat('en-PH', {
    timeZone: PHILIPPINE_TIMEZONE,
    weekday: 'long',
  });

  const timeFormatter = new Intl.DateTimeFormat('en-PH', {
    timeZone: PHILIPPINE_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return {
    weekdayLabel: weekdayFormatter.format(now),
    dateLabel: dateFormatter.format(now),
    timeLabel: timeFormatter.format(now),
  };
}

/**
 * Computes countdown components from `now` to `targetIso`.
 */
export function computeCountdown(targetIso: string, now: Date): CountdownParts {
  const targetMs = new Date(targetIso).getTime();
  const diff = targetMs - now.getTime();

  if (Number.isNaN(targetMs) || diff <= 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
    isExpired: false,
  };
}

/**
 * Formats relative time (e.g., "2m ago", "Just now") safely.
 */
export function formatRelativeAge(isoDate: string, now: Date = new Date()): string {
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((now.getTime() - ts) / 1000));
  if (diffSec < 15) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}
