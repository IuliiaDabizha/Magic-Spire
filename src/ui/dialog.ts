import { NAME_MAX } from '../auth';

const modalConfirm = document.getElementById('modal-confirm')!;
const confirmTitle = document.getElementById('confirm-title')!;
const confirmMessage = document.getElementById('confirm-message')!;
const confirmPromptInput = document.getElementById('confirm-prompt-input') as HTMLInputElement;
const confirmBtnCancel = document.getElementById('confirm-btn-cancel') as HTMLButtonElement;
const confirmBtnOk = document.getElementById('confirm-btn-ok') as HTMLButtonElement;

// --- In-Game Confirm / Prompt Helper (replaces window.confirm / window.prompt / window.alert) ---
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);

export function showConfirmDialog(options: {
  title: string;
  message: string;
  okLabel?: string;
  cancelLabel?: string | null;
  withInput?: boolean;
  defaultValue?: string;
  onConfirm: (value?: string) => void;
}) {
  confirmTitle.innerText = options.title;
  confirmMessage.innerText = options.message;
  confirmBtnOk.innerText = options.okLabel || 'Confirm';

  if (options.cancelLabel === null) {
    confirmBtnCancel.style.display = 'none';
  } else {
    confirmBtnCancel.style.display = 'inline-flex';
    confirmBtnCancel.innerText = options.cancelLabel || 'Cancel';
  }

  if (options.withInput) {
    confirmPromptInput.style.display = 'block';
    confirmPromptInput.maxLength = NAME_MAX;
    confirmPromptInput.value = options.defaultValue || '';
    window.setTimeout(() => confirmPromptInput.focus(), 40);
  } else {
    confirmPromptInput.style.display = 'none';
  }

  modalConfirm.style.display = 'flex';

  const close = () => {
    modalConfirm.style.display = 'none';
  };

  confirmBtnCancel.onclick = close;
  confirmBtnOk.onclick = () => {
    const val = confirmPromptInput.value;
    close();
    options.onConfirm(options.withInput ? val : undefined);
  };
}

