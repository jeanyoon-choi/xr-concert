// Keeping a thread's newest message in view without stutter. A lyric slot
// grows by a character about every 55 ms; restarting a smooth scroll on each
// one made every thread judder. Small moves (a character, a wrapped line)
// are made at once; a big one (a new message) glides, and is left to finish
// rather than restarted by the characters typed during it.

const GLIDE_MS = 420;
const SMALL = 64;
const gliding = new WeakMap<Element, number>();

/** The thread each app keeps in view, by the app's own root: the last one `follow` was asked about. */
const threads = new WeakMap<Element, HTMLElement>();

/**
 * The composer under a thread has grown or shrunk by a line (compose.tsx): a thread that stood at its end
 * is put back there at once — the small move `follow` makes when the app itself asks.
 */
export function refollow(from: Element) {
  const root = from.closest("section");
  const thread = root ? threads.get(root) : undefined;
  if (!thread) return;
  const top = thread.scrollHeight - thread.clientHeight;
  const distance = top - thread.scrollTop;
  if (distance < 1 || distance >= SMALL) return;
  if (performance.now() - (gliding.get(thread) ?? -Infinity) < GLIDE_MS) return;
  thread.scrollTop = top;
}

export function follow(element: HTMLElement, target: number, reducedMotion: boolean) {
  const root = element.closest("section");
  if (root) threads.set(root, element);
  // Callers may ask for more than there is (a thread's whole height, for "the
  // bottom"). Against the unclamped figure a thread already at its bottom
  // looked a screen away, and every typed step began another glide.
  const top = Math.min(target, element.scrollHeight - element.clientHeight);
  const distance = Math.abs(top - element.scrollTop);
  if (distance < 1) return;
  const now = performance.now();
  if (reducedMotion || distance < SMALL) {
    // Let a glide in flight land first; it is heading here already.
    if (now - (gliding.get(element) ?? -Infinity) < GLIDE_MS) return;
    element.scrollTop = top;
    return;
  }
  if (now - (gliding.get(element) ?? -Infinity) < GLIDE_MS) return;
  gliding.set(element, now);
  element.scrollTo({ top, behavior: "smooth" });
}
