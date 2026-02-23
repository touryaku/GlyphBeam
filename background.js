// background.js
// No PDF redirect. Chrome will use the default PDF viewer.

const ACTION_ICONS = {
  on: {
    16: "assets/icons/icon-16.png",
    32: "assets/icons/icon-32.png",
    48: "assets/icons/icon-48.png",
    128: "assets/icons/icon-128.png"
  },
  off: {
    16: "assets/icons/icon-off-16.png",
    32: "assets/icons/icon-off-32.png",
    48: "assets/icons/icon-off-48.png",
    128: "assets/icons/icon-off-128.png"
  }
};

function applyActionState(isOn) {
  chrome.action.setIcon({ path: isOn ? ACTION_ICONS.on : ACTION_ICONS.off });
  chrome.action.setTitle({ title: isOn ? "GlyphBeam (On)" : "GlyphBeam (Off)" });

  if (isOn) {
    chrome.action.setBadgeText({ text: "" });
  } else {
    chrome.action.setBadgeText({ text: "" });
  }
}

function updateBadge() {
  chrome.storage.local.get(["isExtensionOn"], (res) => {
    // Default to true if not set
    const isOn = res.isExtensionOn !== false;
    applyActionState(isOn);
  });
}

chrome.runtime.onStartup.addListener(updateBadge);
chrome.runtime.onInstalled.addListener(updateBadge);
