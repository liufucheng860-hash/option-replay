const R=require('./engine.js');
const rows=[];
for(const k of Object.keys(R.scenarios)) for(const h of [false,true]){
 const x=R.run(k,h,h?5:0).at(-1);
 rows.push({scenario:k,hedge:h,exact:x.net.toFixed(4),greeks:x.estimated.toFixed(4),residual:x.residual.toFixed(4)});
}
console.table(rows);
