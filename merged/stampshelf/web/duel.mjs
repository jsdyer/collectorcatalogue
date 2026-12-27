import { bill, packets } from './model.mjs';
import { compare, duel, makeBook, minimum } from './orders.mjs';
import { march } from './march.mjs';

const $ = id => document.getElementById(id);
const price = n => n < 100 ? n + '¢' : '$' + (n/100).toFixed(2);
const node = (tag,text) => Object.assign(document.createElement(tag),{textContent:text});
const rounds = [100,70,44,75,117,129,200];
const book = makeBook(packets);
const deck = rounds.filter(n => duel(book,n));
const title = p => 'No. '+p.id+' · '+p.title;
const members = order => packets.filter(p=>order.ids.includes(p.id));
const jump = id => {
  $(id).focus({preventScroll:true});
  $(id).scrollIntoView({block:'start'});
};

export function quote(cart,budget) {
  const {exact,best} = compare(book,budget);
  $('hint').textContent = !budget ? 'Choose a valid budget.' :
    !best ? 'The cheapest three packets together cost '+price(book.keys().next().value)+'. Try a larger budget or shop freely.' :
    !exact ? 'No order with three or more packets spends exactly '+price(budget)+'. Try to get the most varieties with some change left.' :
    exact.ways.toLocaleString('en-CA')+(exact.ways===1?' combination spends ':' combinations spend ')+price(budget)+' exactly using at least '+minimum+' packets.';
  $('solve').disabled = !best;
  $('solve').textContent = best ? 'Best within '+price(budget) : 'Show best order';
  $('see-cart').textContent = 'Your order ('+cart.length+') ↓';
  const ledger = $('ledger');
  ledger.replaceChildren();
  $('another-month').hidden = !cart.length;
  if (!cart.length) return;
  const later = cart.map(p=>march.find(r=>r.id===p.id));
  if (later.some(p=>!p)) {
    $('then').textContent = 'A packet number is missing from the March list. No comparison available.';
    return;
  }
  const a = bill(cart), b = bill(later);
  $('then').textContent = 'January listed '+a.n+' varieties for '+price(a.total)+'. March listed '+b.n+' for '+price(b.total)+'.';
  for (const [i,p] of later.entries()) {
    const row = node('div','');
    row.append(node('strong',title(cart[i])+' → '+p.title),
      node('span',cart[i].size+' for '+price(cart[i].cost)+' → '+p.size+' for '+price(p.cost)));
    ledger.append(row);
  }
}

export function start({replaceCart, undo, budget}) {
  let round, solved, options;
  const buttons = [$('low'),$('high')];
  const hash = () => '#post='+round+'&view='+(solved?'answer':'play');
  const focus = () => {
    $('ask').focus({preventScroll:true});
    $('duel').scrollIntoView({block:'nearest'});
  };
  const slip = order => {
    const paper = node('div','');
    const use = node('button','Try this '+price(order.total)+' order');
    use.onclick = () => {replaceCart(order.ids,round);jump('your-order');};
    paper.append(node('h3',price(order.total)+' · '+order.n+' listed'));
    for (const p of members(order)) {
      const row = node('div','');
      row.append(node('span',title(p)),node('strong',p.size+' for '+price(p.cost)));
      paper.append(row);
    }
    paper.append(use);
    return paper;
  };
  function render(n, answer, guess, initial=false) {
    round = n;
    solved = answer;
    options = duel(book,round);
    const {less,exact,answer:right} = options;
    $('duel').hidden = false;
    $('deal').value = String(n);
    $('notice').textContent = '';
    $('link').hidden = true;
    $('opened').hidden = $('slips').hidden = !solved;
    $('picks').hidden = solved;
    $('duel').classList.toggle('revealed',solved);
    for(const [i,order] of [less,exact].entries()) {
      const btn = buttons[i];
      const cost = price(order.total);
      btn.querySelector('b').textContent = cost;
      btn.querySelector('.letter span').textContent = order.ids.length+' packets';
      btn.querySelector('.ticker').textContent = solved ? order.n+' listed' : '? varieties';
      btn.querySelector('.ruler i').style.width = (solved?100*order.n/Math.max(less.n,exact.n):0)+'%';
      btn.classList.toggle('winner',solved && (right===0||right===i*2-1));
      btn.setAttribute('aria-label',cost+' order, '+order.ids.length+' packets'+(solved?', '+order.n+' advertised varieties. Compare slips.':''));
      $(i?'pick-high':'pick-low').textContent = cost;
    }
    $('legend').textContent = solved?'Advertised varieties · same scale':'London, Ontario · January 1892';
    if (!solved) {
      $('ask').textContent='Which order lists more varieties?';
      $('verdict').textContent='Each envelope holds the best order we could find at that price. Does spending every cent help?';
    } else {
      const winner=right>0?exact:less, diff=Math.abs(less.n-exact.n);
      $('ask').textContent=(guess===right?'Right! ':'')+(right===0?'A tie at '+exact.n:price(winner.total)+' wins');
      const first = guess===undefined||guess===right?'':('You picked '+(guess===0?'a tie':price(guess>0?exact.total:less.total))+'. ');
      const gap=price(exact.total-less.total);
      $('verdict').textContent=first+(right===0?'Keep '+gap+' and get the same advertised total.':
        'Spend '+gap+(right<0?' less':' more')+' and gain '+diff+' listed '+(diff===1?'variety.':'varieties.'))+
        (exact.ways===1?' The only '+price(exact.total)+' order lists ': ' The best of '+exact.ways.toLocaleString('en-CA')+' orders at exactly '+price(exact.total)+' lists ')+exact.n+'.';
      $('check').textContent='With at least three different packets, these are the best totals for exactly '+price(exact.total)+' and for less. A variety can appear in more than one packet, so your collection could have duplicates.';
      $('sides').replaceChildren(slip(less),slip(exact));
    }
    if(!initial){
      history.replaceState(null,'',hash());
      focus();
    }
  }
  function restore() {
    const p = new URLSearchParams(location.hash.slice(1));
    const val=Number(p.get('post'));
    const valid = deck.includes(val);
    render(valid?val:deck[0],valid&&p.get('view')==='answer',undefined,true);
    if (p.has('post')&&!valid) $('notice').textContent='That round is unavailable. Try the first one.';
  }
  if(!deck.length)return;
  $('deal').replaceChildren(...deck.map((n,i)=>new Option((i+1)+' · '+price(n)+' budget',n)));
  $('deal').onchange = e=>render(Number(e.target.value),false);
  for(const [i,key] of ['low','tie','high'].entries()){
    $('pick-'+key).onclick = ()=>render(round,true,i-1);
    if (i!==1) $(key).onclick=()=>solved?jump('slip-heading'):render(round,true,i-1);
  }
  $('try').onclick = ()=>{
    $('budget').value = (round/100).toFixed(2);
    $('budget').dispatchEvent(new Event('input'));
    jump('workbench');
  };
  $('edit').onclick = ()=>jump('workbench');
  $('to-game').onclick = $('return').onclick = focus;
  $('solve').onclick = ()=>{
    const row=compare(book,budget()).best;
    if(row){replaceCart(row.ids,budget()); jump('your-order');}
  };
  $('undo').onclick = ()=>{undo();jump('workbench');};
  $('see-cart').onclick = ()=>jump('your-order');
  $('receipts').onclick = ()=>jump('slip-heading');
  $('next').onclick = ()=>render(deck[(deck.indexOf(round)+1)%deck.length],false);
  $('copy').onclick = async ()=>{
    const url=new URL(hash(),location.href).href;
    try{
      await navigator.clipboard.writeText(url);
      $('notice').textContent=(solved?'Answer':'Round')+' link copied.';
    } catch {
      $('link').hidden=false;
      $('link').value=url;
      $('link').select();
    }
  };
  restore();
  window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#post='))restore()});
}
