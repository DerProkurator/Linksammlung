// ========================================================================
// LINKSAMMLUNG - SHORTCUTS.JS v3.10
// ========================================================================
// Tastenkürzel-Hilfe: Taste ? oder Menü → Hilfe → Tastenkürzel.
// Der Dialog wird bei jedem Öffnen neu gebaut und beim Schließen entfernt
// (Esc schließt ihn über closeTopDialog() in a11y.js).
// Abhängig von: a11y.js (_dialogStack), search.js (isSearchOpen)
// ========================================================================

const _SHORTCUTS = [
    ['Suchen', [
        ['<kbd>Strg</kbd> <kbd>K</kbd>', 'Suche öffnen bzw. ins Suchfeld springen'],
        ['<kbd>↵</kbd>', 'Besten bzw. markierten Treffer öffnen'],
        ['<kbd>↑</kbd> <kbd>↓</kbd>', 'Treffer auswählen'],
        ['<kbd>←</kbd> <kbd>→</kbd>', 'Zur Nachbarkarte (neue Ansicht, nach ↑/↓)'],
        ['<kbd>Esc</kbd>', 'Suche leeren bzw. schließen']
    ]],
    ['Tabs', [
        ['<kbd>1</kbd> … <kbd>9</kbd>', 'Zum 1. bis 9. sichtbaren Tab'],
        ['<kbd>0</kbd>', 'Alle Favoriten']
    ]],
    ['Links und Kategorien', [
        ['Mittlere Maustaste · <kbd>Strg</kbd>+Klick', 'Link im Hintergrund öffnen'],
        ['Rechtsklick · <kbd>⇧</kbd> <kbd>F10</kbd>', 'Menü zum Bearbeiten'],
        ['<kbd>Alt</kbd> + Pfeiltasten', 'Markierten Link bzw. Kategorie verschieben'],
        ['⋮⋮ ziehen', 'Link bzw. Kategorie mit der Maus verschieben'],
        ['Klick auf den Kategorie-Titel', 'Kategorie auf-/zuklappen']
    ]],
    ['Allgemein', [
        ['<kbd>?</kbd>', 'Diese Hilfe'],
        ['<kbd>Esc</kbd>', 'Dialog oder Menü schließen']
    ]]
];

function openShortcutHelp() {
    if (document.getElementById('shortcutHelpModal')) return;

    const rows = _SHORTCUTS.map(([group, list]) =>
        `<tr class="shortcut-group"><th colspan="2">${group}</th></tr>` +
        list.map(([keys, text]) => `<tr><td class="shortcut-keys">${keys}</td><td>${text}</td></tr>`).join('')
    ).join('');

    const modal = document.createElement('div');
    modal.className = 'modal shortcut-help';
    modal.id = 'shortcutHelpModal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:560px;">
            <h2><span class="modal-emoji">⌨️</span> Tastenkürzel</h2>
            <table class="shortcut-table">${rows}</table>
            <div class="form-buttons">
                <button type="button" class="btn btn-secondary" data-guide>📘 Nutzeranleitung</button>
                <button type="button" class="btn btn-primary" data-close>Schließen</button>
            </div>
        </div>`;

    modal.addEventListener('click', e => {
        if (e.target === modal || e.target.closest('[data-close]')) closeShortcutHelp();
        if (e.target.closest('[data-guide]')) {
            openUserGuide();
            closeShortcutHelp();
        }
    });
    document.body.appendChild(modal);
}

function closeShortcutHelp() {
    const modal = document.getElementById('shortcutHelpModal');
    if (modal) modal.remove();
}

/** Nutzeranleitung im neuen Browser-Tab (Menü → Hilfe) */
function openUserGuide() {
    window.open('Nutzeranleitung.html', '_blank', 'noopener');
}

// Taste ? (nicht beim Tippen, nicht bei offenem Dialog oder Such-Fenster)
document.addEventListener('keydown', e => {
    if (e.key !== '?' || e.ctrlKey || e.altKey || e.metaKey) return;
    const t = e.target;
    if (t instanceof Element && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
    if ((typeof _dialogStack !== 'undefined' && _dialogStack.length) || (typeof isSearchOpen !== 'undefined' && isSearchOpen)) return;
    e.preventDefault();
    if (typeof closeMenu === 'function') closeMenu();
    openShortcutHelp();
});

// ========================================================================
// ENDE SHORTCUTS.JS v3.10
// ========================================================================
