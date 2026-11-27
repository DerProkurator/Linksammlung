// ========================================================================
// LINKSAMMLUNG - LAYOUT.JS v3.9
// ========================================================================
// Ansicht „Klassisch“ / „Kompakt“ – umschaltbar im Menü (👁️ Ansicht),
// gespeichert unter „linkLayoutMode“.
// Kompakt: Tabs ganz oben, darunter ⭐ und die angepinnten Links; die Leiste
// klebt beim Scrollen am oberen Rand. Die vorhandenen Elemente werden nur
// umgehängt – beim Zurückschalten wandern sie an ihren alten Platz.
// Abhängig von: config.js (storageGet/storageSet), ui.js (closeMenu),
//               search.js (openSearchModal)
// ========================================================================

const LAYOUT_STORAGE_KEY = 'linkLayoutMode';

let _layoutBar      = null;   // klebende Leiste (einmal gebaut, danach wiederverwendet)
let _layoutSentinel = null;   // 1-px-Markierung davor: liegt sie über dem Rand, klebt die Leiste
let _layoutTools    = null;
let _layoutTips     = null;   // <details>, in das die Tipp-Box eingeklappt wird
let _layoutHome     = [];     // { el, marker } – alter Platz der umgehängten Elemente

/**
 * Gespeicherte Ansicht beim Start anwenden (Standard: klassisch)
 */
function loadLayoutMode() {
    applyLayoutMode(storageGet(LAYOUT_STORAGE_KEY) === 'compact' ? 'compact' : 'classic');
}

/**
 * Zwischen klassischer und kompakter Ansicht umschalten (Menüeintrag)
 */
function toggleLayoutMode() {
    const next = isCompactLayout() ? 'classic' : 'compact';
    closeMenu();
    if (!storageSet(LAYOUT_STORAGE_KEY, next)) return;
    applyLayoutMode(next);
    window.scrollTo(0, 0);
}

function isCompactLayout() {
    return document.body.classList.contains('layout-compact');
}

/**
 * Body-Klasse setzen, Elemente umhängen, Menüeintrag beschriften
 */
function applyLayoutMode(mode) {
    const compact = mode === 'compact';
    if (compact) _mountCompactBar(); else _unmountCompactBar();
    document.body.classList.toggle('layout-compact', compact && !!_layoutBar && _layoutBar.isConnected);
    _setupCompactGrid();
    layoutCompactGrid();
    _updateLayoutMenuItem();
    _checkCompactBarStuck();
}

function _updateLayoutMenuItem() {
    const icon = document.getElementById('layoutToggleIcon');
    const text = document.getElementById('layoutToggleText');
    if (!icon || !text) return;
    if (isCompactLayout()) {
        icon.textContent = '↩️';
        text.textContent = 'Klassische Ansicht';
    } else {
        icon.textContent = '🧭';
        text.textContent = 'Kompakte Ansicht (Tabs oben)';
    }
}

// -----------------------------------------------------------------------
// Klebende Leiste
// -----------------------------------------------------------------------

function _buildCompactBar() {
    _layoutSentinel = document.createElement('div');
    _layoutSentinel.className = 'compact-sentinel';

    _layoutBar = document.createElement('div');
    _layoutBar.className = 'compact-bar';

    const row = document.createElement('div');
    row.className = 'compact-row';

    _layoutTools = document.createElement('div');
    _layoutTools.className = 'compact-tools';

    // Erscheint erst, wenn die Leiste klebt – das große Suchfeld ist dann weggescrollt
    const searchBtn = document.createElement('button');
    searchBtn.type = 'button';
    searchBtn.className = 'desc-toggle-btn compact-search-btn';
    searchBtn.title = 'Links durchsuchen (Strg+K)';
    searchBtn.innerHTML = '<span>🔍</span><span>Suchen</span><kbd>Strg K</kbd>';
    searchBtn.addEventListener('click', () => {
        if (typeof openSearchModal === 'function') openSearchModal();
    });

    _layoutTools.appendChild(searchBtn);
    _layoutBar.appendChild(row);

    window.addEventListener('scroll', _checkCompactBarStuck, { passive: true });
    window.addEventListener('resize', _fitCompactBar);
}

function _mountCompactBar() {
    if (_layoutBar && _layoutBar.isConnected) return;

    const container = document.querySelector('.container');
    const tabBar    = document.getElementById('tabBar');
    const topBar    = document.querySelector('.top-bar');
    const descBtn   = document.getElementById('descriptionToggleBtn');
    if (!container || !tabBar || !topBar) return;

    if (!_layoutBar) _buildCompactBar();

    // Alten Platz markieren, damit „Klassisch“ alles exakt zurücksetzen kann
    _layoutHome = [tabBar, topBar, descBtn].filter(Boolean).map(el => {
        const marker = document.createComment('layout-home');
        el.before(marker);
        return { el, marker };
    });

    const row = _layoutBar.querySelector('.compact-row');
    row.append(tabBar, _layoutTools);
    if (descBtn) _layoutTools.appendChild(descBtn);
    _layoutBar.appendChild(topBar);

    // Tipp-Box einklappen (an ihrer Stelle steht ein <details>)
    const tip = document.querySelector('.container > .drag-info');
    if (tip) {
        if (!_layoutTips) {
            _layoutTips = document.createElement('details');
            _layoutTips.className = 'compact-tips';
            const summary = document.createElement('summary');
            summary.textContent = '💡 Tipps & Tastenkürzel';
            _layoutTips.appendChild(summary);
        }
        const marker = document.createComment('layout-home');
        tip.before(marker);
        _layoutHome.push({ el: tip, marker });
        marker.after(_layoutTips);
        _layoutTips.appendChild(tip);
    }

    container.prepend(_layoutSentinel, _layoutBar);
    _fitCompactBar();
    _scrollActiveTabIntoView();
}

function _unmountCompactBar() {
    _layoutHome.forEach(({ el, marker }) => {
        if (marker.isConnected) marker.replaceWith(el);
    });
    _layoutHome = [];
    if (_layoutTips) _layoutTips.remove();
    if (_layoutBar) {
        _layoutBar.remove();
        _layoutBar.style.cssText = '';
        _layoutBar.classList.remove('stuck');
    }
    if (_layoutSentinel) _layoutSentinel.remove();
}

/**
 * Leiste randlos im Container: Der Innenabstand des Containers ist je nach
 * Fensterbreite verschieden (und links/rechts ungleich) – daher hier gemessen.
 */
function _fitCompactBar() {
    if (!_layoutBar || !_layoutBar.isConnected) return;
    const cs = getComputedStyle(_layoutBar.parentElement);
    _layoutBar.style.marginLeft   = '-' + cs.paddingLeft;
    _layoutBar.style.marginRight  = '-' + cs.paddingRight;
    _layoutBar.style.paddingLeft  = cs.paddingLeft;
    _layoutBar.style.paddingRight = cs.paddingRight;
}

/** Schatten + Such-Knopf, sobald die Leiste am oberen Rand klebt */
function _checkCompactBarStuck() {
    if (!_layoutBar || !_layoutSentinel || !_layoutBar.isConnected) return;
    _layoutBar.classList.toggle('stuck', _layoutSentinel.getBoundingClientRect().top < 0);
}

// -----------------------------------------------------------------------
// Kacheln ohne Lücken (nur kompakt)
// Jede Kategorie kommt – in gewohnter Reihenfolge – in die gerade kürzeste
// Spalte. Die Kacheln bleiben direkte Kinder des Rasters in unveränderter
// DOM-Reihenfolge (Drag & Drop, Tastatur, Alt+Pfeile); gesetzt wird nur ihre
// Position über --m-col / --m-row (siehe layout-compact.css).
// -----------------------------------------------------------------------

const MASONRY_MIN_COL = 400;   // Mindestbreite je Spalte in px
const MASONRY_GAP     = 14;    // Abstand zwischen Kacheln in px
const MASONRY_UNIT    = 2;     // Zeilenraster in px (grid-auto-rows)

let _masonryResize = null;
let _masonryWidth  = 0;

function _masonryGrid() {
    return document.querySelector('#categoriesContainer > .bento-grid');
}

function layoutCompactGrid() {
    const grid = _masonryGrid();
    if (!grid) return;
    const items = [...grid.children].filter(el => el.classList.contains('category'));

    if (!isCompactLayout()) {
        grid.style.removeProperty('grid-template-columns');
        items.forEach(el => { el.style.removeProperty('--m-col'); el.style.removeProperty('--m-row'); });
        return;
    }

    const width = grid.clientWidth;
    const cols  = Math.max(1, Math.min(items.length || 1, Math.floor((width + MASONRY_GAP) / (MASONRY_MIN_COL + MASONRY_GAP))));
    grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    _masonryWidth = width;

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
 * Beobachter einrichten (einmalig): neues Raster nach renderCategories() sofort
 * verteilen; Höhen- oder Breitenänderungen (Beschreibungen, Fenster) neu verteilen.
 */
function _setupCompactGrid() {
    const container = document.getElementById('categoriesContainer');
    if (!container || _masonryResize) return;

    let pending = false;
    const heights = new WeakMap();
    _masonryResize = new ResizeObserver(entries => {
        // Nur bei echter Änderung: Rasterbreite oder Kachelhöhe (Platzierung selbst ändert keine Größe)
        const grid = _masonryGrid();
        const changed = entries.some(e => {
            if (e.target === grid) return grid.clientWidth !== _masonryWidth;
            const h = Math.round(e.contentRect.height);
            const before = heights.get(e.target);
            heights.set(e.target, h);
            return before !== undefined && before !== h;
        });
        if (!changed || pending || !isCompactLayout()) return;
        pending = true;
        requestAnimationFrame(() => { pending = false; layoutCompactGrid(); });
    });

    const observeGrid = () => {
        _masonryResize.disconnect();
        const grid = _masonryGrid();
        if (!grid) return;
        _masonryResize.observe(grid);
        [...grid.children].forEach(el => _masonryResize.observe(el));
    };

    // renderCategories() baut das Raster neu → vor dem Zeichnen verteilen
    new MutationObserver(() => { layoutCompactGrid(); observeGrid(); })
        .observe(container, { childList: true });
    observeGrid();
}

/** Bei vielen Tabs den aktiven in den sichtbaren Teil der Leiste holen */
function _scrollActiveTabIntoView() {
    const tabBar = document.getElementById('tabBar');
    const active = tabBar && tabBar.querySelector('.tab-btn.active');
    if (!active || tabBar.scrollWidth <= tabBar.clientWidth) return;
    const a = active.getBoundingClientRect(), b = tabBar.getBoundingClientRect();
    tabBar.scrollLeft += (a.left - b.left) - (b.width - a.width) / 2;
}

// ========================================================================
// ENDE LAYOUT.JS v3.9
// ========================================================================
