/* Calculators for the "wait or buy", seller net, rental cash flow and agent pages.
   Reads RATES (assets/rates.js) and MARKET (assets/market.js). Nothing here makes predictions. */
(function(){
  function $(i){return document.getElementById(i)}
  function money(n){var s=Math.round(Math.abs(n)).toLocaleString("en-US");return (n<0?"−":"")+"$"+s}
  function signed(n){return (n>0?"+":n<0?"−":"")+"$"+Math.round(Math.abs(n)).toLocaleString("en-US")}
  function num(el){var v=parseFloat(el.value);return isFinite(v)&&v>0?v:0}
  function pmt(L,rate,n){var r=rate/100/12;if(L<=0)return 0;return r===0?L/n:L*r/(1-Math.pow(1+r,-n))}
  function last(a){return a[a.length-1]}
  function on(ids,fn){ids.forEach(function(i){var e=$(i);if(e){e.addEventListener("input",fn);e.addEventListener("change",fn)}});fn()}
  var MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function mlabel(s){var p=s.split("-");return MN[parseInt(p[1],10)-1]+" "+p[0]}
  var hasR=typeof RATES!=="undefined",hasM=typeof MARKET!=="undefined";
  var R=hasR?last(RATES.y30.series)[1]:7;

  /* ---------- Should I wait? ---------- */
  if($("w-price")&&hasR&&hasM){
    var lp=MARKET.realtor.listPrice,mo=MARKET.realtor.months,nowP=last(lp),agoP=lp[lp.length-13];
    var rAgo=RATES.y30.yearAgo,rNow=R;
    $("w-price").value=nowP;$("w-rate").value=rNow.toFixed(2);
    $("w-m-now").textContent=mlabel(last(mo));$("w-m-ago").textContent=mlabel(mo[mo.length-13]);
    $("w-p-now").textContent=money(nowP);$("w-p-ago").textContent=money(agoP);
    $("w-r-now").textContent=rNow.toFixed(2)+"%";$("w-r-ago").textContent=rAgo.toFixed(2)+"%";
    var payNow=pmt(nowP*0.9,rNow,360),payAgo=pmt(agoP*0.9,rAgo,360);
    $("w-pay-now").textContent=money(payNow);$("w-pay-ago").textContent=money(payAgo);
    $("w-pay-chg").textContent=signed(payNow-payAgo);
    $("w-asof").textContent=RATES.y30.asof;
    on(["w-price","w-down","w-rate"],function(){
      var P=num($("w-price")),d=num($("w-down")),r=num($("w-rate"));
      if(d>95)d=95;
      var base=pmt(P*(1-d/100),r,360),rows="";
      var sc=[["Your numbers today",P,r],["Rate 0.25 point lower",P,r-0.25],["Rate 0.5 point lower",P,r-0.5],["Rate 1 point lower",P,r-1],["Price 3% higher",P*1.03,r],["Price 5% higher",P*1.05,r]];
      sc.forEach(function(s,i){
        var pay=pmt(s[1]*(1-d/100),Math.max(s[2],0),360),diff=pay-base;
        rows+="<tr><td>"+s[0]+"</td><td>"+Math.max(s[2],0).toFixed(2)+"%</td><td>"+money(s[1])+"</td><td><b>"+money(pay)+"</b></td><td class='"+(i===0?"":(diff>0?"up":"down"))+"'>"+(i===0?"–":signed(diff))+"</td></tr>";
      });
      $("w-body").innerHTML=rows;
      var half=base-pmt(P*(1-d/100),Math.max(r-0.5,0),360),three=pmt(P*1.03*(1-d/100),r,360)-base;
      $("w-sum").textContent="On these numbers, a half-point lower rate would cut the payment by about "+money(half)+" a month. A 3% higher price would add about "+money(three)+" a month. Nobody knows which comes first, or whether either happens.";
    });
  }

  /* ---------- Seller net proceeds ---------- */
  if($("s-price")){
    on(["s-price","s-payoff","s-comm","s-conc","s-close","s-prep"],function(){
      var P=num($("s-price")),pay=num($("s-payoff")),cm=P*num($("s-comm"))/100,cn=P*num($("s-conc"))/100,cl=P*num($("s-close"))/100,pr=num($("s-prep"));
      var net=P-cm-cn-cl-pr-pay;
      $("s-net").textContent=money(net);
      $("s-body").innerHTML=
        "<tr><td>Sale price</td><td>"+money(P)+"</td></tr>"+
        "<tr><td>Agent commissions</td><td>−"+money(cm)+"</td></tr>"+
        "<tr><td>Concessions to the buyer</td><td>−"+money(cn)+"</td></tr>"+
        "<tr><td>Title, escrow and other closing costs</td><td>−"+money(cl)+"</td></tr>"+
        "<tr><td>Repairs and prep</td><td>−"+money(pr)+"</td></tr>"+
        "<tr><td>Mortgage payoff</td><td>−"+money(pay)+"</td></tr>"+
        "<tr><td><b>Estimated cash to you</b></td><td><b>"+money(net)+"</b></td></tr>";
      if(hasR){
        var rows="";
        [5,10,20].forEach(function(d){var L=P*(1-d/100);rows+="<tr><td>"+d+"%</td><td>"+money(P*d/100)+"</td><td><b>"+money(pmt(L,R,360))+"</b></td></tr>"});
        $("sb-body").innerHTML=rows;
        $("sb-rate").textContent=R.toFixed(2)+"%";$("sb-asof").textContent=RATES.y30.asof;
      }
    });
  }

  /* ---------- Rental cash flow ---------- */
  if($("r-price")){
    if(hasR)$("r-rate").value=R.toFixed(2);
    on(["r-price","r-down","r-rate","r-rent","r-tax","r-ins","r-hoa","r-vac","r-maint","r-mgmt","r-cash"],function(){
      var P=num($("r-price")),d=num($("r-down")),r=num($("r-rate")),rent=num($("r-rent")),tax=num($("r-tax"))/12,ins=num($("r-ins"))/12,hoa=num($("r-hoa"));
      var vac=rent*num($("r-vac"))/100,mt=rent*num($("r-maint"))/100,mg=rent*num($("r-mgmt"))/100;
      if(d>100)d=100;
      var down=P*d/100,loan=P-down,pi=pmt(loan,r,360);
      var egi=rent-vac,opex=tax+ins+hoa+mt+mg,noi=egi-opex,cf=noi-pi;
      var cashIn=down+num($("r-cash"));
      $("r-cf").textContent=signed(cf);$("r-cfy").textContent=signed(cf*12);
      $("r-noi").textContent=money(noi*12);
      $("r-cap").textContent=P>0?(noi*12/P*100).toFixed(1)+"%":"–";
      $("r-coc").textContent=cashIn>0?(cf*12/cashIn*100).toFixed(1)+"%":"–";
      $("r-dscr").textContent=pi>0?(noi/pi).toFixed(2):"–";
      $("r-body").innerHTML=
        "<tr><td>Rent</td><td>"+money(rent)+"</td></tr>"+
        "<tr><td>Vacancy</td><td>−"+money(vac)+"</td></tr>"+
        "<tr><td>Property tax</td><td>−"+money(tax)+"</td></tr>"+
        "<tr><td>Insurance</td><td>−"+money(ins)+"</td></tr>"+
        "<tr><td>HOA</td><td>−"+money(hoa)+"</td></tr>"+
        "<tr><td>Maintenance</td><td>−"+money(mt)+"</td></tr>"+
        "<tr><td>Management</td><td>−"+money(mg)+"</td></tr>"+
        "<tr><td>Loan payment (principal and interest)</td><td>−"+money(pi)+"</td></tr>"+
        "<tr><td><b>Monthly cash flow</b></td><td><b>"+signed(cf)+"</b></td></tr>";
    });
  }

  /* ---------- Agent / loan officer forwardable blurb ---------- */
  if($("ag-text")&&hasR&&hasM){
    var P2=450000,pNow=pmt(P2*0.9,R,360),pAgo=pmt(P2*0.9,RATES.y30.yearAgo,360);
    var t="Phoenix mortgage rates this week ("+RATES.y30.asof+"): the 30-year fixed averaged "+R.toFixed(2)+"% (Freddie Mac), compared with "+RATES.y30.yearAgo.toFixed(2)+"% a year ago.\n\n"+
      "What that means for a payment: on a $450,000 home with 10% down, principal and interest is about "+money(pNow)+" a month, versus about "+money(pAgo)+" at last year’s rate. Taxes, insurance and mortgage insurance are extra.\n\n"+
      "Phoenix market: "+MARKET.pr.inventory.toLocaleString("en-US")+" homes were for sale, with "+MARKET.pr.monthsSupply+" months of supply and a typical "+MARKET.pr.dom+" days on market (Phoenix REALTORS, "+MARKET.period+").\n\n"+
      "Numbers and sources: https://valleyratewatch.com/phoenix-housing-market/\n"+
      "National averages for education, not a rate quote or loan offer.";
    $("ag-text").value=t;
    $("ag-copy").addEventListener("click",function(){
      var b=this;
      function done(){b.textContent="Copied";setTimeout(function(){b.textContent="Copy this week’s blurb"},1800)}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText($("ag-text").value).then(done,function(){$("ag-text").select();document.execCommand("copy");done()})}
      else{$("ag-text").select();document.execCommand("copy");done()}
    });
  }
})();
