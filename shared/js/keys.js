// Which key presses belong to the page, and which to the element that has the focus
/** True while a text is being typed or composed, or a control uses the keyboard itself */
export const typing = e => e.isComposing || e.ctrlKey || e.metaKey || e.altKey || !!e.target.closest?.('input:not([type=checkbox]),select,textarea,[contenteditable]');
/** True when the space bar presses the element with the focus */
export const pressing = e => !!e.target.closest?.('button,a,summary,input,select,textarea,[contenteditable]');
/** Give the focus back after `card` closes: to the button that opened it, or to `rest` if that button is not on the screen any more. A focus outside the card stays where it is */
export function giveBack(card, opener, rest) {
  const now = document.activeElement; if (now && now !== document.body && !card.contains(now)) return;
  opener?.focus({ preventScroll: true }); if (!opener || document.activeElement !== opener) rest.focus({ preventScroll: true });
}
