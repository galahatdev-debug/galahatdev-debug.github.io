/* ---------- My Alarm: scroll position drives night to morning ---------- */
{
  const section = document.querySelector('.alarm');
  const shots = [...section.querySelectorAll('.phone img')];
  const steps = [...section.querySelectorAll('.copy li')];
  let step = 0, queued = false;

  function update() {
    queued = false;
    const r = section.getBoundingClientRect();
    const travel = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / travel));
    // the sky holds still at both ends so the first and last views rest
    const sky = Math.min(1, Math.max(0, (p - 0.12) / 0.72));
    section.style.setProperty('--p', (sky * sky * (3 - 2 * sky)).toFixed(4));
    const next = Math.min(shots.length - 1, Math.floor(p * shots.length));
    if (next !== step) {
      step = next;
      shots.forEach((el, i) => el.classList.toggle('on', i === step));
      steps.forEach((el, i) => el.classList.toggle('on', i === step));
    }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
}

/* ---------- QR SMS Forwarder: encrypt what the visitor types ---------- */
{
  const input = document.getElementById('sms');
  const out = document.getElementById('cipher');
  const plain = document.getElementById('plain');
  const note = document.getElementById('cipher-note');
  const subtle = globalThis.crypto && crypto.subtle;

  if (subtle) {
    const ready = subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    let turn = 0;
    const run = async () => {
      const mine = ++turn;
      const key = await ready;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const sealed = await subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(input.value));
      const opened = new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv }, key, sealed));
      if (mine !== turn) return;
      const bytes = [...iv, ...new Uint8Array(sealed)].slice(0, 48);
      out.textContent = bytes.map(b => b.toString(16).padStart(2, '0')).join(' ');
      plain.textContent = opened || '\u00a0';
    };
    note.textContent = 'This is real AES-256-GCM, running in your browser. Change the text and every byte changes.';
    input.addEventListener('input', run);
    run();
  } else {
    input.addEventListener('input', () => { plain.textContent = input.value || '\u00a0'; });
  }
}
