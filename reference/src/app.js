const $ = selector => document.querySelector(selector);
const gallery = $('#gallery'), field = $('#width'), viewer = $('#viewer');
const themes = [
  ['全部邮品','全部','grid'], ['飞禽走兽','动物','animal'],
  ['草木花果','植物','leaf'], ['山川地标','风景','mountain'], ['交通探索','交通','plane']
];
const state = { theme:0, favorites:false, saved:new Set(), sort:'id', selected:null };
const schema = {min:720, max:976, gap:16, columns:4};
let start, records, icons;
const icon = key => `<svg class="glyph-${key}" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" stroke-width="1.8" fill="none" d="${icons[key]}"/></svg>`;
const label = (el, value) => el.setAttribute('aria-pressed', String(value));
const escapeText = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const display = v => String(Math.round((v+1e-10)*100)/100);
const load = async file => {
  const response = await fetch(file);
  if (!response.ok) throw Error(file);
  return response.json();
};

function validate(value, fromInput = false) {
  if (value == null || value === '') return '字段 x 不能为空';
  if ((fromInput ? typeof value !== 'string' : typeof value !== 'number') ||
      !/^\d+(?:\.\d{1,3})?$/.test(String(value)) || !Number.isFinite(Number(value))) {
    return '字段 x 请输入数字，最多三位小数';
  }
  if (+value < schema.min || +value > schema.max) return '字段 x 须在 720 到 976 之间';
  return '';
}
function feedback(message) {
  $('#error').hidden = !message;
  $('#error').textContent = message;
  field.setAttribute('aria-invalid', String(!!message));
}
function describeLayout() {
  const style = getComputedStyle(gallery);
  const columns = style.gridTemplateColumns.split(' ').length;
  const width = (gallery.getBoundingClientRect().width - (columns - 1)*parseFloat(style.columnGap))/columns;
  const tag = columns === 2 ? '双列' : columns+' 列';
  $('#compact').textContent = `宽屏预设 · 当前${tag}，每卡 ${display(width)} px`;
}
// A commit updates geometry and the unrounded output in the same task. No delayed writes.
function commit(x) {
  state.x = x;
  const raw = (state.x - (schema.columns-1)*schema.gap) / schema.columns;
  document.documentElement.style.setProperty('--x', state.x + 'px');
  const result = $('#reading');
  result.dataset.raw = String(raw);
  result.value = display(raw);
  result.classList.toggle('long', result.value.length > 4);
  field.value = String(state.x);
  feedback('');
  describeLayout();
}
function rows() {
  const list = records.filter(r => (!state.theme || r.category === themes[state.theme][0]) &&
    (!state.favorites || state.saved.has(r.id)));
  if (state.sort !== 'id') list.sort((a,b) => (a.year-b.year) * (state.sort === 'asc' ? 1 : -1));
  return list;
}
function print(r, large=false) {
  return `<img class="print" alt="${escapeText(r.name)}" src="art/${r.id}.svg" style="--angle:${large ? 0 : r.tilt}deg">`+
    (r.used ? '<img class="seal" alt="已盖戳" src="art/cancel.svg">' : '');
}
function favoriteLabel(r) {
  return (state.saved.has(r.id) ? '取消收藏' : '收藏') + r.name;
}
function render() {
  const list = rows();
  $('#summary h1').textContent = state.favorites ? '我的收藏' : themes[state.theme][0];
  $('#total').textContent = '共 ' + list.length + ' 枚';
  $('#favorites b').textContent = state.saved.size;
  label($('#favorites'), state.favorites);
  $('#sort span').textContent = $('select').selectedOptions[0].textContent;
  [...$('#categories').children].forEach((el,index) => {
    label(el, state.theme === index);
    const count = records.filter(r => (!index || r.category === themes[index][0]) &&
      (!state.favorites || state.saved.has(r.id))).length;
    el.querySelector('b').textContent = String(count);
  });
  if (!list.length) {
    gallery.innerHTML = `<div class="empty">${icon('heart')}<h2>暂无收藏</h2><p>点邮品旁的爱心，将喜欢的邮品加入收藏。</p><button>返回全部邮品</button></div>`;
    return;
  }
  const active = document.activeElement;
  const focus = active.closest('.card')?.dataset.id;
  gallery.innerHTML = list.map(r => {
    const selected = state.selected === r.id;
    return `<article class="card" data-id="${r.id}">
      <button class="open" aria-pressed="${selected}" aria-label="查看${escapeText(r.name)}">
        <span class="mat">${print(r)}${selected ? '<span class="tag">已选中</span>' : ''}</span>
        <span class="caption"><strong>${escapeText(r.name)}</strong><small>${r.year}  ·  No. ${r.id}</small></span>
      </button>
      <button class="love" aria-label="${escapeText(favoriteLabel(r))}" aria-pressed="${state.saved.has(r.id)}">${icon('heart')}</button>
    </article>`;
  }).join('');
  if (focus) $(`[data-id="${focus}"] .${active.className}`)?.focus({preventScroll:true});
}
function save(id) {
  if (state.saved.has(id)) state.saved.delete(id);
  else state.saved.add(id);
  render();
}
function detail(id) {
  const list = rows(), index = list.findIndex(r => r.id === id);
  if (index < 0) return viewer.close();
  const r = list[index];
  state.selected = id;
  $('.enlarge').innerHTML = print(r,true);
  $('#series').textContent = r.series;
  $('#detail-name').textContent = r.name;
  $('#description').textContent = r.caption;
  $('dl').innerHTML = [['档号','No. '+id],['年份',r.year],['面值',r.value+' P'],['主题',r.category]]
    .map(([key,value]) => `<dt>${key}</dt><dd>${escapeText(value)}</dd>`).join('');
  $('#position').textContent = (index+1)+' / '+list.length;
  $('#previous').disabled = $('#next').disabled = list.length < 2;
  $('#save').innerHTML = icon('heart') + (state.saved.has(id) ? '已收藏' : '收藏');
  label($('#save'),state.saved.has(id));
  if (!viewer.open) viewer.showModal();
}
function turn(step) {
  const list = rows(), i = list.findIndex(r => r.id === state.selected);
  detail(list[(i+step+list.length)%list.length].id);
}
function bind() {
  $('form').onsubmit = e => {
    e.preventDefault();
    const message = validate(field.value,true);
    if (message) {feedback(message);field.focus();return}
    commit(Number(field.value));
  };
  $('#reset').onclick = () => {
    state.theme = 0;
    state.favorites = false;
    state.sort = $('select').value = 'id';
    state.selected = null;
    commit(start);
    render();
  };
  $('#categories').innerHTML = themes.map(([name,short,key],i) =>
    `<button aria-label="${name}" data-index="${i}">${icon(key)}<span>${name}</span><em>${short}</em><b></b></button>`
  ).join('');
  $('#categories').onclick = e => {
    const button = e.target.closest('button');
    if (!button) return;
    state.theme = Number(button.dataset.index);
    state.selected = null;
    render();
  };
  $('#favorites').onclick = () => {
    state.favorites = !state.favorites;
    state.theme = 0;
    state.selected = null;
    render();
  };
  $('select').onchange = e => {state.sort=e.target.value;render()};
  gallery.onclick = e => {
    const card=e.target.closest('.card');
    if (!card) {if(e.target.closest('.empty button')) $('#favorites').click();return}
    if (e.target.closest('.love')) save(card.dataset.id);
    else detail(card.dataset.id);
  };
  $('#previous').onclick = () => turn(-1);
  $('#next').onclick = () => turn(1);
  $('#save').onclick = () => {
    const id = state.selected;
    save(id);
    if (state.favorites && !state.saved.has(id)) {
      state.selected=null;
      viewer.close();
    } else detail(id);
  };
  $('#help').onclick = () => $('#guide').showModal();
  viewer.onkeydown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();turn(e.key === 'ArrowLeft' ? -1 : 1);
    }
  };
  viewer.onclose = () => {
    render();
    if (state.selected) $(`[data-id="${state.selected}"] .open`)?.focus({preventScroll:true});
  };
  document.querySelectorAll('dialog').forEach(d => {
    d.querySelector('.close').onclick = () => d.close();
    d.onclick = e => {if(e.target === d && !d.matches(':hover')) d.close()};
  });
  new ResizeObserver(describeLayout).observe(gallery);
}
try {
  const [config, catalog, shapes] = await Promise.all([load('case.json'),load('catalog.json'),load('art/icons.json')]);
  if (!Array.isArray(catalog) || !catalog.every(r => /^\d{3}$/.test(r.id) && Number.isFinite(r.tilt) && Number.isInteger(r.year))) throw Error('catalog.json');
  records=catalog; icons=shapes;
  document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
  const error = validate(config?.x);
  start = error ? 880 : config.x;
  bind();render();commit(start);
  if (error) feedback(error+'，已使用默认值');
  document.body.dataset.ready='true';
} catch {
  $('main').hidden = true;
  $('main').style.display = 'none';
  $('#fatal').hidden = false;
  $('#fatal').textContent='邮品数据加载失败，请检查 case.json、catalog.json 和本地服务。';
}
