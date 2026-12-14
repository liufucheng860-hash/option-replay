'use strict';
const Replay = (() => {
  const N=x=>{const t=1/(1+.2316419*Math.abs(x)), y=Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x<0?y:1-y};
  const K=100, r=.035, phi=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
  const scenarios={
    calm:{name:'Quiet path',spots:[100,100.3,100.6,100.8,101,100.8,100.6,100.3,100],vols:Array(9).fill(.30)},
    choppy:{name:'Choppy path',spots:[100,103,97,104,95,102,96,101,100],vols:Array(9).fill(.30)},
    round:{name:'Round trip',spots:[100,99,97,95,94,95,97,99,100],vols:[.30,.32,.36,.41,.43,.37,.31,.27,.24]},
    whipsaw:{name:'Whipsaw',spots:[100,103,97,104,95,102,96,101,100],vols:[.30,.33,.36,.38,.42,.39,.37,.34,.32]},
    gap:{name:'Gap down',spots:[100,100.5,100,100.2,88,89,90,89.5,91],vols:[.30,.29,.29,.28,.49,.45,.41,.43,.39]}
  };
  function put(s,v,d){
    const t=d/365, z=v*Math.sqrt(t), a=(Math.log(s/K)+(r+v*v/2)*t)/z,b=a-z,disc=Math.exp(-r*t);
    return {price:K*disc*N(-b)-s*N(-a),delta:N(a)-1,gamma:phi(a)/(s*z),vega:s*phi(a)*Math.sqrt(t),theta:-s*phi(a)*v/(2*Math.sqrt(t))+r*K*disc*N(-b)};
  }
  function run(key,hedged=false,costBps=0){
    const {spots,vols}=scenarios[key], out=[];
    const c={delta:0,gamma:0,vega:0,theta:0,hedge:0,cost:0,reprice:0};
    let prev;
    for(let i=0;i<spots.length;i++){
      const s=spots[i],v=vols[i],d=20-i,g=put(s,v,d), shares=hedged?-g.delta:0;
      if(prev){
        const ds=s-prev.s;
        c.delta+=prev.g.delta*ds;c.gamma+=.5*prev.g.gamma*ds*ds;c.vega+=prev.g.vega*(v-prev.v);c.theta+=prev.g.theta/365;
        c.hedge+=prev.shares*ds;
        c.reprice+=g.price-prev.g.price;
      }
      c.cost-=Math.abs(shares-(prev?.shares??0))*s*costBps/10000;
      const approx=c.delta+c.gamma+c.vega+c.theta, residual=c.reprice-approx;
      out.push({i,s,v,d,g,shares,...c,approx,residual,net:c.reprice+c.hedge+c.cost,estimated:approx+c.hedge+c.cost});
      prev={s,v,g,shares};
    }
    return out;
  }
  return {put,run,scenarios,K,r};
})();
if(typeof module!=='undefined')module.exports=Replay;
