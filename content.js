let lastRightClickedVideoUrl = null;

// Helper to show a quick UI toast so you know if it worked
function showToast(message, isError = false) {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
    background: ${isError ? '#e60023' : '#111'}; color: white;
    padding: 12px 24px; border-radius: 24px; font-weight: bold;
    z-index: 999999; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15); transition: opacity 0.3s;
  `;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// Listen for right-clicks to capture the video URL before the context menu appears
document.addEventListener('contextmenu', function(event) {
  let videoEl = null;

  // 1. Direct hit: check if right-clicked element is directly a video tag
  if (event.target.tagName === 'VIDEO') {
    videoEl = event.target;
  }
  
  // 2. Overlay hit Bypass: check if the mouse coordinates are hovering over any video element
  if (!videoEl) {
    const videos = document.querySelectorAll('video');
    for (const video of videos) {
      const rect = video.getBoundingClientRect();
      if (
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom
      ) {
        videoEl = video;
        break;
      }
    }
  }

  // 3. Last Resort Fallback (Bulletproof for Individual Pin pages): Just grab the largest video on the screen
  if (!videoEl) {
    const videos = document.querySelectorAll('video');
    let maxArea = 0;
    for (const v of videos) {
      const rect = v.getBoundingClientRect();
      const area = rect.width * rect.height;
      if (area > maxArea) {
        maxArea = area;
        videoEl = v;
      }
    }
  }

  let videoUrl = null;

  if (videoEl) {
    let hash = null;

    // A. Attempt to get the video hash from Pinterest's data-video-signature attribute
    const signatureContainer = videoEl.closest('[data-video-signature]');
    if (signatureContainer) {
      hash = signatureContainer.getAttribute('data-video-signature');
    }

    // B. If no attribute is found, extract hash from the poster URL
    if (!hash && videoEl.poster && videoEl.poster.includes('/videos/')) {
      const match = videoEl.poster.match(/\/([0-9a-f]{2})\/([0-9a-f]{2})\/([0-9a-f]{2})\/([0-9a-f]{20,})\./i);
      if (match) {
        hash = match[4];
      }
    }

    // C. If we successfully found a video hash, find the EXACT S3 url in the page source!
    if (hash && hash.length >= 6) {
      const pageHtml = document.documentElement.innerHTML;
      // Search the entire page state for the raw MP4 URL matching this hash
      const regexAll = new RegExp(`https:\\/\\/[^"']+\\/${hash}\\.mp4`, 'ig');
      const matches = pageHtml.match(regexAll);
      
      if (matches && matches.length > 0) {
        // We found actual CDN links! Let's try to pick the highest quality one available.
        let bestMatch = matches[0];
        for (const m of matches) {
          if (m.includes('1080p')) bestMatch = m;
          else if (m.includes('720p') && !bestMatch.includes('1080p')) bestMatch = m;
        }
        videoUrl = bestMatch;
      } else {
        // Absolute fallback: blindly guess 720p
        const p1 = hash.slice(0, 2);
        const p2 = hash.slice(2, 4);
        const p3 = hash.slice(4, 6);
        videoUrl = `https://v1.pinimg.com/videos/mc/720p/${p1}/${p2}/${p3}/${hash}.mp4`;
      }
    }

    // D. Fallback to src attribute (if it's not a blob: URL)
    if (!videoUrl && videoEl.src && !videoEl.src.startsWith('blob:')) {
      videoUrl = videoEl.src;
    }

    // E. Fallback to <source> tag
    if (!videoUrl) {
      const sourceTag = videoEl.querySelector('source');
      if (sourceTag && sourceTag.src && !sourceTag.src.startsWith('blob:')) {
        videoUrl = sourceTag.src;
      }
    }
  }

  // Store the URL globally
  lastRightClickedVideoUrl = videoUrl;
}, true);

// Listen for messages from the background service worker
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "DOWNLOAD_VIDEO_CLICKED") {
    if (lastRightClickedVideoUrl) {
      showToast("Found video! Starting download...");
      sendResponse({ videoUrl: lastRightClickedVideoUrl });
    } else {
      showToast("Error: No video found under cursor.", true);
      sendResponse({ videoUrl: null });
    }
  }
});
