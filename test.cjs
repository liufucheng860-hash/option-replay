const A=require('node:assert/strict'),R=require('./engine.js');
const near=(a,b,t=1e-10)=>A.ok(Math.abs(a-b)<t,`${a} != ${b}`);
near(R.put(100,.3,20).price,2.70355,1e-4);
for(const k of Object.keys(R.scenarios)){
 const base=R.run(k), hedge=R.run(k,true,5);
 A.equal(base.length,9);
 near(base[0].net,0);
 for(let i=0;i<9;i++){
   const x=hedge[i],p=hedge[i-1];
   near(x.reprice,x.g.price-hedge[0].g.price);
   near(x.net,x.delta+x.gamma+x.vega+x.theta+x.residual+x.hedge+x.cost);
   near(x.shares+x.g.delta,0); near(base[i].cost,0);near(base[i].hedge,0);
   near(x.cost,(p?.cost??0)-Math.abs(x.shares-(p?.shares??0))*x.s*.0005);
   near(x.hedge,(p?.hedge??0)+(p?p.shares*(x.s-p.s):0));
 }
}
const a=R.run('round').at(-1), g=R.run('gap').at(-1);
A.equal(a.s,100);A.ok(a.net<0);A.ok(Math.abs(g.residual)>Math.abs(a.residual));
console.log('Valuation, all scenarios, P&L reconciliation and hedge accounting passed.');
const q=R.run('calm',true,5),w=R.run('choppy',true,5);
for(const i of [0,8]){
  near(q[i].s,w[i].s);near(q[i].v,w[i].v);near(q[i].d,w[i].d);near(q[i].g.price,w[i].g.price);
}
A.ok(Math.abs(w[8].net-q[8].net)>1);
near(w[8].net-q[8].net,(w[8].hedge-q[8].hedge)+(w[8].cost-q[8].cost));
console.log('Matched endpoint and path-dependent delta hedge checks passed.');
