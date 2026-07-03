/**
 * Modal Manager
 */
const Modal = {
    open(id) { document.getElementById(id)?.classList.add('open'); },
    close(id) { document.getElementById(id)?.classList.remove('open'); },
    closeAll() { document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open')); }
};
