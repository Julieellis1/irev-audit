
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function chip(cls,txt){return '<span class="chip '+cls+'">'+esc(txt)+'</span>'}
function flagChips(u){
  var out=[];
  (u.a||[]).forEach(function(f){out.push(chip('wr',f))});
  (u.i||[]).forEach(function(f){out.push(chip('rk',f))});
  return out;
}
function statusChip(u){
  if(!u.u) return chip('mi','Not uploaded');
  if(u.st==='failed') return chip('ok','Uploaded');
  return chip('ok','Uploaded');
}
function secondChips(u){
  var out=flagChips(u);
  if(u.u&&u.st==='failed') out.push(chip('','Not examined'));
  if(u.u&&u.st==='ok'&&u.dc==='BVAS'&&out.length===0) out.push(chip('in','BVAS'));
  if(u.u&&u.st==='ok'&&u.dc==='No device recorded'&&out.length===0) out.push(chip('','No device recorded'));
  return out;
}
function checkRow(ok,label,result){
  var badge=ok?'<span class="badge ok">'+CHECK+'</span>':'<span class="badge bad">'+ALERT+'</span>';
  return '<div class="kv" style="justify-content:flex-start;min-height:60px">'+badge+
    '<span style="flex:1;color:#181C20;font-size:15px">'+esc(label)+'</span>'+
    '<span style="font-size:13px">'+esc(result)+'</span></div>';
}
var CHECK='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#006194" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l4.5 4.5L19 7"></path></svg>';
var ALERT='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E02928" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6v8M12 18v.01"></path></svg>';

function detailHTML(u, meta){
  var h='';
  var nflags=(u.a||[]).length+(u.i||[]).length;
  h+='<section class="detailsec" style="margin-top:0"><div class="shead"><h2>Capture check</h2><span class="num small">'+nflags+' flags raised</span></div>';
  if(u.st==='failed'){
    h+='<div class="card" style="padding:16px"><p style="margin:0">This upload could not be examined. The portal record for this unit holds no usable file path, so there is no file to open or check. It is counted apart and carries no flags.</p></div>';
  } else if(!u.u){
    h+='<div class="card" style="padding:16px"><p style="margin:0">No result sheet was uploaded for this polling unit. There is no file to check.</p></div>';
  } else {
    if(nflags) h+='<div class="fl" style="margin:0 0 10px">'+flagChips(u).join('')+'</div>';
    h+='<p class="small">Flags mark differences from a genuine BVAS capture. They are a reason to look closer, not proof of wrongdoing.</p>';
    h+='</section>';
    // Result sheet
    h+='<section class="detailsec"><div class="shead"><h2>Result sheet</h2></div><div class="card">';
    if(u.pk==='pdf'){
      h+='<iframe title="Result sheet" loading="lazy" src="'+esc(u.doc)+'" style="width:100%;height:430px;border:0;background:#fff"></iframe>';
    } else if(u.pk==='jpg'){
      h+='<img alt="Result sheet" loading="lazy" src="'+esc(u.prev)+'" style="width:100%;display:block;background:#F1F4FA">';
    } else {
      h+='<div style="padding:16px" class="small">No preview available for this file.</div>';
    }
    h+='<div style="padding:14px 16px;border-top:1px solid #DBE3EE">';
    if(u.doc) h+='<a class="btn pri" href="'+esc(u.doc)+'" target="_blank" rel="noopener">Open original on IReV</a>';
    h+='<p class="small" style="margin:10px 0 0">The original file stays on INEC\u2019s server.</p></div></div></section>';
    // Capture details
    h+='<section class="detailsec"><div class="shead"><h2>Capture details</h2></div><div class="card"><div class="list">';
    h+='<div class="kv"><span>Device model</span><span>'+esc(u.dev||'None recorded')+'</span></div>';
    h+='<div class="kv"><span>Device class</span><span>'+esc(u.dc||'None recorded')+'</span></div>';
    h+='<div class="kv"><span>Captured</span><span class="num">'+esc(u.cap||'Not recorded')+'</span></div>';
    h+='<div class="kv"><span>Uploaded</span><span class="num">'+esc(u.up||'Not recorded')+'</span></div>';
    h+='<div class="kv"><span>GPS location</span><span class="num">'+(u.gps?esc(u.gps):'None recorded')+'</span></div>';
    h+='<div class="kv"><span>Editing software</span><span>'+esc(u.sw||'None recorded')+'</span></div>';
    if(u.dims) h+='<div class="kv"><span>Image size</span><span class="num">'+esc(u.dims)+'</span></div>';
    if(u.fsize) h+='<div class="kv"><span>File size</span><span class="num">'+esc(u.fsize)+'</span></div>';
    h+='</div></div></section>';
    // Compared with a genuine BVAS file
    h+='<section class="detailsec"><div class="shead"><h2>Compared with a genuine BVAS file</h2></div><div class="card"><div class="list">';
    var A=u.a||[], I=u.i||[];
    var hasExif=!!u.exif;
    h+=checkRow(u.dc==='BVAS','Captured on the BVAS device', u.dc==='BVAS'?'EMP2920':(u.dev||'No device recorded'));
    h+=checkRow(hasExif&&I.indexOf('EXIF_PROFILE_MISMATCH')<0,'EXIF structure matches a genuine capture', !hasExif?'No EXIF in file':(I.indexOf('EXIF_PROFILE_MISMATCH')<0?'Complete':'Incomplete'));
    h+=checkRow(hasExif&&I.indexOf('TIME_FIELD_MISMATCH')<0,'Time fields agree with each other', !hasExif?'No EXIF in file':(I.indexOf('TIME_FIELD_MISMATCH')<0?'Agree':'Disagree'));
    h+=checkRow(I.indexOf('SOFTWARE_ANOMALY')<0,'Camera software, not an editor', u.sw?(I.indexOf('SOFTWARE_ANOMALY')<0?u.sw:'Differs from this device\u2019s camera software'):'None recorded');
    h+=checkRow(I.indexOf('QUANT_MISMATCH')<0,'JPEG fingerprint matches the device', I.indexOf('QUANT_MISMATCH')<0?'Match':'Different');
    if(I.indexOf('UPLOAD_CAPTURE_GAP')>=0) h+=checkRow(false,'Captured before it was uploaded','Capture after upload');
    h+='</div></div></section>';
    // Full EXIF
    h+='<section class="detailsec"><div class="shead"><h2>Full EXIF record</h2></div><div class="card">';
    if(u.exif){ h+='<div class="exifdump">'+esc(u.exif)+'</div>'; }
    else { h+='<div style="padding:16px" class="small">The served file carries no EXIF record. Nothing in the file shows when, where, or on what device it was captured.</div>'; }
    if(u.sha) h+='<div class="kv"><span>SHA-256 of file</span><span class="mono" style="font-size:11px;word-break:break-all;text-align:right">'+esc(u.sha)+'</span></div>';
    if(u.dqt) h+='<div class="kv"><span>JPEG fingerprint (DQT hash)</span><span class="mono" style="font-size:11px;word-break:break-all;text-align:right">'+esc(u.dqt)+'</span></div>';
    h+='</div></section>';
    // Timeline
    h+='<section class="detailsec"><div class="shead"><h2>Timeline</h2></div><div class="card" style="padding:16px 16px 4px">';
    h+=tlRow('#707881','Election day','25 Feb 2023',true);
    h+=tlRow('#D97707','Photo captured', u.cap?(u.cap+(u.rel?' \u00B7 '+u.rel:'')):'Not recorded', !!u.up);
    h+=tlRow('#3198DC','Uploaded to IReV', u.up||'Not recorded', false);
    h+='</div></section>';
  }
  if(u.st==='failed'||!u.u){ /* close the capture check section for these states */ h+='</section>'; }
  // Prev / next
  if(meta&&meta.prev||meta&&meta.next){
    h+='<div style="display:flex;justify-content:space-between;gap:12px;margin-top:22px">';
    h+=meta.prev?'<a class="btn" href="#pu-'+meta.prev+'">\u2039 Previous unit</a>':'<span></span>';
    h+=meta.next?'<a class="btn" href="#pu-'+meta.next+'">Next unit \u203A</a>':'<span></span>';
    h+='</div>';
  }
  return h;
}
function tlRow(color,title,sub,line){
  return '<div style="display:flex;gap:14px"><div style="display:flex;flex-direction:column;align-items:center">'+
  '<span style="width:12px;height:12px;border-radius:6px;background:'+color+';margin-top:4px"></span>'+
  (line?'<span style="flex:1;width:2px;background:#DBE3EE;margin:4px 0"></span>':'')+
  '</div><div style="padding-bottom:18px"><div style="font-weight:600">'+esc(title)+'</div>'+
  '<div class="num" style="font-size:13px;color:#707881">'+esc(sub)+'</div></div></div>';
}

/* Ward page */
(function(){
  var dataEl=document.getElementById('ward-data');
  if(!dataEl) return;
  var WARD=JSON.parse(dataEl.textContent);
  var units=WARD.units;
  var byCode={}; units.forEach(function(u){byCode[u.c]=u});
  var filter='all', query='', shown=40;
  var listEl=document.getElementById('pu-list');
  var tblEl=document.getElementById('pu-tbody');
  var moreBtn=document.getElementById('pu-more');
  var countEl=document.getElementById('pu-count');
  function matches(u){
    if(filter==='uploaded'&&!u.u) return false;
    if(filter==='missing'&&u.u) return false;
    if(filter==='flagged'&&!((u.a&&u.a.length)||(u.i&&u.i.length))) return false;
    if(query){
      var t=(u.c+' '+u.n+' '+(u.dev||'')).toLowerCase();
      if(t.indexOf(query)<0) return false;
    }
    return true;
  }
  function rowHTML(u){
    var sc=secondChips(u);
    return '<a class="prow" href="#pu-'+u.c+'" data-code="'+u.c+'">'+
      '<div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0">'+
      '<div style="font-weight:600">'+esc(u.n)+'</div><div class="num" style="font-size:13px;color:#707881">'+esc(u.c)+'</div></div>'+
      statusChip(u)+'</div>'+(sc.length?'<div class="fl">'+sc.join('')+'</div>':'')+'</a>';
  }
  function trHTML(u){
    var fl=flagChips(u);
    var dev=u.u?(u.st==='failed'?'Not examined':(u.dc||'None recorded')):'None';
    return '<tr data-code="'+u.c+'" style="cursor:pointer"><td><div style="font-weight:600">'+esc(u.n)+'</div>'+
      '<div class="num" style="font-size:13px;color:#707881">'+esc(u.c)+'</div></td>'+
      '<td>'+(u.u?'Uploaded':'Not uploaded')+'</td><td>'+esc(dev)+'</td>'+
      '<td>'+(fl.length?'<div class="fl" style="margin:0">'+fl.join('')+'</div>':'None')+'</td></tr>';
  }
  function render(){
    var m=units.filter(matches);
    if(countEl) countEl.textContent=m.length+' of '+units.length+' units shown';
    var slice=m.slice(0,shown);
    if(listEl) listEl.innerHTML=slice.map(rowHTML).join('')||'<div style="padding:16px" class="small">No polling units match.</div>';
    if(tblEl) tblEl.innerHTML=slice.map(trHTML).join('')||'<tr><td colspan="4" class="small">No polling units match.</td></tr>';
    if(moreBtn){
      if(m.length>shown){ moreBtn.style.display=''; moreBtn.textContent='Load '+(m.length-shown)+' more'; }
      else moreBtn.style.display='none';
    }
    bindRows();
  }
  function bindRows(){
    document.querySelectorAll('#pu-tbody tr[data-code]').forEach(function(tr){
      tr.addEventListener('click',function(){ location.hash='pu-'+tr.dataset.code; });
    });
  }
  document.querySelectorAll('[data-seg]').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('[data-seg]').forEach(function(x){x.classList.remove('on')});
      b.classList.add('on'); filter=b.dataset.seg; shown=40; render();
    });
  });
  var q=document.getElementById('pu-search');
  if(q) q.addEventListener('input',function(){ query=q.value.toLowerCase(); shown=40; render(); });
  if(moreBtn) moreBtn.addEventListener('click',function(){ shown+=40; render(); });
  function openDetail(code){
    var u=byCode[code]; if(!u) return;
    var idx=units.indexOf(u);
    var meta={prev:idx>0?units[idx-1].c:null, next:idx<units.length-1?units[idx+1].c:null};
    var head='<div class="top" style="padding:10px 8px 4px"><a class="ibtn" href="#" data-close aria-label="Back to ward"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"></path></svg></a>'+
      '<div class="ttl"><h1>'+esc(u.n)+'</h1><p class="num">'+esc(u.c)+' \u00B7 '+esc(WARD.name)+'</p></div></div>';
    var html=head+'<div style="padding:0 16px">'+detailHTML(u,meta)+'</div>';
    var panel=document.getElementById('unit-panel');
    var sheet=document.getElementById('unit-sheet');
    if(panel) panel.innerHTML='<div class="card" style="padding:18px 16px 20px"><div style="font-weight:700;font-size:17px">'+esc(u.n)+'</div><div class="num small" style="margin:2px 0 6px">'+esc(u.c)+' \u00B7 '+esc(WARD.name)+'</div>'+detailHTML(u,meta)+'</div>';
    if(sheet){ sheet.innerHTML=html; sheet.classList.add('open'); sheet.scrollTop=0; }
    document.querySelectorAll('[data-close]').forEach(function(b){
      b.addEventListener('click',function(e){ e.preventDefault(); history.replaceState(null,'',location.pathname+location.search); closeSheet(); });
    });
  }
  function closeSheet(){
    var sheet=document.getElementById('unit-sheet');
    if(sheet){ sheet.classList.remove('open'); sheet.innerHTML=''; }
  }
  function route(){
    var m=location.hash.match(/^#pu-(.+)$/);
    if(m) openDetail(decodeURIComponent(m[1])); else closeSheet();
  }
  window.addEventListener('hashchange',route);
  render(); route();
})();

/* Explore page */
(function(){
  var dataEl=document.getElementById('explore-data');
  if(!dataEl) return;
  var IDX=JSON.parse(dataEl.textContent);
  var status='all', dev='all', flags=new Set(), query='';
  var listEl=document.getElementById('ex-list'), countEl=document.getElementById('ex-count');
  function matches(u){
    if(status==='uploaded'&&!u.u) return false;
    if(status==='missing'&&u.u) return false;
    if(dev!=='all'&&u.d!==dev) return false;
    if(flags.size){ var ok=false; u.f.forEach(function(f){ if(flags.has(f)) ok=true; }); if(!ok) return false; }
    if(query){ var t=(u.c+' '+u.n+' '+u.w+' '+u.l).toLowerCase(); if(t.indexOf(query)<0) return false; }
    return true;
  }
  function render(){
    var m=IDX.filter(matches);
    countEl.textContent=m.length.toLocaleString()+' polling units match';
    var slice=m.slice(0,100);
    listEl.innerHTML=slice.map(function(u){
      var chips=[];
      if(!u.u) chips.push(chip('mi','Not uploaded'));
      else {
        if(u.d==='b') chips.push(chip('in','BVAS'));
        u.f.forEach(function(f){ chips.push(chip('NONBVAS'===f||'NO_EXIF'===f||'LATE_CAPTURE'===f||'GPS_PRESENT'===f||'PRE_POLL_CAPTURE'===f||'PRE_ELECTION_CAPTURE'===f?'wr':'rk',f)); });
        if(u.d==='x') chips.push(chip('','Not examined'));
      }
      return '<a class="prow" href="ward-'+u.wid+'.html#pu-'+u.c+'"><div style="display:flex;align-items:flex-start;gap:12px">'+
        '<div style="flex:1;min-width:0"><div style="font-weight:600">'+esc(u.n)+'</div>'+
        '<div class="num" style="font-size:13px;color:#707881">'+esc(u.c)+' \u00B7 '+esc(u.w)+', '+esc(u.l)+'</div></div>'+
        (u.u?chip('ok','Uploaded'):chip('mi','Not uploaded'))+'</div>'+
        (chips.length?'<div class="fl">'+chips.join('')+'</div>':'')+'</a>';
    }).join('')||'<div style="padding:16px" class="small">No polling units match these filters.</div>';
    if(m.length>100){
      listEl.innerHTML+='<div style="padding:14px 16px" class="small">Showing the first 100. Narrow the search to see more.</div>';
    }
  }
  document.querySelectorAll('[data-estatus]').forEach(function(b){ b.addEventListener('click',function(){
    document.querySelectorAll('[data-estatus]').forEach(function(x){x.classList.remove('on')});
    b.classList.add('on'); status=b.dataset.estatus; render(); }); });
  document.querySelectorAll('[data-edev]').forEach(function(b){ b.addEventListener('click',function(){
    document.querySelectorAll('[data-edev]').forEach(function(x){x.classList.remove('on')});
    b.classList.add('on'); dev=b.dataset.edev; render(); }); });
  document.querySelectorAll('[data-eflag]').forEach(function(b){ b.addEventListener('click',function(){
    var f=b.dataset.eflag;
    if(flags.has(f)){ flags.delete(f); b.classList.remove('on'); } else { flags.add(f); b.classList.add('on'); }
    render(); }); });
  var q=document.getElementById('ex-search');
  if(q) q.addEventListener('input',function(){ query=q.value.toLowerCase(); render(); });
  var reset=document.getElementById('ex-reset');
  if(reset) reset.addEventListener('click',function(){
    status='all'; dev='all'; flags.clear(); query=''; if(q) q.value='';
    document.querySelectorAll('[data-estatus],[data-edev]').forEach(function(x){ x.classList.toggle('on', x.dataset.estatus==='all'||x.dataset.edev==='all'); });
    document.querySelectorAll('[data-eflag]').forEach(function(x){x.classList.remove('on')});
    render(); });
  render();
})();

/* Sort bars: buttons with data-sortby over containers named by data-sortbar
   (the desktop tbody) and the same id plus '-mob' (the mobile list). */
document.querySelectorAll('[data-sortbar]').forEach(function(bar){
  var targets=[document.getElementById(bar.dataset.sortbar),
               document.getElementById(bar.dataset.sortbar+'-mob')].filter(Boolean);
  if(!targets.length) return;
  bar.querySelectorAll('button').forEach(function(b){
    b.addEventListener('click',function(){
      bar.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});
      b.classList.add('on');
      var key=b.dataset.sortby, desc=b.dataset.dir==='desc';
      targets.forEach(function(target){
        var rows=Array.prototype.slice.call(target.children);
        rows.sort(function(a,c){
          if(key==='az') return (a.dataset.name||'').localeCompare(c.dataset.name||'');
          return parseFloat(a.dataset[key]||0)-parseFloat(c.dataset[key]||0);
        });
        if(desc) rows.reverse();
        rows.forEach(function(r){ target.appendChild(r); });
      });
    });
  });
});

/* Flags page tabs (mobile seg) */
(function(){
  var seg=document.getElementById('flags-seg');
  if(!seg) return;
  seg.querySelectorAll('button').forEach(function(b){
    b.addEventListener('click',function(){
      seg.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});
      b.classList.add('on');
      var t=b.dataset.tab;
      document.getElementById('tab-flags').style.display=(t==='flags')?'block':'none';
      document.getElementById('tab-devices').style.display=(t==='devices')?'block':'none';
    });
  });
})();

// Remembered state. A state-scoped page records its own state in
// localStorage; the top navigation's Flags and Explore links then point
// at the remembered state's pages, falling back to the first audited
// state when nothing has been stored yet.
(function(){
  function suffixFor(slug){
    var st=window.IREV_STATES||[];
    for(var i=0;i<st.length;i++){ if(st[i].slug===slug) return st[i].suffix; }
    return null;
  }
  document.addEventListener('DOMContentLoaded',function(){
    var slug=document.body.getAttribute('data-state-slug')||'';
    if(slug){ try{ localStorage.setItem('irev_state_slug',slug); }catch(e){} }
    if(!slug){ try{ slug=localStorage.getItem('irev_state_slug')||''; }catch(e){} }
    var states=window.IREV_STATES||[];
    if(!slug&&states.length) slug=states[0].slug;
    var sfx=suffixFor(slug);
    if(sfx===null) sfx='';
    var targets={flags:'flags'+sfx+'.html', explore:'explore'+sfx+'.html'};
    document.querySelectorAll('a[data-navlink]').forEach(function(a){
      var t=a.getAttribute('data-navlink');
      if(targets[t]) a.setAttribute('href',targets[t]);
    });
  });
})();

// Places sidebar toggle (desktop sidebar). The header button collapses
// and expands the places list; the caret rotates to show the state and
// the choice persists in localStorage under irev_places.
(function(){
  document.addEventListener('DOMContentLoaded',function(){
    var wrap=document.querySelector('.places');
    if(!wrap) return;
    var btn=wrap.querySelector('.places-toggle');
    if(!btn) return;
    function apply(open){
      wrap.classList.toggle('closed',!open);
      btn.setAttribute('aria-expanded',open?'true':'false');
    }
    var stored=null;
    try{ stored=localStorage.getItem('irev_places'); }catch(e){}
    apply(stored!=='closed');
    btn.addEventListener('click',function(){
      var open=wrap.classList.contains('closed');
      apply(open);
      try{ localStorage.setItem('irev_places',open?'open':'closed'); }catch(e){}
    });
  });
})();


/* State comparison trio (index page): three audited states benchmarked
   on upload rate, BVAS share, late capture share and quantization
   mismatch share, drawn as CSS bars from the embedded figures. */
(function(){
  var dataEl=document.getElementById('compare-data');
  if(!dataEl) return;
  var STATES=JSON.parse(dataEl.textContent);
  var COLORS=['#3198DC','#FE932C','#E02928'];
  var NAMES=['State A (Sky Blue)','State B (Gold)','State C (Red)'];
  var METRICS=[
    {k:'rate',label:'Upload rate',fmt:function(v){return v.toFixed(1)+'%'}},
    {k:'bvas_share',label:'BVAS share of examined',fmt:function(v){return v.toFixed(1)+'%'}},
    {k:'late_share',label:'Late capture share of uploaded',fmt:function(v){return v.toFixed(1)+'%'}},
    {k:'quant_share',label:'Quantization mismatch share of examined',fmt:function(v){return v.toFixed(1)+'%'}},
  ];
  var sels=[0,1,2].map(function(i){ return document.getElementById('cmp-sel-'+i); });
  function render(){
    var chosen=sels.map(function(s){ return STATES[parseInt(s.value,10)]; });
    METRICS.forEach(function(m){
      var host=document.getElementById('cmp-'+m.k);
      if(!host) return;
      host.innerHTML=chosen.map(function(st,i){
        var v=st[m.k];
        return '<div class="cmpbar"><div style="display:flex;justify-content:space-between;gap:10px">'+
          '<span style="font-weight:600">'+esc(st.name)+'</span>'+
          '<span class="num" style="font-weight:600">'+m.fmt(v)+'</span></div>'+
          '<div class="bar"><div style="width:'+Math.min(100,v).toFixed(1)+'%;background:'+COLORS[i]+'"></div></div></div>';
      }).join('');
    });
    var tbl=document.getElementById('cmp-counts');
    if(tbl){
      var rows=[['Polling units expected','expected'],['Uploaded','uploaded'],
                ['Files examined','examined'],['Captured on BVAS','bvas'],
                ['Flagged polling units','flagged']];
      tbl.innerHTML=rows.map(function(r){
        return '<tr><td>'+r[0]+'</td>'+chosen.map(function(st){
          return '<td class="num">'+Number(st[r[1]]).toLocaleString()+'</td>'; }).join('')+'</tr>';
      }).join('');
      var head=document.getElementById('cmp-head');
      if(head) head.innerHTML='<th>Metric</th>'+chosen.map(function(st){
        return '<th>'+esc(st.name)+'</th>'; }).join('');
    }
  }
  sels.forEach(function(s){ if(s) s.addEventListener('change',render); });
  render();
})();
