(function (root) {
  'use strict';
  const clone = value => JSON.parse(JSON.stringify(value));
  function validate(entry) {
    if (!entry || typeof entry !== 'object' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(entry.speciesId || '')) throw Error('Use a species ID containing letters, numbers, and underscores.');
    if (!Number.isSafeInteger(entry.nationalDex) || entry.nationalDex < 1) throw Error('National Dex must be a positive whole number.');
    if (!entry.fields || !entry.fields.Name || typeof entry.fields.Name !== 'string') throw Error('A Pokémon name is required.');
    if (!Array.isArray(entry.forms) || !entry.forms.length) throw Error('A base form is required.');
    const indices = new Set();
    for (const form of entry.forms) {
      if (!Number.isSafeInteger(form.rawFormIndex) || form.rawFormIndex < 0 || indices.has(form.rawFormIndex)) throw Error('Each form needs a unique nonnegative index.');
      indices.add(form.rawFormIndex);
      const fields = form.fields;
      if (!fields || typeof fields !== 'object' || Array.isArray(fields)) throw Error('Invalid form fields.');
      for (const [key, value] of Object.entries(fields)) {
        if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(key) || typeof value !== 'string') throw Error('Fields must have valid names and text values.');
      }
      const stats = (fields.BaseStats || '').split(',').map(x => x.trim());
      if (stats.length !== 6 || stats.some(x => !/^\d+$/.test(x) || Number(x) < 1 || Number(x) > 255)) throw Error('Base stats need six whole numbers from 1 to 255.');
      if (!(fields.Types || '').trim()) throw Error('At least one type is required.');
    }
    if (!indices.has(0)) throw Error('Form 0 is required.');
    const base = entry.forms.find(form => form.rawFormIndex === 0).fields;
    if (entry.name !== entry.fields.Name || Object.keys(base).length !== Object.keys(entry.fields).length || Object.keys(base).some(key => base[key] !== entry.fields[key])) throw Error('Species fields and name must match form 0.');
    return entry;
  }
  function create(id, nationalDex) {
    const fields = {Name: 'New Pokémon', Types: 'NORMAL', BaseStats: '50,50,50,50,50,50', Abilities: '', HiddenAbilities: '', Innates: '', Moves: '', TutorMoves: '', EggMoves: '', Evolutions: '', EggGroups: 'Undiscovered', GenderRatio: 'Genderless', GrowthRate: 'Medium', BaseExp: '100', CatchRate: '45', Happiness: '50', HatchSteps: '5120', Height: '1.0', Weight: '10.0', Category: '', Pokedex: '', Generation: '1'};
    return {speciesId: id, nationalDex, name: fields.Name, fields: clone(fields), sourceFiles: [], forms: [{rawFormIndex: 0, pokedexForm: 0, formName: 'Base', fields, innateSets: {}, sourceFiles: [], wildPopulation: {kind: 'infinite'}}], wildPopulation: {kind: 'infinite'}};
  }
  function updateFields(entry, index, fields) {
    const next = clone(entry), form = next.forms.find(f => f.rawFormIndex === index);
    if (!form) throw Error('Form not found.');
    const previous = form.fields;
    if (index === 0) {
      for (const other of next.forms.filter(f => f.rawFormIndex !== 0)) {
        for (const key of new Set([...Object.keys(previous), ...Object.keys(fields)])) {
          if (other.fields[key] === previous[key]) {
            if (fields[key] === undefined) delete other.fields[key]; else other.fields[key] = fields[key];
          }
        }
      }
      next.fields = clone(fields); next.name = fields.Name;
    }
    form.fields = clone(fields);
    form.formName = index === 0 ? 'Base' : fields.FormName || form.formName;
    // Innate set 1 mirrors the visible Innates field; preserve all other sets.
    for (const item of next.forms) {
      const old = entry.forms.find(f => f.rawFormIndex === item.rawFormIndex);
      if (item.fields.Innates !== old.fields.Innates) {
        item.innateSets = item.innateSets || {};
        item.innateSets['1'] = (item.fields.Innates || '').split(',').map(x => x.trim()).filter(Boolean);
      }
    }
    return next;
  }
  function merge(index, drafts) {
    const result = clone(index), byId = new Map(result.pokemon.map(p => [p.speciesId, p]));
    for (const entry of drafts) { validate(entry); byId.set(entry.speciesId, clone(entry)); }
    result.pokemon = [...byId.values()].sort((a,b) => a.nationalDex - b.nationalDex);
    result.pokemonCount = result.pokemon.length;
    result.pokemonBySpeciesId = Object.fromEntries(result.pokemon.map(p => [p.speciesId, p.nationalDex]));
    result.generatedAtUtc = new Date().toISOString();
    return result;
  }
  root.pokemonEditorModel = {clone, validate, create, updateFields, merge};
})(typeof window === 'undefined' ? globalThis : window);
