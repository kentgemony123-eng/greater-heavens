// Friends, mail and Account IDs. The server side is in api/account.js.
const NET = { d: null, at: 0, busy: null, tab: 'sys', open: null, err: '' };
const showId = i => i ? String(i).replace(/(\d{3})(?=\d)/g, '$1 ') : '';
const ago = t => { const a = new Date(t), d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d < 7 ? `${d} days ago` : a.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: a.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }); };
const readSys = () => { try { const a = JSON.parse(localStorage.getItem('greater-heavens-mail')); return Array.isArray(a) ? a : []; } catch { return []; } };
const markSys = id => { const a = readSys(); if (!a.includes(id)) try { localStorage.setItem('greater-heavens-mail', JSON.stringify([...a, id].slice(-200))); } catch { } };
const gotGift = m => !!heir()?.got?.includes(m.id);
function letters(tab) {
  const D = NET.d, far = (D?.mail || []).filter(m => (m.k === 'pal') === (tab === 'pal')).map(m => ({ id: m.m, t: m.t, title: m.k === 'pal' ? m.n : m.title, from: m.f, text: m.text, isNew: m.t > (NET.was ?? D.seen), mine: 1 }));
  if (tab === 'pal') return far; const R = readSys();
  return [...far, ...SYSMAIL.map(m => ({ ...m, t: new Date(m.date + 'T12:00').getTime(), isNew: !R.includes(m.id) }))].sort((a, b) => b.t - a.t);
}
const fresh2 = tab => { const D = NET.d, R = readSys(); return (D?.mail || []).filter(m => m.t > D.seen && (m.k === 'pal') === (tab === 'pal')).length + (tab === 'sys' ? SYSMAIL.filter(m => !R.includes(m.id)).length : 0); };
function badges() { const n = { mail: fresh2('pal') + fresh2('sys'), friends: NET.d?.in.length || 0 }; for (const k in n) { const b = $(`[data-nav=${k}]`); if (!b) continue; b.querySelector('.bdg')?.remove(); if (n[k]) b.insertAdjacentHTML('beforeend', `<span class="bdg">${n[k] > 9 ? '9+' : n[k]}<span class="sr"> new</span></span>`); } }
async function soc(act, o = {}) { // every friend or mail request goes through here
  const d = await call('social', { act, full: NET.d?.full || 0, ...o }); if (!d.full && NET.d?.full) d.friends = d.friends.map(f => NET.d.friends.find(x => x.id === f.id) || f); NET.d = d; NET.at = Date.now(); NET.err = ''; U.id = d.id; badges(); return d;
}
function pull(page) {
  badges(); if (!API || !U.name || NET.busy) return; const full = page === 'friends' && (!NET.d?.full || Date.now() - NET.at > 12e4), due = Date.now() - NET.at > (page === 'mail' || page === 'friends' ? 2e4 : 24e4); if (!full && !due) return;
  NET.busy = soc('look', full ? { full: 1 } : {}).catch(e => { NET.err = e.message; }).finally(() => { NET.busy = null; paintSocial(); });
}
const paintSocial = () => { if ($('#letters')) drawMail(); if ($('#pals')) drawPals(); const i = $('.aid b'); if (i && U.id) i.textContent = showId(U.id); };
const idTag = () => API ? `<p class="aid"><span>Account ID</span> <b>${showId(U.id) || 'Loading'}</b> <button data-copyid aria-label="Copy Account ID">Copy</button></p>` : '';
document.addEventListener('click', async e => { if (!e.target.closest?.('[data-copyid]') || !U.id) return; try { await navigator.clipboard.writeText(U.id); toast('Account ID copied'); } catch { toast(`Your Account ID is ${showId(U.id)}`); } });

/* mail */
const mailPage = () => `<div class="topline"><h2 class="ttl">Mail</h2><div class="row seg" id="mtab">${[['pal', 'Friends'], ['sys', 'System']].map(([k, n]) => `<button data-v="${k}">${n}</button>`).join('')}</div></div><div class="post"><div id="letters"></div><div id="sheet"></div></div>`;
const face = id => { const f = NET.d?.friends.find(x => x.id === id); return f?.hero ? dia(artChar(f.hero, FACE)) : dia(`<img src="${ART.ui_crest}" alt="" style="object-fit:contain;padding:22%">`); };
const wide = () => innerWidth > 860, gift = g => Object.entries(g).map(([k, v]) => `<span>${coin(k)}${v} <small>${CUR[k]}</small></span>`).join('');
function letterHtml(m) {
  const g = m.gift && gotGift(m); return `<div class="seal">${m.from ? face(m.from) : crest}</div><h3>${esc(m.title)}</h3><p class="dim">${ago(m.t)}</p>${rule()}<div class="txt">${esc(m.text).replace(/\n/g, '<br>')}</div>${m.gift ? `<div class="gift ${g ? 'got' : ''}">${gift(m.gift)}</div>` : ''}<div class="row">${m.gift ? `<button class="main" data-claim="${m.id}" ${g || !heir() ? 'disabled' : ''}>${g ? 'Claimed' : heir() ? 'Claim' : 'Start the story to claim'}</button>` : ''}${m.from && NET.d.friends.some(f => f.id === m.from) ? `<button class="main" data-reply="${m.from}">Reply</button>` : ''}${m.mine ? `<button data-burn="${m.id}">Delete</button>` : ''}</div>`;
}
function wireLetter(root, m, shut) {
  const c = $('[data-claim]', root), r = $('[data-reply]', root), b = $('[data-burn]', root);
  if (c) c.onclick = () => { S = heir(); if (!S || gotGift(m)) return; for (const k in m.gift) S[k] += m.gift[k]; (S.got ||= []).push(m.id); save(); cloud(1); snd('heal'); toast('Added to your purse'); const [x, y] = mid(c); part(x, y, 30, { c: GOLD, s: 220, g: 160, m: 1, r: 3, k: 'star' }); if (!calm) go(); shut?.(); drawMail(); };
  if (r) r.onclick = () => { shut?.(); compose(m.from, m.title); }; if (b) b.onclick = async () => { b.disabled = true; try { await soc('burn', { m: m.id }); NET.open = null; shut?.(); drawMail(); toast('Letter deleted'); } catch (e) { b.disabled = false; toast(e.message); } };
}
function drawMail() {
  const L = $('#letters'), H = $('#sheet'); if (!L) return; const list = letters(NET.tab), pal = NET.tab === 'pal';
  $('#mtab').querySelectorAll('button').forEach(b => { const n = fresh2(b.dataset.v); b.setAttribute('aria-pressed', b.dataset.v === NET.tab); b.innerHTML = (b.dataset.v === 'pal' ? 'Friends' : 'System') + (n ? `<span class="bdg">${n}</span>` : ''); b.onclick = () => { NET.tab = b.dataset.v; NET.open = null; snd('click'); drawMail(); }; });
  if (pal && list.some(m => m.isNew)) { NET.was ??= NET.d.seen; if (NET.d.mail.some(m => m.t > NET.d.seen)) { NET.d.seen = Date.now(); soc('seen').catch(() => { }); } } // opening the tab marks letters as read
  if (!list.length) { L.innerHTML = `<p class="none2">${!API ? 'Letters from friends arrive on the live site.' : NET.err && !NET.d ? esc(NET.err) : !NET.d ? 'Looking for letters' : 'No letters yet. Friends can write to you, and you can write first from the Friends page.'}</p>${API ? '<div class="row"><button data-go>Go to Friends</button></div>' : ''}`; if ($('[data-go]', L)) $('[data-go]', L).onclick = () => hub('friends'); H.innerHTML = ''; H.className = 'empty'; return; }
  if (wide() && !list.some(m => m.id === NET.open)) NET.open = list[0].id; const cur = list.find(m => m.id === NET.open);
  L.innerHTML = list.map(m => `<button class="let ${m.isNew ? 'new' : ''}" data-l="${esc(m.id)}" aria-pressed="${wide() && m.id === NET.open}">${m.from ? face(m.from) : dia(`<img src="${ART.ui_crest}" alt="" style="object-fit:contain;padding:22%">`)}<span><b>${esc(m.title)}</b><i>${esc(m.text.replace(/\n/g, ' '))}</i></span><small>${m.gift && !gotGift(m) ? 'Gift inside<br>' : ''}${ago(m.t)}</small></button>`).join('');
  const open = m => { if (!m.mine && !readSys().includes(m.id)) { markSys(m.id); badges(); } };
  L.querySelectorAll('.let').forEach(b => b.onclick = () => { const m = list.find(x => x.id === b.dataset.l); NET.open = m.id; snd('click'); open(m); if (wide()) drawMail(); else { const d = modal(`<div class="lett">${letterHtml(m)}</div><div class="row"><button data-x>Close</button></div>`); $('.lett+.row', d).style.justifyContent = 'center'; wireLetter(d, m, () => d.remove()); drawMail(); } });
  H.className = cur && wide() ? 'lett' : 'empty'; H.innerHTML = cur && wide() ? letterHtml(cur) : ''; if (cur && wide()) { open(cur); wireLetter(H, cur); }
  if (!pal && NET.d?.mail.some(m => m.k === 'sys' && m.t > NET.d.seen) && !NET.d.mail.some(m => m.k === 'pal' && m.t > NET.d.seen)) { NET.was ??= NET.d.seen; NET.d.seen = Date.now(); soc('seen').catch(() => { }); } badges();
}
function compose(id, name) {
  const d = modal(`<h2>Write to ${esc(name)}</h2><label for="lt">Your letter</label><textarea id="lt" maxlength="400" rows="6"></textarea><p class="dim"><span id="lc">0</span> of 400. Never share your password or personal details.</p><p id="le" role="alert"></p><div class="row"><button class="main" id="ls">Send letter</button><button data-x>Cancel</button></div>`), t = $('#lt', d), b = $('#ls', d); t.focus(); t.oninput = () => $('#lc', d).textContent = t.value.length;
  b.onclick = async () => { $('#le', d).textContent = ''; b.disabled = true; try { const r = await soc('write', { id, text: t.value }); d.remove(); snd('shield'); toast(r.said); } catch (e) { $('#le', d).textContent = e.message; b.disabled = false; } };
}

/* friends */
const friendsPage = () => `<div class="topline"><h2 class="ttl">Friends</h2>${idTag()}</div>${API ? `<form id="addf" novalidate><label for="fid">Add a friend by Account ID</label><div class="row"><input type="text" id="fid" inputmode="numeric" autocomplete="off" maxlength="14"><button class="main">Send request</button></div><p id="fe" role="alert"></p></form><div id="pals"></div>` : '<p class="none2">Friends and Account IDs work on the live site, where profiles are kept.</p>'}`;
const act2 = async (b, act, id, o) => { b.disabled = true; try { const r = await soc(act, { id, ...o }); if (r.said) toast(r.said); if (act === 'answer' && o?.yes) { snd('heal'); NET.d.full = 0; pull('friends'); } } catch (e) { toast(e.message); if (e.status === 404 || e.status === 410) await soc('look').catch(() => { }); } b.disabled = false; drawPals(); };
const sure = (title, text, yes, then) => { const d = modal(`<h2>${title}</h2><p>${text}</p><div class="row"><button class="main" id="ok2">${yes}</button><button data-x>Cancel</button></div>`); $('#ok2', d).onclick = () => { const b = $('#ok2', d); then(b).then(() => d.remove()); }; };
function drawPals() {
  const E = $('#pals'), D = NET.d; if (!E) return; if (!D) { E.innerHTML = `<p class="none2">${NET.err ? esc(NET.err) : 'Finding your friends'}</p>`; return; }
  const plain = (f, btns) => `<div class="pal">${dia(`<img src="${ART.ui_crest}" alt="" style="object-fit:contain;padding:22%">`)}<span><b>${esc(f.name)}</b><i>${showId(f.id)}</i></span><div class="row">${btns}</div></div>`;
  const line = f => f.gone ? 'This profile was deleted' : !('level' in f) ? showId(f.id) : f.hero ? `${esc(f.heir)} Ermandor, level ${f.level}<br>${f.done ? 'Chapter I complete' : `Act ${f.act}: ${ACTS[f.act]}`}` : 'Has not started the story';
  E.innerHTML = (D.in.length ? `${head('Friend requests')}<div class="pals">${D.in.map(f => plain(f, `<button class="main" data-yes="${f.id}">Accept</button><button data-no="${f.id}">Decline</button>`)).join('')}</div>` : '')
    + head(`Your friends, ${D.friends.length} of 30`) + (D.friends.length ? `<div class="pals">${D.friends.map(f => `<div class="pal">${f.hero ? dia(artChar(f.hero, FACE)) : dia(`<img src="${ART.ui_crest}" alt="" style="object-fit:contain;padding:22%">`)}<span><b>${esc(f.name)}</b><i>${line(f)}</i>${f.last && !f.gone ? `<small>Last played: ${ago(f.last).toLowerCase().replace(/^(\d+ [a-z]{3})/i, m => m)}</small>` : ''}</span><div class="row">${f.gone ? '' : `<button class="main" data-w="${f.id}">Write</button>`}<button data-more="${f.id}" aria-label="More options for ${esc(f.name)}">${f.gone ? 'Remove' : 'More'}</button></div></div>`).join('')}</div>` : '<p class="none2">No friends yet. Share your Account ID, or enter a friend\'s ID above.</p>')
    + (D.out.length ? `${head('Waiting for an answer')}<div class="pals">${D.out.map(f => plain(f, `<button data-can="${f.id}">Cancel request</button>`)).join('')}</div>` : '') + (D.blocked.length ? `${head('Blocked')}<div class="pals">${D.blocked.map(f => plain(f, `<button data-un="${f.id}">Unblock</button>`)).join('')}</div>` : '');
  const on = (k, fn) => E.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => fn(b, b.dataset[k], [...D.friends, ...D.in, ...D.out].find(f => f.id === b.dataset[k])));
  on('yes', (b, id) => act2(b, 'answer', id, { yes: 1 })); on('can', (b, id) => act2(b, 'cancel', id)); on('un', (b, id) => act2(b, 'unblock', id)); on('w', (b, id, f) => compose(id, f.name));
  on('no', (b, id, f) => { const d = modal(`<h2>Decline ${esc(f.name)}?</h2><p>They are not told. Block them if you don't want any more requests.</p><div class="row"><button class="main" id="dn">Decline</button><button id="db">Block</button><button data-x>Cancel</button></div>`); $('#dn', d).onclick = e => act2(e.target, 'answer', id, { yes: 0 }).then(() => d.remove()); $('#db', d).onclick = e => act2(e.target, 'block', id).then(() => d.remove()); });
  on('more', (b, id, f) => { if (f.gone) return act2(b, 'remove', id); const d = modal(`<h2>${esc(f.name)}</h2><p>Account ID ${showId(id)}</p><p>Removing ends the friendship for both of you. Blocking also deletes their letters and stops new requests. They are not told.</p><div class="row"><button id="rm">Remove friend</button><button id="bl">Block</button><button data-x>Cancel</button></div>`); $('#rm', d).onclick = () => { d.remove(); sure(`Remove ${esc(f.name)}?`, 'You can add each other again later.', 'Remove', x => act2(x, 'remove', id)); }; $('#bl', d).onclick = () => { d.remove(); sure(`Block ${esc(f.name)}?`, 'Their letters to you are deleted.', 'Block', x => act2(x, 'block', id)); }; });
}
function wireSocial(page) {
  if (page === 'mail') { NET.was = undefined; drawMail(); }
  if (page === 'friends' && API) { drawPals(); $('#addf').onsubmit = async e => { e.preventDefault(); const i = $('#fid'), b = $('#addf button'), er = $('#fe'), id = i.value.replace(/\D/g, ''); er.textContent = ''; if (id.length !== 9) return void (er.textContent = 'An Account ID has 9 digits.'); b.disabled = true; try { const r = await soc('add', { id }); i.value = ''; toast(r.said); snd('shield'); if (/now friends/.test(r.said)) { NET.d.full = 0; pull('friends'); } drawPals(); } catch (x) { er.textContent = x.message; } b.disabled = false; }; }
  pull(page);
}
