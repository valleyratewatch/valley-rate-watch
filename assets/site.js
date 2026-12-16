(function(){
  function $(i){return document.getElementById(i)}
  function money(n){return "$"+Math.round(n).toLocaleString("en-US")}
  function num(el){var v=parseFloat(el.value);return isFinite(v)&&v>0?v:0}
  function pmt(L,rate,n){var r=rate/100/12;if(L<=0)return 0;return r===0?L/n:L*r/(1-Math.pow(1+r,-n))}
  function dur(m){var y=Math.floor(m/12),mo=m%12;return (y?y+" yr ":"")+(mo||!y?mo+" mo":"")}
  var calc=null;
  var MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function sdl(s,l){var p=s.split("-"),m=MON[parseInt(p[1],10)-1];return l?m+" ’"+p[0].slice(2):m+" "+parseInt(p[2],10)}
  /* Time-range buttons above a chart: defs=[{k,t}], def=default key, draw(k) renders */
  function rangeBar(id,defs,def,draw){
    var host=$(id),pv=host.previousElementSibling,bar=(pv&&pv.getAttribute&&pv.getAttribute("data-for")===id)?pv:null;
    if(!bar){
      bar=document.createElement("div");
      bar.className="seg rng";bar.setAttribute("data-for",id);bar.setAttribute("role","group");bar.setAttribute("aria-label","Chart time range");
      defs.forEach(function(d){var b=document.createElement("button");b.type="button";b.textContent=d.t;b.setAttribute("data-k",d.k);b.setAttribute("aria-pressed",d.k===def?"true":"false");bar.appendChild(b)});
      host.parentNode.insertBefore(bar,host);
    }
    bar.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;Array.prototype.forEach.call(bar.querySelectorAll("button"),function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});draw(b.getAttribute("data-k"))});
    draw(def);
  }
  var chart=function(id,labels,vals,fmt,desc,o){
    o=o||{};var W=640,H=210,l=58,r=16,t=16,b=30,n=vals.length,mn_=Math.min.apply(null,vals),mx=Math.max.apply(null,vals),pad=(mx-mn_)*.12||1,lo=mn_-pad,hi=mx+pad;
    var X=function(i){return l+i*(W-l-r)/(n-1)},Y=function(v){return t+(hi-v)/(hi-lo)*(H-t-b)};
    var pts=vals.map(function(v,i){return X(i).toFixed(1)+","+Y(v).toFixed(1)}),g="";
    [lo+pad*.3,(lo+hi)/2,hi-pad*.3].forEach(function(v){g+="<line x1='"+l+"' x2='"+(W-r)+"' y1='"+Y(v).toFixed(1)+"' y2='"+Y(v).toFixed(1)+"' stroke='var(--line)'/><text x='"+(l-6)+"' y='"+(Y(v)+4).toFixed(1)+"' text-anchor='end'>"+fmt(v)+"</text>"});
    var step=o.step||(n>8?6:1),xl="";
    for(var i=0;i<n;i+=step)xl+="<text x='"+X(i).toFixed(1)+"' y='"+(H-8)+"' text-anchor='"+(i===0?"start":"middle")+"'>"+labels[i]+"</text>";
    var last=n-1,po=o.prior!==undefined?o.prior:(n>12?12:0),prior=(po>0&&last-po>=0)?"<circle cx='"+X(last-po).toFixed(1)+"' cy='"+Y(vals[last-po]).toFixed(1)+"' r='4' fill='var(--panel)' stroke='var(--muted)' stroke-width='2'/>":"";
    $(id).innerHTML="<svg viewBox='0 0 "+W+" "+H+"' role='img' aria-label='"+desc+"'>"+g+xl+"<polygon points='"+X(0).toFixed(1)+","+(H-b)+" "+pts.join(" ")+" "+X(last).toFixed(1)+","+(H-b)+"' fill='var(--accent)' opacity='.1'/><polyline points='"+pts.join(" ")+"' fill='none' stroke='var(--accent)' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round'/>"+prior+"<circle cx='"+X(last).toFixed(1)+"' cy='"+Y(vals[last]).toFixed(1)+"' r='5' fill='var(--sun)' stroke='var(--accent)' stroke-width='2'/></svg>";
  };
  function amort(L,rate,base,extra){
    var r=rate/100/12,bal=L,m=0,tot=0;
    while(bal>0.005&&m<1200){var i=bal*r,pr=base-i+extra;if(pr<=0)break;if(pr>bal)pr=bal;bal-=pr;tot+=i;m++}
    return {months:m,interest:tot};
  }
  var BWNOTE=" Some servicers hold a biweekly payment until a full payment is in, and some charge a fee for a biweekly program. Making one extra monthly payment a year yourself has the same effect. This is an estimate.";

  /* Old links like valleyratewatch.com/#payoff still work */
  if(location.pathname==="/"||location.pathname==="/index.html"){
    var old={"payoff":"/pay-off-mortgage-early/","guides":"/guides/","issues":"/newsletter/","issue-1":"/newsletter/","issue-2":"/newsletter/","issue-3":"/newsletter/"};
    var oh=location.hash.replace("#","");
    if(old[oh]){location.replace(old[oh]);return}
  }

  /* Payment calculator */
  if($("price")){
    var ids=["price","down","rate","term","tax","ins","hoa","pmi","sched"],el={};
    ids.forEach(function(i){el[i]=$(i)});
    calc=function(){
      var price=num(el.price),down=Math.min(num(el.down),100),rate=num(el.rate),years=parseInt(el.term.value,10)||30;
      var loan=price*(1-down/100),n=years*12,pi=pmt(loan,rate,n),extra=num(el.tax)+num(el.ins)+(el.hoa?num(el.hoa):0)+(el.pmi?loan*Math.min(num(el.pmi),5)/100/12:0);
      var bw=el.sched&&el.sched.value==="b",f=bw?0.5:1;
      if($("tot-label"))$("tot-label").textContent=bw?"Estimated payment every two weeks":"Estimated monthly payment";
      $("total").textContent=money((pi+extra)*f);$("pi").textContent=money(pi*f);$("extra").textContent=money(extra*f);$("loan").textContent=money(loan);
      var h="";
      [-1,-0.5,0.5,1].forEach(function(d){
        var r2=Math.max(rate+d,0),p2=pmt(loan,r2,n),diff=(p2-pi)*f,cls=diff>0?"up":"down",sign=diff>0?"+":"−";
        h+="<div><span>"+r2.toFixed(3).replace(/0+$/,"").replace(/\.$/,"")+"%</span><b>"+money(p2*f)+" <span class='"+cls+"'>("+sign+money(Math.abs(diff))+")</span></b></div>";
      });
      $("whatif").innerHTML=h;
      var bn=$("bw-note");
      if(bn){
        if(bw&&loan>0&&pi>0){
          var a=amort(loan,rate,pi,0),b=amort(loan,rate,pi,pi/12);
          bn.hidden=false;
          bn.textContent="Paying half of the monthly payment every two weeks makes 26 half-payments a year, which equals 13 full payments. On these numbers the loan would be paid off about "+dur(Math.max(a.months-b.months,0))+" sooner and save about "+money(Math.max(a.interest-b.interest,0))+" in interest, compared with monthly payments. The price shown is principal and interest, taxes and insurance split in half."+BWNOTE;
        }else bn.hidden=true;
      }
    };
    if(typeof RATES!=="undefined"&&el.rate){var dsr=RATES.y30.series;el.rate.value=dsr[dsr.length-1][1].toFixed(2)}
    try{
      var q=new URLSearchParams(location.search),qr=parseFloat(q.get("rate")),qt=q.get("term");
      if(isFinite(qr)&&qr>0&&qr<30)el.rate.value=qr.toFixed(2);
      if(qt==="15"||qt==="20"||qt==="30")el.term.value=qt;
    }catch(e){}
    ids.forEach(function(i){if(el[i]){el[i].addEventListener("input",calc);el[i].addEventListener("change",calc)}});
    calc();
  }

  /* Payoff and amortization */
  if($("p-loan")){
    var pi_=["p-loan","p-rate","p-term","p-extra","p-lump","p-view","p-sched"],pe={};
    pi_.forEach(function(i){pe[i]=$(i)});
    var schedule=function(L,rate,base,extra,lump){
      var r=rate/100/12,bal=Math.max(L-lump,0),rows=[],tot=0,m=0;
      while(bal>0.005&&m<1200){
        var i=bal*r,p=base-i+extra;
        if(p<=0)break;
        if(p>bal)p=bal;
        bal-=p;tot+=i;m++;rows.push({m:m,i:i,p:p,b:Math.max(bal,0)});
      }
      return {rows:rows,interest:tot,months:m};
    };
    var drawChart=function(L,std,acc){
      var W=600,H=240,l=52,r=12,t=12,b=28,mx=Math.max(std.months,acc.months,12),pw=W-l-r,ph=H-t-b;
      function X(m){return l+pw*m/mx}function Y(v){return t+ph*(1-(L>0?v/L:0))}
      function line(s,color,dash){
        var d="M"+X(0).toFixed(1)+" "+Y(L).toFixed(1);
        s.rows.forEach(function(x){d+=" L"+X(x.m).toFixed(1)+" "+Y(x.b).toFixed(1)});
        return "<path d='"+d+"' fill='none' stroke='"+color+"' stroke-width='3' stroke-linejoin='round'"+(dash?" stroke-dasharray='"+dash+"'":"")+"/>";
      }
      var g="";
      for(var k=0;k<=4;k++){var v=L*k/4,yy=Y(v);g+="<line x1='"+l+"' x2='"+(W-r)+"' y1='"+yy+"' y2='"+yy+"' stroke='var(--line)'/><text x='"+(l-6)+"' y='"+(yy+4)+"' text-anchor='end'>"+(L>=1e6?"$"+(v/1e6).toFixed(1)+"M":"$"+Math.round(v/1000)+"k")+"</text>"}
      var step=Math.max(1,Math.ceil(mx/12/6));
      for(var yr=0;yr<=mx/12;yr+=step){g+="<text x='"+X(yr*12)+"' y='"+(H-8)+"' text-anchor='middle'>"+yr+" yr</text>"}
      $("chart").innerHTML=g+line(std,"var(--muted)","6 5")+line(acc,"var(--accent)","");
    };
    var payoff=function(){
      var L=num(pe["p-loan"]),rate=num(pe["p-rate"]),n=(parseInt(pe["p-term"].value,10)||30)*12,base=pmt(L,rate,n);
      var std=schedule(L,rate,base,0,0),bwx=pe["p-sched"]&&pe["p-sched"].value==="b"?base/12:0,acc=schedule(L,rate,base,num(pe["p-extra"])+bwx,num(pe["p-lump"]));
      $("s-pay").textContent=money(base);$("s-time").textContent=dur(acc.months);
      $("s-int").textContent=money(Math.max(std.interest-acc.interest,0));$("s-saved").textContent=dur(Math.max(std.months-acc.months,0));
      drawChart(L,std,acc);
      var bnp=$("p-bwnote");
      if(bnp){if(bwx>0&&L>0){bnp.hidden=false;bnp.textContent="Biweekly is counted as half your payment every two weeks, which adds one extra full payment a year ("+money(bwx)+" a month on average) on top of any extra amount above."+BWNOTE}else bnp.hidden=true}
      var view=pe["p-view"].value,h="";
      $("th-first").textContent=view==="y"?"Year":"Month";
      if(view==="m"){
        acc.rows.forEach(function(x){h+="<tr><td>"+x.m+"</td><td>"+money(x.p)+"</td><td>"+money(x.i)+"</td><td>"+money(x.b)+"</td></tr>"});
      }else{
        var sp=0,si=0;
        acc.rows.forEach(function(x,k){
          sp+=x.p;si+=x.i;
          if(x.m%12===0||k===acc.rows.length-1){h+="<tr><td>"+Math.ceil(x.m/12)+"</td><td>"+money(sp)+"</td><td>"+money(si)+"</td><td>"+money(x.b)+"</td></tr>";sp=0;si=0}
        });
      }
      $("tbody").innerHTML=h||"<tr><td colspan='4'>Enter a loan amount to see a schedule.</td></tr>";
    };
    pi_.forEach(function(i){if(pe[i]){pe[i].addEventListener("input",payoff);pe[i].addEventListener("change",payoff)}});
    payoff();
  }


  /* Calculators dropdown: close on outside click or Escape */
  var dd=document.querySelector("nav details.dd");
  if(dd){
    document.addEventListener("click",function(e){if(!dd.contains(e.target))dd.removeAttribute("open")});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"){dd.removeAttribute("open")}});
  }

  /* Rate strip on every page (numbers live in /assets/rates.js) */
  if($("ra-30")&&typeof RATES!=="undefined"){
    var l3=RATES.y30.series[RATES.y30.series.length-1][1],l1=RATES.y15.series[RATES.y15.series.length-1][1];
    $("ra-30").textContent=l3.toFixed(2)+"%";$("ra-15").textContent=l1.toFixed(2)+"%";$("ra-asof").textContent=RATES.y30.asof;
  }
  if($("ratestrip")&&typeof RATES!=="undefined"){
    var sh="",sn={y30:"30-yr",y15:"15-yr",fha30:"FHA 30",va30:"VA 30"};
    ["y30","y15","fha30","va30"].forEach(function(k){
      var d=RATES[k];if(!d)return;
      var n=d.series.length,cur=d.series[n-1][1],diff=n>1?cur-d.series[n-2][1]:0,flat=Math.abs(diff)<0.005;
      var cls=flat?"":(diff>0?"up":"down"),ar=flat?"":(diff>0?"▲ ":"▼ ")+Math.abs(diff).toFixed(2);
      sh+="<span class='rs'>"+sn[k]+" <b>"+cur.toFixed(2)+"%</b> <small class='"+cls+"'>"+ar+"</small></span>";
    });
    $("ratestrip").innerHTML="<div class='in'>"+sh+"<small>Freddie Mac and Mortgage News Daily averages</small><a href='/phoenix-mortgage-rates/'>Details</a></div>";
  }

  /* Phoenix housing market page (numbers live in /assets/market.js and /assets/rates.js) */
  if($("mk-root")&&typeof MARKET!=="undefined"){
    var R=MARKET.realtor,PR=MARKET.pr,CX=MARKET.cmx,mn=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    var mlab=function(s){var p=s.split("-");return mn[parseInt(p[1],10)-1]+" ’"+p[0].slice(2)};
    var pct=function(v){return (v>0?"+":v<0?"−":"")+Math.abs(v).toFixed(1)+"%"};
    var arrow=function(v){return v>0?"▲ ":v<0?"▼ ":""};
    var yoyOf=function(a){var n=a.length;return (a[n-1]/a[n-13]-1)*100};
    var labs=R.months.map(mlab),last=R.months.length-1;
    var k=function(l,v,d,s){return "<div class='mk'><small>"+l+"</small><b>"+v+"</b><span>"+d+"</span><i>"+s+"</i></div>"};
    $("mk-cards").innerHTML=
      k("Median sale price",money(CX.medianPrice),arrow(CX.medianYoY)+pct(CX.medianYoY)+" (source gives no comparison period)","Cromford / ARMLS")+
      k("Active listings",CX.activeListings.toLocaleString("en-US"),arrow(CX.activeYoY)+pct(CX.activeYoY)+" vs Oct. 2025","Cromford / ARMLS")+
      k("Months of supply",PR.monthsSupply.toFixed(1),"was "+PR.monthsSupplyPrev.toFixed(1)+" a year ago","Phoenix REALTORS, single-family")+
      k("Days on market",PR.dom+" days","was "+PR.domPrev+" a year ago","Phoenix REALTORS, single-family")+
      k("Listings under contract",CX.underContract.toLocaleString("en-US"),arrow(CX.underContractYoY)+pct(CX.underContractYoY)+" (source gives no comparison period)","Cromford / ARMLS")+
      k("Cromford Market Index",CX.cmi[2][1].toFixed(1),"was "+CX.cmi[1][1].toFixed(1)+" a year ago","Below 100 = buyer-leaning");
    var lpN=R.listPrice.length;
    var mr=[{k:"6",t:"6 months"},{k:"12",t:"1 year"},{k:"24",t:"2 years"}];
    var mch=function(id,arr,fmt,what,vf){
      rangeBar(id,mr,"24",function(k){
        var n=Math.min(parseInt(k,10)+1,arr.length),L=labs.slice(-n),V=arr.slice(-n);
        chart(id,L,V,fmt,what+" from "+L[0]+" to "+L[n-1]+": "+vf(V[0])+" to "+vf(V[n-1]),{step:n>13?6:(n>7?3:1)});
      });
    };
    mch("ch-price",R.listPrice,function(v){return "$"+Math.round(v/1000)+"k"},"Median listing price",money);
    mch("ch-active",R.active,function(v){return Math.round(v/100)/10+"k"},"Active listings",function(v){return v.toLocaleString("en-US")});
    mch("ch-new",R.newListings,function(v){return Math.round(v/100)/10+"k"},"New listings per month",function(v){return v.toLocaleString("en-US")});
    $("t-price").innerHTML="The median listing price was <strong>"+money(R.listPrice[lpN-1])+"</strong> in "+labs[last]+", "+(yoyOf(R.listPrice)<0?"down ":"up ")+Math.abs(yoyOf(R.listPrice)).toFixed(1)+"% from "+labs[last-12]+" ("+money(R.listPrice[lpN-13])+"). The hollow dot (1-year and 2-year views) marks the same month a year earlier.";
    $("t-active").innerHTML="Active listings were <strong>"+R.active[last].toLocaleString("en-US")+"</strong> in "+labs[last]+", "+(yoyOf(R.active)<0?"down ":"up ")+Math.abs(yoyOf(R.active)).toFixed(1)+"% from a year earlier.";
    $("t-new").innerHTML="New listings were <strong>"+R.newListings[last].toLocaleString("en-US")+"</strong> in "+labs[last]+", "+(yoyOf(R.newListings)<0?"down ":"up ")+Math.abs(yoyOf(R.newListings)).toFixed(1)+"% from a year earlier. New listings are seasonal, so compare with the same month last year.";
    /* demand */
    var bars="";
    CX.cmi.forEach(function(c){bars+="<div class='hb'><span>"+c[0]+"</span><div class='bar'><i style='width:"+Math.min(c[1],120)/1.2+"%'></i></div><b>"+c[1].toFixed(1)+"</b></div>"});
    $("cmi-bars").innerHTML=bars;
    $("t-demand").innerHTML="Listings under contract were <strong>"+CX.underContract.toLocaleString("en-US")+"</strong> ("+pct(CX.underContractYoY)+" in the source’s report, which does not name the comparison period) and closed sales were <strong>"+CX.closed.toLocaleString("en-US")+"</strong> ("+pct(CX.closedYoY)+"). Phoenix REALTORS reports its affordability index at <strong>"+PR.afford+"</strong>, down from "+PR.affordPrev+", and homes sold at about "+PR.listPct+"% of list price. Median time to get a home under contract was "+CX.daysToContract+" days, versus "+CX.daysToContractPrev+" a year earlier.";
    /* mortgage rates */
    var y=RATES.y30,ys=y.series;
    var RR=[{k:"1m",t:"1 month",n:5},{k:"3m",t:"3 months",n:13},{k:"1y",t:"1 year",n:53},{k:"2y",t:"2 years",n:105}];
    if(RATES.hist){
      rangeBar("ch-rate",RR,"1m",function(k){
        var d=RR.filter(function(x){return x.k===k})[0],n=Math.min(d.n,RATES.hist.length),rows=RATES.hist.slice(-n);
        var L=rows.map(function(r){return sdl(r[0],n>13)}),V=rows.map(function(r){return r[1]});
        chart("ch-rate",L,V,function(v){return v.toFixed(2)+"%"},"Freddie Mac 30-year fixed average, past "+d.t+": "+V[0].toFixed(2)+"% to "+V[n-1].toFixed(2)+"%",{prior:n>52?52:0,step:Math.max(1,Math.ceil(n/6))});
      });
    }else{    chart("ch-rate",ys.map(function(p){return p[0]}),ys.map(function(p){return p[1]}),function(v){return v.toFixed(2)+"%"},"Freddie Mac 30-year fixed average, last "+ys.length+" weeks: "+ys[0][1].toFixed(2)+"% to "+ys[ys.length-1][1].toFixed(2)+"%");}
    var lb="",lt=[["y30","30-yr fixed"],["y15","15-yr fixed"],["fha30","30-yr FHA"],["va30","30-yr VA"]],lmax=0;
    lt.forEach(function(t){var d=RATES[t[0]];if(d)lmax=Math.max(lmax,d.series[d.series.length-1][1])});
    lt.forEach(function(t){var d=RATES[t[0]];if(!d)return;var v=d.series[d.series.length-1][1];lb+="<div class='hb'><span>"+t[1]+"</span><div class='bar'><i style='width:"+(v/lmax*100).toFixed(1)+"%'></i></div><b>"+v.toFixed(2)+"%</b></div>"});
    $("loan-bars").innerHTML=lb;
    /* payment on the median sale price, now vs a year ago */
    var p0=CX.medianPrice,p1=p0/(1+CX.medianYoY/100),now=y.series[ys.length-1][1],ago=y.yearAgo,dpn=10;
    var pay=function(){
      var a=pmt(p0*(1-dpn/100),now,360),b=pmt(p1*(1-dpn/100),ago,360),df=a-b;
      $("mp-now").textContent=money(a);$("mp-ago").textContent=money(b);
      $("mp-diff").textContent=(df>=0?"+":"−")+money(Math.abs(df))+" a month";
      $("mp-note").textContent="Principal and interest on "+money(p0)+" at "+now.toFixed(2)+"% now, versus about "+money(p1)+" at "+ago.toFixed(2)+" a year ago (the year-ago price is an estimate made by applying the reported "+pct(CX.medianYoY)+" change, which the source does not say is year over year, so treat this comparison as approximate), 30-year loan, "+dpn+"% down.";
      var rows="";
      [350000,400000,450000,500000,550000,600000,650000].forEach(function(p){
        var A=pmt(p*(1-dpn/100),now,360),B=pmt(p*(1-dpn/100),ago,360),D=A-B;
        rows+="<tr><td>"+money(p)+"</td><td>"+money(A)+"</td><td>"+money(B)+"</td><td class='"+(D>0?"up":"down")+"'>"+(D>0?"+":"−")+money(Math.abs(D))+"</td></tr>";
      });
      $("pn-body").innerHTML=rows;$("pn-dp").textContent=dpn+"%";
    };
    pay();
    $("pn-seg").addEventListener("click",function(e){
      var b=e.target.closest("button");if(!b)return;dpn=parseInt(b.getAttribute("data-dp"),10);
      Array.prototype.forEach.call($("pn-seg").querySelectorAll("button"),function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});pay();
    });
    /* areas */
    var rows=MARKET.zillow.rows.slice(),srt=rows.slice().sort(function(a,b){return b[2]-a[2]}),maxa=Math.max.apply(null,rows.map(function(r){return Math.abs(r[2])}));
    var bar=function(r){var w=Math.abs(r[2])/maxa*100;return "<div class='hb'><span>"+r[0]+"</span><div class='bar "+(r[2]<0?"neg":"")+"'><i style='width:"+w.toFixed(1)+"%'></i></div><b>"+pct(r[2])+"</b></div>"};
    $("hot").innerHTML=srt.slice(0,8).map(bar).join("");
    $("slow").innerHTML=srt.slice().reverse().slice(0,8).map(bar).join("");
    var AR=MARKET.zillow.rows,arS="az";
    var drawA=function(){
      var q=($("area-q").value||"").trim().toLowerCase(),r=AR.filter(function(x){return !q||x[0].toLowerCase().indexOf(q)>-1});
      r=r.slice().sort(arS==="az"?function(a,b){return a[0]<b[0]?-1:1}:arS==="up"?function(a,b){return b[2]-a[2]}:arS==="down"?function(a,b){return a[2]-b[2]}:function(a,b){return b[1]-a[1]});
      $("area-body").innerHTML=r.length?r.map(function(x){return "<tr><td>"+x[0]+"</td><td>"+money(x[1])+"</td><td>"+pct(x[2])+"</td></tr>"}).join(""):"<tr><td colspan='3'>No match. This list covers "+AR.length+" Valley communities from the Zillow data, so smaller or newer areas may be missing.</td></tr>";
      $("area-count").textContent="Showing "+r.length+" of "+AR.length+" areas. Typical home value and one-year change, "+MARKET.zillow.period+" (Zillow data via Stacker).";
    };
    $("area-q").addEventListener("input",drawA);
    $("area-sort").addEventListener("click",function(e){
      var b=e.target.closest("button");if(!b)return;arS=b.getAttribute("data-s");
      Array.prototype.forEach.call($("area-sort").querySelectorAll("button"),function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});drawA();
    });
    drawA();
    $("zill-per").textContent=MARKET.zillow.period;
    $("city-ytd").innerHTML=MARKET.cityYTD.map(function(c){return "<tr><td>"+c.n+"</td><td>"+money(c.median)+"</td><td>"+pct(c.chg)+"</td><td>"+c.dom+" (was "+c.domPrev+")</td></tr>"}).join("");
    $("city-oct").innerHTML=MARKET.cities.map(function(c){return "<tr><td>"+c.n+"</td><td>"+c.closed.toLocaleString("en-US")+"</td><td>"+money(c.median)+"</td><td>"+c.pct+"%</td><td>"+c.dom+"</td></tr>"}).join("");
    $("mk-upd").textContent=MARKET.updated;$("mk-per").textContent=MARKET.period;
  }

  /* Rate history chart on the rates page (weekly Freddie Mac history in /assets/rates.js) */
  if($("ch-hist")&&typeof RATES!=="undefined"&&RATES.hist){
    var HS=RATES.hist,ty=1,rk="1m",RD=[{k:"1m",t:"1 month",n:5},{k:"3m",t:"3 months",n:13},{k:"1y",t:"1 year",n:53},{k:"2y",t:"2 years",n:105}];
    var drawH=function(){
      var d=RD.filter(function(x){return x.k===rk})[0],n=Math.min(d.n,HS.length),rows=HS.slice(-n),lg=n>13;
      var L=rows.map(function(r){return sdl(r[0],lg)}),V=rows.map(function(r){return r[ty]}),nm=ty===1?"30-year":"15-year",df=V[n-1]-V[0];
      chart("ch-hist",L,V,function(v){return v.toFixed(2)+"%"},"Freddie Mac "+nm+" fixed average, past "+d.t+": "+V[0].toFixed(2)+"% to "+V[n-1].toFixed(2)+"%",{prior:n>52?52:0,step:Math.max(1,Math.ceil(n/6))});
      $("rh-cap").innerHTML="The "+nm+" fixed average went from <strong>"+V[0].toFixed(2)+"%</strong> ("+rows[0][0].replace(/-/g,"/").replace(/^(\d+)\/(\d+)\/(\d+)$/,"$2/$3/$1")+") to <strong>"+V[n-1].toFixed(2)+"%</strong> ("+rows[n-1][0].replace(/^(\d+)-(\d+)-(\d+)$/,"$2/$3/$1")+"), "+(df>0.004?"up ":df<-0.004?"down ":"unchanged, ")+(Math.abs(df)>0.004?Math.abs(df).toFixed(2)+" points":"")+"."+(n>52?" The hollow dot marks the same week a year earlier.":"");
    };
    rangeBar("ch-hist",RD,"1m",function(k){rk=k;drawH()});
    $("rh-type").addEventListener("click",function(e){
      var b=e.target.closest("button");if(!b)return;ty=parseInt(b.getAttribute("data-t"),10);
      Array.prototype.forEach.call($("rh-type").querySelectorAll("button"),function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});drawH();
    });
  }

  /* Freddie Mac rate board (numbers live in /assets/rates.js) */
  if($("board")&&typeof RATES!=="undefined"){
    var spark=function(s){
      var W=120,H=36,p=5,v=s.map(function(x){return x[1]}),mn=Math.min.apply(null,v),mx=Math.max.apply(null,v),rg=(mx-mn)||1,pts=[];
      v.forEach(function(y,i){pts.push([(i*(W-2*p)/(v.length-1)+p).toFixed(1),(p+(mx-y)/rg*(H-2*p)).toFixed(1)])});
      var last=pts[pts.length-1];
      return "<svg class='spark' viewBox='0 0 "+W+" "+H+"' role='img' aria-label='Last "+v.length+" weeks: "+v[0].toFixed(2)+"% to "+v[v.length-1].toFixed(2)+"%'><polyline points='"+pts.map(function(q){return q.join(",")}).join(" ")+"' fill='none' stroke='var(--accent)' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'/><circle cx='"+last[0]+"' cy='"+last[1]+"' r='4' fill='var(--sun)' stroke='var(--accent)' stroke-width='1.5'/></svg>";
    };
    var h="";
    ["y30","y15","fha30","va30"].forEach(function(k){
      var d=RATES[k];if(!d)return;var n=d.series.length,cur=d.series[n-1][1],prev=d.series[n-2][1],diff=cur-prev,flat=Math.abs(diff)<0.005;
      var cls=flat?"":(diff>0?"up":"down"),arrow=flat?"No change":(diff>0?"▲ ":"▼ ")+Math.abs(diff).toFixed(2)+" from prior week";
      h+="<div class='tile'><div class='tl'>"+d.label+"</div><div class='tv'>"+cur.toFixed(2)+"%</div>"+spark(d.series)+"<div class='tc "+cls+"'>"+arrow+"</div><div class='ty'>"+(d.src?d.src+" daily index · as of "+d.asof:d.yearAgo.toFixed(2)+"% a year ago · week ending "+d.asof)+"</div><button type='button' class='use' data-rate='"+cur.toFixed(2)+"'>Use "+cur.toFixed(2)+"% in the calculator</button></div>";
    });
    $("board").innerHTML=h;
    $("board").addEventListener("click",function(e){
      var b=e.target.closest("[data-rate]");if(!b)return;
      var t=b.parentNode.querySelector(".tl").textContent,term=t.indexOf("15")===0?"15":"30",rate=b.getAttribute("data-rate");
      if(calc){
        $("rate").value=rate;$("term").value=term;calc();$("calculator").scrollIntoView();
      }else{
        location.href="/mortgage-payment-calculator/?rate="+rate+"&term="+term;
      }
    });
  }

  /* Home affordability */
  if($("a-income")){
    var af=["a-income","a-debts","a-down","a-rate","a-term","a-tax","a-pmi","a-dti"],ae={};
    af.forEach(function(i){ae[i]=$(i)});
    if(typeof RATES!=="undefined"){var dsa=RATES.y30.series;ae["a-rate"].value=dsa[dsa.length-1][1].toFixed(2)}
    var afford=function(){
      var inc=num(ae["a-income"])/12,dti=parseFloat(ae["a-dti"].value)/100,debts=num(ae["a-debts"]),down=num(ae["a-down"]),rate=num(ae["a-rate"]),n=(parseInt(ae["a-term"].value,10)||30)*12,tx=num(ae["a-tax"]),pm=ae["a-pmi"]?Math.min(num(ae["a-pmi"]),5)/100/12:0;
      function solve(rt){
        var budget=Math.max(inc*dti-debts,0),avail=Math.max(budget-tx,0),r=rt/100/12;
        var k=r===0?1/n:r/(1-Math.pow(1+r,-n));
        var loan=avail/(k+pm),pi=loan*k;
        return {budget:budget,pi:pi,loan:loan,price:loan+down};
      }
      var m=solve(rate);
      $("a-price").textContent=money(m.price);$("a-house").textContent=money(m.budget);$("a-pi").textContent=money(m.pi);$("a-loan").textContent=money(m.loan);
      var h="";
      [-1,-0.5,0.5,1].forEach(function(d){
        var r2=Math.max(rate+d,0),x=solve(r2),diff=x.price-m.price,cls=diff>0?"down":"up",sign=diff>0?"+":"−";
        h+="<div><span>"+r2.toFixed(3).replace(/0+$/,"").replace(/\.$/,"")+"%</span><b>"+money(x.price)+" <span class='"+cls+"'>("+sign+money(Math.abs(diff))+")</span></b></div>";
      });
      $("a-whatif").innerHTML=h;
    };
    af.forEach(function(i){ae[i].addEventListener("input",afford);ae[i].addEventListener("change",afford)});
    afford();
  }

  /* Payment example, buying-power note and weekly table */
  if(typeof RATES!=="undefined"){
    var y3=RATES.y30,y3s=y3.series,cr=y3s[y3s.length-1][1];
    if($("pc-pay")){$("pc-r").textContent=cr.toFixed(2)+"%";$("pc-pay").textContent=money(pmt(405000,cr,360))}
    if($("bp-note")&&y3.yearAgo){
      var dp=pmt(405000,cr,360)-pmt(405000,y3.yearAgo,360),mo=Math.abs(Math.round(dp/1)*1);
      $("bp-note").innerHTML="At <strong>"+cr.toFixed(2)+"%</strong> compared with <strong>"+y3.yearAgo.toFixed(2)+"%</strong> a year ago, principal and interest on a $405,000, 30-year loan is about <strong>"+money(mo)+"</strong> a month "+(dp>=0?"higher":"lower")+". An illustration of the national average, not a quote.";
    }
    if($("rh-table")&&RATES.hist){
      var H=RATES.hist,MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],tr="";
      for(var hi=H.length-1;hi>=0;hi--){
        var dd=H[hi][0].split("-"),lab=MN[parseInt(dd[1],10)-1]+" "+parseInt(dd[2],10)+", "+dd[0];
        var ch=hi>0?H[hi][1]-H[hi-1][1]:null,chs=ch===null?"":(Math.abs(ch)<0.005?"no change":(ch>0?"▲ ":"▼ ")+Math.abs(ch).toFixed(2));
        tr+="<tr><td>"+lab+"</td><td>"+H[hi][1].toFixed(2)+"%</td><td>"+H[hi][2].toFixed(2)+"%</td><td>"+chs+"</td></tr>";
      }
      $("rh-table").innerHTML=tr;
    }
  }

  /* Income needed to buy */
  if($("in-price")&&typeof RATES!=="undefined"){
    var iid=["in-price","in-down","in-rate","in-term","in-tax","in-debts","in-pmi","in-dti"],ie={};
    iid.forEach(function(i){ie[i]=$(i)});
    var MK=(typeof MARKET!=="undefined"&&MARKET.cmx)?MARKET:null;
    var ys3=RATES.y30.series,curR=ys3[ys3.length-1][1],medP=MK?MK.cmx.medianPrice:parseFloat(ie["in-price"].value);
    var needIncome=function(P,rt,downPct,years,tx,debts,pmiPct,dti){
      var L=P*(1-Math.min(downPct,100)/100),pi=pmt(L,rt,years*12),pm=L*Math.min(pmiPct,5)/100/12,pay=pi+pm+tx;
      return {loan:L,pi:pi,pay:pay,inc:dti>0?(pay+debts)/(dti/100)*12:0};
    };
    var rd=function(n){return Math.round(n/100)*100};
    var rateTxt=function(r){return r.toFixed(3).replace(/0+$/,"").replace(/\.$/,"")+"%"};
    /* headline: fixed example assumptions at the median price, independent of the inputs */
    var h36=needIncome(medP,curR,10,30,600,0,0,36),h43=needIncome(medP,curR,10,30,600,0,0,43);
    if($("in-med")){
      $("in-med").textContent=money(medP);$("in-r").textContent=curR.toFixed(2)+"%";$("in-asof").textContent=RATES.y30.asof;
      if(MK&&$("in-per"))$("in-per").textContent=MK.period;
      $("in-n36").textContent=money(rd(h36.inc));$("in-n43").textContent=money(rd(h43.inc));
    }
    ie["in-price"].value=medP;ie["in-rate"].value=curR.toFixed(2);
    var incCalc=function(){
      var P=num(ie["in-price"]),dn=num(ie["in-down"]),rt=num(ie["in-rate"]),yrs=parseInt(ie["in-term"].value,10)||30,tx=num(ie["in-tax"]),db=num(ie["in-debts"]),pm=num(ie["in-pmi"]),dt=parseFloat(ie["in-dti"].value)||36;
      var m=needIncome(P,rt,dn,yrs,tx,db,pm,dt);
      $("in-out").textContent=money(rd(m.inc));$("in-pay").textContent=money(m.pay);$("in-pi").textContent=money(m.pi);$("in-loan").textContent=money(m.loan);
      var w="";
      [-1,-0.5,0.5,1].forEach(function(d){
        var r2=Math.max(rt+d,0),x=needIncome(P,r2,dn,yrs,tx,db,pm,dt),diff=x.inc-m.inc,cls=diff>0?"up":"down",sign=diff>0?"+":"−";
        w+="<div><span>"+rateTxt(r2)+"</span><b>"+money(rd(x.inc))+" <span class='"+cls+"'>("+sign+money(Math.abs(rd(diff)))+")</span></b></div>";
      });
      $("in-whatif").innerHTML=w;
      var rows="",bars="",mx=0,list=[350000,400000,450000,500000,550000,600000,650000],data=list.map(function(p){return {p:p,a:needIncome(p,rt,dn,yrs,tx,db,pm,36),b:needIncome(p,rt,dn,yrs,tx,db,pm,43)}});
      data.forEach(function(d){mx=Math.max(mx,d.a.inc)});
      data.forEach(function(d){
        rows+="<tr><td>"+money(d.p)+"</td><td>"+money(d.a.loan)+"</td><td>"+money(d.a.pay)+"</td><td><b>"+money(rd(d.a.inc))+"</b></td><td>"+money(rd(d.b.inc))+"</td></tr>";
        bars+="<div class='hb'><span>"+money(d.p)+"</span><div class='bar'><i style='width:"+(mx?d.a.inc/mx*100:0).toFixed(1)+"%'></i></div><b>"+money(rd(d.a.inc))+"</b></div>";
      });
      $("in-body").innerHTML=rows;$("in-bars").innerHTML=bars;
    };
    iid.forEach(function(i){ie[i].addEventListener("input",incCalc);ie[i].addEventListener("change",incCalc)});
    incCalc();
  }

  /* Closing cost range */
  if($("c-loan")){
    var cc=function(){var L=num($("c-loan"));$("c-range").textContent=money(L*0.02)+" to "+money(L*0.05)};
    $("c-loan").addEventListener("input",cc);cc();
  }

  /* Signup boxes: text depends on the page type; links carry a tracking tag */
  var HOOKS={
    general:["Know what happened in Phoenix housing this week", "Every Thursday: mortgage rates for 4 loan types, the Phoenix numbers that moved, and the biggest local headline. 3 minutes.", "Get Phoenix Thursday"],
    calculator:["Rates changed. Re-run your numbers", "Every Thursday we send the new rates for 30-yr, 15-yr, FHA and VA, so you know when to plug in a new number.", "Get Phoenix Thursday"],
    rates:["Rates move on Thursdays. So does this email", "The new rate for 4 loan types, how much each moved, and how it compares to a year ago.", "Get the Thursday update"],
    "program-guide":["See every loan type’s rate in one place", "FHA, VA, 15-yr and 30-yr rates side by side each week, plus the Phoenix headline.", "Get Phoenix Thursday"],
    "local-costs":["Stay ahead of Arizona housing costs", "Weekly rates, plus the insurance, tax and HOA headlines that affect Phoenix owners.", "Get Phoenix Thursday"],
    "market-report":["The Phoenix market in one email, every week", "Prices, supply, and the headline everyone’s talking about, before the monthly reports arrive.", "Get Phoenix Thursday"],
    buyer:["Walk into the lender’s office prepared", "The checklist, then a weekly look at rates and what’s moving in Phoenix.", "Send me the checklist"],
    checklist:["Get the one-page PDF", "We’ll email it now, then Phoenix Thursday: rates, market numbers and the week’s top headline.", "Email me the PDF"],
    wait:["Waiting or buying? Follow the numbers, not the noise", "Each Thursday: rates, Phoenix prices, supply and headlines. Facts only, no predictions.", "Get Phoenix Thursday"],
    seller:["Know the market your buyers are walking into", "Weekly rates, Phoenix supply and days on market, and the headlines buyers are reading.", "Get Phoenix Thursday"],
    investor:["Track the Phoenix numbers behind your next deal", "Weekly rates, inventory and price trends, and the headline that matters for landlords.", "Get Phoenix Thursday"],
    agents:["Be the person who knows Phoenix this week", "A forwardable Thursday brief: rates, market numbers, and the one headline clients will ask about.", "Get the agent brief"],
    limits:["Get told when the loan limits change", "The Thursday email covers it, plus weekly rates and Phoenix market news.", "Get Phoenix Thursday"]
  };
  var PAGEHOOK={"/mortgage-payment-calculator/":"buyer","/how-much-house-can-i-afford-phoenix/":"buyer","/payment-on-450000-house-phoenix/":"buyer","/should-i-wait-for-mortgage-rates-phoenix/":"wait","/seller-net-proceeds-calculator-phoenix/":"seller","/rental-property-cash-flow-calculator-phoenix/":"investor","/first-time-home-buyer-checklist-phoenix/":"checklist","/for-agents-and-loan-officers-phoenix/":"agents","/pay-off-mortgage-early/":"calculator","/phoenix-mortgage-rates/":"rates","/fha-vs-conventional-vs-va-loans/":"program-guide","/arizona-property-tax-maricopa/":"local-costs","/closing-costs-arizona-buyers/":"local-costs","/phoenix-housing-market/":"market-report","/fed-meeting-cpi-mortgage-rates-phoenix/":"wait","/phoenix-home-sales-decline/":"market-report","/is-phoenix-a-buyers-market/":"market-report"};
  var slug=location.pathname.replace(/^\/|\/$/g,"").replace(/\.html$/,"")||"home";
  function signup(type){return "https://valleyratewatch.beehiiv.com/subscribe?utm_source=website&utm_medium="+encodeURIComponent(type)+"&utm_campaign="+encodeURIComponent(slug)}
  function nlHtml(type){
    var h=HOOKS[type]||HOOKS.general;
    return "<h3>"+h[0]+"</h3><p>"+h[1]+"</p><a class='btn' href='"+signup(type)+"' rel='noopener'>"+h[2]+"</a><p class='fine'>Free. One email a week. No spam, and you can unsubscribe anytime. Educational only.</p>";
  }
  Array.prototype.forEach.call(document.querySelectorAll(".nl"),function(n){
    var t=n.getAttribute("data-hook")||PAGEHOOK[location.pathname]||"general";
    n.setAttribute("data-hook",t);n.innerHTML=nlHtml(t);
  });
  /* Calculator pages also get a box right under the calculator */
  var firstCalc=document.querySelector(".calc");
  var ph=PAGEHOOK[location.pathname];
  if(firstCalc&&(ph==="calculator"||ph==="buyer")&&location.pathname!=="/"&&!document.querySelector(".nl-mid")){
    var mid=document.createElement("div");mid.className="nl nl-mid";mid.setAttribute("data-hook",ph);mid.innerHTML=nlHtml(ph);
    firstCalc.parentNode.insertBefore(mid,firstCalc.nextSibling);
  }
  /* Any other signup link (home page, newsletter page) gets a tag too */
  Array.prototype.forEach.call(document.querySelectorAll("a[href='https://valleyratewatch.beehiiv.com/subscribe']"),function(a){
    a.href=signup(location.pathname==="/"?"home":(location.pathname==="/newsletter/"?"newsletter-page":"site"));
  });

  /* Elements that show the latest Freddie Mac figure on any page: data-rate="y30" and data-asof="y30" */
  if(typeof RATES!=="undefined"){
    Array.prototype.forEach.call(document.querySelectorAll("[data-rate]"),function(e){var r=RATES[e.getAttribute("data-rate")];if(r&&r.series.length)e.textContent=r.series[r.series.length-1][1].toFixed(2)+"%"});
    Array.prototype.forEach.call(document.querySelectorAll("[data-asof]"),function(e){var r=RATES[e.getAttribute("data-asof")];if(r)e.textContent=r.asof});
  }

  /* Loan limit pages and the $450,000 payment page (rates from /assets/rates.js) */
  if($("lim-pi")&&typeof RATES!=="undefined"){
    var lim=parseInt($("lim-pi").getAttribute("data-limit"),10),rk=$("lim-pi").getAttribute("data-rate"),rr=RATES[rk].series[RATES[rk].series.length-1][1];
    $("lim-pi").textContent=money(pmt(lim,rr,360));$("lim-rate").textContent=rr.toFixed(2)+"%";$("lim-asof").textContent=RATES[rk].asof;
    if($("lim-price"))$("lim-price").textContent=money(lim/0.965);
  }
  if($("pm-body")&&typeof RATES!=="undefined"){
    var P=450000,rn=RATES.y30.series[RATES.y30.series.length-1][1],ra=RATES.y30.yearAgo,rows="";
    [3,5,10,20].forEach(function(d){
      var L=P*(1-d/100),A=pmt(L,rn,360),B=pmt(L,ra,360),D=A-B;
      rows+="<tr><td>"+d+"%</td><td>"+money(P*d/100)+"</td><td>"+money(L)+"</td><td><b>"+money(A)+"</b></td><td>"+money(B)+"</td><td class='"+(D>0?"up":"down")+"'>"+(D>0?"+":"−")+money(Math.abs(D))+"</td></tr>";
      if(d===10)$("pm-big").textContent=money(A);
    });
    $("pm-body").innerHTML=rows;$("pm-now").textContent=rn.toFixed(2)+"%";$("pm-ago").textContent=ra.toFixed(2)+"%";$("pm-asof").textContent=RATES.y30.asof;
  }

  /* Theme toggle */
  var tb=$("theme");
  if(tb)tb.addEventListener("click",function(){
    var root=document.documentElement,cur=root.getAttribute("data-theme")||(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
    root.setAttribute("data-theme",cur==="dark"?"light":"dark");
  });
})();
