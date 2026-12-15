(function () {
  'use strict';
  const M = window.pokemonEditorModel, index = window.dragonscaleData.pokemonIndex;
  const KEY = 'dragonscale-pokemon-editor-v1';
  const $ = id => document.getElementById(id);
  const original = new Map(index.pokemon.map(p => [p.speciesId, p]));
  let drafts = new Map(), current = null, formIndex = 0, dirty = false, isNew = false;
  const primary = ['Name','FormName','Types','Abilities','HiddenAbilities','Innates','Moves','TutorMoves','EggMoves','Evolutions','EggGroups','Pokedex'];
  const longFields = new Set(['Moves','TutorMoves','EggMoves','Evolutions','Pokedex','Flags']);
  const statNames = ['HP','Attack','Defense','Speed','Special Attack','Special Defense'];
  function status(text) { $('editor-status').textContent = text; }
  function all() { return new Map([...original, ...drafts]); }
  function canLeave() { return !dirty || window.confirm('Discard unsaved changes to this Pokémon?'); }
  function persist(next) {
    // Write before changing memory so storage failures never look like a successful save.
    localStorage.setItem(KEY, JSON.stringify([...next.values()])); drafts = next;
  }
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(stored)) throw Error('Invalid draft file.');
    stored.forEach(entry => { M.validate(entry); drafts.set(entry.speciesId, entry); });
  } catch (error) { status('Could not load browser drafts. Stored data was left untouched. Import a downloaded backup if needed.'); }
  function list() {
    const selected = current && current.speciesId, query = $('search-pokemon').value.toLowerCase().trim();
    $('species-list').replaceChildren();
    for (const p of [...all().values()].sort((a,b) => a.nationalDex-b.nationalDex)) {
      if (query && !`${p.name} ${p.speciesId} ${p.nationalDex}`.toLowerCase().includes(query)) continue;
      const option = document.createElement('option'); option.value = p.speciesId;
      option.textContent = `${drafts.has(p.speciesId) ? '● ' : ''}${p.nationalDex} · ${p.name} (${p.speciesId})`;
      option.selected = selected === p.speciesId; $('species-list').append(option);
    }
    $('draft-count').textContent = `${drafts.size} saved draft${drafts.size === 1 ? '' : 's'}`;
  }
  function field(key, value) {
    const label = document.createElement('label'); label.textContent = key;
    const input = document.createElement(longFields.has(key) ? 'textarea' : 'input');
    input.dataset.field = key; input.value = value || ''; label.append(input);
    if (longFields.has(key)) label.className = 'editor-wide';
    if (key === 'Moves') { const help = document.createElement('span'); help.className='editor-field-help';help.textContent='Comma-separated level, move ID pairs: 1,TACKLE,5,GROWL';label.append(help); }
    if (['Types','Abilities','HiddenAbilities','Innates','TutorMoves','EggMoves','Evolutions'].includes(key)) input.placeholder = 'Use existing IDs, separated by commas';
    return label;
  }
  function render() {
    const form = current.forms.find(f => f.rawFormIndex === formIndex);
    $('species-id').value = current.speciesId; $('species-id').readOnly = !isNew;
    $('national-dex').value = current.nationalDex;
    $('editing-title').textContent = current.name;
    $('form-select').replaceChildren();
    for (const item of current.forms) {
      const option = document.createElement('option'); option.value = item.rawFormIndex;
      option.textContent = `${item.rawFormIndex} · ${item.formName}`;option.selected = item.rawFormIndex === formIndex;$('form-select').append(option);
    }
    const sprite = $('sprite');sprite.hidden=false;
    sprite.onerror = () => { sprite.hidden=true; };
    sprite.src = '../assets/graphics/Pokemon/Front/' + encodeURIComponent(current.speciesId + (formIndex ? '_'+formIndex : '')) + '.png';
    sprite.alt = `${current.name} sprite`;
    $('stat-fields').replaceChildren();
    const stats = (form.fields.BaseStats || '').split(',');
    statNames.forEach((name,i) => {
      const label = document.createElement('label');label.textContent=name;
      const input = document.createElement('input');input.type='number';input.min='1';input.max='255';input.step='1';input.required=true;input.value=stats[i] || '50';input.dataset.stat=i;label.append(input);$('stat-fields').append(label);
    });
    $('primary-fields').replaceChildren();$('extra-fields').replaceChildren();
    const keys = new Set([...primary, ...Object.keys(form.fields)]);keys.delete('BaseStats');
    for (const key of keys) $(primary.includes(key) ? 'primary-fields' : 'extra-fields').append(field(key,form.fields[key]));
    total();
  }
  function total() { $('stat-total').textContent = 'Total: ' + [...document.querySelectorAll('[data-stat]')].reduce((sum,input) => sum+Number(input.value),0); }
  function collect() {
    const fields = {};
    document.querySelectorAll('[data-field]').forEach(input => { if (input.value.trim()) fields[input.dataset.field]=input.value.trim(); });
    fields.BaseStats = [...document.querySelectorAll('[data-stat]')].map(input => input.value).join(',');
    const next = M.updateFields(current,formIndex,fields);
    const id = $('species-id').value.trim();
    if (!id) throw Error('A species ID is required.');
    if (isNew && !/^[A-Z][A-Z0-9_]*$/.test(id)) throw Error('New IDs must start with an uppercase letter and contain only uppercase letters, numbers, and underscores.');
    if (isNew && [...all().keys()].some(key => key.toLowerCase() === id.toLowerCase())) throw Error('That species ID already exists.');
    next.speciesId=id;next.nationalDex=Number($('national-dex').value);
    if ([...all().values()].some(p => p.speciesId !== id && p.nationalDex === next.nationalDex)) throw Error('That National Dex number is already in use.');
    return M.validate(next);
  }
  function load(id) { current=M.clone(all().get(id));formIndex=0;isNew=false;dirty=false;render();list(); }
  $('search-pokemon').addEventListener('input',list);
  $('species-list').addEventListener('change',event => { if (canLeave()) load(event.target.value); else event.target.value=current.speciesId; });
  $('pokemon-editor').addEventListener('input',() => { dirty=true;total(); });
  $('pokemon-editor').addEventListener('submit',event => {
    event.preventDefault();
    try { const entry=collect();const next=new Map(drafts);next.set(entry.speciesId,entry);persist(next);current=entry;isNew=false;dirty=false;render();list();status('Draft saved in this browser. Download JSON for a portable backup.'); }
    catch(error) { status('Could not save: '+error.message); }
  });
  $('form-select').addEventListener('change',event => {
    try { current=collect();formIndex=Number(event.target.value);render(); }
    catch(error) { event.target.value=formIndex;status(error.message); }
  });
  $('new-pokemon').addEventListener('click',() => {
    if (!canLeave()) return;
    const max=Math.max(...[...all().values()].map(p=>p.nationalDex));
    current=M.create('',max+1);formIndex=0;isNew=true;dirty=true;render();$('species-id').focus();list();status('Enter a unique species ID and save the new Pokémon.');
  });
  $('add-form').addEventListener('click',() => {
    try {
      current=collect();const id=Math.max(...current.forms.map(f=>f.rawFormIndex))+1;
      const form=M.clone(current.forms.find(f=>f.rawFormIndex===formIndex));
      form.rawFormIndex=id;form.pokedexForm=id;form.formName='New form';form.fields.FormName='New form';form.sourceFiles=[];
      current.forms.push(form);formIndex=id;dirty=true;render();status('New form added. Save the species draft to keep it.');
    } catch(error) { status(error.message); }
  });
  $('add-field').addEventListener('click',() => {
    const key=$('custom-field').value.trim();
    if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(key) || key==='BaseStats' || [...document.querySelectorAll('[data-field]')].some(input=>input.dataset.field===key)) { status('Enter a unique field name using letters, numbers, and underscores.');return; }
    $('extra-fields').append(field(key,''));$('custom-field').value='';dirty=true;
  });
  $('discard-draft').addEventListener('click',() => {
    if (!window.confirm('Discard this species draft and all unsaved changes?')) return;
    try { const id=current.speciesId;const next=new Map(drafts);next.delete(id);persist(next);load(original.has(id)?id:all().keys().next().value);status('Draft discarded.'); } catch(error) { status(error.message); }
  });
  function download(name,text,type) {
    const url=URL.createObjectURL(new Blob([text],{type}));const link=document.createElement('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function readyToExport() {
    if (dirty) { status('Save the current draft before exporting.');return false; }
    if (!drafts.size) { status('Save at least one draft first.');return false; }return true;
  }
  $('export-json').addEventListener('click',() => { if (readyToExport()) download('pokemon-drafts.json',JSON.stringify({format:'dragonscale-pokemon-drafts',version:1,pokemon:[...drafts.values()]},null,2),'application/json'); });
  $('export-site').addEventListener('click',() => {
    if (!readyToExport()) return;
    try { const data=M.merge(index,[...drafts.values()]);download('pokemon-data.js','window.dragonscaleData = window.dragonscaleData || {};\nwindow.dragonscaleData.pokemonIndex = '+JSON.stringify(data,null,2)+';\n','text/javascript');status('Downloaded pokemon-data.js. Replace data/pokemon-data.js in the site to publish these changes.'); } catch(error) { status(error.message); }
  });
  $('import-json').addEventListener('change',async event => {
    const file=event.target.files[0];if (!file) return;
    try {
      if (!canLeave()) return;
      const payload=JSON.parse(await file.text());
      if (payload.format!=='dragonscale-pokemon-drafts' || payload.version!==1 || !Array.isArray(payload.pokemon)) throw Error('Choose a version 1 Pokémon draft JSON file.');
      const next=new Map(drafts);const ids=new Set();
      for (const entry of payload.pokemon) {
        M.validate(entry);
        if(ids.has(entry.speciesId)) throw Error('Duplicate species IDs in import.');ids.add(entry.speciesId);
        if ([...new Set([...original.keys(), ...next.keys()])].some(id=>id!==entry.speciesId && id.toLowerCase()===entry.speciesId.toLowerCase())) throw Error('An imported ID differs only by letter case from an existing ID.');
        next.set(entry.speciesId,M.clone(entry));
      }
      const dex=new Map();
      for (const entry of M.merge(index,[...next.values()]).pokemon) {
        if(dex.has(entry.nationalDex)) throw Error('Duplicate National Dex number in import.');dex.set(entry.nationalDex,entry.speciesId);
      }
      if (drafts.size && !window.confirm('Merge this file into saved drafts? Matching species drafts will be replaced.')) return;
      persist(next);load(payload.pokemon[0]?.speciesId || current.speciesId);status('Drafts imported and saved.');
    } catch(error) { status('Import failed: '+error.message); } finally { event.target.value=''; }
  });
  window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
  const requested=new URLSearchParams(location.search).get('speciesId');
  load(all().has(requested)?requested:all().keys().next().value);
})();
