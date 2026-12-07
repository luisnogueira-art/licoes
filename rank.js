/* Real Life English — ranking. Set RLE_RANK_URL to the Apps Script web app URL. */
window.RLE_RANK_URL = 'https://script.google.com/macros/s/AKfycbwgG4vajZRg3m1zJPGSRG8QBSt4bRfBNlre3GRDRJwvhoKa9D3hDSbXCi9OPYiXbWcW/exec';
window.rleRank = function (box, r) {
  if (!box) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  if (!window.RLE_RANK_URL) { box.innerHTML = ''; return; }
  let nick = ''; try { nick = localStorage.getItem('rle-nick') || ''; } catch (e) {}
  box.innerHTML = `<div class="card" style="margin-top:14px">
    <h2 style="margin:0 0 6px">🏆 Weekly ranking</h2>
    <p style="margin:0 0 12px;color:var(--muted)">Add your XP to the ranking. Use a nickname, not your full name.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <input class="type" id="nick" maxlength="16" placeholder="Your nickname" value="${esc(nick)}" style="flex:1 1 160px">
      <button class="go" id="send" type="button" style="flex:0 1 auto">Join</button>
    </div>
    <p class="hint" id="rmsg"></p>
    <a href="../ranking/" style="color:var(--olive);font-weight:700">See the ranking →</a></div>`;
  const b = box.querySelector('#send'), i = box.querySelector('#nick'), m = box.querySelector('#rmsg');
  b.onclick = async () => {
    const n = i.value.trim().replace(/\s+/g, ' ');
    if (n.length < 2) { m.textContent = 'Please write a nickname (2 to 16 letters).'; return; }
    try { localStorage.setItem('rle-nick', n); } catch (e) {}
    b.disabled = true; m.textContent = 'Sending…';
    try {
      await fetch(window.RLE_RANK_URL, { method: 'POST', mode: 'no-cors', headers: {'Content-Type': 'text/plain'},
        body: JSON.stringify({ nick: n, lesson: r.lesson, xp: r.xp, stars: r.stars, max: r.max }) });
      m.textContent = `Done! ${r.xp} XP added for ${n}. 🎉`;
    } catch (e) { m.textContent = 'Could not send now. Check your internet and try again.'; b.disabled = false; }
  };
};
