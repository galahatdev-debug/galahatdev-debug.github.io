// What a search engine reads: the description in the language of the page, and ?lang=tr as a page of its own,
// so that somebody who searches in Turkish finds the Turkish texts.
(() => {
const about = document.querySelector('meta[name=description]'), en = about.content, page = document.documentElement;
const own = document.createElement('link'); own.rel = 'canonical';
own.href = document.querySelector('meta[property="og:url"]').content + (new URLSearchParams(location.search).get('lang') === 'tr' ? '?lang=tr' : ''); document.head.append(own);
const set = () => { about.content = page.lang === 'tr' ? about.dataset.tr : en; };
set(); new MutationObserver(set).observe(page, { attributes: true, attributeFilter: ['lang'] });
})();
