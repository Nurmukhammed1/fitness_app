/**
 * Lightweight unique ID generator for React Native.
 * Does NOT require crypto.getRandomValues().
 */

let counter = 0;

export function generateId(): string {
  counter += 1;
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  const seq = counter.toString(36);
  return `${timestamp}-${random}-${seq}`;
}
