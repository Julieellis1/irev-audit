
/* Hark dashboard layer (v3 skin): chart suite, tile map, multi-state
   compare picker, flag heat table and the Explore directory, driven by
   the generated irev-data.json and drawn in the Stitch palette. Every
   block is guarded by its host element, so this file can be loaded on
   the overview and on the Explore landing. */
(function(){
  var ANOM=['NO_EXIF','NON_BVAS','LATE_CAPTURE','GPS_PRESENT','PRE_POLL_CAPTURE','PRE_ELECTION_CAPTURE'];
  var INTEG=['QUANT_MISMATCH','TIME_FIELD_MISMATCH','SOFTWARE_ANOMALY','EXIF_PROFILE_MISMATCH','UPLOAD_CAPTURE_GAP'];
  var ALLF=ANOM.concat(INTEG);
  var SKY='#3198DC', PRI='#006194', GOLD='#FE932C', GOLDD='#D97707',
      RED='#E02928', REDD='#BB0112', INK='#181C20';
  var PAL=['#3198DC','#FE932C','#E02928','#006194'];
  var TILES=[
    ['Sokoto','SOK',0,0],['Zamfara','ZAM',1,0],['Katsina','KAT',2,0],['Kano','KAN',3,0],['Jigawa','JIG',4,0],['Yobe','YOB',5,0],['Borno','BOR',6,0],
    ['Kebbi','KEB',0,1],['Niger','NIG',1,1],['Kaduna','KAD',2,1],['Bauchi','BAU',3,1],['Gombe','GOM',4,1],['Adamawa','ADA',5,1],
    ['Oyo','OYO',0,2],['Kwara','KWA',1,2],['FCT Abuja','FCT',2,2],['Nasarawa','NAS',3,2],['Plateau','PLA',4,2],['Taraba','TAR',5,2],
    ['Ogun','OGU',0,3],['Osun','OSU',1,3],['Ekiti','EKI',2,3],['Kogi','KOG',3,3],['Benue','BEN',4,3],
    ['Lagos','LAG',0,4],['Ondo','OND',1,4],['Edo','EDO',2,4],['Anambra','ANA',3,4],['Enugu','ENU',4,4],['Ebonyi','EBO',5,4],['Cross River','CRS',6,4],
    ['Delta','DEL',2,5],['Imo','IMO',3,5],['Abia','ABI',4,5],['Akwa Ibom','AKW',5,5],
    ['Bayelsa','BAY',2,6],['Rivers','RIV',3,6]];
  function $(id){ return document.getElementById(id); }
  function fmt(n){ return Number(n).toLocaleString('en-US'); }
  function escH(s){ return String(s).replace(/[&<>"]/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function bandColor(r){ return r>=85?SKY : r>=60?GOLD : RED; }
  function tileShade(r){ return r>=99?'#004A72' : r>=95?PRI : r>=85?'#1F6FA8' : r>=60?'#9A4F00' : REDD; }
  function flagN(s,f){ return (s.flags&&s.flags[f])?s.flags[f].count:0; }
  function flagP(s,f){ return (s.flags&&s.flags[f])?s.flags[f].pct:0; }
  var hosts=['c-rate','tmap','cp-pick','dir-tb'];
  if(!hosts.some(function(id){ return $(id); })) return;
  fetch('irev-data.json').then(function(r){ return r.json(); })
    .then(init).catch(function(){});
  function init(DATA){
    var S=DATA.audited_states||[];
    var byName={};
    S.forEach(function(s){ byName[s.state]=s; });
    if(window.Chart){
      Chart.defaults.font.family="'Instrument Sans',system-ui,sans-serif";
      Chart.defaults.color='#3F4850';
      Chart.defaults.borderColor='#EBEEF4';
      charts(S);
      compare(S);
      lgaChart(S);
    }
    tileMap(S, byName);
    directory(DATA, S);
  }
  function charts(S){
    var sorted=S.slice().sort(function(a,b){ return b.upload_rate-a.upload_rate; });
    var names=sorted.map(function(s){ return s.state; });
    var el=$('c-rate');
    if(el) new Chart(el,{type:'bar',data:{labels:names,datasets:[
      {type:'bar',label:'Upload rate %',data:sorted.map(function(s){ return s.upload_rate; }),
       backgroundColor:sorted.map(function(s){ return bandColor(s.upload_rate); })},
      {type:'line',label:'85% mark',data:sorted.map(function(){ return 85; }),
       borderColor:INK,borderDash:[6,4],borderWidth:1.5,pointRadius:0}]},
      options:{responsive:true,maintainAspectRatio:false,
        scales:{y:{min:0,max:100,ticks:{callback:function(v){ return v+'%'; }}}},
        plugins:{legend:{display:false},
          tooltip:{callbacks:{label:function(t){ return ' '+fmt(t.parsed.y,1)+'% uploaded'; }}}}}});
    el=$('c-dev');
    if(el){
      var tb=S.reduce(function(a,s){ return a+s.bvas_captures; },0),
          to=S.reduce(function(a,s){ return a+s.other_device; },0),
          tf=S.reduce(function(a,s){ return a+s.failed; },0);
      new Chart(el,{type:'doughnut',data:{labels:['BVAS (EMP2920)','Other or unknown device','Failed to process'],
        datasets:[{data:[tb,to,tf],backgroundColor:[SKY,GOLD,RED],borderColor:'#FFFFFF',borderWidth:2}]},
        options:{responsive:true,maintainAspectRatio:false,cutout:'60%',
          plugins:{legend:{position:'bottom'},
            tooltip:{callbacks:{label:function(t){ return ' '+t.label+': '+fmt(t.parsed); }}}}}});
    }
    el=$('c-flags');
    if(el){
      var defs=[['NO_EXIF',GOLDD],['NON_BVAS',GOLD],['LATE_CAPTURE',SKY],['QUANT_MISMATCH',RED]];
      new Chart(el,{type:'bar',data:{labels:names,datasets:defs.map(function(d){
        return {label:d[0],data:sorted.map(function(s){ return flagN(s,d[0]); }),
                backgroundColor:d[1]}; })},
        options:{responsive:true,maintainAspectRatio:false,
          scales:{x:{stacked:true},y:{stacked:true}},
          plugins:{legend:{position:'bottom'}}}});
    }
    el=$('c-fp');
    if(el) new Chart(el,{type:'bar',data:{labels:names,datasets:[
      {label:'Modal fingerprint share %',data:sorted.map(function(s){ return s.modal_fingerprint_share; }),
       backgroundColor:PRI}]},
      options:{responsive:true,maintainAspectRatio:false,
        scales:{y:{min:0,max:100,ticks:{callback:function(v){ return v+'%'; }}}},
        plugins:{legend:{display:false}}}});
    el=$('c-fail');
    if(el) new Chart(el,{type:'bar',data:{labels:names,datasets:[
      {label:'Failed to process',data:sorted.map(function(s){ return s.failed; }),
       backgroundColor:RED}]},
      options:{responsive:true,maintainAspectRatio:false,
        plugins:{legend:{display:false},
          tooltip:{callbacks:{label:function(t){ return ' '+fmt(t.parsed.y)+' files'; }}}}}});
  }
  var lgaInst=null;
  function lgaChart(S){
    var sel=$('lga-state-sel'), el=$('c-lga');
    if(!sel||!el) return;
    sel.innerHTML=S.map(function(s,i){
      return '<option value="'+i+'">'+escH(s.state)+'</option>'; }).join('');
    function draw(){
      var s=S[parseInt(sel.value,10)], L=s.lga_breakdown||[];
      var inner=$('lga-in');
      if(inner) inner.style.width=Math.max(640,L.length*44)+'px';
      if(lgaInst) lgaInst.destroy();
      lgaInst=new Chart(el,{type:'bar',data:{labels:L.map(function(l){ return l.lga; }),
        datasets:[
          {label:'Uploaded',data:L.map(function(l){ return l.uploaded; }),backgroundColor:SKY},
          {label:'Missing',data:L.map(function(l){ return l.missing; }),backgroundColor:RED}]},
        options:{responsive:true,maintainAspectRatio:false,
          scales:{x:{stacked:true},y:{stacked:true}},
          plugins:{legend:{position:'bottom'},
            tooltip:{callbacks:{footer:function(t){
              var l=L[t[0].dataIndex];
              return 'Upload '+l.upload_rate+'% · BVAS '+l.bvas_share+'%'; }}}}}});
    }
    sel.addEventListener('change',draw);
    draw();
  }
  function tileMap(S, byName){
    var tm=$('tmap');
    if(!tm) return;
    tm.innerHTML=TILES.map(function(t){
      var s=byName[t[0]];
      if(s) return '<a class="tile" href="'+s.state_file+'" title="'+escH(t[0])+': '+
        s.upload_rate+'% uploaded" style="background:'+tileShade(s.upload_rate)+'">'+t[1]+'</a>';
      return '<span class="tile" title="'+escH(t[0])+': not yet audited">'+t[1]+'</span>';
    }).join('');
  }
  var cpSel=[];
  function compare(S){
    var pick=$('cp-pick');
    if(!pick) return;
    cpSel=S.slice(0,3).map(function(s){ return s.state; });
    var inst=null;
    function renderPick(){
      pick.innerHTML=S.map(function(s){
        var on=cpSel.indexOf(s.state)>=0;
        var dis=!on&&cpSel.length>=4;
        return '<button type="button" data-s="'+escH(s.state)+'" class="'+(on?'on':'')+'"'+
          (dis?' disabled':'')+' aria-pressed="'+on+'">'+escH(s.state)+'</button>';
      }).join('');
      var note=$('cp-n');
      if(note) note.textContent=cpSel.length+' of '+S.length+' audited states selected. Pick two to four.';
    }
    function render(){
      renderPick();
      var sel=cpSel.map(function(n){ return S.find(function(s){ return s.state===n; }); })
                   .filter(Boolean);
      var el=$('c-cmp');
      if(el){
        if(inst) inst.destroy();
        inst=new Chart(el,{type:'bar',data:{
          labels:['Upload rate','BVAS share of examined','Flagged share of uploaded'],
          datasets:sel.map(function(s,i){
            return {label:s.state,backgroundColor:PAL[i%PAL.length],data:[
              s.upload_rate,
              s.examined?Math.round(1000*s.bvas_captures/s.examined)/10:0,
              s.uploaded?Math.round(1000*s.flagged/s.uploaded)/10:0]}; })},
          options:{responsive:true,maintainAspectRatio:false,
            scales:{y:{min:0,max:100,ticks:{callback:function(v){ return v+'%'; }}}},
            plugins:{legend:{position:'bottom'}}}});
      }
      var multi=$('cp-multi');
      if(multi){
        multi.innerHTML=ALLF.map(function(f){
          var avg=S.reduce(function(a,s){ return a+flagP(s,f); },0)/(S.length||1);
          var mx=Math.max.apply(null,sel.map(function(s){ return flagP(s,f); }).concat([avg,1]));
          var rows=sel.map(function(s,i){
            var v=flagP(s,f);
            return '<div class="smrow"><div style="display:flex;justify-content:space-between;gap:10px">'+
              '<span style="font-weight:600">'+escH(s.state)+'</span>'+
              '<span class="num" style="font-weight:600">'+v.toFixed(1)+'%</span></div>'+
              '<div class="bar"><div style="width:'+(100*v/mx).toFixed(1)+'%;background:'+PAL[i%PAL.length]+'"></div>'+
              '<div class="avg" style="left:calc('+(100*avg/mx).toFixed(1)+'% - 1px)" title="Audited-state average '+avg.toFixed(1)+'%"></div></div></div>';
          }).join('');
          return '<div class="card" style="padding:14px 16px"><span class="chip '+
            (INTEG.indexOf(f)>=0?'rk':'wr')+'">'+f+'</span>'+rows+
            '<p class="small" style="margin:8px 0 0">Black tick: average across audited states, '+avg.toFixed(1)+'%.</p></div>';
        }).join('');
      }
      var hm=$('hm');
      if(hm){
        var mxA=1, mxI=1;
        S.forEach(function(s){ ANOM.forEach(function(f){ mxA=Math.max(mxA,flagP(s,f)); });
                               INTEG.forEach(function(f){ mxI=Math.max(mxI,flagP(s,f)); }); });
        var head='<thead><tr><th>State</th>'+ALLF.map(function(f){ return '<th>'+f+'</th>'; }).join('')+'</tr></thead>';
        var body=S.map(function(s){
          var cells=ALLF.map(function(f){
            var p=flagP(s,f), integ=INTEG.indexOf(f)>=0,
                mx=integ?mxI:mxA, a=(0.85*Math.sqrt(p/mx)).toFixed(2),
                bg=integ?('rgba(224,41,40,'+a+')'):('rgba(217,119,7,'+a+')');
            return '<td style="background:'+bg+'" title="'+escH(s.state)+' '+f+': '+
              fmt(flagN(s,f))+' units, '+p.toFixed(1)+'% of uploaded">'+p.toFixed(1)+'</td>';
          }).join('');
          return '<tr><td><a class="link" href="'+s.flags_file+'">'+escH(s.state)+'</a></td>'+cells+'</tr>';
        }).join('');
        hm.innerHTML=head+'<tbody>'+body+'</tbody>';
      }
    }
    pick.addEventListener('click',function(e){
      var b=e.target.closest('[data-s]');
      if(!b||b.disabled) return;
      var n=b.getAttribute('data-s'), i=cpSel.indexOf(n);
      if(i>=0){ if(cpSel.length<=2) return; cpSel.splice(i,1); }
      else { if(cpSel.length>=4) return; cpSel.push(n); }
      render();
    });
    render();
  }
  function directory(DATA, S){
    var tb=$('dir-tb');
    if(!tb) return;
    var pend=DATA.pending_states||[];
    var all=S.map(function(s){ return {name:s.state,audited:true,s:s}; })
      .concat(pend.map(function(p){ return {name:p.state,audited:false,p:p}; }))
      .sort(function(a,b){ return a.name.localeCompare(b.name); });
    var f='all', q='';
    function setCounts(){
      var na=$('n-all'), nb=$('n-a'), nc=$('n-p');
      if(na) na.textContent=' ('+(S.length+pend.length)+')';
      if(nb) nb.textContent=' ('+S.length+')';
      if(nc) nc.textContent=' ('+pend.length+')';
    }
    function bandChip(r){
      if(r>=85) return '<span class="chip ok">85%+ · Most sheets in</span>';
      if(r>=60) return '<span class="chip wr">60 to 84% · Gaps to check</span>';
      return '<span class="chip rk">Below 60% · Many missing</span>';
    }
    function draw(){
      var rows=all.filter(function(r){
        if(f==='a'&&!r.audited) return false;
        if(f==='p'&&r.audited) return false;
        return !q||r.name.toLowerCase().indexOf(q)>=0;
      });
      tb.innerHTML=rows.map(function(r){
        if(!r.audited) return '<tr><td style="font-weight:600">'+escH(r.name)+'</td>'+
          '<td><span class="chip mi">Pending</span></td>'+
          '<td class="num">'+r.p.lgas+'</td><td class="num">–</td><td class="num">–</td>'+
          '<td style="color:#707881">Not yet audited</td><td class="num">–</td></tr>';
        var s=r.s;
        return '<tr><td><a class="link" href="'+s.explore_file+'">'+escH(s.state)+'</a></td>'+
          '<td><span class="chip ok">Audited</span></td>'+
          '<td class="num">'+s.lgas+'</td><td class="num">'+fmt(s.expected)+'</td>'+
          '<td class="num">'+fmt(s.uploaded)+'</td>'+
          '<td><span class="num" style="font-weight:600">'+s.upload_rate.toFixed(1)+'%</span> '+bandChip(s.upload_rate)+'</td>'+
          '<td class="num">'+fmt(s.flagged)+'</td></tr>';
      }).join('');
      var n=$('dir-n');
      if(n) n.textContent=rows.length+' of '+all.length+' states shown';
    }
    var seg=$('dir-f');
    if(seg) seg.addEventListener('click',function(e){
      var b=e.target.closest('[data-f]');
      if(!b) return;
      f=b.getAttribute('data-f');
      seg.querySelectorAll('button').forEach(function(x){
        x.classList.toggle('on',x===b); });
      draw();
    });
    var qi=$('dir-q');
    if(qi) qi.addEventListener('input',function(){
      q=qi.value.trim().toLowerCase(); draw(); });
    setCounts();
    draw();
  }
})();
