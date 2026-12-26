const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const paths = {
  dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3" d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
  heart: '<path d="M20.7 5.4a5.4 5.4 0 0 0-7.8 0l-.9 1-.9-1a5.4 5.4 0 0 0-7.8 0C.4 8.6 2 12.5 4.1 14.6L12 22l7.9-7.4C22 12.5 23.6 8.6 20.7 5.4Z"/>',
  sun: '<circle cx="12" cy="12" r="4.8"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>',
  sort: '<path d="M3 6h11M3 11h8m-8 5h5M17 5v15m-4-4 4 4 4-4"/>',
  grid: '<g fill="currentColor" stroke="none"><rect x="2" y="2" width="8.5" height="8.5" rx="2"/><rect x="13.5" y="2" width="8.5" height="8.5" rx="2"/><rect x="2" y="13.5" width="8.5" height="8.5" rx="2"/><rect x="13.5" y="13.5" width="8.5" height="8.5" rx="2"/></g>',
  list: '<path d="M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1" stroke-width="2.3"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',play:'<path d="m6 3 14 9-14 9Z"/>',
  book:'<path d="M12 6Q5 2 2 5v15q5-3 10 0 5-3 10 0V5q-4-3-10 1v14"/>',
  wok:'<path d="M2 11q1 9 8 9t8-9H2Zm16 0 4-4M6 8l-1-2m5 1V4m4 4 1-2"/>',
  pan:'<ellipse cx="9.5" cy="14" rx="7.5" ry="6"/><path d="m15 10 5-6q2-1 2 2l-5 6M6 14q0-3 4-3"/>',
  pot:'<path d="M4 11v6q0 4 4 4h8q4 0 4-4v-6ZM2 13h2m16 0h2M3 8h18M10 8V5h4v3"/>',
  oven:'<rect x="4" y="3" width="16" height="18" rx="4"/><path d="M4 10h16M12 14v3m-2-3h4M9 6.5h.1m5.9 0h.1"/>',
  salad:'<path d="M2 12h20Q20 21 12 21T2 12Zm2 0Q1 7 8 7q2-8 7 0 7-3 5 5m-9 0L8 7m6 5 2-3"/>',
  rice:'<path d="M2 11h20q-2 8-10 8t-10-8Zm2 0q0-4 4-5 4-6 8 0 4 1 4 5M9 21h6"/>',
  snack:'<path d="M8 14C1 9 9 1 15 3q7 1 6 8-1 7-11 5Zm0 0-3 3q-4-1-3 2 0 1 2 1 0 4 3 2 1-1 0-3l3-3M12 7l1-.5"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">' + paths[name] + '</svg>';
}
$$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
const categories = {'全部':'grid','家常小炒':'wok','香煎':'pan','蒸焖炖煮':'pot','空气炸锅':'oven','凉拌':'salad','主食':'rice','卤味':'pot','小吃':'snack'};
const recommendations = [
  [137, '干辣椒配花椒，鸡丁煎到微焦才够香。', '香辣过瘾'],
  [223, '螺丝椒先干锅煸香，出锅前再撒蒜末。', '鲜香下饭'],
  [309, '泡椒和小米椒炒出香味，再下牛肉快炒。', '香辣下饭'],
  [1, '葱花、蒜末和熟芝麻，调一碗香浓盐葱酱。', '咸鲜入味'],
  [5, '洋葱炒软，撒上孜然和芝麻，趁热吃。', '烧烤风味']
];
const search = $('.search input');
const dialog = $('dialog');
const sort = $('#sort');
const cards = $('#cards');
const siteTitle = document.title;
for (const r of recipes) {
  r.series ??= '鸡胸肉';
  r.number ??= r.id;
  r.serial = String(r.number).padStart(r.series === '鸡胸肉' ? 3 : 2, '0');
}
recipes.sort((a,b) => a.number - b.number);
const byId = new Map(recipes.map(r => [r.id,r]));
const prefixes = {'鸡胸肉':'', '鸡腿':'leg-', '牛肉':'beef-'};
function assetName(id) {
  const r = byId.get(id);
  return prefixes[r.series] + r.serial;
}
function serial(id) {
  const r = byId.get(id);
  return r.series + ' #' + r.serial;
}
const photo = id => 'assets/images/' + assetName(id) + '.jpg';
const escapeText = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let category = '全部';
let series = '全部系列';
let featured = recommendations;
let page = '';
let slide = 0;
let toastTimer;
let saved = new Set();
let results = [];
const storageKey = 'chicken-recipes-favorites';
try { saved = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')); } catch {}

function syncHeart(button, id) {
  button.dataset.save = id;
  const active = saved.has(id);
  button.setAttribute('aria-pressed',active);
  button.setAttribute('aria-label',(active ? '取消收藏' : '收藏') + byId.get(id).title);
  button.innerHTML = icon('heart');
}
function toggleSave(id) {
  const adding = !saved.has(id);
  if (adding) saved.add(id);
  else saved.delete(id);
  let message = adding ? '已加入我的收藏' : '已取消收藏';
  try { localStorage.setItem(storageKey, JSON.stringify([...saved])); }
  catch { message += '（仅本次浏览有效）'; }
  $$('[data-save="' + id + '"]').forEach(button => syncHeart(button, id));
  if (page === 'saved') renderList();
  const toast = $('#toast');
  (dialog.open ? dialog : document.body).append(toast);
  toast.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.textContent = '', 1700);
}
function showSlide(index) {
  slide = (index + featured.length) % featured.length;
  const [id,description,note] = featured[slide];
  const plate = $('.plate');
  plate.src = 'assets/images/plate-' + assetName(id) + '.webp';
  plate.classList.remove('enter');
  requestAnimationFrame(() => requestAnimationFrame(() => plate.classList.add('enter')));
  $('h1').textContent = byId.get(id).title;
  $('h1').classList.toggle('long', byId.get(id).title.length >= 6);
  $('.hero p').textContent = description;
  $('.note span').textContent = note;
  syncHeart($('#heroSave'),id);
  $$('.dots button').forEach((button,i) => button.setAttribute('aria-pressed',slide === i));
}
function selectSeries(value) {
  series = value;
  category = '全部';
  $('.filters').scrollLeft = 0;
  featured = recommendations.filter(([id]) => series === '全部系列' || byId.get(id).series === series);
  $('.dots').replaceChildren(...featured.map(([id],index) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label', '推荐' + byId.get(id).title);
    button.onclick = () => showSlide(index);
    return button;
  }));
  $('.dots').hidden = $('.arrows').hidden = featured.length < 2;
  showSlide(0);
}
for (const button of $$('.series button')) {
  button.onclick = () => {
    selectSeries(button.textContent);
    renderList();
  };
}
$('#next').onclick = () => showSlide(slide + 1);
$('#previous').onclick = () => showSlide(slide - 1);
$('#read').onclick = () => openRecipe(featured[slide][0]);

for (const [title, symbol] of Object.entries(categories)) {
  const button = document.createElement('button');
  button.innerHTML = icon(symbol) + title;
  button.onclick = () => {
    category = title;
    renderList();
    button.scrollIntoView({block:'nearest',inline:'nearest'});
  };
  $('.filters').append(button);
}
function cover(recipe) {
  const ids = recipe.groups ? recipe.groups.slice(0,3).map(group => group[0]) : [recipe.id];
  const images = ids.map(id => '<img loading="lazy" alt="" src="' + photo(id) + '">').join('');
  return '<div class="cover">' + images + '<span class="duration" aria-label="视频时长 ' + recipe.duration + '">' + icon('play') + recipe.duration + '</span></div>';
}
function makeCard(recipe) {
  const {id,title,ingredients,tags,groups,steps} = recipe;
  const card = document.createElement('article');
  card.className = 'card';
  const categoryName = groups ? '合集与点评' : tags[0];
  const info = groups ? groups.length + ' 道相关菜谱' : steps.length + ' 个步骤';
  const summary = groups ? groups.map(g => byId.get(g[0]).title).slice(0,4) : ingredients;
  card.innerHTML = '<a class="open" href="#' + page + '/' + id + '">' + cover(recipe) +
    '<div class="card-text"><div class="card-heading"><h3>' + escapeText(title) + '</h3><span class="number">' + serial(id) + '</span></div>' +
    '<div class="meta"><span>' + categoryName + '</span><span>' + info + '</span></div><p class="ingredients">' + escapeText(summary.join('、')) + '</p></div></a><button class="heart"></button>';
  syncHeart(card.querySelector('button'),id);
  return card;
}
function matches(recipe,query) {
  if (!query) return true;
  const numbered = query.match(/^(鸡胸肉|鸡腿|牛肉)?\s*#?\s*(\d+)(?:\s+(.+))?$/);
  if (numbered) {
    if (numbered[1] && numbered[1] !== recipe.series) return false;
    if (recipe.number !== Number(numbered[2])) return false;
    query = numbered[3] || '';
  }
  const text = [recipe.title,...(recipe.ingredients || []),...(recipe.seasoning || []),...(recipe.tags || []),...(recipe.notes || [])].join(' ').toLowerCase();
  return query.split(/\s+/).every(word => recipe.series === word || text.includes(word) || (word === '番茄' && text.includes('西红柿')) || (word === '西红柿' && text.includes('番茄')));
}
function renderList() {
  const query = search.value.trim().toLowerCase();
  const home = page === 'home';
  const collections = page === 'collections';
  $('.hero').hidden = !home || !!query;
  $('.filters').hidden = collections;
  $$('.series button').forEach(b => {
    b.hidden = collections && b.textContent === '牛肉';
    b.setAttribute('aria-pressed', b.textContent === series);
  });
  $$('.filters button').forEach(b => b.setAttribute('aria-pressed', b.textContent === category));
  $('#heading').textContent = home ? (query ? '搜索结果' : '全部菜谱') : (collections ? '菜谱合集' : '我的收藏');
  results = recipes.filter(r => {
    if (series !== '全部系列' && r.series !== series) return false;
    if (home && r.groups && !query) return false;
    if (collections && !r.groups) return false;
    if (page === 'saved' && !saved.has(r.id)) return false;
    if (category !== '全部' && !r.tags?.includes(category)) return false;
    return matches(r,query);
  });
  if (sort.value === 'reverse') results.reverse();
  if (sort.value === 'length') results.sort((a,b) => a.duration.localeCompare(b.duration));
  if (sort.value === 'name') results.sort((a,b) => a.title.localeCompare(b.title,'zh-CN'));
  $('#count').textContent = '共 ' + results.length + (results.some(r => r.groups) || !home || query ? ' 份' : ' 道');
  cards.replaceChildren(...results.map(makeCard));
  $('.empty').hidden = results.length > 0;
  $('.empty p').textContent = page === 'saved' && !saved.size ? '点菜谱上的爱心，把想做的菜存起来。' : '没找到匹配的菜谱，试试其他食材或做法。';
  $('#random').disabled = !results.length;
}
function checklist(items) {
  return '<div class="checklist">' + items.map(item => '<label><input type="checkbox"><span>' + escapeText(item) + '</span></label>').join('') + '</div>';
}
function renderSteps(recipe) {
  const steps = recipe.steps.map((step,index) => {
    const text = escapeText(step).replace(/(?:\d+(?:[.到]\d+)?|半)(?:分钟|小时|秒|度|克)/g,'<mark>$&</mark>');
    return '<label class="step"><input type="checkbox"><span>' + (index+1) + '</span><span>' + text + '</span></label>';
  });
  return '<h3>食材与配料</h3>' + checklist(recipe.ingredients) + '<h3>调味与腌料</h3>' + checklist(recipe.seasoning) + '<h3>' + (recipe.id === 72 ? '失败复盘' : '制作步骤') + '</h3>' + steps.join('');
}
function renderCollection(recipe) {
  const links = recipe.groups.flat().map(id => '<a href="#' + page + '/' + recipe.id + '/' + id + '"><img alt="" src="' + photo(id) + '">' + serial(id) + ' ' + byId.get(id).title + '</a>');
  return '<h3>相关菜谱</h3><div class="related">' + links.join('') + '</div><h3>内容整理</h3>' + recipe.notes.map(note => '<p>' + escapeText(note) + '</p>').join('');
}
function showRecipe(recipe,parent) {
  const back = parent ? '<button class="back">' + icon('left') + '返回合集</button>' : '';
  $('#detail').innerHTML = cover(recipe) + '<div class="detail-text">' + back + '<button class="heart"></button><h2 id="recipeTitle">' + escapeText(recipe.title) + '</h2>' +
    '<div class="byline">' + serial(recipe.id) + ' · ' + (recipe.groups ? '菜谱合集' : recipe.tags.join(' / ')) +
    '<a href="' + recipe.url + '" target="_blank" rel="noopener noreferrer">' + icon('play') + '原视频 ' + recipe.duration + '</a></div>' +
    (recipe.groups ? renderCollection(recipe) : renderSteps(recipe)) + '</div>';
  syncHeart($('#detail .heart'),recipe.id);
  if (parent) $('.back').onclick = () => location.replace('#' + page + '/' + parent.id);
  if (!dialog.open) dialog.showModal();
  $('.sheet').scrollTop = 0;
  $('.close').focus({preventScroll:true});
  document.title = recipe.title + ' · 家常食堂';
}
function openRecipe(id) { location.hash = page + '/' + id; }
function resetFilters() {
  selectSeries('全部系列');
  search.value = '';
  sort.value = 'id';
}
function route() {
  const [section,first,second] = location.hash.slice(1).split('/');
  const next = ['collections','saved'].includes(section) ? section : 'home';
  if (next !== page) {
    page = next;
    resetFilters();
    $$('nav a').forEach(a => {
      if (a.hash === '#' + page) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    renderList();
    window.scrollTo(0,0);
  }
  const recipe = byId.get(Number(first));
  const child = byId.get(Number(second));
  if (recipe?.groups && child && recipe.groups.flat().includes(child.id)) showRecipe(child,recipe);
  else if (recipe) showRecipe(recipe);
  else {
    dialog.close();
    document.title = siteTitle;
  }
}
function closeRecipe() {
  location.replace('#' + page);
}
$('.close').onclick = closeRecipe;
dialog.oncancel = event => {event.preventDefault(); closeRecipe();};
dialog.onclick = event => {if (event.target === dialog) closeRecipe();};
document.addEventListener('click',event => {
  const button = event.target.closest('[data-save]');
  if (button) toggleSave(Number(button.dataset.save));
});
$('#random').onclick = () => {
  const pool = results.filter(item => !item.groups && item.id !== 72);
  const choices = pool.length ? pool : results.flatMap(item => item.groups ? item.groups.flat().map(id => byId.get(id)) : [item]);
  if (choices.length) openRecipe(choices[Math.floor(Math.random()*choices.length)].id);
};
$$('[data-layout]').forEach(button => button.onclick = () => {
  cards.className = button.dataset.layout;
  $$('[data-layout]').forEach(el => el.setAttribute('aria-pressed',el === button));
});
sort.onchange = renderList;
search.oninput = renderList;
search.onkeydown = event => {if(event.key === 'Enter' && results.length === 1 && !event.isComposing) openRecipe(results[0].id);};
$('#reset').onclick = () => {resetFilters(); location.hash = 'home'; renderList();};
$$('header a').forEach(link => link.onclick = () => {
  if (link.hash === '#' + page) {resetFilters(); renderList(); window.scrollTo(0,0);}
});
window.addEventListener('hashchange',route);
route();
