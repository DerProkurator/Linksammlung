// ========================================================================
// LINKSAMMLUNG - SEARCH-INLINE.JS v3.10
// ========================================================================
// Suche direkt in der Seite (nur neue Ansicht): Während getippt wird,
// ersetzen die Treffer die Kategorien – oben „Beste Treffer“, darunter je
// Tab eine Karte. Der beste Treffer ist vorausgewählt.
//   ↑ ↓      Treffer für Treffer          ← →   zur Nachbarkarte (nach ↑/↓)
//   Enter    ausgewählten Treffer öffnen   Esc   Suche leeren
// Die klassische Ansicht nutzt weiter das Such-Fenster (search.js).
// Abhängig von: search.js (collectSearchResults, highlightSearchTerm, openLink),
//               config.js (createLinkAnchor, esc), layout.js (layoutMasonryGrid)
// ========================================================================

const INLINE_BEST_MIN = 4;   // „Beste Treffer“ erst ab so vielen Treffern
const INLINE_BEST_MAX = 5;

let _inlineQuery = '';
let _inlineNav   = [];       // { el, g } – g = Karten-Nummer, -1 = Beste Treffer
let _inlineSel   = -1;
let _inlineMoved = false;    // ←/→ springen erst nach ↑/↓ (sonst bewegen sie den Cursor)

function isInlineSearchActive() {
    return document.body.classList.contains('neu-searching');
}

/** Strg+K in der neuen Ansicht: ins Suchfeld springen, Text markieren */
function focusInlineSearch() {
    const input = document.getElementById('searchInput');
    if (!input) return;
    input.focus();
    input.select();
}

function _inlineBox() {
    let box = document.getElementById('inlineSearch');
    if (box) return box;
    const cats = document.getElementById('categoriesContainer');
    if (!cats || !cats.closest('.neu-main')) return null;
    box = document.createElement('section');
    box.id = 'inlineSearch';
    box.className = 'neu-search';
    box.setAttribute('aria-label', 'Suchergebnisse');
    box.addEventListener('click', _onInlineClick);
    cats.before(box);
    return box;
}

/**
 * Suche ausführen und Treffer anzeigen (leere Eingabe → Kategorien zurück)
 */
function runInlineSearch(query) {
    const q = String(query || '').trim();
    if (!q) { clearInlineSearch(false); return; }
    const box = _inlineBox();
    if (!box) return;

    _inlineQuery = q;
    const hits = collectSearchResults(q);
    const scopeAll = (storageGet('searchScope') || 'all') === 'all' || activeTabId === 'favorites';

    // Karten je Tab in Tab-Reihenfolge, Treffer darin in Fundreihenfolge
    const groups = new Map();
    hits.slice().sort((a, b) => a.seq - b.seq).forEach(h => {
        if (!groups.has(h.tabId)) groups.set(h.tabId, []);
        groups.get(h.tabId).push(h);
    });

    const best = hits.length >= INLINE_BEST_MIN ? hits.slice(0, INLINE_BEST_MAX) : [];

    let html = `<div class="neu-search-head"><span><b>${hits.length}</b> Treffer`
        + (scopeAll ? ` in <b>${groups.size}</b> ${groups.size === 1 ? 'Tab' : 'Tabs'}` : ' in diesem Tab') + '</span>';
    if (hits.length) {
        html += '<span><kbd>↑</kbd><kbd>↓</kbd> auswählen</span>'
             +  '<span><kbd>←</kbd><kbd>→</kbd> nächste Karte</span>'
             +  '<span><kbd>↵</kbd> öffnen</span>';
    }
    html += '<span><kbd>Esc</kbd> leert die Suche</span></div>';

    if (best.length) {
        html += '<div class="neu-best"><div class="neu-best-h">Beste Treffer</div><div class="neu-best-row"></div></div>';
    }
    html += '<div class="neu-search-grid"></div>';
    if (!hits.length) {
        html += `<div class="neu-search-empty"><div class="neu-search-empty-icon">🔍</div>Nichts gefunden für „${esc(q)}“.`
             + (scopeAll ? '' : '<br>Tipp: Suchbereich mit 📄 neben dem Suchfeld auf alle Tabs umstellen.') + '</div>';
    }
    box.innerHTML = html;

    const bestRow = box.querySelector('.neu-best-row');
    best.forEach(h => bestRow.appendChild(_inlineHit(h, q, `${h.tabIcon} ${h.tabLabel} › ${h.categoryTitle}`, true)));

    const grid = box.querySelector('.neu-search-grid');
    groups.forEach(list => {
        const first = list[0];
        const card = document.createElement('section');
        card.className = 'neu-hit-card';
        const head = document.createElement('div');
        head.className = 'neu-hit-card-h';
        head.innerHTML = `<span class="neu-hit-card-icon">${esc(first.tabIcon)}</span>`
            + `<span class="neu-hit-card-title">${esc(first.tabLabel)}${first.tabHidden ? ' <em>(ausgeblendet)</em>' : ''}</span>`
            + `<span class="neu-hit-card-n">${list.length}</span>`;
        const links = document.createElement('div');
        links.className = 'neu-hit-list';
        list.forEach(h => {
            const sub = `${h.categoryIcon} ${h.categoryTitle}` + (h.description ? ' · ' + h.description : '');
            links.appendChild(_inlineHit(h, q, sub, false));
        });
        card.append(head, links);
        grid.appendChild(card);
    });

    document.body.classList.add('neu-searching');
    if (typeof layoutMasonryGrid === 'function') layoutMasonryGrid(grid);

    // Reihenfolge für die Tastatur: Beste Treffer, dann Karte für Karte
    _inlineNav = [];
    _inlineMoved = false;
    box.querySelectorAll('.neu-best-row .neu-hit').forEach(el => _inlineNav.push({ el, g: -1 }));
    grid.querySelectorAll('.neu-hit-card').forEach((card, ci) =>
        card.querySelectorAll('.neu-hit').forEach(el => _inlineNav.push({ el, g: ci })));
    _inlineSel = -1;
    _setInlineSel(_inlineNav.length ? 0 : -1, false);
}

/** Ein Treffer als echter Link (Mittelklick / Strg+Klick öffnen im Hintergrund) */
function _inlineHit(h, q, sub, isBest) {
    const a = createLinkAnchor(h.url);
    a.className = 'neu-hit' + (isBest ? ' neu-best-item' : '');
    a.title = `${h.title}\n${h.url}`;
    a.innerHTML = `<span class="neu-hit-icon">${esc(h.icon)}</span>`
        + `<span class="neu-hit-title"><span>${highlightSearchTerm(h.title, q)}</span>`
        + (h.favorite ? '<span class="neu-hit-fav" title="Favorit">★</span>' : '') + '</span>'
        + `<span class="neu-hit-sub">${highlightSearchTerm(sub, q)}</span>`;
    return a;
}

function _setInlineSel(i, scroll = true) {
    const old = _inlineNav[_inlineSel];
    if (old) old.el.classList.remove('sel');
    _inlineSel = i;
    const cur = _inlineNav[i];
    if (!cur) return;
    cur.el.classList.add('sel');
    if (scroll) cur.el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function _moveInlineSel(key) {
    if (!_inlineNav.length) return;
    if (key === 'ArrowDown') return _setInlineSel(Math.min(_inlineNav.length - 1, _inlineSel + 1));
    if (key === 'ArrowUp')   return _setInlineSel(Math.max(0, _inlineSel - 1));

    const dir = key === 'ArrowRight' ? 1 : -1;
    const cur = _inlineNav[_inlineSel] || _inlineNav[0];
    if (cur.g === -1) {                                  // in „Beste Treffer“: ein Feld weiter
        const j = _inlineSel + dir;
        if (j >= 0 && j < _inlineNav.length) _setInlineSel(j);
        return;
    }
    const target = cur.g + dir;                          // in den Karten: erster Treffer der Nachbarkarte
    const j = target < 0 ? _inlineNav.findIndex(n => n.g === -1) : _inlineNav.findIndex(n => n.g === target);
    if (j >= 0) _setInlineSel(j);
}

/**
 * Tasten im Suchfeld (neue Ansicht) – aufgerufen von handleSearchKeydown()
 */
function handleInlineSearchKeydown(e) {
    const hasQuery = !!_inlineQuery;
    if (hasQuery && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        _moveInlineSel(e.key);
        _inlineMoved = true;
        return;
    }
    if (hasQuery && _inlineMoved && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        _moveInlineSel(e.key);
        return;
    }
    if (e.key === 'Enter') {
        e.preventDefault();
        const cur = _inlineNav[_inlineSel];
        if (cur) {
            openLink(cur.el.href);
            clearInlineSearch(true);
        }
        return;
    }
    if (e.key === 'Escape') {
        e.preventDefault();
        clearInlineSearch(true);
    }
}

/** Normaler Klick auf einen Treffer öffnet ihn (Browser) und leert die Suche */
function _onInlineClick(e) {
    const hit = e.target.closest('a.neu-hit');
    if (!hit || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    setTimeout(() => clearInlineSearch(true), 0);
}

/**
 * Suche beenden: Kategorien wieder zeigen; resetInput leert und verlässt das Suchfeld
 */
function clearInlineSearch(resetInput) {
    _inlineQuery = '';
    _inlineNav = [];
    _inlineSel = -1;
    _inlineMoved = false;
    document.body.classList.remove('neu-searching');
    const box = document.getElementById('inlineSearch');
    if (box) box.innerHTML = '';
    if (resetInput) {
        const input = document.getElementById('searchInput');
        if (input) {
            input.value = '';
            if (document.activeElement === input) input.blur();
        }
    }
}

// Esc außerhalb des Suchfelds (z. B. nach Klick in die Treffer) leert die Suche
document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !isInlineSearchActive()) return;
    if (typeof _dialogStack !== 'undefined' && _dialogStack.length) return;
    if (e.target && e.target.id === 'searchInput') return;   // erledigt handleInlineSearchKeydown
    clearInlineSearch(true);
});

// Breite ändert sich → Trefferkarten neu verteilen
window.addEventListener('resize', () => {
    if (!isInlineSearchActive() || typeof layoutMasonryGrid !== 'function') return;
    const grid = document.querySelector('#inlineSearch .neu-search-grid');
    if (grid) layoutMasonryGrid(grid);
});

// ========================================================================
// ENDE SEARCH-INLINE.JS v3.10
// ========================================================================
