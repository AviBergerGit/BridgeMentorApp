import React from 'react';

// Card tokens appear both rank-first ("K♥") and suit-first ("♥K") in the
// exercise bank. Suit symbols are colored by suit - hearts/diamonds red,
// spades/clubs keep the text color - matching the approved hand-diagram style.
const RANK = '(?:[AKQJT]|10|[1-9])';
const SUIT = '[♠♥♦♣]';
const CARD = '(?:' + RANK + SUIT + '|' + SUIT + RANK + ')';
const CARD_RUN = new RegExp('(' + CARD + '(?:\\s+' + CARD + ')*)', 'g');
const CARD_START = new RegExp('^' + CARD);

export function colorSuits(text) {
  return String(text).split(/([♥♦])/g).map((p, i) =>
    (p === '♥' || p === '♦') ? <span key={i} className="red">{p}</span> : p);
}

export function TokenText({t}) {
  if (!t) return null;
  const parts = String(t).split(CARD_RUN);
  return <>{parts.map((p, i) => CARD_START.test(p)
    ? <span key={i} dir="ltr" className="cd">{colorSuits(p)}</span>
    : <React.Fragment key={i}>{colorSuits(p)}</React.Fragment>)}</>;
}
