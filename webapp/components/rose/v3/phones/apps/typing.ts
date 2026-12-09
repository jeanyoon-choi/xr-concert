"use client";

import { useSyncExternalStore } from "react";

// The line being typed, to the character, for the composers alone.
//
// A line arrives a character at a time. Handed to every phone as its lines,
// each character rendered every app again, though in a chat where the phone's
// owner is the singer the only thing a character changes is the text in the
// message field. So those apps are given the lines a word at a time, and the
// field itself (compose.tsx TypedLyric) reads the characters from here: one
// small text node a phone at each character, the same picture as before.
// One song plays on a page, so one line is being typed.

let typed = "";
const listeners = new Set<() => void>();

/** The line as typed so far ("" when none is being typed). Set by the page, once a character. */
export function setTyping(text: string) {
  if (text === typed) return;
  typed = text;
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useTyping = () => useSyncExternalStore(subscribe, () => typed, () => "");
