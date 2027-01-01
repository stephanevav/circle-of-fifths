(() => {
  const chromatic = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
  const circle = ['C','G','D','A','E','B','F♯','D♭','A♭','E♭','B♭','F'];
  const circleMinor = ['A','E','B','F♯','C♯','G♯','D♯','B♭','F','C','G','D'];
  const keyIndex = {'C':0,'C♯':1,'D♭':1,'D':2,'D♯':3,'E♭':3,'E':4,'F':5,'F♯':6,'G♭':6,'G':7,'G♯':8,'A♭':8,'A':9,'A♯':10,'B♭':10,'B':11,'C♭':11};
  const preferred = {'C♯':'D♭','D♯':'E♭','F♯':'F♯','G♯':'A♭','A♯':'B♭'};
  const majorSteps=[0,2,4,5,7,9,11], minorSteps=[0,2,3,5,7,8,10];
  const degreeTypes=['Maj','m','m','Maj','Maj','m','dim'];
  const roman=['I','ii','iii','IV','V','vi','vii°'];
  const names=['C','G','D','A','E','B','F♯','D♭','A♭','E♭','B♭','F'];
  let selected='C', selectedChord=0, progression=[], studioSelectedIndex=0, deferredPrompt=null, audioCtx=null;
  const $=id=>document.getElementById(id);
  function noteName(n){return chromatic[(n+12)%12]}
  function notesFor(root,steps){const r=keyIndex[root]??0;return steps.map(s=>noteName(r+s))}
  function getChords(){const r=keyIndex[selected]??0;return majorSteps.map((step,i)=>({root:noteName(r+step),suffix:degreeTypes[i],roman:roman[i],notes:[noteName(r+step),noteName(r+step+(i===0||i===3||i===4?4:i===6?3:3)),noteName(r+step+(i===6?6:7))],degree:i}))}
  const qualityIntervals={triad:null,maj7:[0,4,7,11],m7:[0,3,7,10],'7':[0,4,7,10],m7b5:[0,3,6,10],add9:[0,4,7,14],'9':[0,4,7,10,14],sus2:[0,2,7],sus4:[0,5,7]};
  const qualityLabels={triad:'',maj7:'maj7',m7:'m7','7':'7',m7b5:'m7♭5',add9:'add9','9':'9',sus2:'sus2',sus4:'sus4'};
  function chordIntervals(ch){if(ch.quality&&ch.quality!=='triad')return qualityIntervals[ch.quality]||qualityIntervals.triad;const third=ch.suffix==='Maj'?4:3;const fifth=ch.suffix==='dim'?6:7;return [0,third,fifth]}
  function chordNotes(ch){const r=keyIndex[ch.root]??0;return chordIntervals(ch).map(n=>noteName(r+n))}
  function chordLabel(ch){let base;if(ch.quality&&ch.quality!=='triad'){base=ch.root+qualityLabels[ch.quality]}else{base=ch.root+(ch.suffix==='Maj'?'':ch.suffix==='dim'?'°':'m')}return base+(ch.inversion?` · renv. ${ch.inversion}`:'')}
  function chordMidiNotes(ch,baseOctave=4){const root=(keyIndex[ch.root]??0)+12*(baseOctave+1);let notes=chordIntervals(ch).map(n=>root+n);const inv=Math.max(0,Math.min(Number(ch.inversion)||0,notes.length-1));for(let i=0;i<inv;i++)notes[i]+=12;notes=notes.slice().sort((a,b)=>a-b);return notes}
  function renderWheel(){const svg=$('wheel');svg.innerHTML='';const ns='http://www.w3.org/2000/svg';const make=(tag,attrs,text)=>{const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(text)e.textContent=text;svg.appendChild(e);return e};
    // Highlight the diatonic chords belonging to the selected major key.
    const diatonic=getChords();
    const qualityByPitch=new Map(diatonic.map(ch=>[keyIndex[ch.root]??0,ch.suffix]));
    const cx=180,cy=180;for(let i=0;i<12;i++){const start=(-105+i*30)*Math.PI/180,end=(-75+i*30)*Math.PI/180;const path=(r1,r2)=>{const p=(r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];const a=p(r2,start),b=p(r2,end),c=p(r1,end),d=p(r1,start);return `M${a[0]} ${a[1]} A${r2} ${r2} 0 0 1 ${b[0]} ${b[1]} L${c[0]} ${c[1]} A${r1} ${r1} 0 0 0 ${d[0]} ${d[1]} Z`};
      const major=names[i],minor=circleMinor[i];const isSel=selected===major;const majorQuality=qualityByPitch.get(keyIndex[major]??0);const majorUsable=majorQuality==='Maj';
      const minorQuality=qualityByPitch.get(keyIndex[minor]??0);const minorUsable=minorQuality==='m'||minorQuality==='dim';
      const majorClass='wheel-segment major-segment'+(majorUsable?' usable-major':'')+(isSel?' selected':'');
      make('path',{d:path(91,157),class:majorClass,fill:isSel?'#ff7138':majorUsable?'#a94b2c':'#4a3542',tabindex:'0','data-key':major,role:'button','aria-label':major+' majeur'+(majorUsable?', accord utilisable dans '+selected:'')}).addEventListener('click',()=>selectKey(major));
      const mid=(start+end)/2;const p1=[cx+125*Math.cos(mid),cy+125*Math.sin(mid)];make('text',{x:p1[0],y:p1[1],class:'wheel-label'+(majorUsable?' usable-label':'')},major);
      const p2=[cx+76*Math.cos(mid),cy+76*Math.sin(mid)];const minorSuffix=minorQuality==='dim'?'°':'m';const minorClass='wheel-segment minor-segment'+(minorUsable?' usable-minor':'');
      make('path',{d:path(57,91),class:minorClass,fill:minorUsable?(minorQuality==='dim'?'#9b6b27':'#80513f'):'#3b2b36','aria-label':minor+minorSuffix+(minorUsable?', accord utilisable dans '+selected:'')});
      make('text',{x:p2[0],y:p2[1],class:'wheel-label minor'+(minorUsable?' usable-label':'')},minor+minorSuffix);
    }
    make('circle',{cx,cy,r:57,class:'wheel-center'});make('text',{x:cx,y:166,class:'wheel-center-top'},'TONALITÉ');make('text',{x:cx,y:204,class:'wheel-center-key'},selected);
  }
  function selectKey(key){selected=key;selectedChord=0;renderWheel();$('heroKey').textContent=key;$('selectedKey').textContent=key+' majeur';const order=names.indexOf(key);$('keyDetails').textContent=`${order===0?'Aucune altération':`${Math.abs(order<=6?order:order-12)} altération(s)`} · Relative mineure : ${circleMinor[order]} mineur`;$('chordKeyTitle').textContent=key;renderChords();renderScale();renderBuilder();renderStyleLibrary();if($('guitarChord'))refreshInstrumentViews();}
  function renderChords(){const chords=getChords();$('chordGrid').innerHTML='';chords.forEach((ch,i)=>{const b=document.createElement('button');b.className='chord-tile'+(i===selectedChord?' active':'');b.innerHTML=`<strong>${chordLabel(ch)}</strong><small>${ch.roman} · ${ch.suffix==='Maj'?'Majeur':ch.suffix==='dim'?'Diminué':'Mineur'}</small>`;b.onclick=()=>{selectedChord=i;renderChords();showChord(ch)};$('chordGrid').appendChild(b)});showChord(chords[selectedChord]);renderKeyboard(chordNotes(chords[selectedChord]));}
  function showChord(ch){$('detailName').textContent=chordLabel(ch);$('detailNotes').textContent=chordNotes(ch).join(' · ');renderKeyboard(chordNotes(ch));}
  function renderKeyboard(marked){const kb=$('keyboard');kb.innerHTML='';const white=['C','D','E','F','G','A','B'];const black=[['C♯',.72],['D♯',1.72],['F♯',3.72],['G♯',4.72],['A♯',5.72]];white.forEach(n=>{const el=document.createElement('div');el.className='white-key'+(marked.includes(n)?' marked':'');el.innerHTML=`<span>${n}</span>`;el.onclick=()=>playNote(keyIndex[n]+60,'piano');kb.appendChild(el)});black.forEach(([n,pos])=>{const el=document.createElement('div');el.className='black-key'+(marked.includes(n)?' marked':'');el.style.left=(pos/7*100)+'%';el.onclick=()=>playNote((keyIndex[n]??0)+60,'piano');kb.appendChild(el)});}
  const scaleDefs={major:{label:'majeure',steps:[0,2,4,5,7,9,11],formula:'T · T · ½T · T · T · T · ½T'},naturalMinor:{label:'mineure naturelle',steps:[0,2,3,5,7,8,10],formula:'T · ½T · T · T · ½T · T · T'},harmonicMinor:{label:'mineure harmonique',steps:[0,2,3,5,7,8,11],formula:'T · ½T · T · T · ½T · 1½T · ½T'},melodicMinor:{label:'mineure mélodique',steps:[0,2,3,5,7,9,11],formula:'T · ½T · T · T · T · T · ½T'},majorPent:{label:'pentatonique majeure',steps:[0,2,4,7,9],formula:'T · T · 1½T · T · 1½T'},minorPent:{label:'pentatonique mineure',steps:[0,3,5,7,10],formula:'1½T · T · T · 1½T · T'}};
  function renderScale(){const def=scaleDefs[$('scaleType').value];$('scaleTitle').textContent=selected+' '+def.label;$('scaleFormula').textContent=def.formula;$('scaleNotes').innerHTML='';notesFor(selected,def.steps).forEach(n=>{const span=document.createElement('span');span.className='note-chip';span.textContent=n;$('scaleNotes').appendChild(span)});}
  function renderBuilder(){const chords=getChords();$('builderChords').innerHTML='';chords.forEach(ch=>{const b=document.createElement('button');b.textContent=chordLabel(ch);b.onclick=()=>{progression.push({...ch,quality:$('chordQuality').value,inversion:Number($('chordInversion').value)});studioSelectedIndex=progression.length-1;renderProgression()};$('builderChords').appendChild(b)});renderProgression()}
  function renderProgression(){const box=$('progression');box.innerHTML='';if(!progression.length){studioSelectedIndex=0;box.innerHTML='<p class="empty">Ta progression apparaîtra ici.</p>';renderStudioPreview(null);return}if(!Number.isInteger(studioSelectedIndex)||studioSelectedIndex<0)studioSelectedIndex=0;if(studioSelectedIndex>=progression.length)studioSelectedIndex=progression.length-1;progression.forEach((ch,i)=>{const item=document.createElement('div');item.className='progression-item studio-chord'+(i===studioSelectedIndex?' selected-studio-chord':'');item.setAttribute('role','button');item.setAttribute('tabindex','0');item.innerHTML=`<div class="studio-chord-main"><span class="studio-measure">MESURE ${String(i+1).padStart(2,'0')}</span><strong>${chordLabel(ch)}</strong><small>${chordNotes(ch).join(' · ')}</small></div><div class="studio-chord-actions"><button type="button" data-action="up" aria-label="Monter l’accord">↑</button><button type="button" data-action="down" aria-label="Descendre l’accord">↓</button><button type="button" data-action="remove" aria-label="Retirer l’accord">×</button></div>`;item.onclick=e=>{if(e.target.closest('button'))return;studioSelectedIndex=i;renderProgression()};item.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();studioSelectedIndex=i;renderProgression()}};item.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{const action=btn.dataset.action;if(action==='remove'){progression.splice(i,1);if(studioSelectedIndex>=progression.length)studioSelectedIndex=Math.max(0,progression.length-1)}if(action==='up'&&i>0){[progression[i-1],progression[i]]=[progression[i],progression[i-1]];studioSelectedIndex=i-1}if(action==='down'&&i<progression.length-1){[progression[i+1],progression[i]]=[progression[i],progression[i+1]];studioSelectedIndex=i+1}renderProgression()});box.appendChild(item)});renderStudioPreview(progression[studioSelectedIndex]);}
  function renderStudioPreview(ch){const name=$('studioPreviewName'),notesEl=$('studioPreviewNotes'),pos=$('studioPreviewPosition');if(!ch){name.textContent='Sélectionne un accord';notesEl.textContent='Ajoute un accord à ta progression pour voir son visuel.';pos.textContent='—';$('studioKeyboard').innerHTML='';$('studioGuitarDiagram').innerHTML='';$('studioUkuleleDiagram').innerHTML='';$('studioPianoPreview').classList.remove('has-chord');return}$('studioPianoPreview').classList.add('has-chord');const notes=chordNotes(ch);name.textContent=chordLabel(ch);notesEl.textContent='Notes : '+notes.join(' · ');pos.textContent=ch.inversion?`${ch.inversion}${ch.inversion===1?'er':'e'} renversement`:'Position fondamentale';const pcs=notes.map(n=>keyIndex[n]??0);const kb=$('studioKeyboard');kb.innerHTML='';const white=['C','D','E','F','G','A','B'];white.forEach((n,i)=>{const pc=keyIndex[n],el=document.createElement('button');el.type='button';el.className='studio-key white'+(pcs.includes(pc)?' marked':'');el.innerHTML=`<span>${n}</span>`;el.title=n;el.onclick=()=>playNote(60+pc,'piano');kb.appendChild(el)});[['C♯',.72],['D♯',1.72],['F♯',3.72],['G♯',4.72],['A♯',5.72]].forEach(([n,pos])=>{const pc=keyIndex[n],el=document.createElement('button');el.type='button';el.className='studio-key black'+(pcs.includes(pc)?' marked':'');el.style.left=(pos/7*100)+'%';el.innerHTML=`<span>${n}</span>`;el.title=n;el.onclick=()=>playNote(60+pc,'piano');kb.appendChild(el)});drawChordDiagram('studioGuitarDiagram',guitarTuning,notes);drawChordDiagram('studioUkuleleDiagram',ukeTuning,notes);}
  function audio(){if(!audioCtx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC){alert('La lecture audio n’est pas prise en charge par ce navigateur.');return null}audioCtx=new AC()}if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx}
  function playNote(midi,instrument='piano',when=0){const ctx=audio();if(!ctx)return;const t=ctx.currentTime+when,f=440*Math.pow(2,(midi-69)/12),gain=ctx.createGain();gain.connect(ctx.destination);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(instrument==='guitar'?.24:.16,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+(instrument==='guitar'?1.5:2.1));if(instrument==='guitar'){const osc=ctx.createOscillator();osc.type='triangle';osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(f*.995,t+.12);osc.connect(gain);osc.start(t);osc.stop(t+1.6);const overtone=ctx.createOscillator(),g2=ctx.createGain();g2.gain.value=.18;g2.connect(gain);overtone.type='sine';overtone.frequency.value=f*2.01;overtone.connect(g2);overtone.start(t);overtone.stop(t+.7)}else{[1,2,3].forEach((ratio,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=i===0?'triangle':'sine';o.frequency.value=f*ratio;g.gain.value=[1,.25,.08][i];o.connect(g);g.connect(gain);o.start(t);o.stop(t+2.2)})}}
  function playChord(ch,instrument='piano',offset=0){chordMidiNotes(ch,4).forEach((midi,i)=>playNote(midi,instrument,offset+i*.018))}

  // Instrument views: standard guitar (E A D G B E), ukulele (G C E A), bass (E A D G).
  const guitarTuning=[40,45,50,55,59,64], ukeTuning=[67,60,64,69], bassTuning=[28,33,38,43];
  function instrumentChordOptions(id){const sel=$(id);sel.innerHTML='';getChords().forEach((ch,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=chordLabel(ch)+' · '+ch.roman;sel.appendChild(o)});sel.value=String(selectedChord)}
  function chordPosition(tuning,notes,maxFret=5){
    const pcs=notes.map(n=>keyIndex[n]??0);const result=[];
    tuning.forEach(open=>{let found=-1;for(let fret=0;fret<=maxFret;fret++){if(pcs.includes((open+fret)%12)){found=fret;break}}result.push(found)});return result;
  }
  function drawChordDiagram(target,tuning,notes){
    // Convention standard des grilles d'accords : cordes verticales,
    // frettes horizontales. Les pastilles sont centrées sur les cordes.
    const positions=chordPosition(tuning,notes,5),strings=tuning.length,frets=5;
    const left=48,right=24,top=46,bottom=28,width=420,height=top+frets*58+bottom;
    const boardW=width-left-right,cellW=boardW/(strings-1),rowH=58;
    let svg=`<svg class="instrument-svg chord-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Diagramme d'accord ${strings} cordes, cordes verticales et frettes horizontales">`;
    // Repères de frettes et barre de sillet.
    svg+=`<line x1="${left}" y1="${top}" x2="${left+boardW}" y2="${top}" class="nut-line"/>`;
    for(let f=1;f<=frets;f++){
      const y=top+f*rowH;
      svg+=`<line x1="${left}" y1="${y}" x2="${left+boardW}" y2="${y}" class="fret-line"/>`;
      svg+=`<text x="${left-22}" y="${top+(f-.5)*rowH+4}" class="fret-label">${f}</text>`;
    }
    // Cordes verticales : du grave vers l'aigu.
    for(let i=0;i<strings;i++){
      const x=left+i*cellW;
      svg+=`<line x1="${x}" y1="${top}" x2="${x}" y2="${top+frets*rowH}" class="string-line"/>`;
      svg+=`<text x="${x}" y="25" class="string-label-svg">${noteName(tuning[i]%12)}</text>`;
      const fret=positions[i];
      if(fret===0){
        svg+=`<circle cx="${x}" cy="${top-20}" r="9" class="open-dot"/>`;
      }else if(fret>0){
        const y=top+(fret-.5)*rowH;
        svg+=`<circle cx="${x}" cy="${y}" r="13" class="finger-dot"/>`;
      }else{
        svg+=`<text x="${x}" y="${top-14}" class="muted-mark">×</text>`;
      }
    }
    svg+='</svg>';
    const summary=`<div class="position-summary">${positions.map(f=>`<span>${f<0?'×':f===0?'0':f}</span>`).join('')}</div>`;
    $(target).innerHTML=svg+summary;
  }
  function renderInstrumentChord(kind){const idx=Number($(kind+'Chord').value||0),ch=getChords()[idx],notes=chordNotes(ch),label=chordLabel(ch);$(kind+'ChordName').textContent=label;$(kind+'ChordNotes').textContent=notes.join(' · ');
    if(kind==='guitar')drawChordDiagram('guitarDiagram',guitarTuning,notes);
    if(kind==='ukulele')drawChordDiagram('ukuleleDiagram',ukeTuning,notes);
    if(kind==='bass')drawBass(notes);
  }
  function drawBass(notes){
    const target=$('bassFretboard'),pcs=notes.map(n=>keyIndex[n]??0),strings=['G','D','A','E'];
    const left=38,top=30,cellW=52,rowH=58,width=left+13*cellW+12,height=top+4*rowH+12;
    let svg=`<svg class="instrument-svg bass-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Manche de basse quatre cordes, cases zéro à douze">`;
    for(let fret=0;fret<=12;fret++){
      const x=left+fret*cellW;
      svg+=`<text x="${x+cellW/2}" y="18" class="fret-label">${fret}</text><line x1="${x}" y1="${top}" x2="${x}" y2="${top+4*rowH}" class="fret-line"/>`;
    }
    strings.forEach((name,row)=>{
      const open=bassTuning[3-row],y=top+row*rowH+rowH/2;
      svg+=`<text x="17" y="${y+4}" class="string-label-svg">${name}</text><line x1="${left}" y1="${y}" x2="${left+13*cellW}" y2="${y}" class="string-line"/>`;
      for(let fret=0;fret<=12;fret++){
        const pc=(open+fret)%12;
        if(pcs.includes(pc)){
          const root=pc===(keyIndex[notes[0]]??0),x=left+(fret+.5)*cellW;
          svg+=`<circle cx="${x}" cy="${y}" r="15" class="${root?'finger-dot':'bass-tone-dot'}"/><text x="${x}" y="${y+4}" class="note-label-svg">${noteName(pc)}</text>`;
        }
      }
    });
    svg+='</svg>';target.innerHTML=svg;
  }
  function refreshInstrumentViews(){['guitar','ukulele','bass'].forEach(kind=>{instrumentChordOptions(kind+'Chord');renderInstrumentChord(kind)})}

  const styleProgressions=[
    {style:'zouk',name:'Zouk love',pattern:'vi – IV – I – V',degrees:[5,3,0,4],qualities:['m7','maj7','maj7','7'],bpm:92,feel:'Doux et romantique',description:'Une boucle chantante pour une ambiance zouk love.'},
    {style:'zouk',name:'Zouk moderne',pattern:'I – V – vi – IV',degrees:[0,4,5,3],qualities:['maj7','7','m7','maj7'],bpm:100,feel:'Pop et mélodique',description:'Une base moderne, facile à enrichir avec des extensions.'},
    {style:'zouk',name:'Zouk sensuel',pattern:'ii – V – I – vi',degrees:[1,4,0,5],qualities:['m7','7','maj7','m7'],bpm:96,feel:'Rond et chaleureux',description:'Une cadence fluide avec une belle résolution.'},
    {style:'sega',name:'Séga entraînant',pattern:'I – IV – V – I',degrees:[0,3,4,0],qualities:['maj7','maj7','7','maj7'],bpm:116,feel:'Dansant',description:'Une structure simple pour porter le rythme et la mélodie.'},
    {style:'sega',name:'Séga créole',pattern:'I – vi – IV – V',degrees:[0,5,3,4],qualities:['maj7','m7','maj7','7'],bpm:112,feel:'Chaleureux',description:'Une boucle accessible pour guitare, basse et voix.'},
    {style:'sega',name:'Séga mélodique',pattern:'vi – ii – V – I',degrees:[5,1,4,0],qualities:['m7','m7','7','maj7'],bpm:108,feel:'Mélodique',description:'Une progression qui prépare une résolution claire.'},
    {style:'kompa',name:'Kompa classique',pattern:'I – vi – ii – V',degrees:[0,5,1,4],qualities:['maj7','m7','m7','7'],bpm:96,feel:'Souple et régulier',description:'Une boucle cyclique idéale pour installer le groove.'},
    {style:'kompa',name:'Kompa love',pattern:'IV – V – iii – vi',degrees:[3,4,2,5],qualities:['maj7','7','m7','m7'],bpm:98,feel:'Romantique',description:'Une couleur douce avec une tension avant le retour.'},
    {style:'kompa',name:'Kompa moderne',pattern:'vi – V – IV – V',degrees:[5,4,3,4],qualities:['m7','7','maj7','7'],bpm:102,feel:'Groove appuyé',description:'Une boucle répétitive qui laisse de la place à la basse.'},
    {style:'afrobeat',name:'Afrobeat doux',pattern:'vi – IV – I – V',degrees:[5,3,0,4],qualities:['m7','maj7','maj7','7'],bpm:104,feel:'Chaud et dansant',description:'Une boucle très pratique pour travailler les mélodies.'},
    {style:'afrobeat',name:'Afro-pop',pattern:'I – V – vi – IV',degrees:[0,4,5,3],qualities:['maj7','7','m7','maj7'],bpm:108,feel:'Accrocheur',description:'Une progression pop efficace sur un rythme afro.'},
    {style:'afrobeat',name:'Afrobeat hypnotique',pattern:'vi – IV – I – V',degrees:[5,3,0,4],qualities:['m7','maj7','maj7','7'],bpm:100,feel:'Hypnotique',description:'Une couleur mineure suggérée, à adapter selon la tonalité.'},
    {style:'modern',name:'Pop moderne',pattern:'I – V – vi – IV',degrees:[0,4,5,3],qualities:['maj7','7','m7','maj7'],bpm:104,feel:'Universel',description:'Une base claire pour couplet, refrain ou topline.'},
    {style:'modern',name:'R&B / neo-soul',pattern:'ii – V – I – vi',degrees:[1,4,0,5],qualities:['m7','9','maj7','m7'],bpm:84,feel:'Accords enrichis',description:'Des couleurs septièmes et neuvièmes pour une harmonie riche.'},
    {style:'modern',name:'Ballade actuelle',pattern:'I – iii – IV – iv',degrees:[0,2,3,3],qualities:['maj7','m7','maj7','m7'],bpm:76,feel:'Émotionnel',description:'Le dernier accord mineur apporte une touche mélancolique.'}
  ];
  // Valeur de tempo dédiée au kompa classique.
  styleProgressions[6].bpm=96;
  const styleNames={zouk:'Zouk',sega:'Séga',kompa:'Kompa',afrobeat:'Afrobeat',modern:'Musique moderne'};
  function renderStyleLibrary(filter='all'){
    const grid=$('styleLibraryGrid');if(!grid)return;
    grid.replaceChildren();
    const diatonic=getChords();
    const visible=styleProgressions.filter(item=>filter==='all'||item.style===filter);
    visible.forEach(item=>{
      const card=document.createElement('button');
      card.type='button';card.className='style-progression-card';
      card.dataset.progression=item.name;
      const chordText=item.degrees.map((degree,i)=>{
        const ch=diatonic[degree];
        const quality=item.qualities[i]||'triad';
        const suffix=quality==='m7'?'m7':quality==='maj7'?'maj7':quality==='7'?'7':quality==='9'?'9':quality==='add9'?'add9':quality==='sus2'?'sus2':quality==='sus4'?'sus4':quality==='m7b5'?'m7♭5':'';
        return ch?ch.root+suffix:'';
      }).join(' · ');
      card.innerHTML=`<span class="style-meta">${styleNames[item.style]} · ${item.bpm} BPM</span><strong>${item.name}</strong><span class="style-chords">${chordText}</span><small>${item.pattern} · ${item.feel}</small><small>${item.description}</small><span class="load-label">＋ Charger cette progression</span>`;
      card.addEventListener('click',()=>{
        const currentChords=getChords();
        progression=item.degrees.map((degree,i)=>({...currentChords[degree],quality:item.qualities[i]||'triad',inversion:0}));
        studioSelectedIndex=0;
        $('studioBpm').value=String(item.bpm);
        $('studioBeats').value='4';
        $('chordQuality').value='triad';
        $('chordInversion').value='0';
        renderProgression();
        $('copyStatus').textContent=`✓ Progression « ${item.name} » chargée en ${selected} majeur (${progression.map(chordLabel).join(' – ')}).`;
        $('progression').scrollIntoView({behavior:'smooth',block:'nearest'});
      });
      grid.appendChild(card);
    });
    const count=$('styleLibraryCount');
    if(count)count.textContent=`${visible.length} progression${visible.length>1?'s':''}`;
  }
  $('styleFilters').addEventListener('click',event=>{
    const button=event.target.closest('button[data-style]');
    if(!button)return;
    $('styleFilters').querySelectorAll('button[data-style]').forEach(b=>{
      const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));
    });
    renderStyleLibrary(button.dataset.style||'all');
  });

  function switchTab(tab){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id===tab+'Panel'));if(tab==='chords')renderChords()}
  document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));$('showChords').onclick=()=>switchTab('chords');$('scaleType').onchange=renderScale;
  document.querySelectorAll('.studio-instrument-tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.studio-instrument-tabs button').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.studio-preview-pane').forEach(x=>x.classList.remove('active'));$('studio'+b.dataset.preview[0].toUpperCase()+b.dataset.preview.slice(1)+'Preview').classList.add('active')});
  document.querySelectorAll('.sound-btn').forEach(b=>b.onclick=()=>playChord(getChords()[selectedChord],b.dataset.instrument));$('playScale').onclick=()=>{const def=scaleDefs[$('scaleType').value];def.steps.forEach((s,i)=>playNote((keyIndex[selected]??0)+60+s,'piano',i*.32))};$('clearProgression').onclick=()=>{progression=[];studioSelectedIndex=0;renderProgression()};$('playProgression').onclick=()=>{const instrument=$('builderInstrument').value,bpm=Math.max(40,Math.min(240,Number($('studioBpm').value)||96)),beats=Number($('studioBeats').value)||4,step=60/bpm*beats;progression.forEach((ch,i)=>playChord(ch,instrument,i*step))};$('copyProgression').onclick=async()=>{const txt=progression.map(chordLabel).join(' – ');if(!txt)return;$('copyStatus').textContent='';try{await navigator.clipboard.writeText(txt);$('copyStatus').textContent='Accords copiés !'}catch(e){$('copyStatus').textContent=txt}};

  function midiVarLen(value){let buffer=value&0x7f;const out=[];while((value>>=7)){buffer<<=8;buffer|=((value&0x7f)|0x80)}while(true){out.push(buffer&0xff);if(buffer&0x80)buffer>>=8;else break}return out}
  function buildMidi(){const bpm=Math.max(40,Math.min(240,Number($('studioBpm').value)||96)),beats=Number($('studioBeats').value)||4,ticksPerBeat=480,ticksPerChord=beats*ticksPerBeat,micros=Math.round(60000000/bpm),events=[];
    // Tempo meta event (microseconds per quarter note).
    const tempo=[0xff,0x51,0x03,(micros>>16)&255,(micros>>8)&255,micros&255];let track=[...midiVarLen(0),...tempo];
    progression.forEach((ch,index)=>{const start=index*ticksPerChord,end=start+Math.round(ticksPerChord*.92);chordMidiNotes(ch,4).forEach(note=>{events.push({tick:start,bytes:[0x90,note,92]},{tick:end,bytes:[0x80,note,0]})})});
    events.sort((a,b)=>a.tick-b.tick);let last=0;for(const ev of events){track.push(...midiVarLen(ev.tick-last),...ev.bytes);last=ev.tick}
    track.push(...midiVarLen(0),0xff,0x2f,0x00);
    const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],u16=n=>[(n>>>8)&255,n&255];
    const header=[...Array.from('MThd').map(c=>c.charCodeAt(0)),...u32(6),...u16(0),...u16(1),...u16(ticksPerBeat)];
    const chunk=[...Array.from('MTrk').map(c=>c.charCodeAt(0)),...u32(track.length),...track];return new Uint8Array([...header,...chunk]);
  }
  $('exportMidi').onclick=()=>{if(!progression.length){$('copyStatus').textContent='Ajoute au moins un accord avant l’export MIDI.';return}const blob=new Blob([buildMidi()],{type:'audio/midi'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='circle-of-fifths-progression.mid';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);$('copyStatus').textContent='Fichier MIDI exporté.'};

  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').hidden=false});$('installBtn').onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('installBtn').hidden=true}};
  if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  ['guitar','ukulele','bass'].forEach(kind=>{$(kind+'Chord').onchange=()=>renderInstrumentChord(kind);$('play'+kind[0].toUpperCase()+kind.slice(1)+'Chord').onclick=()=>playChord(getChords()[Number($(kind+'Chord').value||0)],kind==='ukulele'?'guitar':kind==='bass'?'piano':'guitar')});
  const originalSelectKey=selectKey;
  renderWheel();selectKey('C');renderStyleLibrary();refreshInstrumentViews();
})();
