// Player accounts. The server side is api/account.js, which runs only on the live site.
const U = { name: null }, API = location.hostname.endsWith('vercel.app') || window.GH_API ? '/api/account' : null;
async function call(what, body = {}) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', keepalive: what === 'save', body: JSON.stringify({ do: what, ...body }) }), j = await r.json().catch(() => ({}));
  if (!r.ok) { if (r.status === 401 && what === 'save') { U.name = null; toast('You were signed out. Progress is kept on this device.'); } throw Object.assign(new Error(j.error || 'The save service did not answer.'), { status: r.status }); } if (j.id) U.id = j.id; return j;
}
async function cloud(now) { // sends progress to the player's profile, at most once a minute unless told to
  if (!API || !U.name || !dirty || (!now && Date.now() - lastCloud < 6e4)) return false;
  lastCloud = Date.now(); dirty = 0; try { await call('save', { save: { v: 4, save: P.save } }); return true; } catch { dirty = 1; return false; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') cloud(); });
async function join(name, server) { // brings the account and this device together
  U.name = name; const R = tidyAll(server);
  if (P.user && P.user !== name) P = R;
  else if (!R.save) { if (P.save) dirty = 1; }
  else if (!P.save) P = R;
  else { const a = P.save, b = R.save; let device = a.at > b.at; if (a.at !== b.at && P.user !== name) device = await new Promise(ok => { const l = s => `${esc(s.name || 'No name yet')}, account level ${acc(s).l}. ${where(s)}`, d = modal(`<h2>Two saves found</h2><p><b>In your account:</b> ${l(b)}</p><p><b>On this device:</b> ${l(a)}</p><p>Which one do you want to keep? The other is replaced.</p><div class="row"><button class="main" id="k1">Keep the account's</button><button id="k2">Keep this device's</button></div>`); $('#k1', d).onclick = () => { d.remove(); ok(false); }; $('#k2', d).onclick = () => { d.remove(); ok(true); }; }); if (device) dirty = 1; else P = R; }
  P.user = name; persist(); await cloud(1);
}
const leave = () => { U.name = U.id = null; Object.assign(NET, { d: null, at: 0, open: null, err: '' }); P = tidyAll(null); dirty = 0; persist(); title(); };
const showCode = c => new Promise(ok => { const d = modal(`<h2>Write this down</h2><p>This recovery code is the only way back in if you forget your password. It is shown once.</p><p class="code">${esc(c)}</p><div class="row"><button id="cp">Copy</button><button class="main" id="ok">I have saved it</button></div>`); $('#cp', d).onclick = async () => { try { await navigator.clipboard.writeText(c); toast('Copied'); } catch { toast('Select the code and copy it'); } }; $('#ok', d).onclick = () => { d.remove(); ok(); }; });
function signin(mode) {
  const F = { signin: ['Sign in', 'Sign in', 'current-password'], signup: ['Create an account', 'Create account', 'new-password'], recover: ['Use a recovery code', 'Set new password', 'new-password'] }[mode];
  app.innerHTML = `<section class="screen scrolls">${artBg('chamber')}<div class="wrap gate"><img class="lg" src="${ART.ui_logo}" alt="Greater Heavens"><form class="box one" id="f" novalidate><h2>${F[0]}</h2><p class="dim">${mode === 'signup' ? 'You use this name only to sign in. You choose the name other players see in the next step.' : 'Pick up where you left off, on any device.'}</p><label for="pn">Sign-in name</label><input type="text" id="pn" name="username" autocomplete="username" maxlength="16" autocapitalize="none" spellcheck="false">${mode === 'recover' ? '<label for="rc">Recovery code</label><input type="text" id="rc" autocomplete="off" maxlength="24">' : ''}<label for="pw">${mode === 'recover' ? 'New password' : 'Password'}</label><input type="password" id="pw" autocomplete="${F[2]}" maxlength="100">${mode === 'signin' ? '' : '<p class="dim">At least 8 characters. Use one you don\'t use anywhere else.</p>'}<p id="er" role="alert"></p><div class="row"><button class="main" id="sub">${F[1]}</button><button type="button" class="plain" id="bk">Back</button></div><div class="row">${[['signin', 'I have an account'], ['signup', 'Create an account'], ['recover', 'Forgot password']].filter(x => x[0] !== mode).map(x => `<button type="button" class="plain" data-m="${x[0]}">${x[1]}</button>`).join('')}</div><p class="dim">We keep your sign-in name, your progress and a scrambled form of your password. We don't ask for an email. Friends you accept can see your account name, account level and first character.</p></form></div></section>`;
  $('#bk').onclick = () => title(); app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => signin(b.dataset.m));
  $('#f').onsubmit = async e => {
    e.preventDefault(); const b = $('#sub'), er = $('#er'); er.textContent = ''; b.disabled = true; b.textContent = 'One moment';
    try { const r = await call(mode, { name: $('#pn').value.trim(), password: $('#pw').value, code: $('#rc')?.value }); if (r.code) await showCode(r.code); await join(r.name, r.save); hub('home'); if (S.named) toast(`Welcome, ${S.name}`); }
    catch (x) { if ($('#er')) { er.textContent = x.message; b.disabled = false; b.textContent = F[1]; } }
  };
}
async function whoami() {
  try { const r = await call('me'); if (r.name) { await join(r.name, r.save); return hub('home'); } } catch (e) { if (e.status !== 401 && P.user) { U.name = P.user; hub('home'); return toast('No connection. Progress is kept on this device for now'); } }
  if ($('.home')) title();
}
