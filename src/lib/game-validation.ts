import type { Challenge } from "./game-data";
export function validateAnswer(challenge: Challenge, answer: string) {
  return answer.trim().toLowerCase() === challenge.answer.toLowerCase();
}
