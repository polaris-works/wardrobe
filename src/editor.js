// The state rules of the garment editor of the detail pane (desktop, from 1024px).

// The id next to `id` in the order of the grid, or null at an end or for an id not in it.
export const neighbour = (order, id, step) => {
  const index = order.indexOf(id);
  return index === -1 ? null : order[index + step] ?? null;
};

// A move, a card click, a section change, Back or a resize saves a draft first.
export const leaveAction = ({ draft }) => (draft ? 'save' : 'go');

export const escAction = ({ draft }) => (draft ? 'discard' : 'close');

// A sync never drops a draft: it keeps it, or keeps it as an orphan when the garment is gone.
export const syncAction = ({ draft, exists }) => {
  if (draft) return exists ? 'keep' : 'orphan';
  return exists ? 'refresh' : 'close';
};

// Next and Previous replace the history entry; the first open pushes one.
export const historyMode = (fromEditor) => (fromEditor ? 'replace' : 'push');
