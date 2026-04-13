// background.js

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "download-pinterest-video",
    title: "Download Pinterest Video (API Mode)",
    contexts: ["all"], 
    documentUrlPatterns: ["*://*.pinterest.com/*"]
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "download-pinterest-video") {
    
    // If you right click a link, use that link. 
    // Otherwise, use the page URL you're currently right-clicking on.
    const urlToFetch = info.linkUrl || info.pageUrl;
    
    // IMPORTANT: Swap localhost for your Railway URL once deployed!
    const BACKEND_URL = `http://localhost:3000/api/download?url=${encodeURIComponent(urlToFetch)}`;
    
    try {
        const response = await fetch(BACKEND_URL);
        const data = await response.json();
        
        if (data.success && data.videoUrl) {
            chrome.downloads.download({
                url: data.videoUrl,
                filename: "Pinterest_Video.mp4",
                saveAs: true
            });
        } else {
            console.error("Backend failed to parse:", data.error);
        }
    } catch(err) {
        console.error("Fetch to backend failed. Is server.js running?", err);
    }
  }
});
