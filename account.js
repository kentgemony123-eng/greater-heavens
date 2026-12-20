// Player accounts. The server side is api/account.js, which runs only on the live site.
const U = { name: null }, API = location.hostname.endsWith('vercel.app') || window.GH_API ? '/api/account' : null;
async function call(what, body = {}) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', keepalive: what === 'save', body: JSON.stringify({ do: what, ...body }) }), j = await r.json().catch(() => ({}));
  if (!r.ok) { if (r.status === 401 && what === 'save') { U.name = null; toast('You were signed out. Progress is kept on this device.'); } throw Object.assign(new Error(j.error || 'The save service did not answer.'), { status: r.status }); } if (j.id) U.id = j.id; return j;
}
async function cloud(now) { // sends progress to the player's profile, at most once a minute unless told to
  if (!API || !U.name || !dirty || (!now && Date.now() - lastCloud < 6e4)) return false;
  lastCloud = Date.now(); dirty = 0; try { await call('save', { save: { v: 3, saves: P.saves, hero: P.hero } }); return true; } catch { dirty = 1; return false; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') cloud(); });
async function join(name, server) { // brings the profile and this device together; the profile's character always wins
  U.name = name; const R = tidyAll(server), any = Object.keys(R.saves).length;
  if (P.user && P.user !== name) P = R;
  else if (!any) { if (Object.keys(P.saves).length) dirty = 1; }
  else if (!P.hero || P.hero !== R.hero) P = R;
  else { const a = P.saves[P.hero], b = R.saves[R.hero]; let device = a.at > b.at; if (a.at !== b.at && P.user !== name) device = await new Promise(ok => { const l = s => `${esc(s.name)}, level ${s.lv[s.hero] || 1}. ${where(s)}`, d = modal(`<h2>Two saves found</h2><p><b>In your profile:</b> ${l(b)}</p><p><b>On this device:</b> ${l(a)}</p><p>Which one do you want to keep? The other is replaced.</p><div class="row"><button class="main" id="k1">Keep the profile's</button><button id="k2">Keep this device's</button></div>`); $('#k1', d).onclick = () => { d.remove(); ok(false); }; $('#k2', d).onclick = () => { d.remove(); ok(true); }; }); if (device) dirty = 1; else P = R; }
  P.user = name; persist(); await cloud(1);
}
const leave = () => { U.name = U.id = null; Object.assign(NET, { d: null, at: 0, open: null, err: '' }); P = tidyAll(null); dirty = 0; persist(); title(); };
const showCode = c => new Promise(ok => { const d = modal(`<h2>Write this down</h2><p>This recovery code is the only way back in if you forget your password. It is shown once.</p><p class="code">${esc(c)}</p><div class="row"><button id="cp">Copy</button><button class="main" id="ok">I have saved it</button></div>`); $('#cp', d).onclick = async () => { try { await navigator.clipboard.writeText(c); toast('Copied'); } catch { toast('Select the code and copy it'); } }; $('#ok', d).onclick = () => { d.remove(); ok(); }; });
function signin(mode) {
  const F = { signin: ['Sign in', 'Sign in', 'current-password'], signup: ['Create a profile', 'Create profile', 'new-password'], recover: ['Use a recovery code', 'Set new password', 'new-password'] }[mode];
  app.innerHTML = `<section class="screen scrolls">${artBg('chamber')}<div class="wrap gate"><img class="lg" src="${ART.ui_logo}" alt="Greater Heavens"><form class="box one" id="f" novalidate><h2>${F[0]}</h2><p class="dim">${mode === 'signup' ? 'Your profile holds your characters, your equipment and your place in the story.' : 'Pick up where you left off, on any device.'}</p><label for="pn">Player name</label><input type="text" id="pn" name="username" autocomplete="username" maxlength="16" autocapitalize="none" spellcheck="false">${mode === 'recover' ? '<label for="rc">Recovery code</label><input type="text" id="rc" autocomplete="off" maxlength="24">' : ''}<label for="pw">${mode === 'recover' ? 'New password' : 'Password'}</label><input type="password" id="pw" autocomplete="${F[2]}" maxlength="100">${mode === 'signin' ? '' : '<p class="dim">At least 8 characters. Use one you don\'t use anywhere else.</p>'}<p id="er" role="alert"></p><div class="row"><button class="main" id="sub">${F[1]}</button><button type="button" class="plain" id="bk">Back</button></div><div class="row">${[['signin', 'I have a profile'], ['signup', 'Create a profile'], ['recover', 'Forgot password']].filter(x => x[0] !== mode).map(x => `<button type="button" class="plain" data-m="${x[0]}">${x[1]}</button>`).join('')}</div><p class="dim">We keep your player name, your progress and a scrambled form of your password. We don't ask for an email. Friends you accept can see your player name, character and level.</p></form></div></section>`;
  $('#bk').onclick = () => title(); app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => signin(b.dataset.m));
  $('#f').onsubmit = async e => {
    e.preventDefault(); const b = $('#sub'), er = $('#er'); er.textContent = ''; b.disabled = true; b.textContent = 'One moment';
    try { const r = await call(mode, { name: $('#pn').value.trim(), password: $('#pw').value, code: $('#rc')?.value }); if (r.code) await showCode(r.code); await join(r.name, r.save); hub('home'); toast(`Welcome, ${r.name}`); }
    catch (x) { if ($('#er')) { er.textContent = x.message; b.disabled = false; b.textContent = F[1]; } }
  };
}
async function whoami() {
  try { const r = await call('me'); if (r.name) { await join(r.name, r.save); return hub('home'); } } catch (e) { if (e.status !== 401 && P.user) { U.name = P.user; hub('home'); return toast('No connection. Progress is kept on this device for now'); } }
  if ($('.home')) title();
}
