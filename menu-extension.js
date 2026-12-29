const { items, groups } = BRASITA_MENU;
const $ = id => document.getElementById(id);
const money = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' });
const euros = cents => money.format(cents / 100);
const cart = new Map();
const storageKey = 'brasita-cart-v1';
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(saved)) for (const [key,count] of saved) {
    if (typeof key !== 'string' || !/^\d+(?::\d+)?$/.test(key) || !Number.isInteger(count) || count<1 || count>99) continue;
    const [index,target] = key.split(':').map(Number);
    if (!items[index] || (items[index].extra ? !items[target]?.burger : target !== undefined)) continue;
    cart.set(key,count);
  }
  for (const key of cart.keys()) if (key.includes(':') && !cart.has(key.split(':')[1])) cart.delete(key);
} catch {}
function persistCart(){try{localStorage.setItem(storageKey,JSON.stringify([...cart]));}catch{}}
const imageFor = item => 'catalog-assets/' + item.image + '.webp';
const stageNode = $('stage');
const cache = new Map();
const max = 99;
let current = 0;
let quantity = 1;
let group = items[current].group;
let extraTarget = '';
let imageRevision = 0;

function preload(index) {
  if (cache.has(index)) return cache.get(index);
  const image = new Image();
  image.src = imageFor(items[index]);
  const result = image.decode ? image.decode().then(() => image, () => null) : Promise.resolve(image);
  cache.set(index, result);
  result.then(decoded => { if (!decoded) cache.delete(index); });
  return result;
}

const indexesIn = category => items.flatMap((item, index) => item.group === category ? [index] : []);
const adjacent = (indexes, index, step) => indexes[(indexes.indexOf(index) + step + indexes.length) % indexes.length];
const cartKey = (index, target = '') => target === '' ? String(index) : index + ':' + target;
const cartEntries = () => [...cart].map(([key, count]) => {
  const [index, target] = key.split(':');
  return { key, item: items[Number(index)], count, target };
});

function changeCount(key, next) {
  if (next > 0) cart.set(key, Math.min(next, max));
  else cart.delete(key);
  if (!key.includes(':') && items[Number(key)].burger) {
    for (const line of cartEntries()) {
      if (line.target !== key) continue;
      if (!next) cart.delete(line.key);
      else if (line.item.image === 'troca-beyond' && line.count > next) cart.set(line.key, next);
    }
  }
}

function eligibleBurgers(item) {
  return [...cart.keys()].filter(key => !key.includes(':') && items[Number(key)].burger &&
    (item.image !== 'troca-beyond' || items[Number(key)].image !== 'huerta'));
}

function refreshTarget() {
  const item = items[current];
  $('extraTarget').hidden = !item.extra;
  if (!item.extra) {
    $('add').disabled = false;
    return;
  }
  const eligible = eligibleBurgers(item);
  if (!eligible.includes(extraTarget)) extraTarget = eligible[0] ?? '';
  const select = $('burgerTarget');
  select.replaceChildren();
  if (!eligible.length) {
    const option = new Option('Adiciona um hambúrguer à seleção', '');
    select.append(option);
  } else {
    for (const index of eligible) select.append(new Option(items[Number(index)].name, index));
    select.value = extraTarget;
  }
  select.disabled = !eligible.length;
  const count = cart.get(cartKey(current, extraTarget)) ?? 0;
  const available = item.image === 'troca-beyond' ? (cart.get(extraTarget) ?? 0) - count : max - count;
  $('add').disabled = !eligible.length || available <= 0;
  if (available > 0 && quantity > available) {
    quantity = available;
    $('quantity').textContent = quantity;
  }
}

$('burgerTarget').onchange = event => {
  extraTarget = event.target.value;
  refreshTarget();
};

const categoryButtons = groups.map(category => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = category;
  button.onclick = () => {
    if (category !== group) choose(indexesIn(category)[0]);
  };
  return button;
});
$('menuCategories').append(...categoryButtons);

function renderRail() {
  $('visualMenuTitle').textContent = group;
  $('menuRail').replaceChildren(...indexesIn(group).map(index => {
    const item = items[index];
    const button = document.createElement('button');
    const image = document.createElement('img');
    const name = document.createElement('span');
    const price = document.createElement('span');
    button.type = 'button';
    button.dataset.index = String(index);
    button.setAttribute('aria-label', 'Ver ' + item.name);
    button.onclick = () => {
      choose(index);
      stageNode.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    };
    image.src = imageFor(item);
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    name.className = 'rail-name';
    name.textContent = item.name;
    price.className = 'rail-price';
    price.textContent = euros(item.price);
    button.append(image, name, price);
    return button;
  }));
}

function render(direction = 0) {
  const item = items[current];
  const indexes = indexesIn(group);
  $('word').textContent = item.name;
  $('name').textContent = item.title;
  $('description').textContent = item.description;
  $('description').hidden = !item.description;
  $('ingredients').textContent = item.ingredients;
  $('ingredients').hidden = !item.ingredients;
  $('ingredientsLabel').hidden = !item.ingredients;
  const craft = stageNode.querySelector('.craft');
  craft.textContent = item.craft;
  craft.hidden = !item.craft;
  $('price').textContent = euros(item.price);
  $('counter').textContent = (indexes.indexOf(current) + 1) + ' / ' + indexes.length;
  stageNode.dataset.scale = item.extra || group === 'Bebidas' || group === 'Sobremesas' ? 'compact' : 'hero';
  stageNode.dataset.longTitle = String(item.name.length > 23);
  categoryButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(groups[index] === group)));
  for (const button of $('menuRail').children) button.setAttribute('aria-current', String(Number(button.dataset.index) === current));
  quantity = 1;
  $('quantity').textContent = quantity;
  $('notice').textContent = '';
  refreshTarget();

  const revision = ++imageRevision;
  const photo = $('photo');
  preload(current).then(decoded => {
    if (revision !== imageRevision) return;
    if (!decoded) {
      photo.hidden = true;
      $('notice').textContent = 'Não foi possível carregar a imagem.';
      return;
    }
    photo.hidden = false;
    photo.src = decoded.src;
    photo.alt = item.name;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      photo.animate([{ transform: 'translateX(' + direction * 12 + 'px)' }, { transform: 'translateX(0)' }],
        { duration: 100, easing: 'ease-out' });
    }
    for (const step of [-1, 1]) preload(adjacent(indexes, current, step));
  });
}

function choose(index, direction = index >= current ? 1 : -1) {
  if (index === current) return;
  current = index;
  if (group !== items[current].group) {
    group = items[current].group;
    renderRail();
  }
  render(direction);
  document.dispatchEvent(new CustomEvent('liveon:product-change', { detail: { direction } }));
}

function move(step) {
  choose(adjacent(indexesIn(group), current, step), step);
}

for (const id of ['edgePrev', 'prev']) $(id).onclick = () => move(-1);
for (const id of ['edgeNext', 'next']) $(id).onclick = () => move(1);
$('minus').onclick = () => { $('quantity').textContent = quantity = Math.max(1, quantity - 1); };
$('plus').onclick = () => {
  $('quantity').textContent = quantity = Math.min(max, quantity + 1);
  refreshTarget();
};

function lineName(line) {
  return line.target === undefined ? line.item.name : line.item.name + ' · ' + items[Number(line.target)].name;
}

function update() {
  $('premiumReceipt').hidden = true;
  persistCart();
  const entries = cartEntries();
  const count = entries.reduce((sum, line) => sum + line.count, 0);
  const total = entries.reduce((sum, line) => sum + line.count * line.item.price, 0);
  $('basketCount').textContent = count;
  $('basketCount').dataset.filled = String(count > 0);
  $('basket').setAttribute('aria-label', 'Carrinho, ' + count + ' itens');
  $('lines').replaceChildren();
  for (const line of entries) {
    const row = document.createElement('div');
    const image = document.createElement('img');
    const info = document.createElement('div');
    const name = document.createElement('div');
    const qty = document.createElement('div');
    const price = document.createElement('span');
    row.className = 'cart-row';
    image.src = imageFor(line.item);
    image.alt = '';
    name.className = 'cart-item-name';
    name.textContent = lineName(line);
    qty.className = 'cart-qty';
    for (const increment of [-1, 0, 1]) {
      const control = document.createElement(increment ? 'button' : 'span');
      control.textContent = increment < 0 ? '−' : increment > 0 ? '+' : line.count;
      if (increment) {
        control.setAttribute('aria-label', (increment < 0 ? 'Retirar uma unidade de ' : 'Adicionar uma unidade de ') + lineName(line));
        const limit = line.item.image === 'troca-beyond' ? cart.get(line.target) : max;
        control.disabled = increment > 0 && line.count >= limit;
        control.onclick = () => {
          changeCount(line.key, line.count + increment);
          update();
          ($('whatsappDemo').disabled ? $('keepShopping') : $('whatsappDemo')).focus();
        };
      }
      qty.append(control);
    }
    info.append(name, qty);
    price.className = 'cart-item-price';
    price.textContent = euros(line.count * line.item.price);
    row.append(image, info, price);
    $('lines').append(row);
  }
  if (!count) {
    const empty = document.createElement('p');
    empty.className = 'cart-empty';
    empty.textContent = 'Ainda não escolheste nenhum produto. Explora a ementa e adiciona os teus favoritos.';
    $('lines').append(empty);
  }
  $('total').textContent = euros(total);
  $('whatsappDemo').disabled = !count;
  $('waPreview').hidden = true;
  $('waStatus').textContent = '';
  $('simulateSend').disabled = false;
  refreshTarget();
}

$('add').onclick = () => {
  const item = items[current];
  if (item.extra && !eligibleBurgers(item).includes(extraTarget)) return;
  const key = cartKey(current, item.extra ? extraTarget : '');
  const previous = cart.get(key) ?? 0;
  const limit = item.image === 'troca-beyond' ? cart.get(extraTarget) : max;
  const added = Math.min(quantity, limit - previous);
  if (!added) {
    $('notice').textContent = 'Atingiste o limite deste artigo na seleção.';
    return;
  }
  changeCount(key, previous + added);
  update();
  $('notice').textContent = added + ' × ' + item.name + ' na seleção';
  document.dispatchEvent(new CustomEvent('liveon:cart-add'));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('basketCount').animate([{ scale: 1 }, { scale: 1.22 }, { scale: 1 }], { duration: 180 });
  }
};

$('basket').onclick = () => $('cart').showModal();
$('close').onclick = () => $('cart').close();
let x=null,startY=0,last=performance.now(),acc=0,armed=false;const entered=performance.now();$('stage').addEventListener('pointerdown',e=>{x=e.target.closest('button,a,select,input')?null:e.clientX;startY=e.clientY});$('stage').addEventListener('pointerup',e=>{if(x!==null&&Math.abs(e.clientX-x)>45&&Math.abs(e.clientX-x)>Math.abs(e.clientY-startY)*1.5)move(e.clientX<x?1:-1);x=null});$('stage').addEventListener('wheel',e=>{const now=performance.now();if(now-entered<1200){last=now;return}if(Math.abs(e.deltaX)<Math.abs(e.deltaY)*1.5){last=now;return}e.preventDefault();if(now-last>350){acc=0;armed=true}if(!armed){last=now;return;}if(acc!==Infinity){acc+=e.deltaX;if(Math.abs(acc)>45){move(Math.sign(acc));acc=Infinity}}last=now},{passive:false});addEventListener('keydown',e=>{if(!$('cart').open&&!e.target.closest?.('button,a,select,input')&&e.key==='ArrowRight')move(1);if(!$('cart').open&&!e.target.closest?.('button,a,select,input')&&e.key==='ArrowLeft')move(-1)});$('replay').onclick=()=>{window.top.location.href=new URL('./',location.href).href};$('keepShopping').onclick=()=>$('cart').close();$('backPreview').onclick=()=>{$('waPreview').hidden=true;$('whatsappDemo').focus()};
$('whatsappDemo').onclick = () => {
  const entries = cartEntries();
  if (!entries.length) return;
  const total = entries.reduce((sum, line) => sum + line.count * line.item.price, 0);
  $('waMessage').textContent = [
    'Olá, Brasita! Gostaria de fazer o seguinte pedido:', '',
    ...entries.map(line => line.count + ' × ' + lineName(line) + ' — ' + euros(line.count * line.item.price)),
    '', 'Total estimado: ' + euros(total), 'Podem confirmar a disponibilidade e a recolha?',
  ].join('\n');
  $('waPreview').hidden = false;
  $('waStatus').textContent = '';
  $('simulateSend').disabled = false;
  $('simulateSend').textContent = 'Simular envio ➤';
  $('waPreview').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  $('simulateSend').focus({ preventScroll: true });
};

$('simulateSend').onclick = () => {
  $('waStatus').textContent = '✓ Envio simulado com sucesso. Nenhuma mensagem foi enviada à Brasita.';
  $('simulateSend').textContent = 'Simulação concluída ✓';
  $('simulateSend').disabled = true;
  showPremiumReceipt();
};

renderRail();
render();
update();

let receiptText='';
function showPremiumReceipt(){
 const entries=cartEntries();if(!entries.length)return;
 const total=entries.reduce((s,l)=>s+l.count*l.item.price,0);
 const stamp=new Date().toLocaleString('pt-PT',{timeZone:'Europe/Lisbon'});
 $('receiptMeta').textContent=stamp;
 $('receiptLines').replaceChildren();
 for(const line of entries){const row=document.createElement('div'),name=document.createElement('span'),price=document.createElement('strong');row.className='receipt-line';name.textContent=line.count+' × '+lineName(line);price.textContent=euros(line.count*line.item.price);row.append(name,price);$('receiptLines').append(row);}
 $('receiptTotal').textContent=euros(total);
 receiptText=['BRASITA','Talão demonstrativo',stamp,...entries.map(l=>l.count+' × '+lineName(l)+' — '+euros(l.count*l.item.price)),'Total estimado: '+euros(total),'Não é fatura nem confirmação de pedido.'].join('\n');
 $('premiumReceipt').hidden=false;
 $('premiumReceipt').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 $('saveReceipt').focus({preventScroll:true});
}
$('saveReceipt').onclick=()=>{if(!receiptText)return;const url=URL.createObjectURL(new Blob([receiptText],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='brasita-talao.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('closeReceipt').onclick=()=>{$('premiumReceipt').hidden=true;$('cart').close();};
