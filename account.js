// Player accounts. The server side is api/account.js, which runs only on the live site.
const U = { name: null }, API = location.hostname.endsWith('vercel.app') || window.GH_API ? '/api/account' : null;
async function call(what, body = {}) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', keepalive: what === 'save', body: JSON.stringify({ do: what, ...body }) }), j = await r.json().catch(() => ({}));
  if (!r.ok) { if (r.status === 401 && what === 'save') { U.name = null; toast('You were signed out. Progress is kept on this device.'); } throw new Error(j.error || 'The save service did not answer.'); } return j;
}
async function cloud(now) { // sends progress to the player's profile, at most once a minute unless told to
  if (!API || !U.name || !dirty || (!now && Date.now() - lastCloud < 6e4)) return false;
  lastCloud = Date.now(); dirty = 0; try { await call('save', { save: { v: 3, saves: P.saves, last: P.last } }); return true; } catch { dirty = 1; return false; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') cloud(); });
const line = s => `${esc(s.name)}, level ${s.lv[s.hero] || 1}. ${where(s)}`;
async function join(name, server) { // brings the profile and this device together
  U.name = name; const R = tidyAll(server);
  if (P.user && P.user !== name) P = R;
  else for (const h of HEIRS) {
    const a = P.saves[h], b = R.saves[h]; if (!b) { if (a) dirty = 1; continue; } if (!a) { P.saves[h] = b; continue; } if (a.at === b.at) continue;
    let keepDevice = a.at > b.at; if (P.user !== name) keepDevice = await new Promise(ok => { const d = modal(`<h2>Two saves for ${CHARS[h].n}</h2><p><b>On this device:</b> ${line(a)}</p><p><b>In your profile:</b> ${line(b)}</p><p>Which one do you want to keep? The other is replaced.</p><div class="row"><button class="main" id="k1">Keep the profile's</button><button id="k2">Keep this device's</button></div>`); $('#k1', d).onclick = () => { d.remove(); ok(false); }; $('#k2', d).onclick = () => { d.remove(); ok(true); }; });
    if (keepDevice) dirty = 1; else P.saves[h] = b;
  }
  P.user = name; P.last = P.saves[P.last] ? P.last : P.saves[R.last] ? R.last : Object.keys(P.saves)[0] || null; persist(); await cloud(1);
}
const showCode = c => new Promise(ok => { const d = modal(`<h2>Write this down</h2><p>This recovery code is the only way back in if you forget your password. It is shown once.</p><p class="code">${esc(c)}</p><div class="row"><button id="cp">Copy</button><button class="main" id="ok">I have saved it</button></div>`); $('#cp', d).onclick = async () => { try { await navigator.clipboard.writeText(c); toast('Copied'); } catch { toast('Select the code and copy it'); } }; $('#ok', d).onclick = () => { d.remove(); ok(); }; });
function profile(mode) {
  mode = typeof mode === 'string' ? mode : 'signin'; S = null; B = null;
  const saves = Object.values(P.saves), cards = saves.map(s => `<div class="box prof"><div class="ic">${artChar(s.hero, FACE)}</div><div><h3>${esc(s.name)}</h3><p class="dim">${CHARS[s.hero].n}. ${where(s)}</p><p>Level ${s.lv[s.hero] || 1}. ${esc(WEAPONS[s.equip[s.hero]]?.n || 'No weapon')}${s.wlv[s.equip[s.hero]] ? ' +' + s.wlv[s.equip[s.hero]] : ''}</p></div><div class="mini">${s.roster.filter(r => r !== s.hero).map(r => `<div><span class="fc">${artChar(r, FACE)}</span><span>${CHARS[r].n.split(' ')[0]}<br>Level ${s.lv[r] || 1}</span></div>`).join('')}</div><div class="row"><button class="main" data-go="${s.hero}">${s.done ? 'Open' : 'Continue'}</button></div></div>`).join('');
  const F = { signin: ['Sign in', 'Sign in', 'current-password'], signup: ['Create a profile', 'Create profile', 'new-password'], recover: ['Use a recovery code', 'Set new password', 'new-password'] }[mode];
  const form = !API ? '<div class="box one"><h3>Profiles</h3><p>Signing in works on the live site, greater-heavens.vercel.app. Here, progress is kept in this browser.</p></div>' : U.name ? `<div class="box one"><h3>Signed in as ${esc(U.name)}</h3><p>Your characters are saved to your profile as you play, so you can continue on any device.</p><div class="row"><button class="main" id="sv">Save now</button><button id="out">Sign out</button><button class="plain" id="del">Delete profile</button></div></div>` :
    `<form class="box one" id="f" novalidate><h3>${F[0]}</h3><p class="dim">Keep your characters and continue on any device.</p><label for="pn">Player name</label><input type="text" id="pn" name="username" autocomplete="username" maxlength="16" autocapitalize="none" spellcheck="false">${mode === 'recover' ? '<label for="rc">Recovery code</label><input type="text" id="rc" autocomplete="off" maxlength="24">' : ''}<label for="pw">${mode === 'recover' ? 'New password' : 'Password'}</label><input type="password" id="pw" autocomplete="${F[2]}" maxlength="100">${mode === 'signin' ? '' : '<p class="dim">At least 8 characters. Use one you don\'t use anywhere else.</p>'}<p id="er" role="alert"></p><div class="row"><button class="main" id="sub">${F[1]}</button></div><div class="row">${[['signin', 'I have a profile'], ['signup', 'Create a profile'], ['recover', 'Forgot password']].filter(x => x[0] !== mode).map(x => `<button type="button" class="plain" data-m="${x[0]}">${x[1]}</button>`).join('')}</div><p class="dim">We keep your player name, your progress and a scrambled form of your password. We don't ask for an email.</p></form>`;
  app.innerHTML = `<section class="screen scrolls">${menuBg()}<div class="wrap"><div class="row" style="justify-content:space-between;margin-bottom:18px"><div class="row htitle">${crest}<h2>Your profile</h2></div><button id="bk">Back to title</button></div><div class="pgrid">${form}<div class="pcards">${cards || '<div class="box one"><h3>No characters yet</h3><p>Start a story and your heir will appear here.</p></div>'}</div></div></div></section>`;
  $('#bk').onclick = home; app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => resume(b.dataset.go)); app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => profile(b.dataset.m));
  if ($('#sv')) {
    $('#sv').onclick = async () => { dirty = 1; toast(await cloud(1) ? 'Saved to your profile' : 'Could not save. Try again in a moment'); };
    $('#out').onclick = async () => { if (dirty && !await cloud(1)) return toast('Your last progress has not been saved yet. Try again'); try { await call('signout'); } catch (e) { return toast(e.message); } U.name = null; P = tidyAll(null); persist(); profile(); };
    $('#del').onclick = () => { const d = modal('<h2>Delete your profile?</h2><p>Your profile and every character in it are removed for good.</p><label for="dp">Password</label><input type="password" id="dp" autocomplete="current-password"><p id="de" role="alert"></p><div class="row"><button class="main" id="dy">Delete for good</button><button data-x>Keep it</button></div>'); $('#dy', d).onclick = async () => { try { await call('delete', { password: $('#dp', d).value }); U.name = null; P = tidyAll(null); persist(); profile(); toast('Profile deleted'); } catch (e) { $('#de', d).textContent = e.message; } }; };
  }
  if ($('#f')) $('#f').onsubmit = async e => {
    e.preventDefault(); const b = $('#sub'), er = $('#er'); er.textContent = ''; b.disabled = true; b.textContent = 'One moment';
    try { const r = await call(mode, { name: $('#pn').value.trim(), password: $('#pw').value, code: $('#rc')?.value }); if (r.code) await showCode(r.code); await join(r.name, r.save); profile(); toast(`Welcome, ${r.name}`); }
    catch (x) { if ($('#er')) { er.textContent = x.message; b.disabled = false; b.textContent = F[1]; } }
  };
}
async function whoami() { if (!API) return; try { const r = await call('me'); if (r.name) { await join(r.name, r.save); if ($('.home')) home(); } } catch { } }
