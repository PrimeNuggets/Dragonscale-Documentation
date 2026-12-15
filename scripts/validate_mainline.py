from pathlib import Path
import json,gzip,hashlib,ast
O=Path(__file__).resolve().parents[1];R=O
d=json.loads(gzip.decompress((O/'scripts/canonical/default-data.json.gz').read_bytes()));p=d['pokemon'];ids=set(p['pokemonBySpeciesId']);moves=set(d['move']['movesByMoveId']);abilities=set(d['ability']['abilitiesByAbilityId']);types=set(d['type']['typesByTypeId']);items=set(d['item']['itemsByItemId'])
eggs={'Monster','Water1','Bug','Flying','Field','Fairy','Grass','HumanLike','Water3','Mineral','Amorphous','Water2','Ditto','Dragon','Undiscovered'}
assert p['pokemonCount']==1025 and len(ids)==1025
assert types=={'NORMAL','FIRE','WATER','GRASS','ELECTRIC','ICE','FIGHTING','POISON','GROUND','FLYING','PSYCHIC','BUG','ROCK','GHOST','DRAGON','DARK','STEEL','FAIRY','STELLAR'}

forms=0
for entry in p['pokemon']:
 assert entry['name']==entry['fields']['Name'];seen=set()
 for form in entry['forms']:
  forms+=1;assert form['rawFormIndex'] not in seen;seen.add(form['rawFormIndex']);f=form['fields']
  assert not form['innateSets'] and not any(k.startswith('Innates') for k in f)
  assert set(f['Types'].split(','))<=types
  assert set(f['EggGroups'].split(','))<=eggs
  assert len(f['BaseStats'].split(','))==6 and all(1<=int(x)<=255 for x in f['BaseStats'].split(','))
  for key in ('Abilities','HiddenAbilities'):assert {x for x in f.get(key,'').split(',') if x}<=abilities,(entry['speciesId'],key)
  for key in ('TutorMoves','EggMoves'):assert {x for x in f.get(key,'').split(',') if x}<=moves,(entry['speciesId'],key)
  tokens=f.get('Moves','').split(',') if f.get('Moves') else [];assert len(tokens)%2==0
  assert set(tokens[1::2])<=moves
  for x in tokens[::2]:assert int(x)>=-1
  for key in ('WildItemCommon','WildItemUncommon','WildItemRare','MegaStone'):assert not f.get(key) or f[key] in items,(entry['speciesId'],key,f[key])
  evo=f.get('Evolutions','').split(',') if f.get('Evolutions') else []
  assert set(evo[::3])<=ids
 assert 0 in seen
 assert next(f['fields'] for f in entry['forms'] if f['rawFormIndex']==0)==entry['fields']
for move in d['move']['moves']:
 assert move['type'] in types
for item in d['item']['items']:
 assert item['categoryKey'] in {'general','medicine','battle-items','poke-balls','key-items','gimmick'}
 assert not item['fields'].get('Move') or item['fields']['Move'] in moves
for region in d['regional-dex']['regions']:assert set(region['speciesIds'])<=ids
assert len(d['trainer-type']['trainerTypes'])==83
for f in (O/'scripts').glob('*.py'):ast.parse(f.read_text())
# Representative regression checks for project modifications and new official content.
by={x['speciesId']:x for x in p['pokemon']}
assert by['WYRDEER']['fields']['Types']=='NORMAL,PSYCHIC'
assert by['BULBASAUR']['fields']['BaseStats']=='45,49,49,45,65,65'
mega=next(x for x in by['MEGANIUM']['forms'] if x['formName']=='Mega Meganium')
assert mega['fields']['Types']=='GRASS,FAIRY' and not mega['fields']['Abilities']
assert 'HUMAN' not in ids and 'NIMBEON' not in ids and 'SOUND' not in types
assert all('Ancestor' not in f['fields']['EggGroups'] for x in p['pokemon'] for f in x['forms'])
manifest=json.loads((O/'scripts/canonical/sources.json').read_text());assert manifest['snapshotSha256']==hashlib.sha256((O/'scripts/canonical/default-data.json.gz').read_bytes()).hexdigest()
print(f'PASS: {len(ids)} species, {forms} forms, {len(moves)} moves, {len(abilities)} abilities, {len(items)} items, {len(types)} types; all Pokémon references and indices resolve; canonical regressions pass.')

for kind,payload in d.items():
 file=O/'data'/(kind+'-data.js')
 actual=json.loads(file.read_text(encoding='utf-8').split(' = ',2)[-1].rstrip().rstrip(';'))
 assert actual==payload, f'{file.name} differs from the baseline; run Export All to restore defaults.'
print('PASS: all generated datasets match the bundled canonical baseline.')
