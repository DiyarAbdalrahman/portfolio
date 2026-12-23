{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Skills line-up ---------- */
// Order matters: keeper, 4 defenders, 3 midfielders, 3 forwards. Edit text and projects freely.
// A trailing 1 marks an advanced skill (gold shirt); the rest are labelled as AI-assisted.
const team = [
  ['PostgreSQL', 'The system of record behind most of what I build, from sales ledgers to prayer timetables. I often pair it with Prisma, which tracks every schema change.', 'Shop till, restaurant, multi-branch POS, Rabitah, Masjid Salahuddin, YourQuote, workforce'],
  ['Linux, Nginx', 'I run my own Ubuntu servers: reverse proxies, HTTPS certificates, process managers and deployments.', 'Rabitah, Masjid Salahuddin, YourQuote, mobile barber, multi-branch POS'],
  ['Security', 'Hashed passwords, role checks, rate limits, content security policies and input validation. Backed by master\'s study in cybersecurity.', 'Masjid Salahuddin, YourQuote, mobile barber, multi-branch POS'],
  ['TypeScript', 'One set of types shared between the interface and the server, so mistakes show up before customers do.', 'Shop till, Masjid Salahuddin, YourQuote, mobile barber'],
  ['Hardware', 'Receipt printers, cash drawers, barcode scanners and parking sensors, and the networks that connect them.', 'Shop till, restaurant, smart parking'],
  ['Node.js', 'My default for every server I build: APIs with Express, logins, email, receipt printing and background jobs.', 'Shop till, restaurant, multi-branch POS, Rabitah, YourQuote, mobile barber, workforce, smart parking', 1],
  ['JavaScript', 'My main language, on both the server and the screen. Whole products here are written in it from end to end.', 'Restaurant, multi-branch POS, workforce, Nova TV, Rabitah server, YourQuote server, Khiyul Al Sakab, smart parking', 1],
  ['Real-time sync', 'Live updates over WebSockets, and queues that survive a lost connection.', 'Shop till, restaurant, workforce'],
  ['Flutter', 'Mobile apps from the first screen through App Store review and release.', 'Rabitah, workforce'],
  ['React', 'The interface layer for tills, dashboards, booking pages and a TV launcher.', 'Shop till, YourQuote, mobile barber, workforce, Nova TV'],
  ['Next.js', 'Server-rendered sites and dashboards that load quickly and rank in search.', 'Masjid Salahuddin, restaurant, multi-branch POS, shop till dashboard']
];
const row = (n, y) => Array.from({length: n}, (_, i) => [n === 1 ? 50 : n === 2 ? 32 + 36 * i : 13 + 74 * i / (n - 1), y]);
const shapes = {
  '4-3-3': [...row(1, 91), ...row(4, 70), ...row(3, 44), ...row(3, 17)],
  '4-4-2': [...row(1, 91), ...row(4, 70), ...row(4, 43), ...row(2, 17)],
  '3-5-2': [...row(1, 91), ...row(3, 71), ...row(5, 44).map(([x, y], i) => [x, y + (i % 2 ? 8 : -4)]), ...row(2, 16)]
};
team.forEach(([name], i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'pl' + (team[i][3] ? ' star' : ''); b.id = 'pl' + i;
  b.innerHTML = '<svg viewBox="0 0 48 44" aria-hidden="true"><path d="M17 3Q24 8 31 3L38 6 46 18 38 23 36 20V41H12V20L10 23 2 18 10 6Z"/></svg><span></span>';
  b.lastChild.textContent = name;
  b.onclick = () => pick(i);
  $('field').append(b);
});
function pick(i) {
  document.querySelectorAll('.pl').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  const [name, what, where, star] = team[i], card = $('card');
  card.classList.toggle('star', !!star);
  card.replaceChildren(...[['h3', name], ['strong', star ? 'Advanced' : 'Working knowledge, with an AI assistant'], ['p', what], ['b', 'Played in'], ['p', where]].map(([t, s]) => Object.assign(document.createElement(t), {textContent: s})));
}
function form(key) {
  shapes[key].forEach(([x, y], i) => { $('pl' + i).style.left = x + '%'; $('pl' + i).style.top = y + '%'; });
  document.querySelectorAll('#forms button').forEach(b => b.setAttribute('aria-pressed', b.textContent === key));
}
Object.keys(shapes).forEach(k => {
  const b = Object.assign(document.createElement('button'), {type: 'button', className: 'btn line small', textContent: k, onclick: () => form(k)});
  $('forms').append(b);
});
form('4-3-3'); pick(team.findIndex(t => t[0] === 'JavaScript'));

/* ---------- Offline sync demo ---------- */
let online = true, till = 0, wait = 0, cloud = 0, sending = false;
const stops = document.querySelectorAll('.st b');
const show = () => { $('nTill').textContent = till; $('nWait').textContent = wait; $('nCloud').textContent = cloud; };
function pass(a, b) {
  if (calm.matches) return Promise.resolve();
  const p = $('play').getBoundingClientRect(), at = n => { const r = stops[n].getBoundingClientRect(); return [r.left - p.left + r.width / 2 - 14, r.top - p.top + r.height / 2 - 14]; };
  const [x1, y1] = at(a), [x2, y2] = at(b), ball = document.createElement('i');
  ball.className = 'pass'; ball.style.left = ball.style.top = 0; $('play').append(ball);
  return ball.animate([{transform: `translate(${x1}px,${y1}px)`}, {transform: `translate(${x2}px,${y2}px) rotate(1turn)`}], {duration: 380, easing: 'ease-in-out'}).finished.catch(() => {}).then(() => ball.remove());
}
async function flush() {
  if (sending) return; sending = true;
  while (online && wait) { await pass(1, 2); if (!online) break; wait--; cloud++; show(); }
  sending = false; say();
}
const say = () => $('netMsg').textContent = !online
  ? (wait ? `Offline. ${wait} ${wait === 1 ? 'sale is' : 'sales are'} safe on the till, waiting for a connection.` : 'Offline. The till still works, so go ahead and sell.')
  : wait ? 'Online. Sending the waiting sales.' : cloud ? 'Online. Every sale has reached the cloud.' : 'Online. Each sale goes straight through.';
$('sell').onclick = async () => { till++; show(); await pass(0, 1); wait++; show(); say(); flush(); };
$('net').onclick = () => {
  online = !online;
  $('net').textContent = online ? 'Cut the connection' : 'Bring it back';
  $('net').setAttribute('aria-pressed', !online);
  $('play').classList.toggle('off', !online); say(); flush();
};

/* ---------- Penalties ---------- */
// x%, y% of the goal picture, then the keeper's dive as [x, y, rotation]
const spots = [
  ['Top left', 18, 24, [-150, -34, -62]], ['Bottom left', 19, 61, [-150, 44, -80]], ['Down the middle', 50, 40, [0, -8, 0]],
  ['Bottom right', 81, 61, [150, 44, 80]], ['Top right', 82, 24, [150, -34, 62]]
];
let shots = [], habit = [0, 0, 0, 0, 0], busy = false;
const dots = () => $('dots').innerHTML = [0, 1, 2, 3, 4].map(i => `<i class="${shots[i] === undefined ? '' : shots[i] ? 'g' : 's'}"></i>`).join('');
const aims = spots.map(([name, x, y], i) => {
  const b = Object.assign(document.createElement('button'), {type: 'button', className: 'aim', onclick: () => shoot(i)});
  b.setAttribute('aria-label', 'Shoot ' + name.toLowerCase()); b.style.left = x + '%'; b.style.top = y + '%';
  $('goal').append(b); return b;
});
const reset = () => { $('keeper').style.transform = $('ball').style.transform = ''; };
function shoot(i) {
  if (busy || shots.length > 4) return; busy = true;
  const best = habit.indexOf(Math.max(...habit));
  const dive = shots.length && Math.random() < .4 ? best : Math.floor(Math.random() * 5);
  habit[i]++;
  const [, x, y] = spots[i], [dx, dy, r] = spots[dive][3], goal = dive !== i;
  aims.forEach(b => b.disabled = true);
  $('ball').style.transform = `translate(${x * 6 - 300}px,${y * 3.3 - 298}px) scale(.72)`;
  $('keeper').style.transform = `translate(${dx}px,${dy}px) rotate(${r}deg)`;
  setTimeout(() => {
    shots.push(goal); dots();
    const n = shots.filter(Boolean).length, over = shots.length === 5;
    $('penMsg').textContent = over ? `Full time: ${n} out of 5. ${n === 5 ? 'Clinical.' : n > 2 ? 'Good finishing.' : 'The keeper read you.'}` : goal ? 'Goal!' : 'Saved.';
    $('again').hidden = !over;
    setTimeout(() => { reset(); busy = false; if (!over) { aims.forEach(b => b.disabled = false); if (document.activeElement === document.body) aims[i].focus({preventScroll: true, focusVisible: false}); } }, 750);
  }, 430);
}
$('again').onclick = () => { shots = []; habit = [0, 0, 0, 0, 0]; dots(); reset(); aims.forEach(b => b.disabled = false); $('again').hidden = true; $('penMsg').textContent = 'Pick a spot. The keeper learns your habits.'; };
dots();
}
