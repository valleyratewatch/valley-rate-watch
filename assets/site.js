(function(){
  function $(i){return document.getElementById(i)}
  function money(n){return "$"+Math.round(n).toLocaleString("en-US")}
  function num(el){var v=parseFloat(el.value);return isFinite(v)&&v>0?v:0}
  function pmt(L,rate,n){var r=rate/100/12;if(L<=0)return 0;return r===0?L/n:L*r/(1-Math.pow(1+r,-n))}
  function dur(m){var y=Math.floor(m/12),mo=m%12;return (y?y+" yr ":"")+(mo||!y?mo+" mo":"")}
  var calc=null;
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
    var ids=["price","down","rate","term","tax","ins","sched"],el={};
    ids.forEach(function(i){el[i]=$(i)});
    calc=function(){
      var price=num(el.price),down=Math.min(num(el.down),100),rate=num(el.rate),years=parseInt(el.term.value,10)||30;
      var loan=price*(1-down/100),n=years*12,pi=pmt(loan,rate,n),extra=num(el.tax)+num(el.ins);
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
    var chart=function(id,labels,vals,fmt,desc){
      var W=640,H=210,l=58,r=16,t=16,b=30,n=vals.length,mn_=Math.min.apply(null,vals),mx=Math.max.apply(null,vals),pad=(mx-mn_)*.12||1,lo=mn_-pad,hi=mx+pad;
      var X=function(i){return l+i*(W-l-r)/(n-1)},Y=function(v){return t+(hi-v)/(hi-lo)*(H-t-b)};
      var pts=vals.map(function(v,i){return X(i).toFixed(1)+","+Y(v).toFixed(1)}),g="";
      [lo+pad*.3,(lo+hi)/2,hi-pad*.3].forEach(function(v){g+="<line x1='"+l+"' x2='"+(W-r)+"' y1='"+Y(v).toFixed(1)+"' y2='"+Y(v).toFixed(1)+"' stroke='var(--line)'/><text x='"+(l-6)+"' y='"+(Y(v)+4).toFixed(1)+"' text-anchor='end'>"+fmt(v)+"</text>"});
      var step=n>8?6:1,xl="";
      for(var i=0;i<n;i+=step)xl+="<text x='"+X(i).toFixed(1)+"' y='"+(H-8)+"' text-anchor='"+(i===0?"start":"middle")+"'>"+labels[i]+"</text>";
      var last=n-1,prior=n>12?"<circle cx='"+X(last-12).toFixed(1)+"' cy='"+Y(vals[last-12]).toFixed(1)+"' r='4' fill='var(--panel)' stroke='var(--muted)' stroke-width='2'/>":"";
      $(id).innerHTML="<svg viewBox='0 0 "+W+" "+H+"' role='img' aria-label='"+desc+"'>"+g+xl+"<polygon points='"+X(0).toFixed(1)+","+(H-b)+" "+pts.join(" ")+" "+X(last).toFixed(1)+","+(H-b)+"' fill='var(--accent)' opacity='.1'/><polyline points='"+pts.join(" ")+"' fill='none' stroke='var(--accent)' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round'/>"+prior+"<circle cx='"+X(last).toFixed(1)+"' cy='"+Y(vals[last]).toFixed(1)+"' r='5' fill='var(--sun)' stroke='var(--accent)' stroke-width='2'/></svg>";
    };
    var labs=R.months.map(mlab),last=R.months.length-1;
    var k=function(l,v,d,s){return "<div class='mk'><small>"+l+"</small><b>"+v+"</b><span>"+d+"</span><i>"+s+"</i></div>"};
    $("mk-cards").innerHTML=
      k("Median sale price",money(CX.medianPrice),arrow(CX.medianYoY)+pct(CX.medianYoY)+" vs Oct. 2025","Cromford / ARMLS")+
      k("Active listings",CX.activeListings.toLocaleString("en-US"),arrow(CX.activeYoY)+pct(CX.activeYoY)+" vs Oct. 2025","Cromford / ARMLS")+
      k("Months of supply",PR.monthsSupply.toFixed(1),"was "+PR.monthsSupplyPrev.toFixed(1)+" a year ago","Phoenix REALTORS, single-family")+
      k("Days on market",PR.dom+" days","was "+PR.domPrev+" a year ago","Phoenix REALTORS, single-family")+
      k("Listings under contract",CX.underContract.toLocaleString("en-US"),arrow(CX.underContractYoY)+pct(CX.underContractYoY)+" vs Oct. 2025","Cromford / ARMLS")+
      k("Cromford Market Index",CX.cmi[2][1].toFixed(1),"was "+CX.cmi[1][1].toFixed(1)+" a year ago","Below 100 = buyer-leaning");
    var lpN=R.listPrice.length;
    chart("ch-price",labs,R.listPrice,function(v){return "$"+Math.round(v/1000)+"k"},"Median listing price from "+labs[0]+" to "+labs[last]+": "+money(R.listPrice[0])+" to "+money(R.listPrice[last]));
    chart("ch-active",labs,R.active,function(v){return Math.round(v/100)/10+"k"},"Active listings from "+labs[0]+" to "+labs[last]+": "+R.active[0].toLocaleString("en-US")+" to "+R.active[last].toLocaleString("en-US"));
    chart("ch-new",labs,R.newListings,function(v){return Math.round(v/100)/10+"k"},"New listings per month from "+labs[0]+" to "+labs[last]+": "+R.newListings[0].toLocaleString("en-US")+" to "+R.newListings[last].toLocaleString("en-US"));
    $("t-price").innerHTML="The median listing price was <strong>"+money(R.listPrice[lpN-1])+"</strong> in "+labs[last]+", "+(yoyOf(R.listPrice)<0?"down ":"up ")+Math.abs(yoyOf(R.listPrice)).toFixed(1)+"% from "+labs[last-12]+" ("+money(R.listPrice[lpN-13])+"). The hollow dot marks the same month a year earlier.";
    $("t-active").innerHTML="Active listings were <strong>"+R.active[last].toLocaleString("en-US")+"</strong> in "+labs[last]+", "+(yoyOf(R.active)<0?"down ":"up ")+Math.abs(yoyOf(R.active)).toFixed(1)+"% from a year earlier.";
    $("t-new").innerHTML="New listings were <strong>"+R.newListings[last].toLocaleString("en-US")+"</strong> in "+labs[last]+", "+(yoyOf(R.newListings)<0?"down ":"up ")+Math.abs(yoyOf(R.newListings)).toFixed(1)+"% from a year earlier. New listings are seasonal, so compare with the same month last year.";
    /* demand */
    var bars="";
    CX.cmi.forEach(function(c){bars+="<div class='hb'><span>"+c[0]+"</span><div class='bar'><i style='width:"+Math.min(c[1],120)/1.2+"%'></i></div><b>"+c[1].toFixed(1)+"</b></div>"});
    $("cmi-bars").innerHTML=bars;
    $("t-demand").innerHTML="Listings under contract were <strong>"+CX.underContract.toLocaleString("en-US")+"</strong> ("+pct(CX.underContractYoY)+" from a year ago) and closed sales were <strong>"+CX.closed.toLocaleString("en-US")+"</strong> ("+pct(CX.closedYoY)+"). Phoenix REALTORS reports its affordability index at <strong>"+PR.afford+"</strong>, down from "+PR.affordPrev+", and homes sold at about "+PR.listPct+"% of list price. Median time to get a home under contract was "+CX.daysToContract+" days, versus "+CX.daysToContractPrev+" a year earlier.";
    /* mortgage rates */
    var y=RATES.y30,ys=y.series;
    chart("ch-rate",ys.map(function(p){return p[0]}),ys.map(function(p){return p[1]}),function(v){return v.toFixed(2)+"%"},"Freddie Mac 30-year fixed average, last "+ys.length+" weeks: "+ys[0][1].toFixed(2)+"% to "+ys[ys.length-1][1].toFixed(2)+"%");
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
      $("mp-note").textContent="Principal and interest on "+money(p0)+" at "+now.toFixed(2)+"% now, versus about "+money(p1)+" at "+ago.toFixed(2)+" a year ago (the year-ago price is backed out from the reported "+pct(CX.medianYoY)+" change), 30-year loan, "+dpn+"% down.";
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
    $("zill-per").textContent=MARKET.zillow.period;
    $("city-ytd").innerHTML=MARKET.cityYTD.map(function(c){return "<tr><td>"+c.n+"</td><td>"+money(c.median)+"</td><td>"+pct(c.chg)+"</td><td>"+c.dom+" (was "+c.domPrev+")</td></tr>"}).join("");
    $("city-oct").innerHTML=MARKET.cities.map(function(c){return "<tr><td>"+c.n+"</td><td>"+c.closed.toLocaleString("en-US")+"</td><td>"+money(c.median)+"</td><td>"+c.pct+"%</td><td>"+c.dom+"</td></tr>"}).join("");
    $("mk-upd").textContent=MARKET.updated;$("mk-per").textContent=MARKET.period;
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
    var af=["a-income","a-debts","a-down","a-rate","a-term","a-tax","a-dti"],ae={};
    af.forEach(function(i){ae[i]=$(i)});
    var afford=function(){
      var inc=num(ae["a-income"])/12,dti=parseFloat(ae["a-dti"].value)/100,debts=num(ae["a-debts"]),down=num(ae["a-down"]),rate=num(ae["a-rate"]),n=(parseInt(ae["a-term"].value,10)||30)*12,tx=num(ae["a-tax"]);
      function solve(rt){
        var budget=Math.max(inc*dti-debts,0),pi=Math.max(budget-tx,0),r=rt/100/12;
        var loan=r===0?pi*n:pi*(1-Math.pow(1+r,-n))/r;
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

  /* Closing cost range */
  if($("c-loan")){
    var cc=function(){var L=num($("c-loan"));$("c-range").textContent=money(L*0.02)+" to "+money(L*0.05)};
    $("c-loan").addEventListener("input",cc);cc();
  }

  /* Signup boxes: text depends on the page type; links carry a tracking tag */
  var HOOKS={
    general:["Get the Phoenix rate brief, free","One short email every Thursday for Phoenix-area buyers and homeowners: this week’s rates, a real payment example, and one thing explained. 3 minutes.","Send me the weekly brief"],
    calculator:["Re-run this payment every Thursday","One email: this week’s Phoenix rate, what it does to a $450,000 payment, and one thing explained. 3 minutes. Free.","Send me Thursday’s rate brief"],
    rates:["Rates move on Thursdays. So does this email.","The new rate, the change, and what it does to a payment, in one short email.","Get the weekly brief"],
    "program-guide":["Know which program fits before you talk to a lender","A weekly email that explains one loan program or term in plain English, plus this week’s rates. No sales pitch.","Get the weekly brief"],
    "local-costs":["Don’t get surprised at closing","Each Thursday: this week’s rates, a payment example with taxes and insurance, and one Arizona cost explained.","Send me the weekly brief"],
    "market-report":["Get next month’s numbers in your inbox","The Phoenix market figures, charted and explained, plus this week’s rates every Thursday.","Get the weekly brief"],
    buyer:["Walk into the lender’s office prepared","The first-time buyer checklist, plus a Thursday email with this week’s rates and a real Phoenix payment example. Free.","Send me the checklist"],
    checklist:["Get the one-page PDF checklist","We’ll email you the printable version, then a short Thursday brief with this week’s rates and one thing explained.","Email me the PDF"],
    wait:["Waiting or buying? Follow the numbers, not the headlines","Each Thursday: the rate, what it does to a payment, and how Phoenix prices and inventory moved. Facts, no predictions.","Get the weekly brief"],
    seller:["Know what buyers can afford at your price","Each Thursday: this week’s rates, what they do to a buyer’s payment, and how long Phoenix homes are taking to sell.","Get the weekly brief"],
    investor:["Does the next Phoenix rental pencil out?","Each Thursday: this week’s rates, what they do to a rental’s cash flow, and Phoenix inventory and price trends.","Get the weekly brief"],
    agents:["Send your clients the numbers, not the noise","A short Thursday email you can forward: rates, a payment example and one thing explained in plain English. No sales pitch.","Send me the weekly brief"],
    limits:["We’ll tell you when the limits change","Loan limits reset every January. The Thursday email covers the change, plus this week’s rates and what they do to a payment.","Get the weekly brief"]
  };
  var PAGEHOOK={"/mortgage-payment-calculator/":"buyer","/how-much-house-can-i-afford-phoenix/":"buyer","/payment-on-450000-house-phoenix/":"buyer","/should-i-wait-for-mortgage-rates-phoenix/":"wait","/seller-net-proceeds-calculator-phoenix/":"seller","/rental-property-cash-flow-calculator-phoenix/":"investor","/first-time-home-buyer-checklist-phoenix/":"checklist","/for-agents-and-loan-officers-phoenix/":"agents","/pay-off-mortgage-early/":"calculator","/phoenix-mortgage-rates/":"rates","/fha-vs-conventional-vs-va-loans/":"program-guide","/arizona-property-tax-maricopa/":"local-costs","/closing-costs-arizona-buyers/":"local-costs","/phoenix-housing-market/":"market-report"};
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
