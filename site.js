/* site.js - skrypty wspolne dla wszystkich stron (jedna linia w stopce, przed </body>).
   Wymaga GSAP i ScrollTrigger (ladowane przez Webflow).

   1. TLO i HEADER      data-background-color, data-header
   2. MENU              .sh-toggle i aside.menu
   3. FOOTER            .sf: odslanianie przy przewijaniu
   4. LOGO REEL         data-logo-reel
   5. DYMEK KURSORA     data-c
   6. PRZESUWANIE       .js-slides: lapiesz i przesuwasz w poziomie
   7. PLYNNE PRZEWIJANIE  Lenis, tylko gdy strona laduje biblioteke lenis przed site.js
   8. WOLNIEJSZE TLO     .media-hero-exp i [data-animate="parallax"]: tlo przewija sie wolniej
   9. GALERIA PIONOWA   .gallery-vertical: filmy przenikaja sie razem z tekstami
   10. ROZWIJANE WIERSZE li z przyciskiem (.icon-toggle-v2) i trescia .h-0 pod nim
   11. DUZA LISTA       .case-list: przewijaja sie karty, media pod nimi sie przenikaja
   12. MALA LISTA       .list-dd: klikniecie w .list-dd__toggle otwiera wiersz (is-open)
   16. HERO GASNIE      .media-hero: media gasna, gdy tytul minie srodek ekranu
   17. ODSLANIANIE MEDIOW  [data-animate="reveal"]: pole media rosnie od 0.8 przy przewijaniu
   18. WYNURZANIE       [data-animate="rise"]: element wjezdza od dolu i nabiera widocznosci
   19. FILMY MUX        mux-player laduje sie i gra dopiero przy ekranie
   20. MOZAIKA WJEZDZA  .mosaic__grid: kafelki podjezdzaja do gory jak w Misji 50/30 (czesc 18)

   Kazda czesc dziala tylko, gdy znajdzie swoje elementy.
   W <head> strony zostaje maly skrypt ustawiajacy kolor na starcie. */

// blad w jednej czesci nie zatrzymuje pozostalych
function runPart(name, part) {
  try { part(); } catch (error) { console.error('site.js: ' + name, error); }
}

/* =================== 1. TLO i HEADER =================== */
runPart('tlo i header', () => {
  /* theme.js - kolor tla (site-background) i wyglad headera (.sh) w jednym miejscu.

     SITE-BACKGROUND (stan startowy po zaladowaniu):
       data-background-color="white"   kolor tla
       data-header="light"             light = jasne tlo, czarny tekst; dark = ciemne tlo, bialy tekst

     Sekcje .et:
       data-background-color="blue"    nazwa zmiennej koloru z Webflow (Variables), np.
                                       white, black, blue, green, red, orange, yellow;
                                       mozna tez wpisac #hex. Stare data-bg-1 ... 4 tez dzialaja.
       klasy light / dark              tylko jako wyjatek: wymuszaja wyglad headera

     Pole media (figure w SECTION.PANEL):
       data-figure-color="blue"        kolor tla samego pola: nazwa zmiennej lub #hex;
                                       "transparent" albo puste = brak koloru

     Proporcje (wysokosc z szerokosci), klasa .ratio:
       data-ratio="16/9"               wysokosc auto, wyliczona z szerokosci
       data-ratio-mobile="20/13"       to samo na telefonie (do 649px), opcjonalnie

     Dowolny element:
       data-scale="30%"                szerokosc elementu (samo 30 = 30%), max 100% rodzica

     Dowolny element z klasa .bg-color:
       data-bg-color="blue"            ustawia --bg-color (nazwa zmiennej lub #hex); klasa .bg-color robi z tego tlo

     Tlo zmienia sie wg sekcji na srodku ekranu, header wg sekcji pod nim. */
  (() => {
    // kolory nazwane = zmienne z Webflow (--white, --blue ...); nowe dodajesz w panelu Variables
    const OLD = { 1: 'black', 2: 'white', 3: 'blue', 4: 'green' }; // data-bg-N bez wartosci
    const BG_PROBE = 0.5; // 0 = gorna krawedz ekranu, 0.5 = srodek, 1 = dolna

    const root = document.documentElement;
    const sh = document.querySelector('.sh');
    const toggleBg = sh && sh.querySelector('.sh-toggle__bg');

    // zamienia nazwe / #hex / rgb() na { css, theme }; zla wartosc = null
    const tester = document.createElement('span');
    tester.style.display = 'none';
    document.body.appendChild(tester);
    function readColor(value) {
      const raw = String(value || '').trim();
      if (!raw) return null;
      const name = raw.replace(/^--/, '');
      const variable = /^[A-Za-z0-9_-]+$/.test(name) ? getComputedStyle(root).getPropertyValue('--' + name.toLowerCase()).trim() : '';
      const css = variable || raw;
      tester.style.color = '';
      tester.style.color = css;
      if (!tester.style.color) return null;
      const [r, g, b, a = 1] = (getComputedStyle(tester).color.match(/[\d.]+/g) || []).map(Number);
      if (b === undefined || a === 0) return null;
      const lightness = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      return { css, theme: lightness > 0.55 ? 'light' : 'dark' };
    }

    function sectionColor(el) {
      const direct = readColor(el.getAttribute('data-background-color'));
      if (direct) return direct;
      for (let i = 1; i <= 4; i++) {
        if (el.hasAttribute('data-bg-' + i)) return readColor(el.getAttribute('data-bg-' + i) || OLD[i]);
      }
      return null;
    }

    /* ---------- kolor pola media (figure) ---------- */
    document.querySelectorAll('[data-figure-color]').forEach((el) => {
      const color = readColor(el.getAttribute('data-figure-color'));
      if (color) el.style.backgroundColor = color.css;
    });

    /* ---------- kolor tla dowolnego elementu: klasa .bg-color + data-bg-color ---------- */
    document.querySelectorAll('[data-bg-color]').forEach((el) => {
      const raw = el.getAttribute('data-bg-color').trim();
      const color = readColor(raw);
      if (!color) return;
      // nazwa zmiennej: zostaje var(--nazwa), zeby kolor zmienial sie razem z motywem
      const isVar = /^[A-Za-z0-9_-]+$/.test(raw) && getComputedStyle(root).getPropertyValue('--' + raw.replace(/^--/, '').toLowerCase()).trim();
      el.style.setProperty('--bg-color', isVar ? 'var(--' + raw.replace(/^--/, '').toLowerCase() + ')' : color.css);
    });

    /* ---------- szerokosc dowolnego elementu: data-scale="30%" (albo samo 30) -> --scale ---------- */
    document.querySelectorAll('[data-scale]').forEach((el) => {
      const v = el.getAttribute('data-scale').trim();
      if (v) el.style.setProperty('--scale', /^[\d.]+$/.test(v) ? v + '%' : v);
    });

    /* ---------- proporcje elementu: klasa .ratio + data-ratio="16/9" -> --ratio ---------- */
    document.querySelectorAll('[data-ratio]').forEach((el) => {
      const v = el.getAttribute('data-ratio').trim();
      if (v) el.style.setProperty('--ratio', v);
    });
    document.querySelectorAll('[data-ratio-mobile]').forEach((el) => {
      const v = el.getAttribute('data-ratio-mobile').trim();
      if (v) el.style.setProperty('--ratio-mobile', v);
    });

    const items = [...document.querySelectorAll('.et, [data-background-color]:not(.site-background)')]
      .map((el) => {
        const color = sectionColor(el);
        const forced = el.classList.contains('light') ? 'light' : el.classList.contains('dark') ? 'dark' : null;
        return { el, color, header: forced || (color && color.theme) };
      })
      .filter((item) => item.color || item.header);

    // ostatni pasujacy = najbardziej wewnetrzny element pod danym punktem
    function at(y, list) {
      for (let i = list.length - 1; i >= 0; i--) {
        const el = list[i].el;
        if (!el.offsetHeight) continue; // ukryte sekcje
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) return list[i];
      }
      return null;
    }

    const bgItems = items.filter((item) => item.color);
    const headerItems = items.filter((item) => item.header);

    /* ---------- tlo ---------- */
    let currentBg = null;
    function setBackground(color) {
      if (!color || color.css === currentBg) return;
      currentBg = color.css;
      root.style.setProperty('--theme-background', color.css);
      root.classList.toggle('is-text-dark', color.theme === 'light');
    }

    /* ---------- header ---------- */
    const THEMES = {
      light: { sh: ['is-light', 'text-black'], bg: ['bg-black/10'] },
      dark: { sh: ['is-dark', 'text-white'], bg: ['bg-white/15'] },
    };
    let headerTheme = null;
    let menuOpen = !!sh && sh.classList.contains('is-menu');

    function applyHeader(name) {
      if (!sh) return;
      Object.entries(THEMES).forEach(([key, theme]) => {
        if (key === name) return;
        sh.classList.remove(...theme.sh);
        if (toggleBg) toggleBg.classList.remove(...theme.bg);
      });
      if (!name) return;
      sh.classList.add(...THEMES[name].sh);
      if (toggleBg) toggleBg.classList.add(...THEMES[name].bg);
    }

    function update() {
      const bg = at(window.innerHeight * BG_PROBE, bgItems);
      if (bg) setBackground(bg.color);
      if (!sh) return;
      const under = at(sh.offsetHeight / 2, headerItems);
      if (under) headerTheme = under.header; // brak sekcji pod headerem: zostaje poprzedni
      applyHeader(menuOpen ? 'dark' : headerTheme);
    }

    /* ---------- stan startowy z SITE-BACKGROUND ---------- */
    const start = document.querySelector('.site-background');
    if (start) {
      const color = readColor(start.getAttribute('data-background-color'));
      setBackground(color);
      const header = String(start.getAttribute('data-header') || '').trim().toLowerCase();
      headerTheme = THEMES[header] ? header : color && color.theme;
    }

    /* ---------- zwijanie headera przy przewijaniu ---------- */
    let lastY = window.scrollY;
    function updateCollapse() {
      if (!sh) return;
      const y = window.scrollY;
      const delta = y - lastY;
      if (Math.abs(delta) > 4) {
        if (delta > 0 && y > 0) sh.classList.add('is-collapsed');
        else if (delta < 0) sh.classList.remove('is-collapsed');
        lastY = y;
      }
      if (y <= 0) sh.classList.remove('is-collapsed');
    }

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        update();
        updateCollapse();
        ticking = false;
      });
    }

    // otwarte menu: header zawsze 'dark'
    if (sh) {
      new MutationObserver(() => {
        const open = sh.classList.contains('is-menu');
        if (open === menuOpen) return;
        menuOpen = open;
        update();
      }).observe(sh, { attributes: true, attributeFilter: ['class'] });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  })();
});

/* =================== 2. MENU =================== */
// .sh-toggle otwiera aside.menu, .sh dostaje .is-menu. Wyglad i tempo: CSS w etet.css.
document.addEventListener('DOMContentLoaded', () => runPart('menu', () => {
  const header = document.querySelector('.sh');
  const toggle = document.querySelector('.sh-toggle');
  const menu = document.querySelector('aside.menu');
  if (!header || !toggle || !menu) return;

  // opoznienia: pierwszy po .3s, kazdy nastepny o .1s pozniej
  menu.querySelectorAll('.js-fade, .js-fade-up').forEach((el, i) => {
    el.style.setProperty('--delay', (0.3 + i * 0.1) + 's');
  });

  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    header.classList.toggle('is-menu', open);
    document.documentElement.classList.toggle('overflow-hidden', open);
    menu.setAttribute('aria-hidden', String(!open));
    menu.setAttribute('aria-modal', String(open));
    menu.inert = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Zamknij' : 'Otwórz menu');
  }

  toggle.addEventListener('click', (e) => {
    e.preventDefault();
    setMenu(!header.classList.contains('is-menu'));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-menu')) {
      setMenu(false);
      toggle.focus();
    }
  });

  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });

  setMenu(false);
}));

/* =================== 3. FOOTER =================== */
// [data-scroll] = odslaniane clip-path, [data-opacity] = warstwa 1 -> 0,
// rodzic footera dostaje padding-bottom rowny wysokosci footera.
document.addEventListener('DOMContentLoaded', () => runPart('footer', () => {
  const footer = document.querySelector('.sf');
  const footerInner = footer ? footer.querySelector('[data-scroll]') : null;
  const footerOverlay = footer ? footer.querySelector('[data-opacity]') : null;
  if (!footer || !footerInner || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // element, po ktorym zaczynamy odslaniac footer
  const revealTrigger = footer.previousElementSibling || document.querySelector('main');
  if (!revealTrigger) return;

  const getFooterHeight = () => footer.offsetHeight;

  function updateFooterSpace() {
    const parent = footer.parentElement;
    if (parent) parent.style.paddingBottom = `${getFooterHeight()}px`;
  }

  function updateFooterReveal(progress) {
    footerInner.style.clipPath = `inset(${100 - progress * 100}% 0 0 0)`;
    if (footerOverlay) footerOverlay.style.opacity = 1 - progress;
  }

  updateFooterSpace();
  updateFooterReveal(0);

  ScrollTrigger.create({
    trigger: revealTrigger,
    start: 'bottom bottom',
    end: () => `+=${getFooterHeight()}`,
    scrub: true,
    onUpdate: (self) => updateFooterReveal(self.progress),
    onRefresh: (self) => {
      updateFooterSpace();
      updateFooterReveal(self.progress);
    },
  });

  window.addEventListener('resize', updateFooterSpace);

  // tresc doladowana pozniej (np. posty Elfsight, "Zaladuj wiecej") zmienia wysokosc
  // strony: przeliczamy punkty ScrollTriggera, inaczej footer odslania sie za wczesnie
  if (window.ResizeObserver) {
    const content = footer.parentElement;
    let lastHeight = content.offsetHeight;
    let timer;
    new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (content.offsetHeight === lastHeight) return;
        lastHeight = content.offsetHeight;
        ScrollTrigger.refresh();
      }, 200);
    }).observe(content);
  }
}));

/* =================== 4. LOGO REEL =================== */
// data-logo-reel = co ile ms zmiana (prop SPEED), data-logo-color = kolor (FILL COLOR),
// data-logo-scale = wielkosc (SCALE). CSS w etet.css.
document.addEventListener('DOMContentLoaded', () => runPart('logo reel', () => {
  document.querySelectorAll('[data-logo-reel]').forEach((reel) => {
    // loga SVG maja fill: currentColor, wiec wystarczy ustawic color na kontenerze
    const color = (reel.dataset.logoColor || '').trim();
    if (color && color !== 'currentColor') reel.style.color = color;

    // 1 = bez zmian, 1.4 = o 40% wieksze (przecinek tez dziala)
    const scale = parseFloat(String(reel.dataset.logoScale || '').replace(',', '.'));
    if (scale > 0) reel.style.setProperty('--logo-scale', scale);

    const items = [...reel.children];
    if (items.length < 2) { if (items[0]) items[0].classList.add('is-active'); return; }

    const delay = Number(reel.dataset.logoReel) || 600;
    // przejscie trwa 70% czasu miedzy zmianami
    reel.style.setProperty('--reel-time', Math.round(delay * 0.7) + 'ms');
    reel.style.setProperty('--reel-shift', '18px');

    let index = 0;
    let timer = null;
    let visible = false;

    items[0].classList.add('is-active');

    function next() {
      const current = items[index];
      index = (index + 1) % items.length;
      items.forEach((el) => el.classList.remove('is-leaving'));
      current.classList.remove('is-active');
      current.classList.add('is-leaving');
      items[index].classList.add('is-active');
    }

    function play() { if (!timer && visible && !document.hidden) timer = setInterval(next, delay); }
    function stop() { clearInterval(timer); timer = null; }

    // dziala tylko, gdy sekcja jest na ekranie
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? play() : stop();
    }, { threshold: 0.3 }).observe(reel);

    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
  });
}));

/* =================== 5. DYMEK KURSORA =================== */
/* cursor.js - dymek przy kursorze.

   Dymek: jesli na stronie jest div z klasa js-cursor, uzywany jest on;
          jesli go nie ma, skrypt sam tworzy dymek z podstawowym wygladem (CLASSES).
   Element:  data-c="..."  to, co ma sie pokazac w dymku (tekst albo kod <svg>).
   Dymek pojawia sie tylko nad elementami z data-c i tylko przy myszce
   (na dotyku nie ma go wcale). Wymaga GSAP. */
document.addEventListener('DOMContentLoaded', () => {
  /* >>> PODSTAWOWY WYGLAD DYMKA <<< (klasy z etet.css) */
  const CLASSES = 'fixed -top-50 left-0 bg-black/50 backdrop-blur-md text-white text-center h-40 px-22 text-15 rounded-[.5rem] uppercase condensed flex items-center justify-center pointer-events-none z-10 js-cursor';

  if (!window.gsap || !document.querySelector('[data-c], .js-cursor')) return;
  // pomija dymek ze starego komponentu CURSOR (siedzi w [data-cursor])
  let bubble = [...document.querySelectorAll('.js-cursor')].find((el) => !el.closest('[data-cursor]'));
  if (!bubble) {
    bubble = document.createElement('div');
    bubble.className = CLASSES;
    bubble.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bubble);
  }
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    bubble.style.display = 'none';
    return;
  }

  gsap.set(bubble, { xPercent: -50, autoAlpha: 0, scale: 0.8 });
  const moveX = gsap.quickTo(bubble, 'x', { duration: 0.4, ease: 'power3.out' });
  const moveY = gsap.quickTo(bubble, 'y', { duration: 0.4, ease: 'power3.out' });

  let x = 0;
  let y = 0;
  let current = null; // element z data-c, nad ktorym jest myszka

  function show(el) {
    if (el === current) return;
    if (el) {
      // wchodzac nad element, dymek staje od razu przy kursorze (nie przylatuje z rogu)
      if (!current) gsap.set(bubble, { x, y });
      bubble.innerHTML = el.getAttribute('data-c').replace(/&quot;/g, '"');
    }
    current = el;
    gsap.to(bubble, { autoAlpha: el ? 1 : 0, scale: el ? 1 : 0.8, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
  }

  function update(target) {
    const el = target && target.closest ? target.closest('[data-c]') : null;
    show(el && el.getAttribute('data-c').trim() ? el : null); // pusty data-c = bez dymka
    moveX(x);
    moveY(y);
  }

  window.addEventListener('pointermove', (event) => {
    x = event.clientX;
    y = event.clientY;
    update(event.target);
  }, { passive: true });

  window.addEventListener('scroll', () => update(document.elementFromPoint(x, y)), { passive: true });
  document.documentElement.addEventListener('mouseleave', () => show(null));
});

/* =================== 6. PRZESUWANIE .js-slides =================== */
// Kazdy element .js-slides mozna zlapac myszka (albo palcem) i przesunac w poziomie.
// Przesuwa sie tylko tyle, ile jego zawartosc wystaje poza szerokosc. Wymaga GSAP Draggable.
document.addEventListener('DOMContentLoaded', () => runPart('przesuwanie', () => {
  const tracks = [...document.querySelectorAll('.js-slides')];
  if (!tracks.length || !window.gsap || !window.Draggable) return;
  gsap.registerPlugin(...[window.Draggable, window.InertiaPlugin].filter(Boolean));

  tracks.forEach((track) => {
    // zeby przegladarka nie "wyciagala" obrazkow przy przeciaganiu
    track.querySelectorAll('img').forEach((img) => { img.draggable = false; });

    const overflow = () => Math.max(0, track.scrollWidth - track.clientWidth);

    const drag = Draggable.create(track, {
      type: 'x',
      inertia: !!window.InertiaPlugin,   // po puszczeniu jeszcze chwile plynie
      edgeResistance: 0.8,               // opor na koncach (1 = twarda sciana)
      dragClickables: true,
      cursor: 'grab',
      activeCursor: 'grabbing',
      bounds: { minX: -overflow(), maxX: 0 },
    })[0];

    // po zmianie szerokosci (okno, obrazki) przelicza zakres
    function refresh() {
      const min = -overflow();
      drag.applyBounds({ minX: min, maxX: 0 });
      const x = Number(gsap.getProperty(track, 'x'));
      if (x < min) gsap.set(track, { x: min });
      drag.update();
    }

    window.addEventListener('resize', refresh);
    window.addEventListener('load', refresh);
  });
}));

/* tryb slajdow dla czesci 7 */
function panelSlides(lenis, panels) {
  /* >>> TU ZMIENIASZ ZMIANE SLAJDU <<< */
  const DURATION = 0.9;    // czas przejscia w sekundach
  const MOSAIC_DURATION = 1.8; // przejazd NA mozaike jest wolniejszy, zeby bylo widac wjazd kafelkow
  const QUIET = 180;       // ms ciszy, po ktorych ruch na myszce/gladziku liczy sie jako nowy
  const START = 4;         // ile ruchu (px) wystarczy, zeby zmienic slajd
  const SWIPE = 40;        // minimalny ruch palcem w px

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let busy = false;
  let lastWheel = 0;
  let lastDirection = 0;
  let sum = 0;        // ruch zebrany od poczatku gestu
  let floor = 0;      // poziom, do ktorego opadl ruch
  let used = false;   // ten gest juz zmienil slajd
  let touch = null;
  let timer;

  // przystanki: poczatek kazdego panelu i sam dol strony (odslonieta stopka)
  function stops() {
    const view = window.innerHeight;
    const list = [];
    panels().forEach((panel) => {
      const top = Math.round(panel.getBoundingClientRect().top + window.scrollY);
      list.push(top);
      // panel wyraznie wyzszy niz ekran (dlugi tekst na telefonie) przechodzi sie po ekranie.
      // Mozaika ma zawsze jeden ekran (100vh), wiec jeden przystanek.
      if (panel.classList.contains('mosaic') || panel.offsetHeight <= view * 1.2) return;
      // krok = wysokosc panelu / liczba ekranow, a nie window.innerHeight: na iPhonie
      // innerHeight zmienia sie z paskiem Safari i slajdy (100svh) by sie rozjezdzaly
      const count = Math.max(2, Math.round(panel.offsetHeight / view));
      const step = panel.offsetHeight / count;
      for (let i = 1; i < count; i++) list.push(Math.round(top + i * step));
    });
    list.push(Math.round(lenis.limit));
    return list.map((y) => Math.min(y, Math.round(lenis.limit))).sort((a, b) => a - b);
  }

  function go(direction) {
    if (busy) return;
    const here = window.scrollY;
    const list = stops();
    const target = direction > 0
      ? list.find((y) => y > here + 4)
      : [...list].reverse().find((y) => y < here - 4);
    if (target === undefined) return;
    busy = true;
    const toMosaic = panels().some((p) => p.classList.contains('mosaic')
      && Math.abs(Math.round(p.getBoundingClientRect().top + window.scrollY) - target) < 4);
    const duration = toMosaic ? MOSAIC_DURATION : DURATION;
    const done = () => { busy = false; clearTimeout(timer); };
    timer = setTimeout(done, duration * 1000 + 300); // zabezpieczenie
    lenis.scrollTo(target, { duration, easing: ease, lock: true, force: true, onComplete: done });
  }

  // otwarte menu i pola formularza przewijaja sie po swojemu
  const own = (event) => event.target.closest && event.target.closest('[data-lenis-prevent]');
  const menuOpen = () => !!document.querySelector('.sh.is-menu');
  function blocked(event) {
    if (own(event)) return true;
    if (!menuOpen()) return false;
    event.preventDefault();
    return true;
  }

  // Myszka dotykowa i gladzik wysylaja serie malych impulsow, ktora po puszczeniu jeszcze
  // dlugo "plynie". Sumujemy poczatek ruchu i zmieniamy slajd raz na jeden ruch.
  window.addEventListener('wheel', (event) => {
    if (event.ctrlKey || blocked(event)) return;                  // ctrl = powiekszanie
    const x = Math.abs(event.deltaX);
    const size = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : 1);
    if (x > Math.abs(event.deltaY) * 3) return;                   // wyraznie w poziomie
    event.preventDefault();
    const direction = Math.sign(event.deltaY);
    if (!direction) return;

    const now = performance.now();
    // nowy ruch: po chwili ciszy, w przeciwna strone, albo gdy "plyniecie" znow przyspiesza
    const again = used && !busy && size > floor * 1.5 + 6;
    if (now - lastWheel > QUIET || direction !== lastDirection || again) {
      used = false;
      sum = 0;
    }
    lastWheel = now;
    lastDirection = direction;

    // w trakcie przejscia pamietamy biezacy poziom, potem najnizszy poziom "plyniecia"
    if (used) { floor = busy ? size : Math.min(floor, size); return; }
    sum += size;
    if (sum < START) return;
    used = true;
    floor = size;
    go(direction); // w trakcie przejscia go() nic nie robi
  }, { passive: false });

  window.addEventListener('touchstart', (event) => {
    touch = event.touches.length === 1
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY, used: false }
      : null;
  }, { passive: true });

  window.addEventListener('touchmove', (event) => {
    if (!touch || event.touches.length !== 1 || blocked(event)) return;
    const dx = touch.x - event.touches[0].clientX;
    const dy = touch.y - event.touches[0].clientY;
    if (Math.abs(dx) > Math.abs(dy)) return;                      // przesuwanie w poziomie
    event.preventDefault();
    if (!touch.used && Math.abs(dy) > SWIPE) { touch.used = true; go(Math.sign(dy)); }
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    if (menuOpen() || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.target.closest && event.target.closest('input, textarea, select, button, [contenteditable]')) return;
    let direction = 0;
    if (event.key === 'ArrowDown' || event.key === 'PageDown') direction = 1;
    if (event.key === 'ArrowUp' || event.key === 'PageUp') direction = -1;
    if (event.key === ' ') direction = event.shiftKey ? -1 : 1;
    if (!direction) return;
    event.preventDefault();
    go(direction);
  });

  // po zmianie rozmiaru okna wraca do najblizszego slajdu
  let resizeTimer;
  let width = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === width) return; // na telefonie sam pasek adresu to nie zmiana
    width = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const here = window.scrollY;
      const near = stops().reduce((a, b) => (Math.abs(b - here) < Math.abs(a - here) ? b : a));
      lenis.scrollTo(near, { immediate: true, force: true });
    }, 250);
  });
}

/* =================== 7. PLYNNE PRZEWIJANIE (Lenis) =================== */
// Wlacza sie tylko na stronach, ktore przed site.js laduja biblioteke:
//   <script src="https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.min.js"></script>
// Usuniecie tej linii wylacza efekt. Przy "ogranicz ruch" w systemie nie dziala.
document.addEventListener('DOMContentLoaded', () => runPart('lenis', () => {
  if (!window.Lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* >>> TU ZMIENIASZ MIEKKOSC <<< */
  const LERP = 0.1; // mniej = bardziej "plynie" (0.06), wiecej = szybciej reaguje (0.15)

  const menu = document.querySelector('aside.menu');
  if (menu) menu.setAttribute('data-lenis-prevent', ''); // menu przewija sie po swojemu
  // dlugi tekst w polu formularza przewija sie w polu, nie cala strona
  document.querySelectorAll('textarea').forEach((field) => field.setAttribute('data-lenis-prevent', ''));

  // TRYB SLAJDOW: tylko na stronach, ktore przed site.js maja <script>window.PANEL_SLIDES = true;</script>
  // Jeden ruch (kolko, gladzik, palec, strzalka) = jeden .panel. Nie da sie stanac w polowie.
  const panels = () => [...document.querySelectorAll('.panel')].filter((p) => !p.classList.contains('sf'));
  const slideMode = !!window.PANEL_SLIDES && panels().length > 1;

  // slajdy: przegladarka nie przywraca przewiniecia po odswiezeniu (Safari wskakiwal na 3. panel,
  // bo wysokosci panelu zmieniaja sie po zaladowaniu); odswiezona strona zaczyna od gory
  if (slideMode && 'scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
    if (!location.hash) window.scrollTo(0, 0);
  }

  const lenis = new window.Lenis({
    lerp: LERP,
    anchors: true,
    virtualScroll: slideMode ? () => false : undefined, // w trybie slajdow gesty obslugujemy sami
  });
  window.lenis = lenis;
  if (slideMode) runPart('slajdy', () => panelSlides(lenis, panels));

  if (window.gsap && window.ScrollTrigger) {
    // jeden zegar z GSAP, zeby footer i parallax szly rowno z przewijaniem
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  // otwarte menu: strona pod spodem stoi
  const header = document.querySelector('.sh');
  if (header) {
    new MutationObserver(() => {
      header.classList.contains('is-menu') ? lenis.stop() : lenis.start();
    }).observe(header, { attributes: true, attributeFilter: ['class'] });
  }
}));

/* =================== 8. WOLNIEJSZE TLO (.media-hero-exp, [data-animate="parallax"]) =================== */
// Pierwsze dziecko sekcji .media-hero-exp (tlo) albo element z data-animate="parallax"
// przewija sie wolniej niz reszta. Rozmiary i uklad
// zostaja bez zmian: na starcie tlo stoi tam, gdzie zwykle, przesuwa sie dopiero
// przy przewijaniu. Przy "ogranicz ruch" w systemie nie dziala.
document.addEventListener('DOMContentLoaded', () => runPart('wolniejsze tlo', () => {
  const sections = document.querySelectorAll('.media-hero-exp');
  const parallaxMedia = document.querySelectorAll('[data-animate="parallax"]');
  if ((!sections.length && !parallaxMedia.length) || !window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  /* >>> TU ZMIENIASZ SILE EFEKTU <<< */
  const SLOWER = 0.25; // 0 = bez efektu, 0.25 = tlo jedzie o 1/4 wolniej, 0.5 = o polowe

  // para: sekcja (wyznacza moment i dlugosc ruchu) + tlo (to, co jedzie wolniej)
  const pairs = [];
  sections.forEach((section) => {
    const first = section.firstElementChild;
    if (!first) return;
    // div bez wlasnej wysokosci: ruszamy jego zawartosc (inaczej tlo by zniklo)
    const background = first.offsetHeight ? first : first.firstElementChild;
    if (background) pairs.push([section, background]);
  });
  // ten sam efekt w dowolnej sekcji: pole media z ANIMATION = parallax
  // (np. FIGURE.MEDIA-FILL.ABSOLUTE w MEDIA BIG PARALLAX); sekcja = najblizsza <section>
  parallaxMedia.forEach((media) => pairs.push([media.closest('section') || media.parentElement, media]));

  pairs.forEach(([section, background]) => {
    gsap.fromTo(background, { y: 0 }, {
      y: () => section.offsetHeight * SLOWER,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
  });
}));

/* =================== 9. GALERIA PIONOWA (.gallery-vertical) =================== */
// Warstwy z filmami (cale DIV.ABSOLUTE.INSET-0 w slocie .gallery-vertical__medias) leza
// jedna na drugiej i stoja w miejscu, teksty (.site-grid) przewijaja sie. Gdy kolejny tekst dojdzie okolo srodka
// ekranu, kolejna warstwa przenika na wierzch. W gore dziala odwrotnie.
document.addEventListener('DOMContentLoaded', () => runPart('galeria pionowa', () => {
  const galleries = document.querySelectorAll('.gallery-vertical');
  if (!galleries.length) return;

  /* >>> TU ZMIENIASZ PRZENIKANIE <<< */
  const FADE = 0.6;      // czas przenikania w sekundach
  const CHANGE_AT = 0;   // gdzie jest srodek poprzedniego tekstu: 0 = gorna krawedz, 0.25 = 1/4 ekranu
  const TEXT_IN = 0.5;   // droga od dolnej krawedzi do pelnej widocznosci (0.5 = pelne na srodku)
  const DELAY = 0.1;     // opoznienie 3. dziecka wobec 2. (czesc ekranu)

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  galleries.forEach((gallery) => {
    const videos = [...gallery.querySelectorAll('.gallery-vertical__medias > * > *')]; // cale warstwy
    const texts = [...gallery.querySelectorAll('.site-grid')]
      .filter((text) => !text.closest('.gallery-vertical__medias'));
    if (videos.length < 2 || texts.length < 2) return;

    let active = -1;
    let waiting = false;
    let inView = false;
    let pauseTimer = 0;

    const players = (layer) => [...layer.querySelectorAll('mux-player, video')];
    const mayPlay = (i) => inView && i === active;

    function stopHidden() {
      videos.forEach((layer, i) => {
        if (!mayPlay(i)) players(layer).forEach((player) => player.pause?.());
      });
    }

    function syncPlayback() {
      videos.forEach((layer, i) => {
        if (mayPlay(i)) players(layer).forEach((player) => player.play?.()?.catch(() => {}));
      });
      // poprzedni film gra jeszcze przez czas przenikania, potem staje
      clearTimeout(pauseTimer);
      pauseTimer = setTimeout(stopHidden, inView ? FADE * 1000 : 0);
    }

    function update() {
      waiting = false;
      if (!calm) {
        const vh = window.innerHeight;
        texts.forEach((text, i) => {
          if (!i || !text.firstElementChild) return; // pierwszy tekst zawsze widoczny
          const passed = vh - text.getBoundingClientRect().top; // ile tekst wjechal na ekran
          [...text.firstElementChild.children].slice(1).forEach((child, n) => {
            const shown = (passed - vh * DELAY * n) / (vh * TEXT_IN);
            child.style.opacity = Math.min(1, Math.max(0, shown));
          });
        });
      }
      const line = window.innerHeight * CHANGE_AT;
      let next = 0;
      texts.forEach((text, i) => {
        if (!i) return;
        const previous = texts[i - 1].getBoundingClientRect();
        if (previous.top + previous.height / 2 <= line) next = i;
      });
      next = Math.min(next, videos.length - 1);
      if (next === active) return;
      active = next;
      // filmy pod aktywnym zostaja widoczne, wiec przy zmianie nie przeswituje tlo
      videos.forEach((video, i) => { video.style.opacity = i <= active ? '1' : '0'; });
      syncPlayback();
    }

    function request() {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(update);
    }

    videos.forEach((video) => { video.style.isolation = 'isolate'; });
    // autoplay lub inny skrypt nie moze uruchomic niewidocznej warstwy
    videos.forEach((layer, i) => {
      layer.addEventListener('playing', (event) => {
        if (!mayPlay(i)) event.target.pause?.();
      }, true);
    });
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    }).observe(gallery);

    update(); // stan poczatkowy bez animacji
    if (!calm) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        videos.forEach((video) => { video.style.transition = `opacity ${FADE}s ease`; });
      }));
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
  });
}));

/* =================== 10. ROZWIJANE WIERSZE =================== */
// Klikniecie w przycisk z .icon-toggle-v2: li dostaje klase is-active (ikonka zmienia
// wyglad w stylach), a div pod przyciskiem style="height:auto". Drugie klikniecie zwija.
// Wysokosc zmienia sie plynnie (GSAP); przy "ogranicz ruch" od razu.
runPart('rozwijane wiersze', () => {
  /* >>> TU ZMIENIASZ ANIMACJE ROZWIJANIA <<< */
  const DURATION = 0.5;           // czas w sekundach
  const EASE = 'power2.inOut';

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const refresh = () => window.ScrollTrigger && window.ScrollTrigger.refresh(); // strona zmienila wysokosc

  document.addEventListener('click', (event) => {
    const button = event.target.closest('li > button');
    if (!button || !button.querySelector('.icon-toggle-v2')) return;
    const content = button.nextElementSibling;
    if (!content) return;

    const open = button.parentElement.classList.toggle('is-active');
    button.setAttribute('aria-expanded', String(open));

    if (!window.gsap || calm) {
      content.style.height = open ? 'auto' : '';
      refresh();
      return;
    }
    gsap.to(content, {
      height: open ? 'auto' : 0,
      duration: DURATION,
      ease: EASE,
      overwrite: true,
      onComplete: () => {
        if (!open) content.style.height = '';
        refresh();
      },
    });
  });
});

/* =================== 11. DUZA LISTA (.case-list) =================== */
// Pierwszy slot (przyklejony) to komponenty z a.case-list__media, jeden na drugim.
// Drugi slot (ostatnie dziecko .case-list) to karty, ktore sie przewijaja.
// Gdy kolejna karta dojdzie na 1/3 ekranu od gory, przenika jej medium (caly komponent).
document.addEventListener('DOMContentLoaded', () => runPart('duza lista', () => {
  const lists = document.querySelectorAll('.case-list');
  if (!lists.length) return;

  /* >>> TU ZMIENIASZ PRZENIKANIE <<< */
  const FADE = 0.6;      // czas przenikania w sekundach
  const CHANGE_AT = 1 / 3; // gdzie jest srodek NOWEJ karty: 1 = dolna krawedz, 0.5 = srodek, 0 = gora
  const REVEAL = 0.25;   // na jakim odcinku (czesc ekranu) opis nabiera pelnej widocznosci

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  lists.forEach((list) => {
    const layers = [...list.querySelectorAll('a.case-list__media')].map((link) => link.parentElement);
    const cards = [...list.lastElementChild.children];
    if (layers.length < 2 || cards.length < 2) return;

    let active = -1;
    let waiting = false;
    let inView = false;
    let pauseTimer = 0;

    const players = (layer) => [...layer.querySelectorAll('mux-player, video')];
    const mayPlay = (i) => inView && i === active;

    function stopHidden() {
      layers.forEach((layer, i) => {
        if (!mayPlay(i)) players(layer).forEach((player) => player.pause?.());
      });
    }

    function syncPlayback() {
      layers.forEach((layer, i) => {
        if (mayPlay(i)) players(layer).forEach((player) => player.play?.()?.catch(() => {}));
      });
      clearTimeout(pauseTimer);
      pauseTimer = setTimeout(stopHidden, inView ? FADE * 1000 : 0);
    }

    // caly .case-list__content (tekst i przycisk) jest niewidoczny, dopoki karta nie przejedzie
    // nad niego, i znika, gdy karta z jego zestawu opuszcza ekran; odleglosc liczona od gory
    // tekstu, bo sam blok ma wysokosc calego ekranu
    function revealDescriptions() {
      if (calm) return;
      const range = window.innerHeight * REVEAL;
      layers.forEach((layer, i) => {
        const content = layer.querySelector('.case-list__content');
        const first = content?.querySelector('.js-texts')?.firstElementChild;
        if (!first || !cards[i]) return;
        const bottom = cards[i].getBoundingClientRect().bottom;
        const above = first.getBoundingClientRect().top - bottom; // karta przejechala nad opis
        const left = bottom; // ile karty zostalo na ekranie
        const shown = Math.min(1, Math.max(0, Math.min(above, left) / range));
        content.style.opacity = shown === 1 ? '' : shown; // przy pelnej widocznosci dziala backdrop-blur
      });
    }

    function update() {
      waiting = false;
      revealDescriptions();
      const line = window.innerHeight * CHANGE_AT;
      let next = 0;
      cards.forEach((card, i) => {
        if (!i) return;
        const box = card.getBoundingClientRect();
        if (box.top + box.height / 2 <= line) next = i;
      });
      next = Math.min(next, layers.length - 1);
      if (next === active) return;
      active = next;
      // warstwy pod aktywna zostaja widoczne (nie przeswituje tlo), te nad nia sa
      // ukryte takze dla myszki, wiec klika sie zawsze to, co widac
      layers.forEach((layer, i) => {
        layer.style.opacity = i <= active ? '1' : '0';
        layer.style.visibility = i <= active ? 'visible' : 'hidden';
      });
      syncPlayback();
    }

    function request() {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(update);
    }

    layers.forEach((layer, i) => {
      layer.style.isolation = 'isolate';
      layer.addEventListener('playing', (event) => {
        if (!mayPlay(i)) event.target.pause?.();
      }, true);
    });
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    }).observe(list);

    update(); // stan poczatkowy bez animacji
    if (!calm) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        layers.forEach((layer) => { layer.style.transition = `opacity ${FADE}s ease, visibility ${FADE}s`; });
      }));
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
  });
}));

/* =================== 12. MALA LISTA (.list-dd) =================== */
// Klikniecie w .list-dd__toggle dodaje li klase is-open (trojkat sie obraca, opis sie
// rozwija - wszystko robia style), drugie klikniecie zamyka. Wiersze niezalezne.
runPart('mala lista', () => {
  document.addEventListener('click', (event) => {
    const button = event.target.closest('.list-dd__toggle');
    const row = button && button.closest('li');
    if (!row) return;
    const open = row.classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(open));
  });

  // po zakonczeniu rozwijania strona ma inna wysokosc
  document.addEventListener('transitionend', (event) => {
    if (event.propertyName === 'grid-template-rows' && event.target.classList.contains('list-dd__body')) {
      window.ScrollTrigger?.refresh();
    }
  });
});

/* =================== 13. TWARDE SPACJE (sieroty) =================== */
// Po krotkich slowach (a, i, o, u, w, z, do, na, od, po, za, ze, we, ku, ma, to, co, by, bo, ze) wstawia
// spacje nierozdzielajaca, a przed myslnikiem/pauza (osobno stojacym) tez, zeby wiersz
// nie konczyl sie takim slowem ani nie zaczynal od pauzy. Teksty w <main>; pomija przyciski,
// stopke, kod i elementy z data-nbsp="off". W Designerze nie dziala, tylko na stronie.
document.addEventListener('DOMContentLoaded', () => runPart('twarde spacje', () => {
  const NBSP = ' ';
  const words = 'a|i|o|u|w|z|do|na|od|po|za|ze|we|ku|ma|to|co|by|bo|że';
  const short = new RegExp('(^|[\\s(„"«])(' + words + ')[ \\t\\n]+(?=\\S)', 'giu');
  const dash = /[ \t\n]+([–—-])(?=[ \t\n])/g;
  const skip = 'a.btn, button, footer, script, style, svg, textarea, code, pre, [data-nbsp="off"]';

  const fix = (text) => {
    let out = text;
    for (let i = 0; i < 3; i += 1) {
      const next = out.replace(short, '$1$2' + NBSP);
      if (next === out) break;
      out = next;
    }
    return out.replace(dash, NBSP + '$1');
  };

  const root = document.querySelector('main');
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  let changed = false;
  nodes.forEach((node) => {
    const parent = node.parentElement;
    if (!parent || parent.closest(skip)) return;
    const fixed = fix(node.nodeValue);
    if (fixed !== node.nodeValue) { node.nodeValue = fixed; changed = true; }
  });

  if (changed) window.ScrollTrigger?.refresh();
}));

/* =================== 14. DOOKOLA ZDROWIA: wspolna lista i filtry =================== */
// Strona ma przyciski .dz-filter i kilka list CMS w jednym .article-list. Skrypt zbiera
// kafelki do pierwszej listy, uklada od najnowszych i filtruje po kategoriach wpisu.
// Przyciski .dz-filter pochodza z kolekcji Kategorie (data-filter = nazwa), a kategorie wpisu
// z ukrytej listy [data-article-categories] w kafelku (elementy [data-category]).
document.addEventListener('DOMContentLoaded', () => runPart('wspolna lista', () => {
  const buttons = [...document.querySelectorAll('.dz-filter')];
  const list = document.querySelector('.article-list');
  const target = list?.querySelector('.w-dyn-items');
  if (!buttons.length || !target) return;

  const months = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
  const clean = (text) => text.replace(/\s+/g, ' ').trim().toLowerCase();

  // "czerwiec 9, 2026" (tak Webflow pisze daty po polsku)
  const time = (item) => {
    const text = clean(item.querySelector('.article-list-item .opacity-60')?.textContent || '');
    const parts = text.match(/^(\S+) (\d{1,2}), (\d{4})$/);
    if (!parts) return Date.parse(text) || 0;
    const month = months.findIndex((name) => parts[1].startsWith(name));
    return month < 0 ? Date.parse(text) || 0 : new Date(+parts[3], month, +parts[2]).getTime();
  };

  // tylko kafelki: pomijamy elementy zagniezdzonych list (ukryte kategorie w kafelku)
  const items = [...list.querySelectorAll('.w-dyn-item')].filter((el) => !el.parentElement.closest('.w-dyn-item')).sort((a, b) => time(b) - time(a));
  items.forEach((item) => target.appendChild(item));
  list.querySelectorAll('.w-dyn-list').forEach((wrapper) => {
    if (!wrapper.contains(target)) wrapper.style.display = 'none';
    else wrapper.querySelector('.w-dyn-empty')?.remove();
  });

  // kategorie kafelka: z ukrytej listy [data-article-categories] (pole Kategorie wpisu w CMS),
  // a gdy jej nie ma, z etykiety kafelka (nazwy po przecinku)
  const categoriesOf = (item) => {
    const listed = [...item.querySelectorAll('[data-category]')].map((node) => clean(node.textContent));
    if (listed.length) return listed.filter(Boolean);
    const label = clean(item.querySelector('.article-list-item .body-large')?.textContent || '');
    return label.split(',').map((name) => name.trim()).filter(Boolean);
  };
  const itemCategories = new Map(items.map((item) => [item, categoriesOf(item)]));

  // przycisk kategorii, do ktorej nie nalezy zaden wpis, jest ukryty; ostatni widoczny nie ma kreski
  const hideEmpty = () => {
    buttons.forEach((button) => {
      const filter = button.dataset.filter;
      const used = filter === '*' || items.some((item) => itemCategories.get(item).includes(clean(filter)));
      button.hidden = !used;
      button.style.display = used ? '' : 'none';
    });
    buttons.forEach((button) => button.classList.remove('dz-last'));
    buttons.filter((button) => !button.hidden).pop()?.classList.add('dz-last');
  };

  const show = (filter) => {
    const wanted = clean(filter);
    items.forEach((item) => {
      item.style.display = filter === '*' || itemCategories.get(item).includes(wanted) ? '' : 'none';
    });
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
    // dolna linia karty jest w CSS tylko przy ostatniej; po filtrze ostatnia widoczna dostaje klase
    items.forEach((item) => item.classList.remove('dz-last-item'));
    items.filter((item) => item.style.display !== 'none').pop()?.classList.add('dz-last-item');
    window.ScrollTrigger?.refresh();
  };
  hideEmpty();

  buttons.forEach((button) => button.addEventListener('click', (event) => { event.preventDefault(); show(button.dataset.filter); }));
}));

/* =================== 15. GLOSARIUM: wyszukiwarka hasel =================== */
// Pole .gl-search nad lista CMS. Zostawia wiersze, w ktorych nazwa lub opis zawiera
// wpisany tekst; wielkosc liter i polskie znaki nie maja znaczenia. Przycisk
// [data-search-reset] obok pola i klawisz Esc czyszcza wyszukiwanie.
document.addEventListener('DOMContentLoaded', () => runPart('glosarium', () => {
  const input = document.querySelector('.gl-search');
  if (!input) return;
  const rows = [...(input.closest('.et') || document).querySelectorAll('.w-dyn-item')];
  const clean = (text) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/\s+/g, ' ').trim();

  // przycisk z atrybutem data-search-reset (x) obok pola: widac go tylko, gdy cos wpisano
  const reset = input.parentElement.querySelector('[data-search-reset]');

  const filter = () => {
    const wanted = clean(input.value);
    rows.forEach((row) => { row.style.display = clean(row.textContent).includes(wanted) ? '' : 'none'; });
    if (reset) reset.hidden = !input.value;
    window.ScrollTrigger?.refresh();
  };

  const clear = () => {
    input.value = '';
    filter();
    input.focus();
  };

  input.addEventListener('input', filter);
  input.addEventListener('keydown', (event) => { if (event.key === 'Escape') { event.preventDefault(); clear(); } });
  reset?.addEventListener('click', clear);
  if (reset) reset.hidden = !input.value; // na starcie ukryty (Webflow gubi pusty atrybut hidden)
}));

/* =================== 16. HERO: media gasna przy przewijaniu (.media-hero) =================== */
// Film/zdjecie w hero (.media-hero__media) stoi w miejscu, a nastepna sekcja wjezdza na nie.
// Media zaczynaja gasnac, gdy gora tytulu (.media-hero__title) dojdzie do srodka ekranu,
// i znikaja calkiem, gdy tytul wyjedzie gora ekranu. Przy "ogranicz ruch" nie dziala.
document.addEventListener('DOMContentLoaded', () => runPart('hero gasnie', () => {
  const heroes = document.querySelectorAll('.media-hero');
  if (!heroes.length || !window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  /* >>> TU ZMIENIASZ MOMENTY <<< (pierwsze slowo: tytul, drugie: ekran) */
  const START = 'top center'; // gora tytulu na srodku ekranu
  const END = 'bottom top';   // dol tytulu na gorze ekranu

  heroes.forEach((hero) => {
    const media = hero.querySelector('.media-hero__media');
    const title = hero.querySelector('.media-hero__title');
    if (!media || !title) return;
    gsap.fromTo(media, { opacity: 1 }, {
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: title, start: START, end: END, scrub: true, invalidateOnRefresh: true },
    });
  });
}));

/* =================== 17. ODSLANIANIE MEDIOW [data-animate="reveal"] =================== */
// Pole media (FIGURE.MEDIA-FILL.RATIO z ANIMATION = reveal) wjezdza na ekran pomniejszone
// i rosnie do pelnej wielkosci, gdy przewijasz. Ruch idzie razem z przewijaniem (w obie strony).
// Pojedyncze pole: pelna wielkosc, gdy jego dol dojdzie do dolu ekranu.
// Kilka pol obok siebie w jednej sekcji (np. MEDIA DUO): rosna razem i sa pelne,
// gdy dol NAJKROTSZEGO z nich dojdzie do dolu ekranu. Gdy na telefonie stoja
// jedno pod drugim, kazde rosnie osobno. Przy "ogranicz ruch" nie dziala.
document.addEventListener('DOMContentLoaded', () => runPart('odslanianie mediow', () => {
  const figures = [...document.querySelectorAll('[data-animate="reveal"]')];
  if (!figures.length || !window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  /* >>> TU ZMIENIASZ RUCH <<< */
  const SCALE = 0.8;   // wielkosc na starcie (1 = pelna)
  const ROW = 40;      // pola, ktorych gora rozni sie o mniej niz tyle px, sa "obok siebie"

  // polozenie na stronie bez wplywu skali (offsetTop nie liczy transformacji)
  const pageTop = (el) => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };

  // pola z tego samego rzedu: ta sama sekcja i prawie ta sama gora
  function rowOf(figure) {
    const section = figure.closest('section') || document.body;
    const top = pageTop(figure);
    return figures.filter((other) => (other.closest('section') || document.body) === section
      && Math.abs(pageTop(other) - top) < ROW);
  }

  figures.forEach((figure) => {
    gsap.fromTo(figure, { scale: SCALE }, {
      scale: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: figure,
        // start: gora pola wchodzi od dolu ekranu (liczone bez skali, wiec rzad startuje razem)
        start: () => pageTop(figure) - window.innerHeight,
        // koniec: dol najkrotszego pola z rzedu na dole ekranu
        end: () => Math.min(...rowOf(figure).map((f) => pageTop(f) + f.offsetHeight)) - window.innerHeight,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
  });
}));

/* =================== 18. WYNURZANIE [data-animate="rise"] =================== */
// Element (np. kazdy punkt LI.OBJECTIVE) jest na starcie niewidoczny i nizej.
// Gdy jego gora wchodzi od dolu ekranu, zaczyna sie podnosic i nabierac widocznosci;
// pelna widocznosc i docelowe miejsce osiaga, gdy gora dojdzie do polowy ekranu.
// Kazdy element liczony osobno. Ruch idzie razem z przewijaniem (w obie strony).
// Przy "ogranicz ruch" nie dziala.
document.addEventListener('DOMContentLoaded', () => runPart('wynurzanie', () => {
  const items = [...document.querySelectorAll('[data-animate="rise"]')];
  if (!items.length || !window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  /* >>> TU ZMIENIASZ RUCH <<< */
  const DROP = 5;      // o ile rem nizej na starcie
  const END = 0.5;     // na jakiej wysokosci ekranu koniec ruchu (0.5 = polowa)

  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  // polozenie na stronie bez wplywu przesuniecia (offsetTop nie liczy transformacji)
  const pageTop = (el) => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };

  items.forEach((item) => {
    gsap.fromTo(item, { opacity: 0, y: () => DROP * rem() }, {
      opacity: 1,
      y: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: item,
        start: () => pageTop(item) - window.innerHeight,          // gora na dole ekranu
        end: () => pageTop(item) - window.innerHeight * END,     // gora na polowie ekranu
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
  });
}));

/* =================== 20. MOZAIKA WJEZDZA .mosaic =================== */
// Ruch jak w Misji 50/30 (czesc 18): media podjezdzaja lekko do gory i nabieraja widocznosci
// razem z przewijaniem (w trybie slajdow: razem z przejazdem do mozaiki). Kazdy kafelek zaczyna,
// gdy jego gora wejdzie od dolu na ekran, i konczy najpozniej, gdy mozaika stoi na ekranie.
// Kafelki wyzej w siatce ruszaja wiec wczesniej niz te nizej. Przy "ogranicz ruch" nie dziala.
document.addEventListener('DOMContentLoaded', () => runPart('mozaika wjezdza', () => {
  const grids = [...document.querySelectorAll('.mosaic__grid')];
  if (!grids.length || !window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  /* >>> TU ZMIENIASZ RUCH <<< */
  const DROP = 5;      // o ile rem nizej na starcie (tak samo jak w czesci 18)

  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const pageTop = (el) => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };

  grids.forEach((grid) => {
    const panel = grid.closest('.panel') || grid;
    [...grid.children].forEach((tile) => {
      gsap.fromTo(tile, { opacity: 0, y: () => DROP * rem() }, {
        opacity: 1,
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: tile,
          start: () => pageTop(tile) - window.innerHeight,          // gora kafelka na dole ekranu
          end: () => pageTop(panel),                                 // mozaika stoi na ekranie
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    });
  });
}));

/* =================== 19. FILMY MUX DOPIERO PRZY EKRANIE =================== */
// Odtwarzacz Mux bez playback-id nic nie pobiera. Zaraz po zaladowaniu strony filmy
// daleko od ekranu oddaja swoj playback-id (trzymamy go w data-lazy-playback-id),
// a dostaja go z powrotem, gdy zblizaja sie do ekranu. Poza ekranem film staje,
// po powrocie gra dalej. Film w schowanym miejscu (aria-hidden="true", np. zamkniete
// menu, czyli kazdy <aside> na starcie) liczy sie jako niewidoczny: laduje sie
// i gra dopiero po otwarciu.
// Filmy w .gallery-vertical tylko sie dociagaja: granie i pauze ustawia tam czesc 9.
// Zabieranie playback-id dziala od razu (zeby zatrzymac pobieranie jak najwczesniej),
// obserwowanie po DOMContentLoaded (wtedy menu ma juz swoje aria-hidden).
runPart('filmy mux przy ekranie', () => {
  const players = [...document.querySelectorAll('mux-player[playback-id]')];
  if (!players.length || !('IntersectionObserver' in window)) return;

  /* >>> TU ZMIENIASZ, JAK WCZESNIE FILM SIE LADUJE <<< */
  const AHEAD = '50% 25%'; // pol ekranu wczesniej w pionie, 1/4 w poziomie (karuzela)

  const hidden = (player) => !!player.closest('[aria-hidden="true"]');
  const managed = (player) => !!player.closest('.gallery-vertical');
  const near = (el) => {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight; const vw = window.innerWidth;
    return r.bottom > -vh * 0.5 && r.top < vh * 1.5 && r.right > -vw * 0.25 && r.left < vw * 1.25;
  };
  const inRange = new Map(); // player -> czy blisko ekranu (wg obserwatora)

  players.forEach((player) => {
    // widoczny na starcie laduje sie normalnie; <aside> (menu) jest na starcie zamkniety
    if (near(player) && !hidden(player) && !player.closest('aside')) return;
    player.setAttribute('data-lazy-playback-id', player.getAttribute('playback-id'));
    player.removeAttribute('playback-id');
  });

  function update(player) {
    if (inRange.get(player) && !hidden(player)) {
      const id = player.getAttribute('data-lazy-playback-id');
      if (id) {
        player.setAttribute('playback-id', id); // autoplay z komponentu sam go uruchomi
        player.removeAttribute('data-lazy-playback-id');
      } else if (!managed(player) && player.hasAttribute('autoplay')) {
        player.play?.()?.catch(() => {});
      }
    } else if (!managed(player)) {
      player.pause?.();
    }
  }

  const watch = () => runPart('filmy mux przy ekranie: obserwacja', () => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => { inRange.set(target, isIntersecting); update(target); });
    }, { rootMargin: AHEAD });
    players.forEach((player) => observer.observe(player));

    // schowane miejsca (menu): po zmianie aria-hidden sprawdz ich filmy jeszcze raz
    const boxes = new Set(players.map((p) => p.closest('[aria-hidden], aside')).filter(Boolean));
    boxes.forEach((box) => new MutationObserver(() => {
      players.filter((p) => box.contains(p)).forEach(update);
    }).observe(box, { attributes: true, attributeFilter: ['aria-hidden'] }));
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();
});
