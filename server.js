const express = require('express');
const cors = require('cors');
const { aio } = require('@lmna22/aio-downloader');

const app = express();

// Allow Chrome Extension to hit this backend
app.use(cors());
app.use(express.json());

/* API ROUTE FOR THE EXTENSION */
app.get('/api/download', async (req, res) => {
    const { url } = req.query;
    if (!url || !url.includes('pinterest.com')) {
        return res.status(400).json({ error: "Please provide a valid Pinterest URL." });
    }

    try {
        console.log(`Processing library request for: ${url}`);
        
        // Let the AIO NPM library do the heavy lifting!
        const result = await aio(url);
        
        // Grab the direct video link provided by the library
        let videoUrl = null;
        if (result && result.medias && result.medias.length > 0) {
             videoUrl = result.medias[0].url; // Typical structure for AIO
        }

        if (videoUrl) {
            return res.json({ success: true, videoUrl: videoUrl });
        }
        throw new Error("Library returned empty media array");
    } catch (err) {
        console.log("Library failed, attempting native server-side fallback...");
        
        // If the library fails/breaks in the future, we still have our bulletproof regex scraping!
        try {
            const response = await fetch(url);
            const htmlText = await response.text();
            const regex = /https:\/\/[^"'\\]+\.mp4/gi;
            const matches = htmlText.match(regex);
            
            if (matches && matches.length > 0) {
                let bestMatch = matches[0];
                for (const m of matches) {
                    if (m.includes('1080p')) bestMatch = m;
                    else if (m.includes('720p') && !bestMatch.includes('1080p')) bestMatch = m;
                }
                return res.json({ success: true, videoUrl: bestMatch.replace(/\\/g, '') });
            }
        } catch (backupErr) {}

        res.status(500).json({ error: "Both NPM library and backend fallback failed to extract video." });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Pinterest Backend running on port ${PORT}`);
});
