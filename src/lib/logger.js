export function reportWarning(message, error) {
  if (import.meta.env.DEV) {
    console.warn(message, error);
  }
}

export function reportError(message, error) {
  if (import.meta.env.DEV) {
    console.error(message, error);
  }
}
