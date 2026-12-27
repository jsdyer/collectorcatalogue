import test from 'node:test';
import assert from 'node:assert/strict';
import {bill, packets} from '../web/model.mjs';
import {march} from '../web/march.mjs';
import {compare, duel, makeBook} from '../web/orders.mjs';

const book = makeBook(packets);
test('The dollar buys fewer advertised varieties than 97 cents',()=>{
  const {exact,less,answer} = duel(book,100);
  assert.equal(exact.ways,45);
  assert.deepEqual(exact.ids,[1,6,9,15,16,20]);
  assert.equal(exact.n,421);
  assert.equal(answer,-1);
  assert.deepEqual(less.ids,[13,14,15,16]);
  assert.equal(less.total,97);
  assert.equal(less.n,550);
  assert.deepEqual(bill(march.filter(p=>less.ids.includes(p.id))),{total:185,n:165});
});

test('every exact price uses different packets and accounts for all eligible subsets',()=>{
  let total=0;
  for (const [price,row] of book) {
    assert.ok(row.ids.length>=3);
    assert.equal(new Set(row.ids).size,row.ids.length);
    assert.deepEqual(bill(packets.filter(p=>row.ids.includes(p.id))),{total:price,n:row.n});
    total+=row.ways;
  }
  const n=packets.length;
  assert.equal(total,2**n-1-n-n*(n-1)/2);
});

test('budgets with no order, change left over, ties and an exact win',()=>{
  assert.equal(compare(book,10).best,null);
  assert.equal(compare(book,50).best.total,47);
  assert.equal(compare(book,50).exact,null);
  assert.equal(duel(book,44).answer,0);
  assert.equal(duel(book,70).answer,1);
  assert.equal(compare(book,44).best.total,42);
  const added=makeBook([...packets,{id:23,size:999,cost:1}]);
  assert.equal(added.get(21).n,1050);
});

test('changing the printed offer does not imply a price history for one product',()=>{
  assert.deepEqual(march.map(p=>p.id),packets.map(p=>p.id));
  assert.deepEqual(march.filter((p,i)=>p.cost===packets[i].cost&&p.size===packets[i].size).map(p=>p.id),[22]);
  for(const [set,qty,amount] of [[packets,295,100],[march,85,70]]){
    assert.deepEqual(bill(set.filter(p=>[2,4,14,15].includes(p.id))),{n:qty,total:amount});
  }
});
