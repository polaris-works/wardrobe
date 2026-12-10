// The width classes and the pointer class of the app (DSV-5, DSV-7).
export const BREAKPOINTS = { foldable: 600, tablet: 840, desktop: 1024 };

export const deviceClass = (width) =>
  width >= BREAKPOINTS.desktop ? 'desktop'
    : width >= BREAKPOINTS.tablet ? 'tablet'
      : width >= BREAKPOINTS.foldable ? 'foldable'
        : 'phone';

export const pointerOf = (fine) => (fine ? 'fine' : 'coarse');

export const atLeast = (name) => `(min-width: ${BREAKPOINTS[name]}px)`;

// Sets root.dataset.pointer from a `(pointer: fine)` query, now and on each change.
export const watchPointer = (query, root) => {
  root.dataset.pointer = pointerOf(query.matches);
  query.addEventListener('change', (event) => { root.dataset.pointer = pointerOf(event.matches); });
};
