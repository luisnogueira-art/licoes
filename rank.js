/* Real Life English — ranking. Set RLE_RANK_URL to the Apps Script web app URL.
   Lessons load this file at the end of <body>. It asks the student's name when the lesson opens
   (saved in localStorage 'rle-nick', so it is asked only once per phone) and, at the end,
   rleRank() sends the result to the ranking automatically. */
window.RLE_RANK_URL = 'https://script.google.com/macros/s/AKfycbwgG4vajZRg3m1zJPGSRG8QBSt4bRfBNlre3GRDRJwvhoKa9D3hDSbXCi9OPYiXbWcW/exec';
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clean = s => String(s || '').trim().replace(/\s+/g, ' ').slice(0, 16);
  const getNick = () => { try { return localStorage.getItem('rle-nick') || ''; } catch (e) { return ''; } };
  const setNick = n => { try { localStorage.setItem('rle-nick', n); } catch (e) {} };
  const css = `.rle-ov{position:fixed;inset:0;z-index:50;background:rgba(27,31,15,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px}
.rle-sheet{width:100%;max-width:520px;background:var(--card,#fff);color:var(--ink,#2a2f14);border-radius:24px;padding:22px 20px 18px;box-shadow:0 10px 40px rgba(0,0,0,.25);margin-bottom:max(2vh,8px)}
.rle-sheet h2{margin:0 0 6px;font-size:24px}
.rle-sheet p{margin:0 0 14px;color:var(--muted,#5d6145)}
.rle-sheet .go{width:100%;margin-top:12px}
.rle-skip{display:block;margin:12px auto 0;background:none;border:0;color:var(--muted,#5d6145);font-size:14px;text-decoration:underline}
.rle-link{background:none;border:0;padding:0;color:var(--olive,#586329);font-weight:700;text-decoration:underline;font-size:14px}
@media (min-width:700px){.rle-ov{align-items:center}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* 1. Ask the name when the lesson opens (only lessons with #app, only once per phone). */
  function ask() {
    if (!window.RLE_RANK_URL || !document.getElementById('app') || /\/(revisar|ranking)\//.test(location.pathname)) return;
    let sk = ''; try { sk = sessionStorage.getItem('rle-skip'); } catch (e) {}
    if (getNick() || sk) return;
    const ov = document.createElement('div'); ov.className = 'rle-ov';
    ov.innerHTML = `<form class="rle-sheet" role="dialog" aria-modal="true" aria-labelledby="rle-t">
      <h2 id="rle-t">👋 What's your name?</h2>
      <p>Your name goes on the weekly ranking 🏆. Your first name or a nickname is fine.</p>
      <input class="type" id="rle-n" maxlength="16" autocomplete="given-name" placeholder="Your name">
      <p class="hint" id="rle-m" style="margin:6px 0 0"></p>
      <button class="go" type="submit">Let's go!</button>
      <button class="rle-skip" type="button">Not now</button></form>`;
    document.body.appendChild(ov);
    const f = ov.querySelector('form'), i = ov.querySelector('#rle-n');
    setTimeout(() => i.focus(), 50);
    f.onsubmit = e => {
      e.preventDefault();
      const n = clean(i.value);
      if (n.length < 2) { ov.querySelector('#rle-m').textContent = 'Please write your name (2 to 16 letters).'; return; }
      setNick(n); ov.remove();
    };
    ov.querySelector('.rle-skip').onclick = () => { try { sessionStorage.setItem('rle-skip', '1'); } catch (e) {} ov.remove(); };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ask); else ask();

  async function send(n, r) {
    await fetch(window.RLE_RANK_URL, { method: 'POST', mode: 'no-cors', headers: {'Content-Type': 'text/plain'},
      body: JSON.stringify({ nick: n, lesson: r.lesson, xp: r.xp, stars: r.stars, max: r.max, anon: !!r.anon }) });
  }

  /* 2. At the end: send automatically if we know the name; otherwise ask for it here. */
  window.rleRank = function (box, r) {
    if (!box) return;
    if (!window.RLE_RANK_URL) { box.innerHTML = ''; return; }
    const card = inner => `<div class="card" style="margin-top:14px"><h2 style="margin:0 0 6px">🏆 Weekly ranking</h2>${inner}
      <a href="../ranking/" style="color:var(--olive);font-weight:700">See the ranking →</a></div>`;
    const form = (title) => {
      box.innerHTML = card(`<p style="margin:0 0 12px;color:var(--muted)">${title}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input class="type" id="nick" maxlength="16" autocomplete="given-name" placeholder="Your name" value="${esc(getNick())}" style="flex:1 1 160px">
          <button class="go" id="send" type="button" style="flex:0 1 auto">Send</button>
        </div><p class="hint" id="rmsg"></p>`);
      const b = box.querySelector('#send'), i = box.querySelector('#nick'), m = box.querySelector('#rmsg');
      b.onclick = () => {
        const n = clean(i.value);
        if (n.length < 2) { m.textContent = 'Please write your name (2 to 16 letters).'; return; }
        setNick(n); auto(n);
      };
    };
    const auto = async n => {
      box.innerHTML = card(`<p class="hint" id="rmsg" style="margin:0 0 12px">Sending your XP…</p>`);
      const m = box.querySelector('#rmsg');
      try {
        await send(n, r);
        m.innerHTML = `✅ <b>${r.xp} XP</b> added for <b>${esc(n)}</b>. 🎉<br><button class="rle-link" type="button">Not ${esc(n)}? Change name</button>`;
        m.querySelector('button').onclick = () => form('Write your name and send again.');
      } catch (e) {
        form('Could not send now. Check your internet and try again.');
      }
    };
    const n = clean(getNick());
    if (n.length >= 2) auto(n); else { send('', Object.assign({ anon: true }, r)).catch(() => {}); form('Write your name to add your XP to the ranking.'); }
  };
})();
