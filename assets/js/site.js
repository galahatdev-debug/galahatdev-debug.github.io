/* ---------- QR SMS Forwarder: encrypt what the visitor types ---------- */
{
  const input = document.getElementById('sms');
  const out = document.getElementById('cipher');
  const plain = document.getElementById('plain');
  const note = document.getElementById('cipher-note');
  const subtle = globalThis.crypto && crypto.subtle;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const track = document.getElementById('track');

  if (subtle) {
    const ready = subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    let turn = 0;
    const hex = b => b.toString(16).padStart(2, '0');
    // every byte tumbles and settles from left to right; the text arrives on the other phone when the last one has
    const send = (bytes, text, mine) => {
      // the box keeps the height it once had, so a shorter message does not pull up the page below it
      const arrive = () => { out.style.minHeight = Math.max(parseFloat(out.style.minHeight) || 0, out.offsetHeight) + 'px'; plain.textContent = text || '\u00a0'; if (!still) plain.animate([{ transform: 'translateY(8px) scale(.97)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
      if (still) { out.textContent = bytes.map(hex).join(' '); return arrive(); }
      if (track) track.getAnimations().concat(track.animate([{ transform: 'translateX(-100%)' }, { transform: 'translateX(100%)' }], { duration: 760, easing: 'cubic-bezier(.4,0,.3,1)' })).slice(0, -1).forEach(a => a.cancel());
      const t0 = performance.now();
      (function step(now) {
        if (mine !== turn) return;
        const done = Math.floor((now - t0 - 60) / 13);
        out.textContent = bytes.map((b, i) => hex(i < done ? b : Math.random() * 256 | 0)).join(' ');
        if (done < bytes.length) requestAnimationFrame(step); else arrive();
      })(t0);
    };
    const run = async () => {
      const mine = ++turn;
      const key = await ready;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const sealed = await subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(input.value));
      const opened = new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv }, key, sealed));
      if (mine !== turn) return;
      send([...iv, ...new Uint8Array(sealed)].slice(0, 48), opened, mine);
    };
    note.textContent = 'This is real AES-256-GCM, running in your browser. Change the text and every byte changes.';
    input.addEventListener('input', run);
    let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; out.style.minHeight = ''; } });
    run();
    // the first time it comes into view, the message writes itself
    if (!still) {
      const eye = new IntersectionObserver(async e => {
        if (!e.some(x => x.isIntersecting)) return;
        eye.disconnect();
        const text = input.value; let mineToo = true;
        ['focus', 'input'].forEach(n => input.addEventListener(n, x => { if (x.isTrusted) mineToo = false; }));
        if (document.activeElement === input) return;
        for (let i = 0; i <= text.length && mineToo; i++) { input.value = text.slice(0, i); if (i === text.length || i % 4 === 0) run(); await new Promise(r => setTimeout(r, 55)); }
      }, { threshold: .7 });
      eye.observe(input);
    }
  } else {
    input.addEventListener('input', () => { plain.textContent = input.value || '\u00a0'; });
  }
}
