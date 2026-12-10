import { $, t } from '#ui/context';
import { openLayer, closeLayer } from '#ui/layer';

// The app's own question before an action (NAV-15): the title asks it, `text` says what happens,
// then the dismiss and the action by name. True only for the action; the dismiss, Esc and a tap on
// the backdrop give false. A native modal dialog, held as a layer (NAV-12).
export const ask = ({ title, text = '', confirm, cancel = t('action.cancel'), danger = false }) =>
  new Promise((resolve) => {
    const dialog = $('confirm');
    // One question at a time: a second one while the first asks is a no.
    if (dialog.open) return resolve(false);
    $('confirm-title').textContent = title;
    $('confirm-text').textContent = text;
    $('confirm-no').textContent = cancel;
    $('confirm-yes').textContent = confirm;
    $('confirm-yes').classList.toggle('danger', danger);
    dialog.returnValue = 'no';
    // The form fills the dialog, so a click on the dialog itself is on the backdrop.
    const backdrop = (event) => {
      if (event.target === dialog) dialog.close('no');
    };
    dialog.addEventListener('click', backdrop);
    dialog.addEventListener('close', () => {
      dialog.removeEventListener('click', backdrop);
      closeLayer($('title'), dialog);
      resolve(dialog.returnValue === 'yes');
    }, { once: true });
    openLayer(dialog, document.activeElement);
    dialog.showModal();
  });

// True while the dialog asks: the keys of the app wait.
export const isAsking = () => $('confirm').open;
