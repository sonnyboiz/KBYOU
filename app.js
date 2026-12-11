const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

const cats = [
  'Sports',
  'Gaming',
  'Casual Hangouts',
  'Food & Drinks',
  'Short Trips',
  'Campus Exploration',
  'Workshops',
  'Volunteering'
];

const icons = ['🏸', '🎮', '🛹', '☕', '🚌', '🌿', '🎨', '🌻'];

// Verified Unsplash photography for each category + profile cover
const catImages = [
  'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1485470733090-0aae1788d5af?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1577083300575-b42d4598b25b?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?auto=format&fit=crop&w=900&q=80'
];

const coverImage = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80';

const fallbackColors = [
  'linear-gradient(135deg,#334155,#475569)',
  'linear-gradient(135deg,#312e81,#4338ca)',
  'linear-gradient(135deg,#7c2d12,#c2410c)',
  'linear-gradient(135deg,#78350f,#b45309)',
  'linear-gradient(135deg,#0c4a6e,#0369a1)',
  'linear-gradient(135deg,#064e3b,#047857)',
  'linear-gradient(135deg,#701a75,#a21caf)',
  'linear-gradient(135deg,#14532d,#15803d)'
];

const date = n => {
  let d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const seed = [
  ['Badminton after class', 0, 0, '16:30', 'KBU Sports Hall', 'Narin', 5, 8],
  ['Coffee & new friends', 3, 0, '14:00', 'Campus café', 'Maya', 3, 6],
  ['Friday game squad', 1, 0, '18:00', 'Student lounge', 'Beam', 4, 8],
  ['Explore the green campus', 5, 1, '10:00', 'Main entrance', 'Ploy', 6, 12],
  ['Sketch & chill', 6, 2, '15:00', 'Design studio', 'June', 4, 10],
  ['Weekend market trip', 4, 3, '09:00', 'Campus gate', 'Tan', 5, 10],
  ['Sunset hangout', 2, 4, '17:00', 'Campus garden', 'Maya', 2, 8],
  ['Campus clean-up', 7, 5, '08:30', 'Main courtyard', 'Narin', 8, 15]
].map((a, i) => ({
  id: i + 1,
  title: a[0],
  cat: a[1],
  date: date(a[2]),
  time: a[3],
  loc: a[4],
  host: a[5],
  count: a[6],
  max: a[7],
  desc: 'Come meet new people and enjoy a relaxed activity together. Everyone is welcome, including beginners!',
  beginner: true,
  solo: true
}));

const defaults = {
  activities: seed,
  joined: [],
  profile: {
    name: 'Alex',
    faculty: 'Civil Engineering',
    role: 'Year 1',
    bio: 'Always up for a new adventure.',
    interests: [0, 3, 5]
  },
  posts: [
    { id: 1, name: 'Maya', text: 'Met three new friends at badminton today! Anyone up for coffee next time?', likes: 12, liked: false, comments: [] },
    { id: 2, name: 'Beam', text: 'Looking for teammates for our next gaming night. Beginners welcome! 🎮', likes: 8, liked: false, comments: [] }
  ],
  messages: {
    'Campus friends': [{ name: 'Maya', text: 'Hey! Anyone free after class today?' }]
  },
  notices: [
    { text: 'Maya invited you to Coffee & new friends.', read: false },
    { text: 'Badminton after class is happening today.', read: false }
  ],
  auth: false
};

let S;
try {
  S = JSON.parse(localStorage.getItem('kbyou-v1')) || defaults;
} catch {
  S = defaults;
}

const save = () => localStorage.setItem('kbyou-v1', JSON.stringify(S));

let page = 'landing';
let filter = { q: '', cat: 'all', date: 'all', sort: 'date' };
let chat = 'Campus friends';
let revealObserver = null;

const toast = t => {
  let e = $('#toast');
  e.textContent = t;
  e.style.display = 'block';
  clearTimeout(window.tt);
  window.tt = setTimeout(() => (e.style.display = 'none'), 2600);
};

const go = p => {
  location.hash = p;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.addEventListener('hashchange', render);

const btn = (t, a, cl = '') => `<button class="${cl}" onclick="${a}">${t}</button>`;
const avatar = n => `<span class="avatar">${esc(n.slice(0, 1))}</span>`;

const card = (a, idx = 0, social = false) => {
  const joined = S.joined.includes(a.id);
  const left = Math.max(0, a.max - a.count);

  return `
  <article class="card reveal" data-stagger="${idx}">
    ${social ? `
      <div class="social-head">
        <div class="row">${avatar(a.host)}<div><b>${esc(a.host)}</b><div class="muted" style="font-size:12px">◷ ${esc(a.date)} · ${esc(a.time)} · ⌖ ${esc(a.loc)}</div></div></div>
        <span class="pill">${left} spots left</span>
      </div>` : ''}
    <div class="media" style="background:${fallbackColors[a.cat]}" onclick="details(${a.id})" role="button" tabindex="0" onkeydown="if(event.key==='Enter')details(${a.id})">
      <img src="${catImages[a.cat]}" alt="${esc(cats[a.cat])}" loading="lazy" onerror="this.style.display='none'">
      <div class="media-top">
        <span class="glass-badge">${icons[a.cat]} ${esc(cats[a.cat])}</span>
        <span class="glass-badge">${left} left</span>
      </div>
      <div class="media-bottom">
        <strong>${esc(a.title)}</strong>
      </div>
    </div>
    <div class="body">
      ${social ? `<p style="margin:0 0 10px">${esc(a.desc)}</p>` : `
        <div class="row wrap" style="gap:6px;margin-bottom:8px">
          <span class="pill">${a.beginner ? 'Beginner friendly' : 'All levels'}</span>
          <span class="pill">◷ ${esc(a.date)} · ${esc(a.time)}</span>
        </div>
        <p class="muted" style="margin:4px 0 10px">⌖ ${esc(a.loc)}</p>
        <div class="row">${avatar(a.host)}<span class="muted">${esc(a.host)} · ${a.count}/${a.max} joined</span></div>
      `}
      <div class="row between" style="margin-top:14px">
        <span class="muted">${a.count}/${a.max} joined</span>
        <div class="row">
          ${btn('Details', `details(${a.id})`)}
          <button class="primary" ${a.count >= a.max && !joined ? 'disabled' : ''} onclick="join(${a.id})">${joined ? 'Leave' : 'Join'}</button>
        </div>
      </div>
    </div>
  </article>`;
};

const cards = (arr, extraClass = '', social = false) =>
  arr.length
    ? `<div class="cards ${extraClass}">${arr.map((a, i) => card(a, i, social)).join('')}</div>`
    : '<div class="empty reveal">No activities found. Try another filter.</div>';

const section = (title, content, action = '') =>
  `<section class="section">
    <div class="sectionhead reveal">
      <h2>${title}</h2>
      ${action}
    </div>
    ${content}
  </section>`;

const categories = () =>
  `<div class="categories">${cats.map((c, i) => `
    <button class="category reveal" data-stagger="${i}" style="background:${fallbackColors[i]}" onclick="filter.cat='${i}';go('explore');if(page==='explore')render()">
      <img src="${catImages[i]}" alt="${esc(c)}" loading="lazy" onerror="this.style.display='none'">
      <span>${icons[i]}</span>
      <strong>${c}</strong>
    </button>
  `).join('')}</div>`;

const scene = () => `
  <div class="scene-wrap reveal" data-stagger="1">
    <canvas class="scene" aria-label="Interactive winter sports playground: drag and toss objects"></canvas>
    <div class="hint">✦ Drag and flick objects toward the hoop · Try a blind shot!</div>
  </div>`;

const hero = () => `
  <div class="hero blind-hero">
    <div class="hero-copy">
      <span class="eyebrow reveal" data-stagger="0">❄️ Campus social & hangouts</span>
      <h1 class="reveal" data-stagger="1">More than<br>classmates<span class="accent">.</span></h1>
      <p class="reveal" data-stagger="2">Discover people, share real experiences, and join campus hangouts. Your next favorite memory starts at KBU.</p>
      <div class="row wrap reveal" data-stagger="3">
        ${btn('Get started ↗', "auth('signup')", 'primary')}
        ${btn('Explore demo', "go('home')", 'dark')}
      </div>
    </div>
    ${scene()}
  </div>`;

function openQuickPost() {
  modal(
    'Share a campus moment',
    `<form onsubmit="addPost(event);$('#modal').close()">
      <label>What's happening on campus?</label>
      <textarea name="text" required placeholder="Share something with KBU classmates…"></textarea>
      <button class="primary">Post update</button>
    </form>`
  );
}

function render() {
  page = location.hash.slice(1) || 'landing';
  if (!['landing', 'home', 'explore', 'community', 'messages', 'profile'].includes(page)) page = 'landing';

  $('#header').innerHTML = `
    <div class="bar">
      <div class="logo" onclick="go('landing')">KB<b>YOU.</b></div>
      ${page === 'landing'
        ? `<div class="actions">${btn('Log in', "auth('login')")}${btn('Sign up', "auth('signup')", 'primary')}</div>`
        : `<div class="links">
            ${['home', 'explore', 'community', 'messages'].map(p => btn(p[0].toUpperCase() + p.slice(1), `go('${p}')`, page === p ? 'active' : '')).join('')}
          </div>
          <div class="actions">
            <span class="desktop">${btn('+ Create activity', 'create()', 'primary')}</span>
            <span class="mobile">${btn('⌕', "go('explore')")}</span>
            ${btn('🔔 ' + S.notices.filter(n => !n.read).length, 'notifications()')}
            ${btn(esc(S.profile.name[0]), "go('profile')")}
          </div>`}
    </div>`;

  const bottomHtml = page === 'landing'
    ? ''
    : [
        ['⌂', 'Home', 'home'],
        ['⌕', 'Explore', 'explore'],
        ['+', 'Create', 'create'],
        ['◉', 'Messages', 'messages'],
        ['♙', 'Profile', 'profile']
      ].map(([i, t, p]) => `<button class="${p === 'create' ? 'create' : ''}" onclick="${p === 'create' ? 'create()' : `go('${p}')`}"><span style="color:${page === p ? '#ff5a45' : 'inherit'}">${i}</span>${t}</button>`).join('');

  $('#bottom').innerHTML = bottomHtml;
  document.body.classList.toggle('has-bottom-nav', Boolean(bottomHtml));

  let html = '';

  if (page === 'landing') {
    html =
      hero() +
      section('Explore by category', categories()) +
      section('Happening on campus', cards(S.activities.slice(0, 3)), btn('See all →', "go('explore')")) +
      section(
        'How it works',
        `<div class="cards">${['Discover an activity', 'Join your people', 'Make a real memory']
          .map((t, i) => `
            <div class="panel step-card reveal" data-stagger="${i}">
              <span class="eyebrow">0${i + 1}</span>
              <h3>${t}</h3>
              <p style="margin:0">Find new connections beyond the classroom.</p>
            </div>`)
          .join('')}</div>`
      ) +
      `<footer class="footer reveal">
        <b>KBYOU.</b>
        <p>Made for the Kasem Bundit University community. Prototype · No real university authentication.</p>
      </footer>`;
  }

  if (page === 'home') {
    html = `
      <div class="feed-wrap">
        <div class="panel composer reveal">
          ${avatar(S.profile.name)}
          <button class="composer-input" onclick="openQuickPost()">What's happening on campus, ${esc(S.profile.name)}?</button>
          ${btn('+ Host', 'create()', 'primary')}
        </div>

        ${scene()}
        ${section('Pick your vibe', categories())}
        ${section('Happening today', cards(S.activities.filter(a => a.date === date(0)), 'stack', true), btn('See all →', "go('explore')"))}
        ${section('Coming up this week', cards(S.activities.filter(a => a.date > date(0) && a.date <= date(7)), 'stack', true))}
        ${section('Recommended for you', cards(S.activities.filter(a => S.profile.interests.includes(a.cat)), 'stack', true))}
        ${section('Community highlights', posts(S.posts.slice(0, 2)), btn('Community →', "go('community')"))}
      </div>`;
  }

  if (page === 'explore') {
    html = `
      <span class="eyebrow reveal">Find your next adventure</span>
      <h1 class="reveal" data-stagger="1" style="font-size:clamp(34px,5vw,50px)">Explore activities.</h1>
      <div class="filters reveal" data-stagger="2">
        <input id="search" placeholder="Search activities…" value="${esc(filter.q)}" oninput="filter.q=this.value;results()">
        <select onchange="filter.cat=this.value;results()">
          <option value="all">All categories</option>
          ${cats.map((c, i) => `<option value="${i}" ${filter.cat == i ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
        <select onchange="filter.date=this.value;results()">
          ${['all', 'today', 'week'].map(v => `<option ${filter.date === v ? 'selected' : ''} value="${v}">${v === 'all' ? 'Any date' : v === 'today' ? 'Today' : 'This week'}</option>`).join('')}
        </select>
        <select onchange="filter.sort=this.value;results()">
          <option value="date" ${filter.sort === 'date' ? 'selected' : ''}>Soonest</option>
          <option value="spots" ${filter.sort === 'spots' ? 'selected' : ''}>Most spots</option>
        </select>
        ${btn('Clear filters', "filter={q:'',cat:'all',date:'all',sort:'date'};render()")}
      </div>
      <div id="results"></div>`;
  }

  if (page === 'community') {
    html = `
      <div class="feed-wrap">
        <h1 class="reveal" style="font-size:clamp(34px,5vw,46px);margin-bottom:0">Community.</h1>
        <div class="panel post reveal" data-stagger="1">
          <form onsubmit="addPost(event)">
            <label style="margin-top:0">Share a campus moment</label>
            <textarea name="text" required placeholder="What's happening?"></textarea>
            <button class="primary" style="margin-top:10px">Post update</button>
          </form>
        </div>
        ${posts(S.posts)}
      </div>`;
  }

  if (page === 'messages') {
    let names = Object.keys(S.messages);
    if (!names.includes(chat)) chat = names[0];
    html = `
      <h1 class="reveal" style="font-size:clamp(34px,5vw,46px)">Messages.</h1>
      <div class="chat reveal" data-stagger="1">
        <aside class="panel">
          ${names.map((n, i) => btn(esc(n), `chat=Object.keys(S.messages)[${i}];render()`, n === chat ? 'primary' : '')).join('')}
        </aside>
        <div class="panel">
          <h3>${esc(chat)}</h3>
          <p class="muted">${S.activities.some(a => a.title === chat) ? 'Activity group · Coordinate your plans' : 'Local demo conversation'}</p>
          <div class="chatlog">
            ${S.messages[chat].map(m => `<div class="bubble ${m.name === S.profile.name ? 'mine' : ''}"><small>${esc(m.name)}</small><br>${esc(m.text)}</div>`).join('')}
          </div>
          <form class="row" onsubmit="send(event)">
            <input name="text" required placeholder="Write a message…">
            <button class="primary">Send</button>
          </form>
        </div>
      </div>`;
  }

  if (page === 'profile') {
    html = `
      <div class="panel profile-banner reveal">
        <div class="profile-cover">
          <img src="${coverImage}" alt="Campus life cover" onerror="this.style.display='none'">
        </div>
        <div class="profilehead">
          ${avatar(S.profile.name)}
          <div style="flex:1;min-width:200px">
            <h2 style="margin:0">${esc(S.profile.name)}</h2>
            <p style="margin:4px 0">${esc(S.profile.faculty)} · ${esc(S.profile.role)}</p>
            <span class="pill">${S.auth ? 'Demo member' : 'Guest preview'}</span>
            <p style="margin:8px 0 0">${esc(S.profile.bio)}</p>
          </div>
          <div class="row wrap">
            ${btn('Edit profile', 'edit()', 'primary')}
            ${btn('Community', "go('community')")}
          </div>
        </div>
      </div>` +
      section('Interests', S.profile.interests.map(i => `<span class="pill" style="margin:4px">${icons[i]} ${cats[i]}</span>`).join('')) +
      section('Joined activities', cards(S.activities.filter(a => S.joined.includes(a.id)))) +
      section('Created activities', cards(S.activities.filter(a => a.owner))) +
      section('Account', btn('Return to landing', "go('landing')"));
  }

  $('#app').innerHTML = html;
  if (page === 'explore') results();
  document.querySelectorAll('.scene').forEach(playground);
  initReveal();
}

function results() {
  let a = S.activities.filter(
    a =>
      (filter.cat === 'all' || a.cat == filter.cat) &&
      `${a.title} ${a.loc} ${cats[a.cat]}`.toLowerCase().includes(filter.q.toLowerCase()) &&
      (filter.date === 'all' || (filter.date === 'today' ? a.date === date(0) : a.date >= date(0) && a.date <= date(7)))
  );
  a.sort((a, b) =>
    filter.sort === 'spots'
      ? (b.max - b.count) - (a.max - a.count)
      : a.date.localeCompare(b.date) || a.time.localeCompare(b.time)
  );
  $('#results').innerHTML = `<p class="muted reveal">${a.length} activities found</p>${cards(a)}`;
  initReveal();
}

function modal(title, body) {
  let d = $('#modal');
  d.innerHTML = `<button class="close" onclick="document.querySelector('dialog').close()">✕</button><h2>${title}</h2>${body}`;
  if (!d.open) d.showModal();
}

function join(id) {
  let a = S.activities.find(a => a.id === id);
  if (S.joined.includes(id)) {
    S.joined = S.joined.filter(i => i !== id);
    a.count--;
    toast('Activity left');
  } else {
    if (a.count >= a.max) return;
    S.joined.push(id);
    a.count++;
    S.messages[a.title] ??= [{ name: a.host, text: 'Welcome! Use this group to coordinate our activity.' }];
    S.notices.unshift({ text: 'You joined ' + a.title, read: false });
    toast('You joined! Group chat is ready.');
  }
  save();
  render();
  if ($('#modal').open) details(id);
}

function details(id) {
  let a = S.activities.find(a => a.id === id);
  modal(
    esc(a.title),
    `<div class="media" style="background:${fallbackColors[a.cat]};border-radius:16px;margin-bottom:14px">
      <img src="${catImages[a.cat]}" alt="${esc(cats[a.cat])}" onerror="this.style.display='none'">
      <div class="media-top"><span class="glass-badge">${icons[a.cat]} ${cats[a.cat]}</span></div>
      <div class="media-bottom"><strong>${esc(a.title)}</strong></div>
    </div>
    <p>${esc(a.desc)}</p>
    <p>◷ ${esc(a.date)} · ${esc(a.time)}<br>⌖ ${esc(a.loc)}</p>
    <div class="row">${avatar(a.host)} Organizer: ${esc(a.host)}</div>
    <p>${a.count}/${a.max} participants · ${a.max - a.count} spots remaining</p>
    <p>${a.beginner ? 'Beginner friendly · ' : ''}${a.solo ? 'Come alone, meet new people' : ''}</p>
    <div class="row wrap">
      <button class="primary" ${a.count >= a.max && !S.joined.includes(id) ? 'disabled' : ''} onclick="join(${id})">${S.joined.includes(id) ? 'Leave activity' : 'Join activity'}</button>
      ${S.joined.includes(id) ? btn('Open group chat', `openGroup(${id})`) : ''}
    </div>
    <h3>Discussion</h3>
    ${(a.comments || []).map(c => `<p>${esc(c)}</p>`).join('')}
    <form class="row" onsubmit="discuss(event,${id})">
      <input name="text" required placeholder="Ask a question">
      <button>Send</button>
    </form>`
  );
}

function discuss(e, id) {
  e.preventDefault();
  let a = S.activities.find(a => a.id === id);
  (a.comments ??= []).push(S.profile.name + ': ' + new FormData(e.target).get('text'));
  save();
  details(id);
}

function openGroup(id) {
  chat = S.activities.find(a => a.id === id).title;
  $('#modal').close();
  go('messages');
}

const field = (n, t, type = 'text', v = '', extra = '') =>
  `<label>${t}<input name="${n}" type="${type}" value="${esc(v)}" ${extra}></label>`;

function create() {
  modal(
    'Create an activity',
    `<p>Bring people together. Make something happen.</p>
    <form onsubmit="publish(event)">
      ${field('title', 'Activity title', 'text', '', 'required maxlength="80"')}
      <label>Category<select name="cat">${cats.map((c, i) => `<option value="${i}">${c}</option>`).join('')}</select></label>
      <label>Description<textarea name="desc" required></textarea></label>
      ${field('date', 'Date', 'date', date(0), `required min="${date(0)}"`)}
      ${field('time', 'Time', 'time', '16:00', 'required')}
      ${field('loc', 'Location', 'text', '', 'required')}
      ${field('max', 'Maximum participants', 'number', '8', 'required min="2" max="100"')}
      <label><input style="width:auto" type="checkbox" name="beginner" checked> Beginner friendly</label>
      <label><input style="width:auto" type="checkbox" name="solo" checked> Individuals can join alone</label>
      <button class="primary">Publish activity</button>
    </form>`
  );
}

function publish(e) {
  e.preventDefault();
  let f = Object.fromEntries(new FormData(e.target));
  S.activities.unshift({
    ...f,
    id: Date.now(),
    cat: +f.cat,
    max: +f.max,
    count: 1,
    host: S.profile.name,
    owner: true,
    beginner: !!f.beginner,
    solo: !!f.solo
  });
  save();
  $('#modal').close();
  go('home');
  render();
  toast('Activity published!');
}

function auth(mode) {
  modal(
    mode === 'signup' ? 'Join KBYOU' : 'Welcome back',
    `<p>Demo only — university verification is not connected.</p>
    <form onsubmit="login(event)">
      ${mode === 'signup' ? field('name', 'Full name', 'text', '', 'required') : ''}
      ${field('email', 'University email', 'email', '', 'required')}
      ${field('password', 'Password', 'password', '', 'required minlength="6"')}
      <label><input style="width:auto" type="checkbox" onchange="this.form.password.type=this.checked?'text':'password'"> Show password</label>
      <button class="primary">${mode === 'signup' ? 'Create demo account' : 'Log in to demo'}</button>
    </form>
    <p>${btn(mode === 'signup' ? 'Already a member? Log in' : 'Create an account', `auth('${mode === 'signup' ? 'login' : 'signup'}')`)}</p>`
  );
}

function login(e) {
  e.preventDefault();
  let f = new FormData(e.target);
  if (f.get('name')) S.profile.name = f.get('name');
  S.auth = true;
  save();
  $('#modal').close();
  go('home');
  toast('Welcome to the demo!');
}

function edit() {
  let p = S.profile;
  modal(
    'Edit profile',
    `<form onsubmit="updateProfile(event)">
      ${field('name', 'Name', 'text', p.name, 'required')}
      ${field('faculty', 'Faculty / department', 'text', p.faculty, 'required')}
      ${field('role', 'Year / university role', 'text', p.role, 'required')}
      <label>Bio<textarea name="bio">${esc(p.bio)}</textarea></label>
      ${cats.map((c, i) => `<label><input style="width:auto" type="checkbox" name="interests" value="${i}" ${p.interests.includes(i) ? 'checked' : ''}> ${c}</label>`).join('')}
      <button class="primary">Save changes</button>
    </form>`
  );
}

function updateProfile(e) {
  e.preventDefault();
  let f = new FormData(e.target);
  S.profile = { ...Object.fromEntries(f), interests: f.getAll('interests').map(Number) };
  save();
  $('#modal').close();
  render();
  toast('Profile updated');
}

function posts(arr) {
  return arr.map((p, idx) => `
    <article class="panel post reveal" data-stagger="${idx}">
      <div class="row">${avatar(p.name)}<b>${esc(p.name)}</b><span class="muted">Campus community</span></div>
      <p>${esc(p.text)}</p>
      <div class="row wrap">
        ${btn((p.liked ? '♥ ' : '♡ ') + p.likes, `like(${p.id})`)}
        ${btn('Comments · ' + p.comments.length, `comment(${p.id})`)}
        ${btn('Share', `share(${p.id})`)}
      </div>
    </article>`).join('');
}

function addPost(e) {
  e.preventDefault();
  S.posts.unshift({
    id: Date.now(),
    name: S.profile.name,
    text: new FormData(e.target).get('text'),
    likes: 0,
    liked: false,
    comments: []
  });
  save();
  render();
  toast('Post shared');
}

function like(id) {
  let p = S.posts.find(p => p.id === id);
  p.liked = !p.liked;
  p.likes += p.liked ? 1 : -1;
  save();
  render();
}

function comment(id) {
  let p = S.posts.find(p => p.id === id);
  modal(
    'Comments',
    `<p>${esc(p.text)}</p>
    ${p.comments.map(c => `<p>${esc(c)}</p>`).join('')}
    <form class="row" onsubmit="addComment(event,${id})">
      <input name="text" required placeholder="Write a comment">
      <button>Post</button>
    </form>`
  );
}

function addComment(e, id) {
  e.preventDefault();
  S.posts.find(p => p.id === id).comments.push(S.profile.name + ': ' + new FormData(e.target).get('text'));
  save();
  render();
  comment(id);
}

async function share(id) {
  try {
    await navigator.clipboard.writeText(S.posts.find(p => p.id === id).text);
    toast('Post copied');
  } catch {
    toast('Clipboard unavailable');
  }
}

function send(e) {
  e.preventDefault();
  S.messages[chat].push({ name: S.profile.name, text: new FormData(e.target).get('text') });
  save();
  render();
}

function notifications() {
  modal(
    'Notifications',
    `${btn('Mark all as read', 'readAll()')}
    ${S.notices.map((n, i) => `<div class="notice ${n.read ? '' : 'unread'}"><button onclick="S.notices[${i}].read=true;save();render();notifications()">${n.read ? '✓' : '●'}</button> ${esc(n.text)}</div>`).join('')}`
  );
}

function readAll() {
  S.notices.forEach(n => (n.read = true));
  save();
  render();
  notifications();
}

/* Staggered Scroll & Pop-Up Reveal System */
function initReveal() {
  const els = Array.from(document.querySelectorAll('.reveal'));
  if (!els.length) return;

  if (revealObserver) revealObserver.disconnect();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('in-view'));
    return;
  }

  els.forEach(el => {
    const stagger = Number(el.dataset.stagger || 0);
    el.style.setProperty('--delay', `${Math.min(stagger, 8) * 90 + 60}ms`);
  });

  revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          requestAnimationFrame(() => entry.target.classList.add('in-view'));
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
  );

  els.forEach(el => revealObserver.observe(el));

  setTimeout(() => {
    const vh = window.innerHeight;
    els.forEach(el => {
      if (!el.classList.contains('in-view')) {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96 && rect.bottom > 0) {
          el.classList.add('in-view');
          revealObserver.unobserve(el);
        }
      }
    });
  }, 60);
}

/* Gentle Snowfall Animation */
function initSnow() {
  const canvas = $('#snow-canvas');
  if (!canvas) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;

  const flakes = Array.from({ length: 80 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.6 + Math.random() * 3.4,
    vy: 0.45 + Math.random() * 1.0,
    sway: 0.4 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.4 + Math.random() * 0.55
  }));

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.vy / h;
      f.x += (Math.sin(t * 0.0012 * f.sway + f.phase) * 0.42) / w;
      if (f.y > 1.02) {
        f.y = -0.03;
        f.x = Math.random();
      }
      if (f.x > 1.02) f.x = -0.02;
      if (f.x < -0.02) f.x = 1.02;

      const px = f.x * w;
      const py = f.y * h;
      const fade = py > h - 65 ? Math.max(0.15, (h - py) / 65) : 1;

      const g = ctx.createRadialGradient(px, py, 0, px, py, f.r * 1.6);
      g.addColorStop(0, `rgba(255, 255, 255, ${f.alpha * fade})`);
      g.addColorStop(0.6, `rgba(224, 242, 254, ${f.alpha * 0.7 * fade})`);
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, f.r * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* Snowbank Drift at the Bottom of the Page */
function initBottomSnow() {
  const canvas = $('#snow-bank-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w = 0;
  let h = 68;
  let sparkles = [];

  function buildSparkles() {
    const count = Math.max(24, Math.floor(w / 38));
    sparkles = Array.from({ length: count }, (_, i) => ({
      x: ((i + 0.3 + Math.random() * 0.5) / count) * w,
      y: h - 10 - (i * 7 % 18),
      r: 1.3 + (i % 3) * 0.7,
      phase: i * 0.9
    }));
  }

  function resize() {
    w = canvas.clientWidth || window.innerWidth;
    h = canvas.clientHeight || 68;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildSparkles();
  }

  resize();
  window.addEventListener('resize', resize);

  function drawDrift(baseY, amp, freq, phase, fill, strokeColor) {
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 20) {
      const y = h - baseY + Math.sin(x * freq + phase) * amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  function frame(t) {
    ctx.clearRect(0, 0, w, h);

    // Layered soft snowdrifts along the bottom edge
    drawDrift(34, 8, 0.0055, 0.5, 'rgba(224, 242, 254, 0.85)');
    drawDrift(25, 6, 0.0075, 2.2, 'rgba(241, 248, 255, 0.94)', 'rgba(186, 230, 253, 0.55)');
    drawDrift(16, 4.5, 0.009, 4.0, '#ffffff', 'rgba(224, 242, 254, 0.75)');

    // Subtle icy snow glints on the snowbank
    for (const sp of sparkles) {
      const tw = reduced ? 0.65 : 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.003 + sp.phase));
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(186, 230, 253, ${tw})`;
      ctx.fill();
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

/* Interactive Winter Sports Playground Canvas */
function playground(c) {
  const ctx = c.getContext('2d');
  let w, h, drag = null, last, raf, score = 0, netPulse = 0;
  const motionSpeed = blindSpeed();
  function blindSpeed() { return c.closest('.blind-hero') ? 0.75 : 1; }
  const blind = c.closest('.blind-hero');
  const hoop = () => { const x = w * (blind ? 0.135 : 0.22), y = h * 0.39; return {x, y, half: Math.min(76, w * (blind ? 0.105 : 0.17))}; };
  const objects = [
    { kind: 'football', u: 0.23, v: 0.65, r: 42 },
    { kind: 'basketball', u: 0.67, v: 0.55, r: 48 },
    { kind: 'racket', u: 0.48, v: 0.38, r: 55 },
    { kind: 'shuttle', u: 0.83, v: 0.30, r: 25 },
    { kind: 'tennis', u: 0.39, v: 0.77, r: 23 }
  ];
  const miniSnow = Array.from({ length: 24 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.4 + Math.random() * 2.2,
    s: 0.4 + Math.random() * 0.8
  }));

  function resize() {
    w = c.clientWidth;
    h = c.clientHeight;
    let d = Math.min(devicePixelRatio, 2);
    c.width = w * d;
    c.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    for (let o of objects) {
      o.x = (blind ? 0.70 + o.u * 0.26 : 0.48 + o.u * 0.48) * w;
      o.y = o.v * h;
      o.vx = 0;
      o.vy = 0;
      o.angle = 0;
      o.size = o.r * Math.min(1, w / (blind ? 850 : 460));
      o.x = Math.min(w - o.size, o.x);
      o.scored = false;
      o.netPass = null;
    }
  }
  resize();
  let ro = new ResizeObserver(resize);
  ro.observe(c);

  function ellipse(x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function line(points, color, width) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function draw(o) {
    let r = o.size;
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(o.angle);
    if (o.kind === 'racket') {
      ctx.rotate(-0.55);
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = r * 0.15;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.35, r * 0.55, r * 0.8, 0, 0, 7);
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.35, r * 0.48, r * 0.72, 0, 0, 7);
      ctx.clip();
      for (let i = -r; i < r; i += r * 0.16) {
        line([[i, -r * 1.2], [i, r]], '#c7d2fe', 1.5);
        line([[-r, i], [r, i]], '#c7d2fe', 1.5);
      }
      ctx.restore();
      line([[0, r * 0.43], [0, r * 1.15]], '#475569', r * 0.12);
      line([[0, r * 0.83], [0, r * 1.35]], '#ff5a45', r * 0.23);
    } else if (o.kind === 'shuttle') {
      ctx.rotate(0.35);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, r * 0.5);
      ctx.lineTo(-r, -r);
      ctx.quadraticCurveTo(0, -r * 1.3, r, -r);
      ctx.lineTo(r * 0.35, r * 0.5);
      ctx.fill();
      for (let i = -0.8; i <= 0.8; i += 0.4) line([[i * r, -r], [i * r * 0.35, r * 0.5]], '#0284c7', 2);
      ellipse(0, r * 0.53, r * 0.39, r * 0.35, '#ffd23f');
    } else {
      let g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r);
      let cs = o.kind === 'basketball' ? ['#ffcf70', '#ff5a33'] : o.kind === 'tennis' ? ['#fcff9c', '#84cc16'] : ['#ffffff', '#cbd5e1'];
      g.addColorStop(0, cs[0]);
      g.addColorStop(1, cs[1]);
      ellipse(0, 0, r, r, g);
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, 7);
      ctx.clip();
      if (o.kind === 'football') {
        for (let i = 0; i < 6; i++) {
          let a = (i * Math.PI * 2) / 5,
            x = i === 5 ? 0 : Math.cos(a) * r * 0.9,
            y = i === 5 ? 0 : Math.sin(a) * r * 0.9;
          ctx.beginPath();
          for (let j = 0; j < 5; j++) {
            let b = (j * Math.PI * 2) / 5;
            ctx.lineTo(x + Math.cos(b) * r * 0.34, y + Math.sin(b) * r * 0.34);
          }
          ctx.fillStyle = '#1e293b';
          ctx.fill();
        }
      } else {
        let color = o.kind === 'tennis' ? '#fffde5' : '#7d3928';
        if (o.kind === 'basketball') {
          line([[-r, 0], [r, 0]], color, 2.5);
          line([[0, -r], [0, r]], color, 2.5);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        for (let k of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(k * r, 0, r * 0.55, r, 0, 0, 7);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawHoop(ground) {
    const {x,y,half:a} = hoop();
    const post = x-a-12, top = y-70;
    line([[post,ground],[post,top]], '#94a3b8', 8);
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x-a-18,top-12,a*1.65,76,9); ctx.fill(); ctx.stroke();
    ctx.strokeStyle='#ff5a45'; ctx.lineWidth=2; ctx.strokeRect(x-a+3,y-35,a*.85,28);
    const depth = 43 + netPulse*8;
    for(let i=0;i<=8;i++) {
      const f=i/8;
      line([[x-a+2*a*f,y],[x-a*.55+1.1*a*f, y+depth]], '#94a3b8', 1.4);
      if(i<8) line([[x-a+2*a*f,y],[x-a*.55+1.1*a*(f+.125),y+depth]], '#cbd5e1',1.2);
    }
    for(let j=1;j<=3;j++) { const f=j/3, b=a*(1-.45*f); line([[x-b,y+depth*f],[x+b,y+depth*f]], '#cbd5e1',1.3); }
    ctx.beginPath(); ctx.ellipse(x,y,a,7,0,0,Math.PI*2); ctx.strokeStyle='#ff5a45'; ctx.lineWidth=5; ctx.stroke();
    ctx.fillStyle='#475569'; ctx.font='700 12px Inter, sans-serif'; ctx.textAlign='center'; ctx.fillText('BASKETS  '+score,x,y-94);
    netPulse *= .92;
  }

  function rimCollision(o, px, py) {
    const {x,y,half:a}=hoop(), r=o.size;
    if(o.vy>0 && py<y && o.y>=y && Math.abs(o.x-x)<a-r*.75 && !o.scored) {
      score++; o.scored=true; netPulse=1;
      o.netPass = { start: null, x: o.x, y: o.y, vx: o.vx, vy: o.vy };
      return;
    }
    for(const edge of [x-a,x+a]) {
      const dx=o.x-edge, dy=o.y-y, d=Math.hypot(dx,dy), limit=r+3;
      if(d<limit && d>0.001) {
        const nx=dx/d, ny=dy/d, dot=o.vx*nx+o.vy*ny;
        o.x=edge+nx*limit; o.y=y+ny*limit;
        if(dot<0) {o.vx-=1.72*dot*nx; o.vy-=1.72*dot*ny;}
      }
    }
    // The backboard is a vertical collision surface in this side-view game.
    const board=x-a-12;
    if(o.y>y-82 && o.y<y-8 && px-r>=board && o.x-r<board && o.vx<0) {o.x=board+r; o.vx=Math.abs(o.vx)*.75;}
  }

  let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function frame(t) {
    if (!c.isConnected) {
      ro.disconnect();
      return;
    }
    ctx.clearRect(0, 0, w, h);

    if (!reduced) {
      for (const s of miniSnow) {
        s.y += (0.45 * s.s) / h;
        s.x += Math.sin(t * 0.0014 + s.r * 5) * 0.0005;
        if (s.y > 0.88) {
          s.y = -0.04;
          s.x = Math.random();
        }
        ellipse(s.x * w, s.y * h, s.r, s.r, 'rgba(255,255,255,0.9)');
      }
    }

    // Soft winter snowbank ground inside playground
    let ground = h * 0.86;
    ellipse(w * 0.5, ground + 4, w * 0.46, h * 0.095, '#dbeafe');
    ellipse(w * 0.5, ground, w * 0.42, h * 0.075, '#f8fafc');

    drawHoop(ground);
    for (let o of objects) {
      let r = o.size;
      if (o !== drag && o.netPass) {
        const pass = o.netPass;
        if (pass.start === null) pass.start = t;
        const f = Math.min(1, (t - pass.start) / 650);
        const target = hoop();
        o.x = pass.x + (target.x - pass.x) * f;
        o.y = pass.y + (Math.min(target.y + 43 + r, ground - r) - pass.y) * f;
        o.angle += pass.vx * 0.002;
        netPulse = Math.max(netPulse, 0.45 * Math.sin(Math.PI * f));
        if (f === 1) {
          o.netPass = null;
          o.vx = pass.vx * 0.65;
          o.vy = Math.max(3, pass.vy * 0.65);
        }
      } else if (o !== drag) {
        const px=o.x, py=o.y;
        o.vy += 0.23 * motionSpeed;
        o.x += o.vx * motionSpeed;
        o.y += o.vy * motionSpeed;
        o.angle += o.vx * 0.012 * motionSpeed;
        rimCollision(o,px,py);
        if (o.y > ground - r) {
          o.y = ground - r;
          o.scored = false;
          o.vy *= -0.66;
          o.vx *= 0.94;
          if (Math.abs(o.vy) < 0.6) o.vy = 0;
        }
        if (o.x < r || o.x > w - r) {
          o.x = Math.max(r, Math.min(w - r, o.x));
          o.vx *= -0.75;
        }
        if (o.y < r) {
          o.y = r;
          o.vy = Math.abs(o.vy);
        }
      }
      ellipse(o.x, ground + 3, r * 0.75, 4, 'rgba(15, 23, 42, 0.12)');
      draw(o);
    }

    if (!reduced) {
      let x = w * 0.5 + Math.sin(t / 1300) * w * 0.32,
        y = h * 0.18 + Math.cos(t / 800) * 18;
      ellipse(x - 5, y, 7, 4, '#6366f1');
      ellipse(x + 5, y, 7, 4, '#38bdf8');
    }

    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  function pos(e) {
    let b = c.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  }

  c.addEventListener('pointerdown', e => {
    let p = pos(e);
    drag = [...objects].reverse().find(o => Math.hypot(o.x - p.x, o.y - p.y) < o.size + 15);
    if (drag) {
      c.style.touchAction = 'none';
      c.setPointerCapture(e.pointerId);
      last = {...p, t: performance.now()};
      drag.scored = false;
      drag.netPass = null;
      drag.vx = drag.vy = 0;
    }
  });

  c.addEventListener('pointermove', e => {
    if (drag) {
      let p = pos(e);
      const dt=Math.max(8,performance.now()-last.t);
      const clamp=v=>Math.max(-32,Math.min(32,v));
      drag.vx = clamp((p.x - last.x) * 16 / dt);
      drag.vy = clamp((p.y - last.y) * 16 / dt);
      drag.x = p.x;
      drag.y = p.y;
      last = {...p,t:performance.now()};
    }
  });

  function release() {
    if (drag && Math.abs(drag.vx) + Math.abs(drag.vy) < 2) drag.vy = -9;
    drag = null;
    c.style.touchAction = 'none';
  }

  c.addEventListener('pointerup', release);
  c.addEventListener('pointercancel', release);
}

initSnow();
initBottomSnow();
render();
