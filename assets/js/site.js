// ---------- Theme toggle ----------
(function () {
    var btn = document.querySelector('.theme-toggle');
    if (!btn) { return; }
    function icon() {
        var dark = document.documentElement.getAttribute('data-theme') === 'dark';
        btn.innerHTML = dark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
        btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    btn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
        icon();
    });
    icon();
})();

// ---------- Videos play only while on screen ----------
(function () {
    var clips = document.querySelectorAll('video[data-autoplay]');
    if (!clips.length) { return; }
    function start(v) {
        v.muted = true;
        var p = v.play();
        if (p && p.catch) { p.catch(function () {}); }
    }
    if (!('IntersectionObserver' in window)) { clips.forEach(start); return; }
    var watcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (e.isIntersecting) { start(e.target); } else { e.target.pause(); }
        });
    }, { rootMargin: '200px 0px' });
    clips.forEach(function (v) { watcher.observe(v); });
})();

// ---------- Missing media -> placeholder ----------
function markMissing(media, node) {
    if (node && node.parentNode) { node.parentNode.removeChild(node); }
    media.classList.add('no-media');
}

document.querySelectorAll('.pub-media').forEach(function (media) {
    var img = media.querySelector('img');
    var video = media.querySelector('video');
    if (img) {
        if (img.complete && img.naturalWidth === 0) { markMissing(media, img); }
        img.addEventListener('error', function () { markMissing(media, img); });
    }
    if (video) {
        var source = video.querySelector('source');
        if (source) { source.addEventListener('error', function () { markMissing(media, video); }); }
        // preload="none" never fetches until play; probe the file so placeholders show immediately
        if (source && window.fetch) {
            fetch(source.getAttribute('src'), { method: 'HEAD' }).then(function (r) {
                if (!r.ok) { markMissing(media, video); }
            }).catch(function () {});
        }
    }
    if (!img && !video) { media.classList.add('no-media'); }
});

// ---------- Missing logos -> initials ----------
document.querySelectorAll('.logo-box img').forEach(function (img) {
    function fallback() {
        var box = img.parentNode;
        box.textContent = box.getAttribute('data-initials') || '';
    }
    if (img.complete && img.naturalWidth === 0) { fallback(); }
    img.addEventListener('error', fallback);
});

// ---------- Footer year ----------
document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
});
