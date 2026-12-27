import { type Href, router, useIsFocused } from 'expo-router';
import { useState } from 'react';

/** Long enough for a spinner to be drawn. */
const DRAWN = 32;

/**
 * Opens a page that takes a moment to get ready, and says which one is being opened until it's there. Reading a game
 * keeps everything else from updating, so the spinner has to be on the screen before it starts.
 */
export function useOpening() {
  const focused = useIsFocused();
  const [opening, setOpening] = useState<string>();
  // Not as soon as it's asked for, because the next page takes a moment to draw too.
  if (opening && !focused) setOpening(undefined);

  const open = async (key: string, find: () => Href | Promise<Href>, { replace = false } = {}) => {
    if (opening) return;
    setOpening(key);
    try {
      await new Promise((done) => setTimeout(done, DRAWN));
      const page = await find();
      if (replace) router.replace(page);
      else router.push(page);
    } catch (e) {
      setOpening(undefined);
      throw e;
    }
  };
  return { opening, open };
}
