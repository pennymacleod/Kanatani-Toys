import { useEffect, useState } from 'react';

// Japan trip posting break (Penny, Dec 2026). People can still buy; the site just
// tells them when orders will be posted. It switches itself on and off by date.
// UK is on GMT in winter, so these times are UK time.
export const BREAK_STARTS = '2026-12-28T00:00:00Z'; // orders from here wait until we're back
export const BREAK_ENDS = '2027-01-18T00:00:00Z';   // message disappears (posting again after the 17th)
export const POST_AFTER = '17 January';
export const POST_AFTER_JA = '1月17日';

export function onPostingBreak(now = Date.now()) {
  return now >= Date.parse(BREAK_STARTS) && now < Date.parse(BREAK_ENDS);
}

// For pages: worked out in the browser after load. Add ?holiday to any address to preview it.
export function usePostingBreak() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(onPostingBreak() || new URLSearchParams(window.location.search).has('holiday'));
  }, []);
  return on;
}
