// ========================================================================
// LINKSAMMLUNG - LAYOUT.JS v4.0
// ========================================================================
// Ansicht „Klassisch“ / „Neu“ – umschaltbar im Menü (👁️ Ansicht),
// gespeichert unter „linkLayoutMode“ (früher „compact“ = heute „neu“).
// Neu: Kopfzeile (Titel, Suche, ＋ Hinzufügen, Beschreibungen, ⚙ Menü),
// darunter die angepinnten Links, links eine Seitenleiste mit den Tabs,
// rechts die Kategorien in Spalten, im Fuß Tastenkürzel und Anleitung.
// Die vorhandenen Elemente werden nur umgehängt – beim Zurückschalten
// wandern sie an ihren alten Platz.
// Look der neuen Ansicht: „Ausgewogen“ oder „Ruhig“, gespeichert unter
// „linkLookMode“ (nur in diesem Browser, nicht im Export).
// Abhängig von: config.js (storageGet/storageSet, getTabConfigById),
//               ui.js (closeMenu, showMessage), a11y.js (focusMenuIfKeyboard,
//               restoreMenuFocus), shortcuts.js (openShortcutHelp, openUserGuide)
// ========================================================================

const LAYOUT_STORAGE_KEY = 'linkLayoutMode';
const LOOK_STORAGE_KEY   = 'linkLookMode';     // 'balanced' (Standard) | 'calm' – nur neue Ansicht

let _neuParts = null;   // { hdr, actions, pins, body, rail, main, tips } – einmal gebaut
let _neuHome  = [];     // { el, marker } – alter Platz der umgehängten Elemente

// War die Sammlung schon vor diesem Start eingerichtet? Muss beim Laden des Skripts
// feststehen – beim Erststart legt loadConfig() sofort Tabs an.
const _hadSetupBeforeStart = (() => {
    try {
        if (localStorage.getItem('linkSetupDone') || localStorage.getItem('linkConfig')) return true;
        for (let i = 0; i < localStorage.length; i++) {
            if ((localStorage.key(i) || '').startsWith('linkConfig_')) return true;
        }
    } catch (e) { /* Speicher gesperrt: wie Neuinstallation behandeln */ }
    return false;
})();

/**
 * Gespeicherte Ansicht beim Start anwenden (Standard seit 4.0: neue Ansicht)
 */
function loadLayoutMode() {
    applyLookMode(storageGet(LOOK_STORAGE_KEY) === 'calm' ? 'calm' : 'balanced');
    const stored = storageGet(LAYOUT_STORAGE_KEY);
    applyLayoutMode(stored === 'classic' ? 'classic' : 'neu');

    // Noch nie gewählt: Standard festhalten; wer schon eingerichtet war, bekommt einmal einen Hinweis
    if (stored === null) {
        storageSet(LAYOUT_STORAGE_KEY, 'neu');
        if (_hadSetupBeforeStart) {
            setTimeout(() => showMessage({
                title:   '🧭 Neue Ansicht',
                content: 'Seit Version 4.0 ist die neue Ansicht Standard. Die klassische gibt es weiterhin unter ⚙ → Klassische Ansicht.'
            }, 'info'), 800);
        }
    }
}

// -----------------------------------------------------------------------
// Look der neuen Ansicht: „Ausgewogen“ (Glas, türkise Rahmen) oder „Ruhig“ (flach)
// -----------------------------------------------------------------------

function applyLookMode(look) {
    document.body.classList.toggle('look-calm', look === 'calm');
    const text = document.getElementById('lookToggleText');
    if (text) text.textContent = look === 'calm' ? 'Look: Ausgewogen' : 'Look: Ruhig';
}

/** Menüeintrag: zum jeweils anderen Look wechseln */
function toggleLookMode() {
    const next = document.body.classList.contains('look-calm') ? 'balanced' : 'calm';
    closeMenu();
    if (!storageSet(LOOK_STORAGE_KEY, next)) return;
    applyLookMode(next);
    showMessage(next === 'calm' ? '🎨 Look „Ruhig“' : '🎨 Look „Ausgewogen“', 'success');
}

/**
 * Zwischen klassischer und neuer Ansicht umschalten (Menüeintrag)
 */
function toggleLayoutMode() {
    const next = isNeuLayout() ? 'classic' : 'neu';
    closeMenu();
    if (!storageSet(LAYOUT_STORAGE_KEY, next)) return;
    applyLayoutMode(next);
    window.scrollTo(0, 0);
}

function isNeuLayout() {
    return document.body.classList.contains('layout-neu');
}

/**
 * Body-Klasse setzen, Elemente umhängen, Menüeintrag beschriften
 */
function applyLayoutMode(mode) {
    const neu = mode === 'neu';
    if (neu) _mountNeuLayout(); else _unmountNeuLayout();
    document.body.classList.toggle('layout-neu', neu && !!_neuParts && _neuParts.hdr.isConnected);
    _setupNeuObservers();
    layoutMasonryGrid();
    updateTabCounts();
    fitPinChips();
    _updateHeaderHeight();
    _updateLayoutMenuItem();
    if (typeof updateMenuButtonVisibility === 'function') updateMenuButtonVisibility();
}

function _updateLayoutMenuItem() {
    const icon = document.getElementById('layoutToggleIcon');
    const text = document.getElementById('layoutToggleText');
    if (!icon || !text) return;
    if (isNeuLayout()) {
        icon.textContent = '↩️';
        text.textContent = 'Klassische Ansicht';
    } else {
        icon.textContent = '🧭';
        text.textContent = 'Neue Ansicht (Seitenleiste)';
    }
}

// -----------------------------------------------------------------------
// Gerüst: Kopfzeile, Pin-Zeile, Seitenleiste + Inhalt
// -----------------------------------------------------------------------

function _div(cls, tag) {
    const el = document.createElement(tag || 'div');
    el.className = cls;
    return el;
}

function _buildNeuParts() {
    const p = {
        hdr:     _div('neu-hdr', 'header'),
        actions: _div('neu-actions'),
        addWrap: _div('neu-add-wrap'),
        addBtn:  _div('neu-ibtn', 'button'),
        addMenu: _div('menu-submenu neu-add-menu'),
        pins:    _div('neu-pins'),
        body:    _div('neu-body'),
        rail:    _div('neu-rail', 'nav'),
        main:    _div('neu-main', 'main'),
        foot:    _div('neu-foot')
    };
    p.rail.setAttribute('aria-label', 'Tabs');
    p.body.append(p.rail, p.main);

    // ＋ Hinzufügen: kleines Menü unter dem Knopf
    p.addBtn.type = 'button';
    p.addBtn.id = 'neuAddButton';
    p.addBtn.textContent = '＋';
    p.addBtn.title = 'Hinzufügen';
    p.addBtn.setAttribute('aria-label', 'Hinzufügen');
    p.addBtn.setAttribute('aria-haspopup', 'menu');
    p.addBtn.setAttribute('aria-expanded', 'false');
    p.addMenu.id = 'neuAddMenu';
    p.addMenu.setAttribute('role', 'menu');
    [['🔗', 'Link hinzufügen', () => openModal()],
     ['📁', 'Kategorie erstellen', () => openCategoryModal()],
     ['🗂️', 'Tab erstellen', () => openAddTabModal()]].forEach(([icon, label, action]) => {
        const item = _div('submenu-item');
        item.setAttribute('role', 'menuitem');
        item.tabIndex = -1;
        item.innerHTML = `<span>${icon}</span> ${label}`;
        item.addEventListener('click', () => { closeAddMenu(); action(); });
        p.addMenu.appendChild(item);
    });
    p.addBtn.addEventListener('click', e => {
        e.stopPropagation();
        if (p.addMenu.classList.contains('active')) closeAddMenu(); else _openAddMenu();
    });
    p.addWrap.append(p.addBtn, p.addMenu);

    // Fuß: Tastenkürzel und Anleitung statt Tipp-Box
    p.foot.innerHTML = '<button type="button" data-help>⌨️ Tastenkürzel <kbd>?</kbd></button>'
                     + '<button type="button" data-guide>📘 Nutzeranleitung</button>';
    p.foot.querySelector('[data-help]').addEventListener('click', () => openShortcutHelp());
    p.foot.querySelector('[data-guide]').addEventListener('click', () => openUserGuide());
    return p;
}

function _openAddMenu() {
    if (!_neuParts) return;
    closeMenu();
    _neuParts.addMenu.classList.add('active');
    _neuParts.addBtn.setAttribute('aria-expanded', 'true');
    focusMenuIfKeyboard(_neuParts.addMenu);
}

function closeAddMenu() {
    if (!_neuParts || !_neuParts.addMenu.classList.contains('active')) return;
    _neuParts.addMenu.classList.remove('active');
    _neuParts.addBtn.setAttribute('aria-expanded', 'false');
    restoreMenuFocus();
}

// ＋-Menü schließt bei Klick daneben und mit Esc
document.addEventListener('click', e => {
    if (_neuParts && !_neuParts.addWrap.contains(e.target)) closeAddMenu();
});
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAddMenu();
});

function _mountNeuLayout() {
    if (_neuParts && _neuParts.hdr.isConnected) return;

    const container = document.querySelector('.container');
    const get = sel => container && container.querySelector(sel);
    const el = {
        title:  get(':scope > h1'),
        search: get(':scope > .search-container'),
        desc:   document.getElementById('descriptionToggleBtn'),
        topBar: get(':scope > .top-bar'),
        tabBar: document.getElementById('tabBar'),
        cats:   document.getElementById('categoriesContainer'),
        copy:   get(':scope > .copyright'),
        menu:   document.getElementById('mainMenuButton')     // „+“-Kugel → ⚙ in der Kopfzeile
    };
    if (!container || !el.tabBar || !el.cats || !el.topBar) return;

    if (!_neuParts) _neuParts = _buildNeuParts();
    const p = _neuParts;

    // Alten Platz markieren, damit „Klassisch“ alles exakt zurücksetzen kann
    _neuHome = Object.values(el).filter(Boolean).map(node => {
        const marker = document.createComment('layout-home');
        node.before(marker);
        return { el: node, marker };
    });

    if (el.title)  p.hdr.appendChild(el.title);
    if (el.search) p.hdr.appendChild(el.search);
    p.hdr.appendChild(p.actions);
    p.actions.appendChild(p.addWrap);
    if (el.desc)   p.actions.appendChild(el.desc);
    if (el.menu) {
        closeMenu();
        el.menu.dataset.classicText = el.menu.textContent;
        el.menu.textContent = '⚙';
        el.menu.title = 'Menü';
        p.actions.appendChild(el.menu);
    }

    p.pins.appendChild(el.topBar);
    p.rail.appendChild(el.tabBar);

    p.main.appendChild(el.cats);
    p.main.appendChild(p.foot);
    if (el.copy) p.main.appendChild(el.copy);

    container.prepend(p.hdr, p.pins, p.body);
    _scrollActiveTabIntoView();
}

function _unmountNeuLayout() {
    if (typeof clearInlineSearch === 'function') clearInlineSearch(true);   // Treffer nur in der neuen Ansicht
    closeAddMenu();
    const menuBtn = document.getElementById('mainMenuButton');
    if (menuBtn && menuBtn.dataset.classicText !== undefined) {
        menuBtn.textContent = menuBtn.dataset.classicText;
        menuBtn.removeAttribute('title');
        delete menuBtn.dataset.classicText;
    }
    _neuHome.forEach(({ el, marker }) => {
        if (marker.isConnected) marker.replaceWith(el);
    });
    _neuHome = [];
    if (_neuParts) {
        [_neuParts.hdr, _neuParts.pins, _neuParts.body].forEach(n => n.remove());
    }
    _closePinMorePopup();
}

/** Höhe der Kopfzeile für die klebende Seitenleiste (CSS: --neu-hdr-h) */
function _updateHeaderHeight() {
    if (!_neuParts || !isNeuLayout()) return;
    document.body.style.setProperty('--neu-hdr-h', _neuParts.hdr.offsetHeight + 'px');
}

/** Bei schmalem Fenster (Tabs als Leiste) den aktiven Tab sichtbar halten */
function _scrollActiveTabIntoView() {
    const tabBar = document.getElementById('tabBar');
    const active = tabBar && tabBar.querySelector('.tab-btn.active');
    if (!active || tabBar.scrollWidth <= tabBar.clientWidth) return;
    const a = active.getBoundingClientRect(), b = tabBar.getBoundingClientRect();
    tabBar.scrollLeft += (a.left - b.left) - (b.width - a.width) / 2;
}

// -----------------------------------------------------------------------
// Anzahl der Links je Tab in der Seitenleiste
// -----------------------------------------------------------------------

function _countLinks(categories, onlyFavorites) {
    let n = 0;
    Object.values(categories || {}).forEach(cat => {
        (cat.links || []).forEach(l => { if (!onlyFavorites || l.favorite) n++; });
    });
    return n;
}

/**
 * Zähler an die Tab-Knöpfe hängen (nur neue Ansicht). Der aktive Tab zählt
 * aus dem Arbeitsstand, alle anderen aus dem gespeicherten Stand.
 */
function updateTabCounts() {
    if (!isNeuLayout()) return;
    const tabBar = document.getElementById('tabBar');
    if (!tabBar) return;

    const configOf = id => id === activeTabId ? { categories: linkCategories } : getTabConfigById(id);
    let favTotal = 0;
    const counts = {};
    tabsList.forEach(tab => {
        const cfg = configOf(tab.id);
        if (!cfg) return;
        counts[tab.id] = _countLinks(cfg.categories, false);
        favTotal += _countLinks(cfg.categories, true);
    });
    counts.favorites = favTotal;

    tabBar.querySelectorAll('.tab-btn[data-tab]').forEach(btn => {
        let badge = btn.querySelector('.tab-btn-count');
        if (!badge) {
            badge = _div('tab-btn-count', 'span');
            btn.appendChild(badge);
        }
        const n = counts[btn.dataset.tab];
        badge.textContent = n === undefined ? '' : String(n);
    });
}

// -----------------------------------------------------------------------
// Pin-Chips in einer Zeile: was nicht passt, steckt hinter „+N“
// -----------------------------------------------------------------------

function fitPinChips() {
    const scroll = document.querySelector('#pinnedBar .top-bar-pinned-scroll');
    if (!scroll) return;
    scroll.querySelectorAll('.pinned-more').forEach(b => b.remove());
    const chips = [...scroll.querySelectorAll('.pinned-chip')];
    chips.forEach(c => { c.hidden = false; });
    if (!isNeuLayout() || scroll.scrollWidth <= scroll.clientWidth + 1) return;

    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'pinned-chip pinned-more';
    more.setAttribute('aria-haspopup', 'menu');
    scroll.appendChild(more);

    let hidden = 0;
    for (let i = chips.length - 1; i >= 0; i--) {
        chips[i].hidden = true;
        hidden++;
        more.textContent = '+' + hidden;
        if (scroll.scrollWidth <= scroll.clientWidth + 1) break;
    }
    more.title = hidden + ' weitere angepinnte Links';
    more.addEventListener('click', e => {
        e.stopPropagation();
        _togglePinMorePopup(more, chips.filter(c => c.hidden));
    });
}

function _closePinMorePopup() {
    const old = document.getElementById('pinMorePopup');
    if (old) old.remove();
}

function _togglePinMorePopup(anchor, chips) {
    if (document.getElementById('pinMorePopup')) { _closePinMorePopup(); return; }

    const menu = _div('hidden-tabs-popup pin-more-popup');
    menu.id = 'pinMorePopup';
    menu.setAttribute('role', 'menu');
    chips.forEach(chip => {
        const item = chip.cloneNode(true);          // echter Link, ohne ✕ (Lösen geht am Link per Rechtsklick)
        item.hidden = false;
        item.className = 'hidden-tabs-popup-item pin-more-item';
        item.setAttribute('role', 'menuitem');
        item.querySelectorAll('.pinned-chip-unpin').forEach(x => x.remove());
        item.addEventListener('click', _closePinMorePopup);
        menu.appendChild(item);
    });

    const r = anchor.getBoundingClientRect();
    menu.style.top  = (r.bottom + 6) + 'px';
    menu.style.left = Math.max(8, Math.min(r.left, window.innerWidth - 268)) + 'px';
    document.body.appendChild(menu);

    const close = e => {
        if (e.type === 'keydown' && e.key !== 'Escape') return;
        if (e.type === 'click' && menu.contains(e.target)) return;
        _closePinMorePopup();
        document.removeEventListener('click', close);
        document.removeEventListener('keydown', close);
    };
    setTimeout(() => {
        document.addEventListener('click', close);
        document.addEventListener('keydown', close);
    }, 0);
}

// -----------------------------------------------------------------------
// Kategorien in Spalten ohne Lücken (nur neue Ansicht)
// Jede Kategorie kommt – in gewohnter Reihenfolge – in die gerade kürzeste
// Spalte. Die Kacheln bleiben direkte Kinder des Rasters in unveränderter
// DOM-Reihenfolge (Drag & Drop, Tastatur, Alt+Pfeile); gesetzt wird nur ihre
// Position über --m-col / --m-row (siehe layout-neu.css).
// -----------------------------------------------------------------------

const MASONRY_MIN_COL = 360;   // Mindestbreite je Spalte in px
const MASONRY_GAP     = 14;    // Abstand zwischen Kacheln in px
const MASONRY_UNIT    = 2;     // Zeilenraster in px (grid-auto-rows)

let _neuObserved  = false;
let _masonryWidth = 0;

function _masonryGrid() {
    return document.querySelector('#categoriesContainer > .bento-grid');
}

/**
 * Kacheln eines Rasters verteilen – Standard: die Kategorien; die Suche in
 * der Seite (search-inline.js) übergibt ihr Raster mit den Trefferkarten.
 */
function layoutMasonryGrid(grid) {
    grid = grid || _masonryGrid();
    if (!grid) return;
    const items = [...grid.children].filter(el => el.classList.contains('category') || el.classList.contains('neu-hit-card'));

    if (!isNeuLayout()) {
        grid.style.removeProperty('grid-template-columns');
        items.forEach(el => { el.style.removeProperty('--m-col'); el.style.removeProperty('--m-row'); });
        return;
    }

    const width = grid.clientWidth;
    const cols  = Math.max(1, Math.min(items.length || 1, Math.floor((width + MASONRY_GAP) / (MASONRY_MIN_COL + MASONRY_GAP))));
    grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    if (grid === _masonryGrid()) _masonryWidth = width;

    const heights = items.map(el => el.getBoundingClientRect().height);   // einmal messen, dann setzen
    const colRows = new Array(cols).fill(0);
    items.forEach((el, i) => {
        let c = 0;
        for (let k = 1; k < cols; k++) if (colRows[k] < colRows[c]) c = k;   // bei Gleichstand links
        const span = Math.max(1, Math.ceil((heights[i] + MASONRY_GAP) / MASONRY_UNIT));
        el.style.setProperty('--m-col', String(c + 1));
        el.style.setProperty('--m-row', `${colRows[c] + 1} / span ${span}`);
        colRows[c] += span;
    });
}

/**
 * Beobachter einrichten (einmalig):
 * - neues Raster nach renderCategories() sofort verteilen, Zähler auffrischen
 * - Höhen- oder Breitenänderungen (Beschreibungen, Fenster) neu verteilen
 * - neu gezeichnete Tab-Leiste → Zähler, neu gezeichnete Pins → „+N“
 */
function _setupNeuObservers() {
    const container = document.getElementById('categoriesContainer');
    if (!container || _neuObserved) return;
    _neuObserved = true;

    let pending = false;
    const heights = new WeakMap();
    const resize = new ResizeObserver(entries => {
        // Nur bei echter Änderung: Rasterbreite oder Kachelhöhe (Platzierung selbst ändert keine Größe)
        const grid = _masonryGrid();
        const changed = entries.some(e => {
            if (e.target === grid) return grid.clientWidth !== _masonryWidth;
            const h = Math.round(e.contentRect.height);
            const before = heights.get(e.target);
            heights.set(e.target, h);
            return before !== undefined && before !== h;
        });
        if (!changed || pending || !isNeuLayout()) return;
        pending = true;
        requestAnimationFrame(() => { pending = false; layoutMasonryGrid(); });
    });

    const observeGrid = () => {
        resize.disconnect();
        const grid = _masonryGrid();
        if (!grid) return;
        resize.observe(grid);
        [...grid.children].forEach(el => resize.observe(el));
    };

    // renderCategories() baut das Raster neu → vor dem Zeichnen verteilen
    new MutationObserver(() => { layoutMasonryGrid(); observeGrid(); updateTabCounts(); })
        .observe(container, { childList: true });
    observeGrid();

    const tabBar = document.getElementById('tabBar');
    // Tab-Wechsel (Tab-Leiste wird neu gebaut) beendet eine laufende Suche in der Seite
    if (tabBar) new MutationObserver(() => {
        updateTabCounts();
        _scrollActiveTabIntoView();
        if (typeof isInlineSearchActive === 'function' && isInlineSearchActive()) clearInlineSearch(true);
    }).observe(tabBar, { childList: true });

    const pinnedBar = document.getElementById('pinnedBar');
    if (pinnedBar) new MutationObserver(() => fitPinChips())
        .observe(pinnedBar, { childList: true });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => { fitPinChips(); _updateHeaderHeight(); }, 80);
    });
}

// ========================================================================
// ENDE LAYOUT.JS v4.0
// ========================================================================
