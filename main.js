// After editing this file, rebuild the minified copy the pages load: npx esbuild@0.25.0 main.js --minify --outfile=main.min.js
const letters = "abcdefghijklmnopqrstuvwxyz";
const  dataText = "aymn.me"
var LoaderText = document.querySelector("#loader-text");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let arrivingFromWipe = false;
try {
  arrivingFromWipe = sessionStorage.getItem("page-wipe") === "1";
  if (arrivingFromWipe) sessionStorage.removeItem("page-wipe");
} catch (e) {}
// The blog has the same page wipe: coming from it, finish the wipe and skip the intro.
const BLOG = "https://blog.aymn.me";
const navigation = performance.getEntriesByType("navigation")[0];
if (document.referrer.startsWith(BLOG + "/") && navigation && navigation.type === "navigate") arrivingFromWipe = true;

const introSeen = document.documentElement.classList.contains("no-intro");
try { sessionStorage.setItem("intro-seen", "1"); } catch (e) {}

if ((arrivingFromWipe || introSeen) && LoaderText) {
  const loader = document.querySelector(".loader");
  if (loader) loader.style.display = "none";
  LoaderText = null;
}

history.scrollRestoration = 'manual';

if (/\/index\.html$/i.test(location.pathname)) {
  history.replaceState(null, "", location.pathname.replace(/index\.html$/i, "") + location.search + location.hash);
}

const prettyProject = location.pathname.match(/^\/projects\/(seekr|arc|raydiance)(?:\.html|\/index\.html)?\/?$/i);
if (prettyProject) {
  const cleanPath = `/projects/${prettyProject[1].toLowerCase()}/`;
  if (location.pathname !== cleanPath) {
    history.replaceState(null, "", cleanPath + location.search + location.hash);
  }
}

const intervalPrev = LoaderText ? setInterval(()=>{

        LoaderText.innerText = LoaderText.innerText.split("").map(letter => letters[Math.floor(Math.random()*26)]).join("");

    },70) : null;

    var pageTitle = document.title;
    var attentionMessage = ':(';
    var blinkEvent = null;
  
    document.addEventListener('visibilitychange', function(e) {
      var isPageActive = !document.hidden;
  
      if(!isPageActive){
        blink();
      }else {
        document.title = pageTitle;
        clearInterval(blinkEvent);
      }
    });
  
    function blink(){
      blinkEvent = setInterval(function() {
        if(document.title === attentionMessage){
          document.title = pageTitle;
        }else {
          document.title = attentionMessage;
        }
      }, 100);
    }

    
function wipeBottomInset(loader) {
  const clip = getComputedStyle(loader).clipPath;
  if (!clip || clip === "none") return 0;
  const inner = clip.slice(clip.indexOf("(") + 1, clip.lastIndexOf(")")).trim();
  const parts = inner.split(/\s+/);
  const bottom = parts.length >= 3 ? parts[2] : "0";
  if (bottom.endsWith("%")) return parseFloat(bottom) || 0;
  if (bottom.endsWith("px")) return ((parseFloat(bottom) || 0) / window.innerHeight) * 100;
  return 0;
}

function followIntroEdge(loader) {
  const edge = document.querySelector(".loader-edge");
  if (!edge) return;
  const tick = () => {
    if (!loader || loader.style.display === "none") {
      edge.style.opacity = "0";
      return;
    }
    const inset = wipeBottomInset(loader);
    const height = edge.offsetHeight || 8;
    const lead = height * 0.16;
    const y = ((100 - inset) / 100) * window.innerHeight - lead;
    edge.style.transform = "translate3d(0, " + y + "px, 0)";
    edge.style.opacity = inset >= 99.2 ? "0" : "1";
    if (inset < 100) requestAnimationFrame(tick);
    else edge.style.opacity = "0";
  };
  requestAnimationFrame(tick);
}

document.addEventListener("DOMContentLoaded", function(){
    if (!LoaderText) return;
    let iteration = 0;
    clearInterval(intervalPrev);
    const intervalNew = setInterval(()=>{

        LoaderText.innerText = LoaderText.innerText.split("").map((letter,index) => {
            if(index < iteration){
                return dataText[index];
            }
            return letters[Math.floor(Math.random()*26)];
        }).join("");
        if(iteration >= 7) clearInterval(intervalNew);
        iteration += 0.6;
        
    },70);
    const loader = document.querySelector(".loader");
    setTimeout(() => {
        clearInterval(intervalNew);
        LoaderText.innerText = "aymn.me";
        if (reduceMotion) {
            loader.style.display = "none";
            return;
        }
        loader.setAttribute("transition-style", "out:wipe:up");
        followIntroEdge(loader);
    }, 900);
    setTimeout(() => {
        loader.style.display = "none";
        const edge = document.querySelector(".loader-edge");
        if (edge) edge.style.opacity = "0";
    }, 1500);
});

const tickerMedia = window.matchMedia("(max-width: 1200px)");

// Measure everything first and change the DOM afterwards, so the browser lays the page out once.
function fillTickers() {
  const horizontal = tickerMedia.matches;
  const tickers = [...document.querySelectorAll(".vertical-text")].map((col) => {
    const track = col.querySelector("p");
    const seed = track && track.querySelector(".ticker-copy");
    if (!track || !seed) return null;
    const rect = seed.getBoundingClientRect();
    return {
      track,
      text: seed.getAttribute("data-text") || seed.textContent.trim(),
      limit: horizontal ? col.clientWidth : col.clientHeight,
      size: horizontal ? rect.width : rect.height,
    };
  });
  const shift = measureMarqueeThree();

  tickers.forEach((ticker) => {
    if (!ticker || !ticker.limit || !ticker.size) return;
    const { track, text, limit, size } = ticker;

    const makeCopy = (hidden) => {
      const span = document.createElement("span");
      span.className = "ticker-copy";
      span.setAttribute("data-text", text);
      span.textContent = text;
      if (hidden) span.setAttribute("aria-hidden", "true");
      return span;
    };
    const makeSep = () => {
      const sep = document.createElement("span");
      sep.className = "ticker-sep";
      sep.setAttribute("aria-hidden", "true");
      sep.textContent = "\u00a0•\u00a0";
      return sep;
    };
    // Enough copies to cover the column; the separators only add length.
    const copies = Math.min(17, Math.ceil(limit / size));
    track.replaceChildren(makeCopy(false));
    for (let i = 1; i < copies; i += 1) {
      track.appendChild(makeSep());
      track.appendChild(makeCopy(true));
    }
    track.appendChild(makeSep());
    [...track.childNodes].forEach((node) => {
      const clone = node.cloneNode(true);
      if (clone.nodeType === 1) clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });
  });
  const group = document.querySelector("#accent-text-scroll");
  if (!group || shift === undefined) return;
  if (shift === null) group.style.removeProperty("--marquee-shift");
  else group.style.setProperty("--marquee-shift", shift + "px");
}

// Returns the shift for the third marquee, null to clear it, or undefined when the page has no marquee.
// The group is already moved by the current shift, so take it off the measured positions.
function measureMarqueeThree() {
  const group = document.querySelector("#accent-text-scroll");
  const first = document.querySelector(".marquee-1");
  const third = document.querySelector(".marquee-3");
  const name = document.querySelector("#name");
  const lead = document.querySelector("#main p.lead:not(#hero-hello)");
  if (!group || !first || !third || !name) return undefined;
  if (window.innerWidth < 1201) return null;
  const current = parseFloat(group.style.getPropertyValue("--marquee-shift")) || 0;
  const inset = 88;
  const minTextGap = 64;
  const textRight = Math.max(name.getBoundingClientRect().right, lead ? lead.getBoundingClientRect().right : 0);
  const roomRight = window.innerWidth - inset - (third.getBoundingClientRect().right - current);
  const roomLeft = (first.getBoundingClientRect().left - current) - textRight - minTextGap;
  return Math.max(0, Math.min(Math.round(roomRight), Math.round(roomLeft)));
}

// Run the first fill after the first paint, when the layout is already done.
requestAnimationFrame(() => setTimeout(fillTickers));
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(fillTickers).catch(() => {});
}
window.addEventListener("load", fillTickers);
window.addEventListener("resize", fillTickers);
if (tickerMedia.addEventListener) tickerMedia.addEventListener("change", fillTickers);
else if (tickerMedia.addListener) tickerMedia.addListener(fillTickers);

const heroHello = document.getElementById("hero-hello");
const syncHeroHello = () => {
  if (!heroHello) return;
  const hour = new Date().getHours();
  const late = hour < 5;
  heroHello.textContent = late ? "hi there, still up? 👋🏻, i'm" : "hi there 👋🏻, i'm";
};
syncHeroHello();
setInterval(syncHeroHello, 60 * 1000);

const nameText = document.getElementById("name-text");
if (nameText && !reduceMotion) {
  const originalName = nameText.textContent;
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let nameTimer = null;

  const restoreName = () => {
    clearInterval(nameTimer);
    nameTimer = null;
    nameText.textContent = originalName;
  };

  nameText.addEventListener("mouseenter", () => {
    let iteration = 0;
    clearInterval(nameTimer);
    nameTimer = setInterval(() => {
      nameText.textContent = originalName.split("").map((letter, index) => {
        if (letter === " ") return " ";
        if (index < iteration) return originalName[index];
        const pool = letter === letter.toUpperCase() ? upper : letters;
        return pool[Math.floor(Math.random() * pool.length)];
      }).join("");
      if (iteration >= originalName.length) restoreName();
      iteration += 1 / 2;
    }, 42);
  });

  nameText.addEventListener("mouseleave", restoreName);
}

const kashmir = document.querySelector("#kashmir");
if (kashmir) {
  kashmir.addEventListener("mouseenter",()=>{
      document.querySelector(".hero-image").classList.toggle("kashmir");
  });
  kashmir.addEventListener("mouseleave",()=>{
      document.querySelector(".hero-image").classList.toggle("kashmir");
  });
}

const cursor = document.getElementById("cursor");
const trailer = document.getElementById("trailer");
const emojiHint = (window.matchMedia("(hover: none)").matches ? "tap" : "hover") + " an emoji to see its name.";
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const cursorEnabled = () => finePointer.matches;
let pointerX = window.innerWidth / 2;
let pointerY = window.innerHeight / 2;
let ringX = pointerX;
let ringY = pointerY;
let cursorReady = false;
let lastPointerMove = 0;
let idleStarted = 0;
const idleDelay = 2800;
const orbitRadius = 11;
const orbitDuration = 2400;

const placeCursor = (node, x, y) => {
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
};

const surfaceIsLight = (x, y) => {
  const under = document.elementFromPoint(x, y);
  return Boolean(under && under.closest(".light"));
};

const followRing = () => {
  const now = performance.now();
  const idle = !reduceMotion && cursorReady && trailer && !trailer.classList.contains("is-active") && !trailer.classList.contains("is-project") && now - lastPointerMove > idleDelay;
  let targetX = pointerX;
  let targetY = pointerY;
  if (idle) {
    if (!idleStarted) idleStarted = now;
    const turn = ((now - idleStarted) / orbitDuration) * Math.PI * 2;
    targetX = pointerX + Math.cos(turn) * orbitRadius;
    targetY = pointerY + Math.sin(turn) * orbitRadius;
    trailer.classList.add("is-idle");
  } else {
    idleStarted = 0;
    if (trailer) trailer.classList.remove("is-idle");
  }
  const ease = reduceMotion ? 1 : idle ? 0.08 : 0.2;
  ringX += (targetX - ringX) * ease;
  ringY += (targetY - ringY) * ease;
  if (trailer) placeCursor(trailer, ringX, ringY);
  requestAnimationFrame(followRing);
};

if (cursor && trailer && cursorEnabled()) {
  placeCursor(cursor, pointerX, pointerY);
  placeCursor(trailer, ringX, ringY);
  requestAnimationFrame(followRing);
}

const tech = document.getElementById("tech");
if (tech) {
  tech.addEventListener("click", ()=>{
    document.querySelector('#skills').scrollIntoView({ 
      behavior: 'smooth' 
    })
  });
}

const ideas = document.getElementById("ideas");
if (ideas) {
  ideas.addEventListener("click", ()=>{
    document.querySelector('#projects').scrollIntoView({ 
      behavior: 'smooth' 
    })
  });
}

const getTrailerClass = type => {
  switch(type) {
    case "scroll":
      return "fa-solid fa-sort";
    case "link":
      return "fa-solid fa-external-link";
    case "projects":
    case "seekr":
      return "fa-sharp fa-solid fa-magnifying-glass";
    case "arc":
      return "fa-solid fa-terminal";
    case "raydiance":
      return "fa-solid fa-sun";
    case "email":
      return "fa-sharp fa-solid fa-paper-plane";
    case "phone":
      return "fa-sharp fa-solid fa-phone";
    case "me":
      return "fa-solid fa-ghost";
    case "mark":
      return "fa-solid fa-asterisk";
    case "wall":
      return "fa-solid fa-face-smile";
  }
}

const syncCursor = (event) => {
  if (!cursor || !trailer || !cursorEnabled()) return;
  if (event.pointerType && event.pointerType !== "mouse") return;
  pointerX = event.clientX;
  pointerY = event.clientY;
  lastPointerMove = performance.now();
  idleStarted = 0;
  if (!cursorReady) {
    cursorReady = true;
    ringX = pointerX;
    ringY = pointerY;
    document.body.classList.add("cursor-ready");
  }
  placeCursor(cursor, pointerX, pointerY);
  document.documentElement.classList.toggle("cursor-on-light", surfaceIsLight(pointerX, pointerY));
  const interactable = event.target.closest(".interactable");
  const interacting = interactable !== null;
  const projectType = document.body.dataset.project || "";
  const icon = document.getElementById("trailer-icon");
  const cursorType = interacting ? interactable.getAttribute("data-type") || "" : projectType;
  trailer.classList.toggle("is-active", interacting);
  trailer.classList.toggle("is-project", Boolean(projectType) && !interacting);
  trailer.dataset.type = cursorType;
  cursor.classList.toggle("is-hidden", interacting || Boolean(projectType));
  if (icon) {
    icon.className = cursorType ? getTrailerClass(cursorType) || "" : "";
  }
};

window.addEventListener("pointermove", syncCursor);
window.addEventListener("pointerdown", (event) => {
  if (!cursorEnabled() || (event.pointerType && event.pointerType !== "mouse")) return;
  if (cursor) cursor.classList.add("is-pressed");
});
window.addEventListener("pointerup", () => cursor && cursor.classList.remove("is-pressed"));
document.addEventListener("mouseleave", () => {
  document.body.classList.remove("cursor-ready");
  cursorReady = false;
});

const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

const markExternalLinks = (root = document) => {
  root.querySelectorAll("a[href]").forEach((link) => {
    let url;
    try {
      url = new URL(link.href, location.href);
    } catch (error) {
      return;
    }

    if (url.protocol !== "http:" && url.protocol !== "https:") return;
    if (url.origin === location.origin || url.origin === BLOG) return;

    link.target = "_blank";
    const rel = new Set((link.getAttribute("rel") || "").split(/\s+/).filter(Boolean));
    rel.add("noopener");
    rel.add("noreferrer");
    link.setAttribute("rel", [...rel].join(" "));
  });
};

const loadLatestPosts = async () => {
  const list = document.getElementById("writing-list");
  if (!list) return;
  try {
    const response = await fetch("https://blog.aymn.me/feed.xml", { cache: "no-store" });
    if (!response.ok) return;
    const xml = new DOMParser().parseFromString(await response.text(), "application/xml");
    const entries = [...xml.querySelectorAll("entry")].slice(0, 3);
    if (!entries.length) return;
    list.innerHTML = entries.map((entry) => {
      const title = entry.querySelector("title")?.textContent?.trim() || "untitled";
      const href = entry.querySelector("link")?.getAttribute("href") || "https://blog.aymn.me/";
      const tags = [...entry.querySelectorAll("category")]
        .map((category) => category.getAttribute("term"))
        .filter(Boolean)
        .slice(0, 2)
        .join(" · ");
      return `<li><a class="interactable" data-type="link" href="${escapeHtml(href)}"><span class="writing-title">${escapeHtml(title)} <span class="writing-arrow" aria-hidden="true">↗</span></span><small>${escapeHtml(tags)}</small></a></li>`;
    }).join("");
    markExternalLinks(list);
  } catch (error) {}
};

markExternalLinks();
loadLatestPosts();

// The bottom bar steps aside while scrolling down and returns on the way up, and at both ends of the page.
const utilBar = document.getElementById("util-bar");
if (utilBar) {
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) < 6) return;
    const atEnd = window.innerHeight + y > document.documentElement.scrollHeight - 80;
    utilBar.classList.toggle("is-tucked", y > lastY && y > 120 && !atEnd);
    lastY = y;
  }, { passive: true });
}

const wipe = document.createElement("div");
wipe.className = "page-wipe";
wipe.setAttribute("aria-hidden", "true");
document.body.appendChild(wipe);

const pageEdge = document.createElement("div");
pageEdge.className = "page-wipe-edge";
pageEdge.setAttribute("aria-hidden", "true");
document.body.appendChild(pageEdge);

function clipInsetPercent(value) {
  if (!value) return 0;
  if (value.endsWith("%")) return parseFloat(value) || 0;
  if (value.endsWith("px")) return ((parseFloat(value) || 0) / window.innerHeight) * 100;
  return 0;
}

function wipeInsets(el) {
  const clip = getComputedStyle(el).clipPath;
  if (!clip || clip === "none") return { top: 0, bottom: 0 };
  const parts = clip.slice(clip.indexOf("(") + 1, clip.lastIndexOf(")")).trim().split(/\s+/);
  if (parts.length >= 3) return { top: clipInsetPercent(parts[0]), bottom: clipInsetPercent(parts[2]) };
  const only = clipInsetPercent(parts[0]);
  return { top: only, bottom: only };
}

function followPageEdge(mode) {
  const tick = () => {
    const insets = wipeInsets(wipe);
    const edgeY = mode === "cover"
      ? (insets.top / 100) * window.innerHeight
      : ((100 - insets.bottom) / 100) * window.innerHeight;
    const height = pageEdge.offsetHeight || 8;
    const lead = height * 0.16;
    pageEdge.style.transform = "translate3d(0, " + (edgeY - lead) + "px, 0)";
    const done = mode === "cover" ? insets.top <= 0.4 : insets.bottom >= 99.2;
    pageEdge.style.opacity = done ? "0" : "1";
    if (!done) requestAnimationFrame(tick);
  };
  pageEdge.style.opacity = "1";
  requestAnimationFrame(tick);
}

if (arrivingFromWipe && !reduceMotion) {
  wipe.classList.add("is-entering");
  document.documentElement.classList.remove("wipe-in");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      wipe.classList.add("is-done");
      followPageEdge("reveal");
      window.setTimeout(() => {
        wipe.classList.remove("is-entering", "is-done");
        pageEdge.style.opacity = "0";
      }, 440);
    });
  });
} else {
  document.documentElement.classList.remove("wipe-in");
}

window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return;
  wipe.classList.remove("is-leaving", "is-entering", "is-done");
  pageEdge.style.opacity = "0";
  document.documentElement.classList.remove("wipe-in");
});

const isLocalPage = (url) => url.origin === location.origin;
const opensProject = (url) => /^\/(?:projects|privacy|bugs|admin)\//.test(url.pathname) && url.pathname !== location.pathname;
const returnsHome = (url) => /^\/(?:index\.html)?$/.test(url.pathname) && document.body.classList.contains("project-page");

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link || reduceMotion || event.defaultPrevented || (event.button && event.button !== 0)) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === "_blank") return;
  const url = new URL(link.href, location.href);
  const projectNav = isLocalPage(url) && (opensProject(url) || returnsHome(url));
  if (!projectNav && url.origin !== BLOG) return;
  event.preventDefault();
  if (projectNav) try { sessionStorage.setItem("page-wipe", "1"); } catch (e) {}
  wipe.classList.remove("is-entering", "is-done", "is-leaving");
  void wipe.offsetWidth;
  wipe.classList.add("is-leaving");
  followPageEdge("cover");
  window.setTimeout(() => {
    location.href = url.href;
  }, 440);
});

document.querySelectorAll(".dot").forEach((dot) => {
  dot.addEventListener("click", () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    dot.classList.remove("is-bouncing");
    void dot.offsetWidth;
    dot.classList.add("is-bouncing");
    if (getComputedStyle(dot).animationName === "none") {
      dot.classList.remove("is-bouncing");
    }
  });
  dot.addEventListener("animationend", () => {
    dot.classList.remove("is-bouncing");
  });
});

const wallPicker = document.getElementById("wall-picker");
const wallBoard = document.getElementById("wall-board");
const wallStatus = document.getElementById("wall-status");
const wallLeave = document.getElementById("wall-leave");
const wallOpen = document.getElementById("wall-open");
const wallChosen = document.getElementById("wall-chosen");
const wallOpenLabel = document.getElementById("wall-open-label");
const wallSearch = document.getElementById("wall-search");
const wallCats = document.getElementById("wall-cats");
const wallGrid = document.getElementById("wall-grid");
const wallCount = document.getElementById("wall-count");
const wallPreview = document.getElementById("wall-preview");

if (wallPicker && wallBoard && wallStatus && wallLeave && wallOpen && wallChosen && wallOpenLabel && wallSearch && wallCats && wallGrid && wallCount && wallPreview) {
  const GROUPS = Array.isArray(window.EMOJI_GROUPS) ? window.EMOJI_GROUPS : [];
  const nameByEmoji = new Map();
  GROUPS.forEach((group) => {
    group.items.forEach((item) => {
      if (!nameByEmoji.has(item[0])) nameByEmoji.set(item[0], item[1]);
    });
  });
  const MAX_TILES = 80;
  // The wall lives on the room server (it used to be on textdb.online, which stopped returning what it stored).
  const WALL_URL = "https://room.aymn-me.workers.dev/wall";
  const LOCAL_KEY = "emoji-wall";
  const VISITOR_KEY = "emoji-wall-visitor";

  let tiles = [];
  let chosen = "";
  let leaving = false;
  let quietUntil = 0;
  let visitorId = "";
  let pickerOpen = false;
  let groupId = GROUPS[0] ? GROUPS[0].id : "";
  let query = "";

  const setStatus = (text) => {
    wallStatus.textContent = text;
  };

  const oneEmoji = (value) => {
    const text = String(value || "");
    if (!text || text.length > 32 || /[<>&"']/.test(text)) return null;
    if (typeof Intl.Segmenter === "function") {
      const parts = Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), (part) => part.segment);
      if (parts.length !== 1) return null;
    }
    if (!/\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20E3/u.test(text)) return null;
    return text;
  };

  const visitor = () => {
    try {
      const saved = localStorage.getItem(VISITOR_KEY);
      if (saved) return saved;
      const next = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random().toString(16).slice(2);
      localStorage.setItem(VISITOR_KEY, next);
      return next;
    } catch (e) {
      return String(Date.now());
    }
  };

  visitorId = visitor();
  // The wall shows a hash of each visitor's id, never the id itself: the id is what lets a visitor post as themselves.
  let wallId = "";
  const wallIdReady = crypto.subtle.digest("SHA-256", new TextEncoder().encode(visitorId)).then((d) => {
    wallId = [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
  }).catch(() => {});

  const COUNTRY_CODES = {
    afghanistan: "AF", albania: "AL", algeria: "DZ", andorra: "AD", angola: "AO",
    argentina: "AR", armenia: "AM", australia: "AU", austria: "AT", azerbaijan: "AZ",
    bahamas: "BS", bahrain: "BH", bangladesh: "BD", barbados: "BB", belarus: "BY",
    belgium: "BE", belize: "BZ", benin: "BJ", bhutan: "BT", bolivia: "BO",
    "bosnia and herzegovina": "BA", botswana: "BW", brazil: "BR", brunei: "BN",
    bulgaria: "BG", "burkina faso": "BF", burundi: "BI", cambodia: "KH", cameroon: "CM",
    canada: "CA", chile: "CL", china: "CN", colombia: "CO", "costa rica": "CR",
    croatia: "HR", cuba: "CU", cyprus: "CY", czechia: "CZ", "czech republic": "CZ",
    denmark: "DK", "dominican republic": "DO", ecuador: "EC", egypt: "EG",
    "el salvador": "SV", estonia: "EE", ethiopia: "ET", fiji: "FJ", finland: "FI",
    france: "FR", georgia: "GE", germany: "DE", ghana: "GH", greece: "GR",
    guatemala: "GT", honduras: "HN", "hong kong": "HK", hungary: "HU", iceland: "IS",
    india: "IN", indonesia: "ID", iran: "IR", iraq: "IQ", ireland: "IE", israel: "IL",
    italy: "IT", jamaica: "JM", japan: "JP", jordan: "JO", kazakhstan: "KZ",
    kenya: "KE", kuwait: "KW", kyrgyzstan: "KG", laos: "LA", latvia: "LV",
    lebanon: "LB", libya: "LY", lithuania: "LT", luxembourg: "LU", madagascar: "MG",
    malaysia: "MY", maldives: "MV", mali: "ML", malta: "MT", mexico: "MX",
    moldova: "MD", monaco: "MC", mongolia: "MN", montenegro: "ME", morocco: "MA",
    mozambique: "MZ", myanmar: "MM", namibia: "NA", nepal: "NP", netherlands: "NL",
    "new zealand": "NZ", nicaragua: "NI", nigeria: "NG", "north macedonia": "MK",
    norway: "NO", oman: "OM", pakistan: "PK", panama: "PA", paraguay: "PY",
    peru: "PE", philippines: "PH", poland: "PL", portugal: "PT", qatar: "QA",
    romania: "RO", russia: "RU", "russian federation": "RU", rwanda: "RW",
    "saudi arabia": "SA", senegal: "SN", serbia: "RS", singapore: "SG",
    slovakia: "SK", slovenia: "SI", "south africa": "ZA", "south korea": "KR",
    "korea, republic of": "KR", spain: "ES", "sri lanka": "LK", sudan: "SD",
    sweden: "SE", switzerland: "CH", syria: "SY", taiwan: "TW", tajikistan: "TJ",
    tanzania: "TZ", thailand: "TH", tunisia: "TN", turkey: "TR", türkiye: "TR",
    turkmenistan: "TM", uganda: "UG", ukraine: "UA", "united arab emirates": "AE",
    "united kingdom": "GB", uk: "GB", "great britain": "GB",
    "united states": "US", "united states of america": "US", usa: "US",
    uruguay: "UY", uzbekistan: "UZ", venezuela: "VE", vietnam: "VN",
    yemen: "YE", zambia: "ZM", zimbabwe: "ZW"
  };

  const cleanCode = (value) => {
    const code = String(value || "").trim().toUpperCase();
    return /^[A-Z]{2}$/.test(code) ? code : "";
  };

  const codeFromPlace = (place) => {
    const country = String(place || "").split(",").pop().trim().toLowerCase();
    return COUNTRY_CODES[country] || "";
  };

  const flagFromCode = (code) => {
    const clean = cleanCode(code);
    if (!clean) return "";
    return String.fromCodePoint(...Array.from(clean, (char) => 127397 + char.charCodeAt(0)));
  };

  const cleanTile = (value) => {
    if (!value || typeof value !== "object") return null;
    const emoji = oneEmoji(value.emoji);
    const id = String(value.id || "").slice(0, 80);
    const at = Number(value.at);
    const place = String(value.place || "somewhere").slice(0, 60).toLowerCase();
    if (!emoji || !id || !Number.isFinite(at)) return null;
    const cc = cleanCode(value.cc) || codeFromPlace(place);
    return { id, emoji, at, place: place || "somewhere", cc };
  };

  const normalizeWall = (value) => {
    if (!value || !Array.isArray(value.tiles)) return null;
    const next = [];
    const seen = new Set();
    value.tiles.forEach((item) => {
      const clean = cleanTile(item);
      if (!clean || seen.has(clean.id)) return;
      seen.add(clean.id);
      next.push(clean);
    });
    return next.slice(-MAX_TILES);
  };

  const mine = () => tiles.find((tile) => tile.id === wallId) || null;

  const formatWhen = (at) => {
    const date = new Date(at);
    if (Number.isNaN(date.getTime())) return "";
    const delta = Date.now() - at;
    if (delta >= 0 && delta < 60000) return "just now";
    if (delta >= 0 && delta < 3600000) return Math.floor(delta / 60000) + " min ago";
    if (delta >= 0 && delta < 86400000) return Math.floor(delta / 3600000) + " hr ago";
    return date.toLocaleString(undefined, {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit"
    }).toLowerCase();
  };

  const paintCache = new Map();
  const paintCanvas = document.createElement("canvas");
  paintCanvas.width = 32;
  paintCanvas.height = 32;
  const paintCtx = paintCanvas.getContext("2d", { willReadFrequently: true });
  let missingPaint = "";
  const drawEmoji = (emoji) => {
    paintCtx.clearRect(0, 0, 32, 32);
    paintCtx.font = "24px \"Apple Color Emoji\", \"Segoe UI Emoji\", sans-serif";
    paintCtx.fillText(emoji, 2, 26);
    return paintCanvas.toDataURL();
  };
  const canPaint = (emoji) => {
    if (!paintCtx) return true;
    if (paintCache.has(emoji)) return paintCache.get(emoji);
    if (!missingPaint) missingPaint = drawEmoji("\u{10FFFD}");
    const ok = drawEmoji(emoji) !== missingPaint;
    paintCache.set(emoji, ok);
    return ok;
  };
  const emojiName = (emoji) => nameByEmoji.get(emoji) || "emoji";
  const setPreview = (text) => {
    wallPreview.textContent = text;
  };

  const visibleEmoji = () => {
    const needle = query.trim().toLowerCase();
    const source = [];
    if (needle) {
      GROUPS.forEach((group) => {
        group.items.forEach((item) => {
          if (item[1].toLowerCase().includes(needle) || item[0] === needle) source.push(item);
        });
      });
    } else {
      const group = GROUPS.find((item) => item.id === groupId) || GROUPS[0];
      if (group) source.push(...group.items);
    }
    return source.filter((item) => canPaint(item[0]));
  };

  const renderCats = () => {
    if (wallCats.childElementCount !== GROUPS.length) {
      wallCats.innerHTML = "";
      GROUPS.forEach((group) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "interactable";
        button.dataset.type = "wall";
        button.dataset.group = group.id;
        button.setAttribute("role", "tab");
        button.setAttribute("aria-label", group.label);
        button.textContent = group.label;
        wallCats.appendChild(button);
      });
    }
    wallCats.querySelectorAll("button[data-group]").forEach((button) => {
      button.setAttribute("aria-selected", !query && button.dataset.group === groupId ? "true" : "false");
    });
  };

  const renderGrid = () => {
    const items = visibleEmoji();
    wallGrid.innerHTML = "";
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "wall-empty font-mark";
      empty.textContent = "no emoji matches.";
      wallGrid.appendChild(empty);
      return;
    }
    items.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "interactable";
      button.dataset.type = "wall";
      button.dataset.emoji = item[0];
      button.setAttribute("role", "option");
      button.setAttribute("aria-label", item[1]);
      button.setAttribute("aria-selected", item[0] === chosen ? "true" : "false");
      button.textContent = item[0];
      wallGrid.appendChild(button);
    });
  };

  const setPickerOpen = (open) => {
    const locked = Boolean(mine()) || leaving;
    pickerOpen = Boolean(open) && !locked;
    wallPicker.hidden = !pickerOpen;
    wallOpen.setAttribute("aria-expanded", pickerOpen ? "true" : "false");
    if (pickerOpen) {
      renderCats();
      renderGrid();
      setPreview(chosen ? emojiName(chosen) : emojiHint);
      wallSearch.focus();
    }
  };

  const renderPicker = () => {
    const owned = mine();
    const locked = Boolean(owned) || leaving;
    wallOpen.disabled = locked;
    wallChosen.textContent = (owned && owned.emoji) || chosen || "＋";
    wallOpenLabel.textContent = locked ? "yours is here" : chosen ? emojiName(chosen) : "pick an emoji";
    wallLeave.hidden = locked;
    wallLeave.disabled = locked || !oneEmoji(chosen);
    wallCount.textContent = tiles.length === 1 ? "1 on the wall" : tiles.length + " on the wall";
    if (locked) setPickerOpen(false);
  };

  const renderWall = () => {
    if (!tiles.length) {
      wallBoard.innerHTML = `<p class="wall-empty font-mark">nobody has left one yet.</p>`;
    } else {
      wallBoard.innerHTML = tiles.slice().reverse().map((tile) => {
        const own = tile.id === wallId ? " is-mine" : "";
        const flag = flagFromCode(tile.cc || codeFromPlace(tile.place));
        const when = formatWhen(tile.at);
        const mineLabel = tile.id === wallId ? "yours · " : "";
        const label = `${mineLabel}${emojiName(tile.emoji)} · ${tile.place} · ${when}`;
        return `<article class="wall-tile${own}" tabindex="0" aria-label="${escapeHtml(label)}">
          <span class="wall-emoji" aria-hidden="true">${tile.emoji}</span>
          <span class="wall-tip font-mark" aria-hidden="true">
            <span class="wall-tip-place">${flag ? `<span class="wall-flag">${flag}</span>` : ""}${escapeHtml(tile.place)}</span>
            <span class="wall-when">${escapeHtml(mineLabel + when)}</span>
          </span>
        </article>`;
      }).join("");
    }
    fitWall();
    renderPicker();
  };

  // Large screens: the board is as tall as the text beside it, and once the emojis fill it they get smaller
  // (more columns) so they all still fit.
  const wide = window.matchMedia("(min-width: 992px)");
  const fitWall = () => {
    if (!wide.matches) { wallBoard.style.removeProperty("--wall-cols"); wallBoard.style.removeProperty("--wall-cell"); return; }
    const cs = getComputedStyle(wallBoard), gap = parseFloat(cs.columnGap) || 0;
    const w = wallBoard.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = wallBoard.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const n = wallBoard.querySelectorAll(".wall-tile").length;
    const cell = (c) => (w - gap * (c - 1)) / c;
    let cols = 6;
    while (cols < 40 && Math.ceil(n / cols) * (cell(cols) + gap) - gap > h) cols++;
    wallBoard.style.setProperty("--wall-cols", cols);
    wallBoard.style.setProperty("--wall-cell", cell(cols) + "px");
  };
  new ResizeObserver(fitWall).observe(wallBoard);

  const readLocal = () => {
    try {
      return normalizeWall(JSON.parse(localStorage.getItem(LOCAL_KEY) || "null"));
    } catch (e) {
      return null;
    }
  };

  const writeLocal = () => {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify({ v: 1, tiles }));
    } catch (e) {}
  };

  const fetchRemote = async () => {
    const response = await fetch(WALL_URL, { cache: "no-store" });
    if (!response.ok) throw new Error("read failed");
    const text = (await response.text()).trim();
    if (!text) return [];
    try {
      return normalizeWall(JSON.parse(text)) || [];
    } catch (e) {
      return [];
    }
  };

  // Adds this visitor's tile; the server keeps everyone else's.
  const writeRemote = async (tile) => {
    const response = await fetch(WALL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tile)
    });
    if (!response.ok) throw new Error("write failed");
  };

  const lookupPlace = async () => {
    const fromParts = (city, country) => [city, country].filter(Boolean).join(", ").toLowerCase();
    try {
      const response = await fetch("https://get.geojs.io/v1/ip/geo.json");
      if (response.ok) {
        const data = await response.json();
        const place = fromParts(data.city, data.country);
        if (place) return { place, cc: cleanCode(data.country_code) || codeFromPlace(place) };
      }
    } catch (e) {}
    try {
      const response = await fetch("https://ipapi.co/json/");
      if (response.ok) {
        const data = await response.json();
        const place = fromParts(data.city, data.country_name || data.country);
        if (place) return { place, cc: cleanCode(data.country_code) || codeFromPlace(place) };
      }
    } catch (e) {}
    return { place: "somewhere", cc: "" };
  };

  const loadWall = async () => {
    await wallIdReady;
    const local = readLocal();
    if (local) {
      tiles = local;
      renderWall();
    } else {
      renderWall();
    }
    try {
      tiles = await fetchRemote();
      renderWall();
      writeLocal();
      setStatus(mine() ? "" : "pick one, then leave it.");
    } catch (e) {
      setStatus(local ? "showing the last wall from this visit." : "pick one, then leave it.");
    }
  };

  wallOpen.addEventListener("click", () => {
    if (mine() || leaving) return;
    setPickerOpen(!pickerOpen);
  });

  wallSearch.addEventListener("input", () => {
    query = wallSearch.value;
    renderCats();
    renderGrid();
  });

  wallCats.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-group]");
    if (!button) return;
    groupId = button.dataset.group;
    query = "";
    wallSearch.value = "";
    renderCats();
    renderGrid();
  });

  const previewFromEvent = (event) => {
    const button = event.target.closest("button[data-emoji]");
    if (!button) return;
    setPreview(button.getAttribute("aria-label") || emojiName(button.dataset.emoji));
  };
  wallGrid.addEventListener("mouseover", previewFromEvent);
  wallGrid.addEventListener("focusin", previewFromEvent);
  wallGrid.addEventListener("mouseleave", () => {
    setPreview(chosen ? emojiName(chosen) : emojiHint);
  });

  wallGrid.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-emoji]");
    if (!button || mine() || leaving) return;
    const next = oneEmoji(button.dataset.emoji);
    if (!next) return;
    chosen = next;
    setPickerOpen(false);
    renderPicker();
    setStatus("leave it when you are ready.");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && pickerOpen) setPickerOpen(false);
  });

  document.addEventListener("click", (event) => {
    if (!pickerOpen) return;
    const path = typeof event.composedPath === "function" ? event.composedPath() : [];
    const inside = path.some((node) => node instanceof Element && (node.id === "wall-picker" || node.classList.contains("wall-chooser")));
    if (inside) return;
    if (event.target instanceof Element && (event.target.closest(".wall-chooser") || event.target.closest("#wall-picker"))) return;
    setPickerOpen(false);
  });

  const placeTip = (tile) => {
    const tip = tile && tile.querySelector(".wall-tip");
    if (!tip) return;
    tip.style.left = "50%";
    tip.style.right = "auto";
    tip.style.transform = "translateX(-50%)";
    const edge = 8;
    const box = tip.getBoundingClientRect();
    if (box.left < edge) {
      tip.style.left = "0";
      tip.style.transform = "none";
    } else if (box.right > window.innerWidth - edge) {
      tip.style.left = "auto";
      tip.style.right = "0";
      tip.style.transform = "none";
    }
  };

  wallBoard.addEventListener("mouseover", (event) => {
    const tile = event.target.closest(".wall-tile");
    if (tile) placeTip(tile);
  });
  wallBoard.addEventListener("focusin", (event) => {
    const tile = event.target.closest(".wall-tile");
    if (tile) placeTip(tile);
  });
  wallBoard.addEventListener("click", (event) => {
    const tile = event.target.closest(".wall-tile");
    wallBoard.querySelectorAll(".wall-tile.is-open").forEach((item) => {
      if (item !== tile) item.classList.remove("is-open");
    });
    if (!tile) return;
    tile.classList.toggle("is-open");
    if (tile.classList.contains("is-open")) placeTip(tile);
  });

  wallLeave.addEventListener("click", async () => {
    const emoji = oneEmoji(chosen);
    if (leaving || mine() || !emoji) return;
    leaving = true;
    renderPicker();
    setStatus("leaving it.");
    const located = await lookupPlace();
    const tile = { id: wallId, emoji, at: Date.now(), place: located.place, cc: located.cc };
    tiles = tiles.filter((item) => item.id !== wallId).concat(tile).slice(-MAX_TILES);
    renderWall();
    writeLocal();
    try {
      const remote = await fetchRemote();
      if (remote.some((item) => item.id === wallId)) {
        tiles = remote;
      } else {
        const merged = remote.concat(tile).slice(-MAX_TILES);
        await writeRemote({ ...tile, id: visitorId });
        const confirmed = await fetchRemote();
        tiles = confirmed.some((item) => item.id === wallId) ? confirmed : merged;
      }
      quietUntil = Date.now() + 5000;
      renderWall();
      writeLocal();
      setStatus("");
    } catch (e) {
      setStatus("left here. the wall could not sync.");
    } finally {
      leaving = false;
      renderPicker();
    }
  });

  renderPicker();
  loadWall();
  window.setInterval(() => {
    if (leaving || document.hidden || Date.now() < quietUntil) return;
    fetchRemote().then((remote) => {
      if (leaving || Date.now() < quietUntil) return;
      tiles = remote;
      renderWall();
      writeLocal();
    }).catch(() => {});
  }, 8000);
}

// Now playing in my room: shows the song the desk ticker heard in the last 5 minutes (aymn.me/room has the rest).
// The card is fixed, so the merge reads its position fresh each time rather than tracking scroll.
(function () {
  const card = document.getElementById("now-playing");
  if (!card) return;
  const songList = document.getElementById("heard-songs"), birdList = document.getElementById("heard-birds");
  const API = "https://room.aymn-me.workers.dev", LIVE_MS = 5 * 60 * 1000;
  let logged = null, playing = null, lastLog = null;  // latest logged song; what the phone says is on right now (sent the moment it starts or stops)
  async function check() {
    try {
      const log = await (await fetch(API, { cache: "no-store" })).json();
      logged = log.filter(function (e) { return e.type === "song"; }).pop();
      lastLog = log;
      if (songList) showHeard(log);
    } catch (e) { return; }
    show();
  }
  let nowKey = "";
  async function poll() {
    if (document.hidden) return;
    try { playing = await (await fetch(API + "/now", { cache: "no-store" })).json(); } catch (e) { return; }
    const k = JSON.stringify(playing);
    if (k !== nowKey) { nowKey = k; show(); if (songList && lastLog) showHeard(lastLog); }
  }
  // The phone's word wins once it has sent one; a title left over from over 20 min ago means the phone went quiet.
  function current() {
    return playing && playing.at
      ? (playing.title && Date.now() - playing.at < 20 * 60 * 1000 ? playing : null)
      : (logged && Date.now() - logged.at < LIVE_MS ? logged : null);
  }
  function show() {
    const song = current();
    if (!song) { card.hidden = true; merge(); return; }
    document.getElementById("np-title").textContent = song.title;
    document.getElementById("np-artist").textContent = song.artist;
    const art = document.getElementById("np-art");
    if (song.art || song.cover) art.src = song.art ? API + song.art : song.cover; else art.removeAttribute("src");
    tune(song).then(function (t) {
      if (t && t.art) art.src = t.art;
      art.classList.toggle("explicit", !!(t && t.explicit));
    });
    card.hidden = false;
    merge();
  }
  // The song on Apple Music and whether it is marked explicit, from the iTunes search; kept for next visit.
  const tunes = JSON.parse(localStorage.getItem("tunes4") || "{}");
  function tune(s) {
    const key = s.title + "|" + s.artist;
    if (tunes[key]) return Promise.resolve(tunes[key]);
    const term = s.title.replace(/\s*[([].*?[)\]]/g, "") + " " + s.artist.split(/[,&]/)[0];
    // The search often returns a different song with a similar name: only take one whose title and artist match.
    const bare = function (x) { return String(x).toLowerCase().replace(/\s*[([].*?[)\]]/g, "").replace(/[^a-z0-9]/g, ""); };
    const lead = bare(s.artist.split(/[,&]/)[0]);
    return fetch("https://itunes.apple.com/search?entity=song&limit=10&term=" + encodeURIComponent(term))
      .then(function (r) { return r.json(); })
      .then(function (j) {
        const t = (j.results || []).find(function (r) { return bare(r.trackName) === bare(s.title) && bare(r.artistName).includes(lead); });
        if (!t) return null;
        // Apple Music's cover, which for a clean version is often a different, tamer picture; blurred only if explicit.
        tunes[key] = { url: t.trackViewUrl, art: (t.artworkUrl100 || "").replace("100x100", "300x300"), explicit: t.trackExplicitness === "explicit" };
        localStorage.setItem("tunes4", JSON.stringify(tunes));
        return tunes[key];
      }).catch(function () { return null; });
  }
  // The heard around me section: the latest song and the bird heard most recently.
  const esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  // How long ago it was heard; a song says "now" for its first 5 minutes.
  const when = function (ms, song) {
    if (song && Date.now() - ms < LIVE_MS) return '<span class="heard-now"><span class="np-eq" aria-hidden="true"><i></i><i></i><i></i></span>now</span>';
    const s = (Date.now() - ms) / 1000;
    return s < 60 ? "just now" : s < 3600 ? Math.floor(s / 60) + " min ago" : s < 86400 ? Math.floor(s / 3600) + " h ago" : Math.floor(s / 86400) + " d ago";
  };
  const photos = {};  // bird name -> Wikipedia photo, looked up once per visit
  // Wikipedia page for a bird; a few names the phone uses have no page of their own.
  const page = function (n) { return { "Gray-headed Swamphen": "Grey-headed_swamphen", "Whimbrel": "Eurasian_whimbrel" }[n] || n.replace(/ /g, "_"); };
  // A song opens on Apple Music, a bird on Wikipedia.
  const row = function (img, name, sub, at, bird, href) {
    return '<li><a class="interactable" data-type="link" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' +
      (img ? '<img src="' + esc(img) + '" alt="" loading="lazy">' : '<span class="heard-ph"' + (bird ? ' data-bird="' + esc(bird) + '"' : "") + "></span>") +
      '<span class="heard-copy"><span class="heard-name">' + esc(name) + "</span><span>" + esc(sub) + "</span></span><small>" + when(at, !bird) + "</small></a></li>";
  };
  function showHeard(log) {
    // The song on now, so the row matches the floating card; the phone logs a song about a minute after it starts.
    const songs = current() ? [current()] : log.filter(function (e) { return e.type === "song"; }).slice(-1);
    const last = {};
    log.forEach(function (e) { if (e.type === "bird") { delete last[e.name]; last[e.name] = e; } });
    const birds = Object.values(last).slice(-1);
    songList.innerHTML = songs.map(function (s) {
      return row(s.art ? API + s.art : s.cover || "", s.title, s.artist, s.at, "", s.music || "https://music.apple.com/us/search?term=" + encodeURIComponent(s.title + " " + s.artist));
    }).join("") || '<li class="heard-empty">quiet so far.</li>';
    songs.forEach(function (s) {
      tune(s).then(function (t) {
        const a = songList.querySelector("a");
        if (!t || !a) return;
        if (t.url && !s.music) a.href = t.url;  // the phone's link (from Shazam) is the exact page
        const img = a.querySelector("img");
        if (img && t.art) img.src = t.art;
        if (img) img.classList.toggle("explicit", t.explicit);
      });
    });
    birdList.innerHTML = birds.map(function (b) {
      return row(photos[b.name] || "", b.name, "singing outside", b.at, b.name, "https://en.wikipedia.org/wiki/" + encodeURIComponent(page(b.name)));
    }).join("") ||
      '<li class="heard-empty">no birds yet.</li>';
    birdList.querySelectorAll("[data-bird]").forEach(function (el) {
      const name = el.dataset.bird;
      fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(page(name)))
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.thumbnail) return;
          photos[name] = j.thumbnail.source;
          el.outerHTML = '<img src="' + esc(j.thumbnail.source) + '" alt="" loading="lazy">';
        }).catch(function () {});
    });
  }
  // Scrolled down to the section: the floating card glides onto the song's row there and fades into it.
  const heard = document.getElementById("heard");
  let inView = false;
  function merge() {
    const target = songList && songList.querySelector("li img, li .heard-ph");
    // While the card floats, the song's row in the section is an empty slot it will fill.
    if (songList) songList.classList.toggle("awaiting", !card.hidden && !inView);
    if (!inView || card.hidden || !target) {
      card.classList.remove("merged");
      card.style.translate = card.style.scale = "";
      return;
    }
    // Untransformed spots (offset*, not the moving box): the card is fixed, so its offsets are viewport positions.
    const img = card.querySelector("img"), t = target.getBoundingClientRect(), s = t.width / img.offsetWidth;
    card.style.scale = String(s);
    card.style.translate = (t.left - card.offsetLeft - img.offsetLeft * s) + "px " + (t.top - card.offsetTop - img.offsetTop * s) + "px";
    card.classList.add("merged");
  }
  if (heard && "IntersectionObserver" in window) new IntersectionObserver(function (es) {
    inView = es[0].intersectionRatio >= 0.45;
    merge();
    setTimeout(merge, 1100);  // again once the section's own slide-in (1 s) has settled
  }, { threshold: 0.45 }).observe(heard);
  let queued = false;  // while merged, keep the card on the row as the page scrolls (smooth scrolling moves it after the merge starts)
  addEventListener("scroll", function () {
    if (!inView || queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; merge(); });
  }, { passive: true });
  const refresh = document.getElementById("heard-refresh");
  if (refresh) refresh.addEventListener("click", function () {
    refresh.disabled = true;
    check().finally(function () { refresh.disabled = false; });
  });
  poll().then(check);
  setInterval(check, 30000);
  setInterval(poll, 10000);
})();

// The scrollbar takes the colour of the section beside it, so a dark section has no light strip down its right edge.
(function () {
  let queued = false;
  const paint = function () {
    queued = false;
    let el = document.elementFromPoint(window.innerWidth - 40, window.innerHeight / 2), bg = "";
    for (; el && el !== document.documentElement; el = el.parentElement) {
      bg = getComputedStyle(el).backgroundColor;
      if (bg && bg !== "transparent" && !/rgba\(.*, 0\)$/.test(bg)) break;
      bg = "";
    }
    const dark = bg && bg.match(/\d+/g).slice(0, 3).reduce(function (a, b) { return a + +b; }, 0) < 384;
    document.documentElement.style.scrollbarColor = bg ? (dark ? "#5b5550 " : "#b9b2ab ") + bg : "";
  };
  const queue = function () { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  queue();
})();

// Email links get their address here, so the address is not in the page source for scrapers to collect.
document.querySelectorAll("a[data-mail]").forEach(function (link) {
  var address = link.dataset.mail.replace(" ", "@");
  link.href = "mailto:" + address;
  if (link.hasAttribute("data-mail-show")) link.textContent = address;
});
