import posthog, { isPostHogConfigured } from './posthog.js';

function emit(level, message, attributes) {
  if (isPostHogConfigured) posthog.logger[level](message, attributes);
}

export const posthogLog = {
  info: (message, attributes) => emit('info', message, attributes),
  warn: (message, attributes) => emit('warn', message, attributes),
};
