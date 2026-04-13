const status = document.getElementById('status');
const spinner = document.getElementById('spinner');

function setStatus(text, isError=false) {
    status.innerText = text;
    status.style.color = isError ? '#e60023' : '#008b02';
    spinner.style.display = 'none';
}

// PROGRAMMATIC EXTRACTION OVER BACKEND
async function downloadFromUrl(pinterestUrl) {
    status.innerText = "Extracting video via Backend...";
    spinner.style.display = 'block';
    status.style.color = '#555';
    
    // IMPORTANT: Swap localhost for your Railway URL once deployed!
    const BACKEND_URL = `http://localhost:3000/api/download?url=${encodeURIComponent(pinterestUrl)}`;

    try {
        const response = await fetch(BACKEND_URL);
        const data = await response.json();
        
        if (data.success && data.videoUrl) {
            chrome.downloads.download({
                url: data.videoUrl,
                filename: "Pinterest_Video.mp4",
                saveAs: true
            }, () => {
                setStatus("Download starting!");
            });
        } else {
            setStatus(data.error || "Backend failed to parse link.", true);
        }
    } catch (e) {
        setStatus("Error: Is your backend server running?", true);
        console.error(e);
    }
}

const linkInput = document.getElementById('link-input');
const downloadBtn = document.getElementById('download-btn');
const pasteBtn = document.getElementById('paste-btn');

// Paste Link Icon Click Handler
pasteBtn.addEventListener('click', async () => {
    try {
        const text = await navigator.clipboard.readText();
        linkInput.value = text;
    } catch (err) {
        setStatus("Please press Ctrl+V to paste manually.", true);
    }
});

// Download Button Logic
downloadBtn.addEventListener('click', () => {
    const url = linkInput.value.trim();
    if (url && url.includes('pinterest.com')) {
        downloadFromUrl(url);
    } else {
        setStatus("Please enter a valid Pinterest link.", true);
    }
});
