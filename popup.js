document.addEventListener('DOMContentLoaded', () => {
  const ui = {
    masterSwitch: document.getElementById('masterSwitch'),
    mainContent: document.getElementById('mainContent'),
    
    radios: document.getElementsByName('searchMode'),
    sections: {
      simple: document.getElementById('simpleSection'),
      advanced: document.getElementById('advancedSection'),
      multi: document.getElementById('multiSection')
    },
    simple: { query: document.getElementById('simpleQuery') },
    advanced: {
      all: document.getElementById('advAll'),
      exact: document.getElementById('advExact'),
      any: document.getElementById('advAny'),
      none: document.getElementById('advNone')
    },
    multi: {
      container: document.getElementById('multiRowsContainer'),
      addBtn: document.getElementById('btnAddRow'),
      auto: document.getElementById('autoToggleMulti'),
      random: document.getElementById('randomToggleMulti')
    },
    regex: document.getElementById('regexToggle'),
    regexHint: document.getElementById('regexHint'),

    singleOptions: document.getElementById('singleColorOptions'),
    multiOptionsDiv: document.getElementById('multiOptions'),
    random: document.getElementById('randomToggle'),
    auto: document.getElementById('autoToggle'),
    color: document.getElementById('colorPicker'),
    btnHighlight: document.getElementById('btnHighlight'),
    btnClear: document.getElementById('btnClear'),
    btnSave: document.getElementById('btnSave'),
    btnLoad: document.getElementById('btnLoad'),
    btnDelete: document.getElementById('btnDelete'),
    btnExport: document.getElementById('btnExport'),
    btnImport: document.getElementById('btnImport'),
    btnPrev: document.getElementById('btnPrev'),
    btnNext: document.getElementById('btnNext'),
    resultCount: document.getElementById('resultCount'),
    currentIndex: document.getElementById('currentIndex'),
    fileInput: document.getElementById('fileInput'),
    savedList: document.getElementById('savedList'),
    saveName: document.getElementById('saveName')
  };

  const ACTION_ICONS = {
    on: {
      16: 'assets/icons/icon-16.png',
      32: 'assets/icons/icon-32.png',
      48: 'assets/icons/icon-48.png',
      128: 'assets/icons/icon-128.png'
    },
    off: {
      16: 'assets/icons/icon-off-16.png',
      32: 'assets/icons/icon-off-32.png',
      48: 'assets/icons/icon-off-48.png',
      128: 'assets/icons/icon-off-128.png'
    }
  };

  let multiRowCounter = 0;
  let debounceTimer;
  ui.regex.dataset.userToggled = 'false';

  // --- 0. MASTER SWITCH ---
  function applyActionState(isOn) {
    chrome.action.setIcon({ path: isOn ? ACTION_ICONS.on : ACTION_ICONS.off });
    chrome.action.setTitle({ title: isOn ? 'GlyphBeam (On)' : 'GlyphBeam (Off)' });

    if (isOn) {
      chrome.action.setBadgeText({ text: '' });
    } else {
      chrome.action.setBadgeText({ text: '' });
    }
  }

  function toggleExtensionState(isOn) {
    applyActionState(isOn);
    if (isOn) {
      ui.mainContent.classList.remove('disabled');
    } else {
      ui.mainContent.classList.add('disabled');
      chrome.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
         if(tab) chrome.tabs.sendMessage(tab.id, { action: "CLEAR" });
      });
    }
    chrome.storage.local.set({ isExtensionOn: isOn });
  }

  ui.masterSwitch.addEventListener('change', () => {
    toggleExtensionState(ui.masterSwitch.checked);
  });

  chrome.storage.local.get(['isExtensionOn'], (res) => {
    const isOn = res.isExtensionOn !== false;
    ui.masterSwitch.checked = isOn;
    toggleExtensionState(isOn);
  });

  // --- 1. MULTI-ROW ---
  function createMultiRow(text = '', color = '#ffff00', rowId = null) {
    const div = document.createElement('div');
    div.className = 'multi-row flex-row';
    div.dataset.rowId = rowId || `row-${Date.now()}-${multiRowCounter++}`;
    const input = document.createElement('input');
    input.type = 'text'; input.value = text; input.placeholder = 'Text...';
    input.addEventListener('input', handleInputChanges);
    input.addEventListener('keydown', handleEnter);

    const colorInput = document.createElement('input');
    colorInput.type = 'color'; colorInput.value = color;
    colorInput.addEventListener('input', handleInputChanges);
    colorInput.disabled = ui.multi.random.checked;

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-xs'; delBtn.textContent = 'X'; delBtn.tabIndex = -1;
    delBtn.addEventListener('click', () => { div.remove(); handleInputChanges(); });

    const countBadge = document.createElement('span');
    countBadge.className = 'count-badge';
    countBadge.textContent = '0';

    div.appendChild(input); div.appendChild(colorInput); div.appendChild(countBadge); div.appendChild(delBtn);
    ui.multi.container.appendChild(div);
  }

  ui.multi.addBtn.addEventListener('click', () => createMultiRow());

  function getMultiRowsData() {
    const rows = ui.multi.container.querySelectorAll('.multi-row');
    const data = [];
    rows.forEach(row => {
      const inputs = row.querySelectorAll('input');
      data.push({ id: row.dataset.rowId, text: inputs[0].value, color: inputs[1].value });
    });
    return data;
  }
  
  ui.multi.random.addEventListener('change', () => {
    const isRandom = ui.multi.random.checked;
    ui.multi.container.querySelectorAll('input[type="color"]').forEach(i => i.disabled = isRandom);
    handleInputChanges();
  });

  // --- 2. SEARCH LOGIC ---
  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function getSearchPayload() {
    const mode = document.querySelector('input[name="searchMode"]:checked').value;
    const isRegex = ui.regex.checked;

    // --- FIX: Helper to choose between Raw Regex or Escaped Text ---
    const process = (str) => isRegex ? str : escapeRegExp(str);

    if (mode === 'multi') {
      const rows = getMultiRowsData();
      const validItems = rows.filter(r => r.text.trim().length > 0);
      if(validItems.length === 0) return null;
      return { items: validItems, isRegex: isRegex, isRandom: ui.multi.random.checked, mode: 'multi' };
    } 
    
    const isRandom = ui.random.checked;
    const color = ui.color.value;
    let textPayload = '';

    if (mode === 'simple') {
      textPayload = ui.simple.query.value;
    } else {
      // ADVANCED MODE LOGIC (Updated)
      const parts = [];
      
      // Exact Phrase: Use the helper 'process'
      if (ui.advanced.exact.value.trim()) {
          parts.push(process(ui.advanced.exact.value.trim()));
      }

      // Any Word: Split by space, then process each part
      if (ui.advanced.any.value.trim()) {
        const words = ui.advanced.any.value.trim().split(/\s+/);
        words.forEach(w => parts.push(process(w)));
      }

      // All Words: Split by space, then process each part
      if (ui.advanced.all.value.trim()) {
        const words = ui.advanced.all.value.trim().split(/\s+/);
        words.forEach(w => parts.push(process(w)));
      }

      if (parts.length > 0) textPayload = `(${parts.join('|')})`;
    }
    
    if (!textPayload) return null;

    // Advanced mode always produces a regex pattern (user input may be escaped if regex is off).
    const useRegex = mode === 'advanced' ? true : isRegex;
    return { text: textPayload, isRegex: useRegex, isRandom, color, mode: 'single' };
  }

  async function performSearch() {
    if (!ui.masterSwitch.checked) return;
    const payload = getSearchPayload();
    if (!payload) return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if(tab && (tab.url.startsWith('http') || tab.url.startsWith('file'))) {
        chrome.tabs.sendMessage(tab.id, { action: "HIGHLIGHT", params: payload });
    }
  }

  // --- 3. EVENT HANDLERS ---
  function updateMode() {
    const mode = document.querySelector('input[name="searchMode"]:checked').value;
    Object.values(ui.sections).forEach(el => el.classList.remove('active'));
    ui.sections[mode].classList.add('active');
    if (mode === 'multi') {
      ui.singleOptions.classList.add('hidden');
      ui.multiOptionsDiv.classList.remove('hidden');
      if(ui.multi.container.children.length === 0) createMultiRow(); 
    } else {
      ui.singleOptions.classList.remove('hidden');
      ui.multiOptionsDiv.classList.add('hidden');
    }
    if (mode === 'advanced' && ui.regex.dataset.userToggled !== 'true') {
      ui.regex.checked = true;
      ui.regexHint.classList.remove('hidden');
    }
  }
  Array.from(ui.radios).forEach(r => r.addEventListener('change', updateMode));

  function handleInputChanges() {
    saveSession();
    
    // Toggle Regex Hint Visibility
    if(ui.regex.checked) {
        ui.regexHint.classList.remove('hidden');
    } else {
        ui.regexHint.classList.add('hidden');
    }

    if (!ui.masterSwitch.checked) return;
    const mode = document.querySelector('input[name="searchMode"]:checked').value;
    const isAuto = mode === 'multi' ? ui.multi.auto.checked : ui.auto.checked;
    if (isAuto) {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(performSearch, 300);
    }
  }
  
  function handleEnter(e) {
    if (e.key === 'Enter') {
      e.preventDefault(); clearTimeout(debounceTimer); performSearch();
    }
  }

  function updateCounts(payload) {
    const total = payload && Number.isFinite(payload.total) ? payload.total : 0;
    const current = payload && Number.isFinite(payload.current) ? payload.current : 0;
    ui.resultCount.textContent = total;
    ui.currentIndex.textContent = current;
    if (payload && payload.byGroup) {
      ui.multi.container.querySelectorAll('.multi-row').forEach(row => {
        const badge = row.querySelector('.count-badge');
        if (!badge) return;
        const rowId = row.dataset.rowId;
        badge.textContent = payload.byGroup[rowId] || 0;
      });
    } else {
      ui.multi.container.querySelectorAll('.count-badge').forEach(badge => {
        badge.textContent = '0';
      });
    }
  }

  ui.btnHighlight.addEventListener('click', performSearch);
  ui.btnClear.addEventListener('click', async () => {
    if (!ui.masterSwitch.checked) return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    chrome.tabs.sendMessage(tab.id, { action: "CLEAR" });
    updateCounts({ total: 0, current: 0, byGroup: {} });
  });

  async function sendNavigate(direction) {
    if (!ui.masterSwitch.checked) return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) chrome.tabs.sendMessage(tab.id, { action: "NAVIGATE", direction });
  }

  ui.btnPrev.addEventListener('click', () => sendNavigate('prev'));
  ui.btnNext.addEventListener('click', () => sendNavigate('next'));
  
  const inputs = [...Object.values(ui.advanced), ui.simple.query, ui.regex, ui.random, ui.auto, ui.color, ui.multi.auto];
  inputs.forEach(el => {
    el.addEventListener('input', handleInputChanges);
    if(el.type === 'text') el.addEventListener('keydown', handleEnter);
  });
  ui.regex.addEventListener('change', () => {
    ui.regex.dataset.userToggled = 'true';
    handleInputChanges();
  });
  ui.random.addEventListener('change', () => { ui.color.disabled = ui.random.checked; handleInputChanges(); });

  // --- 4. SESSION ---
  function saveSession() {
    const sessionData = {
      mode: document.querySelector('input[name="searchMode"]:checked').value,
      simpleQuery: ui.simple.query.value,
      advanced: {
        all: ui.advanced.all.value, exact: ui.advanced.exact.value,
        any: ui.advanced.any.value, none: ui.advanced.none.value
      },
      multiRows: getMultiRowsData(),
      options: {
        regex: ui.regex.checked, random: ui.random.checked, multiRandom: ui.multi.random.checked,
        auto: ui.auto.checked, multiAuto: ui.multi.auto.checked, color: ui.color.value
      }
    };
    chrome.storage.local.set({ lastSession: sessionData });
  }

  function applyData(data) {
    if(!data) return;
    const radio = document.querySelector(`input[name="searchMode"][value="${data.mode}"]`);
    if(radio) { radio.checked = true; updateMode(); }
    ui.simple.query.value = data.simpleQuery || '';
    if(data.advanced) {
      ui.advanced.all.value = data.advanced.all || ''; ui.advanced.exact.value = data.advanced.exact || '';
      ui.advanced.any.value = data.advanced.any || ''; ui.advanced.none.value = data.advanced.none || '';
    }
    if(data.options) {
      ui.regex.checked = data.options.regex || false; ui.random.checked = data.options.random || false;
      ui.multi.random.checked = data.options.multiRandom || false; ui.auto.checked = data.options.auto || false;
      ui.multi.auto.checked = data.options.multiAuto || false; ui.color.value = data.options.color || '#ffff00';
      ui.color.disabled = ui.random.checked;
      ui.regex.dataset.userToggled = 'true';
      
      // Update Hint Visibility
      if(ui.regex.checked) ui.regexHint.classList.remove('hidden');
      else ui.regexHint.classList.add('hidden');
    }
    ui.multi.container.innerHTML = '';
    if(data.multiRows && data.multiRows.length > 0) {
      data.multiRows.forEach(row => createMultiRow(row.text, row.color, row.id));
    } else { createMultiRow(); }
  }

  function loadSavedList() {
    ui.savedList.innerHTML = '';
    chrome.storage.local.get(['searches'], (res) => {
      const searches = res.searches || {};
      for (const key in searches) {
        const opt = document.createElement('option');
        opt.value = key; opt.textContent = key;
        ui.savedList.appendChild(opt);
      }
    });
  }

  // BUTTONS
  ui.btnSave.addEventListener('click', () => {
    const name = ui.saveName.value; if(!name) return;
    chrome.storage.local.get(['lastSession', 'searches'], (res) => {
       const searches = res.searches || {}; searches[name] = res.lastSession; 
       chrome.storage.local.set({ searches }, loadSavedList);
    });
    ui.saveName.value = '';
  });

  ui.btnLoad.addEventListener('click', () => {
    const name = ui.savedList.value; if(!name) return;
    chrome.storage.local.get(['searches'], (res) => {
       applyData(res.searches[name]); saveSession();
       if(ui.masterSwitch.checked) {
          const mode = document.querySelector('input[name="searchMode"]:checked').value;
          const isAuto = mode === 'multi' ? ui.multi.auto.checked : ui.auto.checked;
          if(isAuto) performSearch();
       }
    });
  });

  ui.btnDelete.addEventListener('click', () => {
    const name = ui.savedList.value; if(!name) return;
    if(confirm(`Delete "${name}"?`)) {
      chrome.storage.local.get(['searches'], (res) => {
        const searches = res.searches || {}; delete searches[name];
        chrome.storage.local.set({ searches }, loadSavedList);
      });
    }
  });

  ui.btnExport.addEventListener('click', () => {
    chrome.storage.local.get(['searches'], (res) => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(res.searches || {}, null, 2));
      const dl = document.createElement('a');
      dl.setAttribute("href", dataStr); dl.setAttribute("download", "searches.json");
      document.body.appendChild(dl); dl.click(); dl.remove();
    });
  });

  ui.btnImport.addEventListener('click', () => ui.fileInput.click());
  ui.fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        chrome.storage.local.get(['searches'], (res) => {
             const current = res.searches || {};
             chrome.storage.local.set({ searches: { ...current, ...importedData } }, () => {
               loadSavedList(); alert('Import successful!');
             });
        });
      } catch (err) { alert('Error parsing JSON.'); }
    };
    reader.readAsText(file); ui.fileInput.value = ''; 
  });

  loadSavedList();
  chrome.storage.local.get(['lastSession'], (res) => {
    if(res.lastSession) applyData(res.lastSession);
    updateMode();
  });

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.action === 'HIGHLIGHT_STATS') {
      updateCounts(msg);
    }
  });

  async function requestCounts() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && (tab.url.startsWith('http') || tab.url.startsWith('file'))) {
      chrome.tabs.sendMessage(tab.id, { action: "COUNT_REQUEST" });
    }
  }

  requestCounts();
});
