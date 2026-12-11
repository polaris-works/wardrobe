// A modal layer (a sheet, a dialog, the walkthrough, the account screens) holds the focus: the app
// below it is inert, Tab stays inside it, and its close gives the focus back (NAV-12). It imports
// nothing, so that its pure helpers run under node.

const COVERED = '.app-header, main, .fab, .nav-bar';
const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

// The open layers, the last one on top: { node, trigger }.
const layers = [];

// The index of the control that Tab (or Shift+Tab) focuses, wrapping. From out of the layer (-1),
// the first control, or with Shift the last.
export const trapStep = (count, index, shift) => {
  if (index < 0) return shift ? count - 1 : 0;
  return (index + (shift ? count - 1 : 1)) % count;
};

// The control that opened the layer while it is still on the page, else the fallback.
export const returnTarget = (trigger, fallback) => (trigger?.isConnected && !trigger.hidden ? trigger : fallback);

const trap = (event) => {
  const top = layers.at(-1);
  if (event.key !== 'Tab' || !top) return;
  const controls = [...top.node.querySelectorAll(FOCUSABLE)].filter((control) => !control.disabled && control.getClientRects().length);
  if (!controls.length) return;
  event.preventDefault();
  controls[trapStep(controls.length, controls.indexOf(document.activeElement), event.shiftKey)].focus();
};

const cover = (on) => {
  document.querySelectorAll(COVERED).forEach((node) => {
    node.inert = on;
  });
};

// Opens `node` over the app; a second call for an open layer changes nothing.
export const openLayer = (node, trigger) => {
  if (layers.some((layer) => layer.node === node)) return;
  if (!layers.length) document.addEventListener('keydown', trap);
  layers.push({ node, trigger: trigger === document.body ? null : trigger });
  cover(true);
};

// Closes `node` (the top layer by default) and, when it was on top, focuses its trigger, else
// `fallback`. A layer that is not open changes nothing.
export const closeLayer = (fallback, node = layers.at(-1)?.node) => {
  const index = layers.findIndex((layer) => layer.node === node);
  if (index < 0) return;
  const [{ trigger }] = layers.splice(index, 1);
  if (!layers.length) {
    cover(false);
    document.removeEventListener('keydown', trap);
  }
  if (index === layers.length) returnTarget(trigger, fallback)?.focus();
};
