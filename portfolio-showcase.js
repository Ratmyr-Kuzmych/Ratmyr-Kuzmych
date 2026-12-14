(function () {
    function extractYouTubeId(url) {
        if (!url) return null;
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
            /^([a-zA-Z0-9_-]{11})$/
        ];
        for (const pattern of patterns) {
            const match = url.trim().match(pattern);
            if (match && match[1]) return match[1];
        }
        return null;
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function buildRow(item) {
        const ytId = extractYouTubeId(item.youtubeUrl);
        const isVideo = Boolean(ytId);
        const thumbSrc = item.image
            ? item.image
            : isVideo
                ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`
                : 'IconImgRke.png';

        const href = item.link || (isVideo ? `https://www.youtube.com/watch?v=${ytId}` : '#');
        const badgeText = item.badge || (isVideo ? 'YOUTUBE SHOWCASE' : 'PROJECT PREVIEW');
        const btnText = item.buttonText || (isVideo ? 'WATCH ON YOUTUBE →' : 'OPEN LINK →');
        const dateText = item.date || '';

        const row = document.createElement('div');
        row.className = 'proof-row';
        row.innerHTML = `
            <a class="proof-thumb-wrap" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(item.title)}">
                <img class="proof-thumb" src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(item.title)}" loading="lazy">
                <span class="proof-badge">${escapeHtml(badgeText)}</span>
                ${isVideo ? '<span class="proof-play-icon" aria-hidden="true">&#9654;</span>' : ''}
                ${item.duration ? `<span class="proof-duration">${escapeHtml(item.duration)}</span>` : ''}
            </a>
            <div class="proof-body">
                <div class="proof-title-row">
                    <h3 class="proof-title">${escapeHtml(item.title)}</h3>
                    ${dateText ? `<span class="proof-date">${escapeHtml(dateText)}</span>` : ''}
                </div>
                <div class="proof-sublabel">DETAILED EXPLANATION</div>
                <p class="proof-desc">${escapeHtml(item.description)}</p>
            </div>
            <div class="proof-action">
                <a class="action-btn proof-cta" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(btnText)}</a>
            </div>
        `;
        return row;
    }

    async function initShowcase() {
        const container = document.getElementById('proof-rows-container');
        if (!container) return;

        const jsonPath = container.getAttribute('data-json');
        if (!jsonPath) return;

        try {
            const response = await fetch(jsonPath, { cache: 'no-store' });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            const items = Array.isArray(data) ? data : (data.items || []);

            container.innerHTML = '';
            if (items.length === 0) {
                container.innerHTML = '<div class="proof-empty">No showcase entries added yet.</div>';
                return;
            }
            items.forEach(item => container.appendChild(buildRow(item)));
        } catch (err) {
            container.innerHTML = `<div class="proof-empty">Could not load <code>${escapeHtml(jsonPath)}</code>. View via GitHub Pages or a local web server.</div>`;
            console.error('Showcase load error:', err);
        }
    }

    document.addEventListener('DOMContentLoaded', initShowcase);
})();
