(function(){
  function $(i){return document.getElementById(i)}
  function money(n){return "$"+Math.round(n).toLocaleString("en-US")}
  function num(el){var v=parseFloat(el.value);return isFinite(v)&&v>0?v:0}
  function pmt(L,rate,n){var r=rate/100/12;if(L<=0)return 0;return r===0?L/n:L*r/(1-Math.pow(1+r,-n))}
  function dur(m){var y=Math.floor(m/12),mo=m%12;return (y?y+" yr ":"")+(mo||!y?mo+" mo":"")}
  var calc=null;

  /* Old links like valleyratewatch.com/#payoff still work */
  if(location.pathname==="/"||location.pathname==="/index.html"){
    var old={"payoff":"/pay-off-mortgage-early/","guides":"/guides/","issues":"/newsletter/","issue-1":"/newsletter/","issue-2":"/newsletter/","issue-3":"/newsletter/"};
    var oh=location.hash.replace("#","");
    if(old[oh]){location.replace(old[oh]);return}
  }

  /* Payment calculator */
  if($("price")){
    var ids=["price","down","rate","term","tax","ins"],el={};
    ids.forEach(function(i){el[i]=$(i)});
    calc=function(){
      var price=num(el.price),down=Math.min(num(el.down),100),rate=num(el.rate),years=parseInt(el.term.value,10)||30;
      var loan=price*(1-down/100),n=years*12,pi=pmt(loan,rate,n),extra=num(el.tax)+num(el.ins);
      $("total").textContent=money(pi+extra);$("pi").textContent=money(pi);$("extra").textContent=money(extra);$("loan").textContent=money(loan);
      var h="";
      [-1,-0.5,0.5,1].forEach(function(d){
        var r2=Math.max(rate+d,0),p2=pmt(loan,r2,n),diff=p2-pi,cls=diff>0?"up":"down",sign=diff>0?"+":"−";
        h+="<div><span>"+r2.toFixed(3).replace(/0+$/,"").replace(/\.$/,"")+"%</span><b>"+money(p2)+" <span class='"+cls+"'>("+sign+money(Math.abs(diff))+")</span></b></div>";
      });
      $("whatif").innerHTML=h;
    };
    try{
      var q=new URLSearchParams(location.search),qr=parseFloat(q.get("rate")),qt=q.get("term");
      if(isFinite(qr)&&qr>0&&qr<30)el.rate.value=qr.toFixed(2);
      if(qt==="15"||qt==="20"||qt==="30")el.term.value=qt;
    }catch(e){}
    ids.forEach(function(i){el[i].addEventListener("input",calc);el[i].addEventListener("change",calc)});
    calc();
  }

  /* Payoff and amortization */
  if($("p-loan")){
    var pi_=["p-loan","p-rate","p-term","p-extra","p-lump","p-view"],pe={};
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
      var std=schedule(L,rate,base,0,0),acc=schedule(L,rate,base,num(pe["p-extra"]),num(pe["p-lump"]));
      $("s-pay").textContent=money(base);$("s-time").textContent=dur(acc.months);
      $("s-int").textContent=money(Math.max(std.interest-acc.interest,0));$("s-saved").textContent=dur(Math.max(std.months-acc.months,0));
      drawChart(L,std,acc);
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
    pi_.forEach(function(i){pe[i].addEventListener("input",payoff);pe[i].addEventListener("change",payoff)});
    payoff();
  }


  /* Rate strip on every page (numbers live in /assets/rates.js) */
  if($("ratestrip")&&typeof RATES!=="undefined"){
    var sh="";
    ["y30","y15"].forEach(function(k){
      var d=RATES[k],n=d.series.length,cur=d.series[n-1][1],diff=cur-d.series[n-2][1],flat=Math.abs(diff)<0.005;
      var cls=flat?"":(diff>0?"up":"down"),ar=flat?"unch.":(diff>0?"▲ ":"▼ ")+Math.abs(diff).toFixed(2);
      sh+="<span class='rs'>"+d.label.replace("-year","-yr")+" <b>"+cur.toFixed(2)+"%</b> <small class='"+cls+"'>"+ar+"</small></span>";
    });
    $("ratestrip").innerHTML="<div class='in'>"+sh+"<small>Freddie Mac weekly average</small><a href='/phoenix-mortgage-rates/'>Details</a></div>";
  }

  /* Phoenix numbers: payment now vs a year ago */
  if($("pn-body")&&typeof RATES!=="undefined"){
    var d30=RATES.y30,now=d30.series[d30.series.length-1][1],ago=d30.yearAgo,dp=10;
    var draw=function(){
      var rows="";
      [350000,400000,450000,500000,550000,600000,650000].forEach(function(p){
        var L=p*(1-dp/100),a=pmt(L,now,360),b=pmt(L,ago,360),df=a-b;
        rows+="<tr><td>"+money(p)+"</td><td>"+money(a)+"</td><td>"+money(b)+"</td><td class='"+(df>0?"up":"down")+"'>"+(df>0?"+":"−")+money(Math.abs(df))+"</td></tr>";
      });
      $("pn-body").innerHTML=rows;
      $("pn-now").textContent=now.toFixed(2)+"%";$("pn-ago").textContent=ago.toFixed(2)+"%";$("pn-asof").textContent=d30.asof;
      $("pn-dp").textContent=dp+"%";
    };
    draw();
    var seg=$("pn-seg");
    if(seg)seg.addEventListener("click",function(e){
      var b=e.target.closest("button");if(!b)return;
      dp=parseInt(b.getAttribute("data-dp"),10);
      Array.prototype.forEach.call(seg.querySelectorAll("button"),function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});
      draw();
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
    ["y30","y15"].forEach(function(k){
      var d=RATES[k],n=d.series.length,cur=d.series[n-1][1],prev=d.series[n-2][1],diff=cur-prev,flat=Math.abs(diff)<0.005;
      var cls=flat?"":(diff>0?"up":"down"),arrow=flat?"No change":(diff>0?"▲ ":"▼ ")+Math.abs(diff).toFixed(2)+" from prior week";
      h+="<div class='tile'><div class='tl'>"+d.label+"</div><div class='tv'>"+cur.toFixed(2)+"%</div>"+spark(d.series)+"<div class='tc "+cls+"'>"+arrow+"</div><div class='ty'>"+d.yearAgo.toFixed(2)+"% a year ago · week ending "+d.asof+"</div><button type='button' class='use' data-rate='"+cur.toFixed(2)+"'>Use "+cur.toFixed(2)+"% in the calculator</button></div>";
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

  /* Newsletter call to action, shown at the end of every article */
  function nlHtml(){
    return "<h3>Get the Phoenix rate brief, free</h3><p>One short email a week for Phoenix-area buyers and homeowners. No sales pitch, just clear numbers in plain English.</p><ul><li>This week’s mortgage rates and what moved</li><li>A real payment example, with the math shown</li><li>One loan term or program explained, no jargon</li></ul><a class='btn' href='https://valleyratewatch.beehiiv.com/subscribe' rel='noopener'>Send me the weekly brief</a><p class='fine'>Free. One email a week. No spam, and you can unsubscribe anytime.</p>";
  }
  Array.prototype.forEach.call(document.querySelectorAll(".nl"),function(n){n.innerHTML=nlHtml()});

  /* Theme toggle */
  var tb=$("theme");
  if(tb)tb.addEventListener("click",function(){
    var root=document.documentElement,cur=root.getAttribute("data-theme")||(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
    root.setAttribute("data-theme",cur==="dark"?"light":"dark");
  });
})();
