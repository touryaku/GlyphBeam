const HL_CLASS = 'my-ext-highlight';
let currentConfig = null;
let highlightCache = [];
let activeHighlight = null;
let currentIndex = -1;
let statsTimer = null;

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.action === "HIGHLIGHT") {
    clearHighlights();
    currentConfig = req.params; 
    processHighlighting(document.body, currentConfig);
    refreshHighlightCache();
    reportHighlightStats(currentConfig);
  } 
  else if (req.action === "CLEAR") {
    currentConfig = null;
    clearHighlights();
    reportHighlightStats({ mode: 'single' });
  }
  else if (req.action === "COUNT_REQUEST") {
    reportHighlightStats(currentConfig || { mode: 'single' });
  }
  else if (req.action === "NAVIGATE") {
    navigateHighlights(req.direction);
  }
});

const observer = new MutationObserver((mutations) => {
  if (!currentConfig) return;
  let didHighlight = false;
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      if (node.nodeType === 1) { 
        processHighlighting(node, currentConfig);
        didHighlight = true;
      }
    });
  });
  if (didHighlight) scheduleStatsUpdate();
});

observer.observe(document.body, { childList: true, subtree: true });

function processHighlighting(root, config) {
  if (config.mode === 'multi' && Array.isArray(config.items)) {
    config.items.forEach(item => {
      if(item.text) {
        runHighlighting(root, {
          text: item.text,
          color: item.color,
          isRegex: config.isRegex,
          isRandom: config.isRandom,
          groupId: item.id
        });
      }
    });
  } else {
    runHighlighting(root, { ...config, groupId: 'single' });
  }
}

function runHighlighting(rootNode, config) {
  if (!config.text) return;

  let regex;
  try {
    const pattern = config.isRegex ? config.text : escapeRegExp(config.text);
    regex = new RegExp(pattern, 'gi');
  } catch (e) {
    return;
  }

  const walker = document.createTreeWalker(
    rootNode,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => {
        if (node.parentElement && (
            ['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'NOSCRIPT'].includes(node.parentElement.tagName) ||
            node.parentElement.classList.contains(HL_CLASS) ||
            node.parentElement.isContentEditable
        )) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  const nodesToHighlight = [];
  while (walker.nextNode()) nodesToHighlight.push(walker.currentNode);

  nodesToHighlight.forEach(node => highlightNode(node, regex, config));
}

function highlightNode(node, regex, config) {
  const text = node.nodeValue;
  if (!text) return;

  let match;
  const matches = [];
  
  while ((match = regex.exec(text)) !== null) {
    matches.push({ start: match.index, length: match[0].length });
  }

  for (let i = matches.length - 1; i >= 0; i--) {
    const m = matches[i];
    if (m.length === 0) continue; 

    const range = document.createRange();
    try {
      range.setStart(node, m.start);
      range.setEnd(node, m.start + m.length);

      const span = document.createElement('span');
      span.className = HL_CLASS;
      span.dataset.groupId = config.groupId || 'single';
      
      // If Random is ON, use random pastel color. 
      // If OFF, use the color from config (which might be the row-specific color).
      if (config.isRandom) {
          span.style.backgroundColor = `hsl(${Math.floor(Math.random() * 360)}, 100%, 75%)`;
      } else {
          span.style.backgroundColor = config.color;
      }
      
      span.style.color = "black"; 
      span.style.borderRadius = "2px";
      span.style.boxShadow = "0 0 1px rgba(0,0,0,0.3)";

      range.surroundContents(span);
    } catch (e) { continue; }
  }
}

function clearHighlights() {
  const highlights = document.querySelectorAll(`.${HL_CLASS}`);
  highlights.forEach(span => {
    const parent = span.parentNode;
    parent.replaceChild(document.createTextNode(span.textContent), span);
    parent.normalize();
  });
  highlightCache = [];
  resetNavigation();
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function refreshHighlightCache() {
  highlightCache = Array.from(document.querySelectorAll(`.${HL_CLASS}`));
  resetNavigation();
}

function resetNavigation() {
  if (activeHighlight) {
    activeHighlight.style.outline = '';
    activeHighlight.style.outlineOffset = '';
  }
  activeHighlight = null;
  currentIndex = -1;
}

function setActiveHighlight(el) {
  if (activeHighlight) {
    activeHighlight.style.outline = '';
    activeHighlight.style.outlineOffset = '';
  }
  activeHighlight = el;
  if (activeHighlight) {
    activeHighlight.style.outline = '2px solid #ff8c00';
    activeHighlight.style.outlineOffset = '1px';
    activeHighlight.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function navigateHighlights(direction) {
  if (highlightCache.length === 0) return;
  if (direction === 'prev') {
    currentIndex = (currentIndex - 1 + highlightCache.length) % highlightCache.length;
  } else {
    currentIndex = (currentIndex + 1) % highlightCache.length;
  }
  setActiveHighlight(highlightCache[currentIndex]);
  reportHighlightStats(currentConfig || { mode: 'single' });
}

function reportHighlightStats(config) {
  const highlights = document.querySelectorAll(`.${HL_CLASS}`);
  const byGroup = {};
  highlights.forEach(span => {
    const groupId = span.dataset.groupId || 'single';
    byGroup[groupId] = (byGroup[groupId] || 0) + 1;
  });
  const current = currentIndex >= 0 ? currentIndex + 1 : 0;
  chrome.runtime.sendMessage({
    action: 'HIGHLIGHT_STATS',
    total: highlights.length,
    current,
    byGroup,
    mode: config && config.mode ? config.mode : 'single'
  });
}

function scheduleStatsUpdate() {
  clearTimeout(statsTimer);
  statsTimer = setTimeout(() => {
    refreshHighlightCache();
    reportHighlightStats(currentConfig || { mode: 'single' });
  }, 150);
}
