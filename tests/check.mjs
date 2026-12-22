import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const plugin=process.argv[2]||fileURLToPath(new URL('../plugins/pkf',import.meta.url));
const dir=fs.mkdtempSync(path.resolve('pkf-test-'));
console.log('Test fixtures:',dir);
const project=name=>{const p=path.join(dir,name);fs.mkdirSync(p);return p};
function run(p,mode='init',ok=true){
  const result=spawnSync(process.execPath,[path.join(plugin,'scripts/pkf.mjs'),mode,p],{encoding:'utf8'});
  assert.equal(result.status,ok?0:1,result.stderr+result.stdout);
  return result.stdout+result.stderr;
}
for(const s of ['init','capture','retrieve','maintain']){
  const skill=fs.readFileSync(path.join(plugin,'skills','pkf-'+s,'SKILL.md'),'utf8').replaceAll('\r','');
  assert.match(skill,/\.\.\/\.\.\/Playbook\.md/);
  assert.doesNotMatch(skill,/Knowledge\/Playbook\.md/);
  assert.ok(skill.startsWith('---\nname: pkf-'+s+'\ndescription: '));
  assert.match(skill,/^description: [^:\n]{20,1024}\n---\n/m);
}
const p=project('Project A');
const file=rel=>path.join(p,rel);
fs.writeFileSync(file('AGENTS.md'),'Existing rules\r\n');
assert.equal(JSON.parse(run(p)).created,true);
// Guard the capture contract for existing projects and newly seeded vaults.
assert.equal(fs.existsSync(file('Knowledge/Playbook.md')),false);
const rules=fs.readFileSync(path.join(plugin,'Playbook.md'),'utf8');
assert.match(rules,/future teammate misunderstand/);
assert.match(rules,/nothing qualifies, leave the vault unchanged/);
assert.match(rules,/design language/);
assert.match(rules,/Skip activity logs/);
assert.match(rules,/lasting dependency/);
assert.equal(fs.existsSync(file('Knowledge/Templates')),false);
const capture=fs.readFileSync(path.join(plugin,'skills/pkf-capture/SKILL.md'),'utf8');
assert.doesNotMatch(capture,/Knowledge\/Templates/);
for(const name of ['Record','Asset']){
  const relative='../../templates/notes/'+name+'.md';
  assert.ok(capture.includes(relative));
  const source=path.resolve(plugin,'skills/pkf-capture',relative);
  assert.ok(fs.readFileSync(source,'utf8').includes('type: '+(name==='Asset'?'asset':'proposal')));
}
const asset=fs.readFileSync(path.join(plugin,'templates/notes/Asset.md'),'utf8');
assert.match(asset,/editable master/);
assert.match(asset,/Design and usage/);
assert.doesNotMatch(asset,/Decisions and constraints/);
console.log('Passed: relevance guidance and asset template.');

const manifest=JSON.parse(fs.readFileSync(path.join(plugin,'plugin.json'),'utf8'));
const ui=manifest.extensions['com.openai'].interface;
for(const icon of [ui.composerIcon,ui.logo]) assert.ok(fs.statSync(path.join(plugin,icon)).size>0);
assert.equal(JSON.parse(fs.readFileSync(file('Knowledge/.pkf.json'),'utf8')).version,manifest.version);
console.log('Passed: packaged icons and version.');
const agent=fs.readFileSync(file('AGENTS.md'),'utf8');
assert.ok(agent.startsWith('Existing rules\r\n'));
assert.equal(JSON.parse(run(p,'check')).notes,2);
assert.doesNotMatch(agent,/Knowledge\/Playbook/);
// Prior release seeded templates without a Playbook. Original releases seeded both.
const legacy=project('Legacy');
run(legacy);
const templates=path.join(legacy,'Knowledge/Templates');
fs.mkdirSync(templates);
for(const name of ['Record','Asset']) fs.writeFileSync(path.join(templates,name+'.md'),'Custom '+name);
assert.equal(JSON.parse(run(legacy,'check')).notes,4);
assert.equal(JSON.parse(run(legacy)).created,false);
const startup=path.join(legacy,'AGENTS.md');
const original=fs.readFileSync(startup,'utf8').replace(
  'Knowledge/Start Here.md and Knowledge/Vault Map.md relative to this file. Use the PKF plugin Playbook for framework rules',
  'Knowledge/Start Here.md, Knowledge/Vault Map.md and Knowledge/Playbook.md relative to this file'
).replaceAll('\n','\r\n');
assert.match(original,/Knowledge\/Playbook/);
fs.writeFileSync(startup,original);
const local=path.join(legacy,'Knowledge/Playbook.md');
fs.writeFileSync(local,'Custom project rules');
fs.appendFileSync(path.join(legacy,'Knowledge/Start Here.md'),'\n[[Playbook]]');
assert.equal(JSON.parse(run(legacy,'check')).notes,5);
assert.equal(JSON.parse(run(legacy)).addedInstructions,false);
for(const name of ['Record','Asset']) assert.equal(fs.readFileSync(path.join(templates,name+'.md'),'utf8'),'Custom '+name);
assert.equal(fs.readFileSync(local,'utf8'),'Custom project rules');
assert.equal(fs.readFileSync(startup,'utf8'),original);
fs.writeFileSync(startup,original.replace('Follow relevant links','Edited instructions'));
assert.match(run(legacy,'init',false),/modified PKF block/);
console.log('Passed: plugin-owned Playbook, legacy vault preservation and modified block guard.');
fs.appendFileSync(file('Knowledge/Start Here.md'),'\nSaved fact\n');
assert.equal(JSON.parse(run(p)).created,false);
assert.equal(fs.readFileSync(file('AGENTS.md'),'utf8'),agent);
assert.equal(fs.existsSync(file('Knowledge/Templates')),false);
assert.match(fs.readFileSync(file('Knowledge/Start Here.md'),'utf8'),/Saved fact/);
fs.appendFileSync(file('Knowledge/Start Here.md'),'\n[[Missing record]]');
assert.match(run(p,'check',false),/Missing record/);
fs.writeFileSync(file('Knowledge/Missing record.md'),'[Model](Assets/Model%201.step)');
assert.match(run(p,'check',false),/Model 1.step/);
fs.mkdirSync(file('Knowledge/Assets'));
fs.writeFileSync(file('Knowledge/Assets/Model 1.step'),'fixture');
run(p,'check');
const reference=file('Knowledge/Assets/Links.md');
fs.writeFileSync(reference,'[Deck](../../My%20deck.pdf) [Cloud](https://example.org/deck) [Other](../../../other.pdf)');
assert.match(run(p,'check',false),/missing project file/);
fs.writeFileSync(file('My deck.pdf'),'fixture');
assert.equal(JSON.parse(run(p,'check')).unchecked.length,2);
fs.unlinkSync(reference);
const q=project('Existing');
fs.mkdirSync(path.join(q,'Knowledge'));
assert.match(run(q,'init',false),/Unmanaged/);
assert.deepEqual(fs.readdirSync(q),['Knowledge']);
const r=project('Override');
fs.writeFileSync(path.join(r,'AGENTS.override.md'),'Custom guidance');
assert.ok(JSON.parse(run(r)).agent.endsWith('AGENTS.override.md'));
run(r,'check');
const missing=project('Missing');
fs.writeFileSync(path.join(missing,'AGENTS.md'),agent);
assert.match(run(missing,'init',false),/Expected vault missing/);
assert.ok(!fs.existsSync(path.join(missing,'Knowledge')));
const copy=project('Moved project');
fs.cpSync(file('Knowledge'),path.join(copy,'Knowledge'),{recursive:true});
assert.equal(JSON.parse(run(copy)).created,false);
run(copy,'check');
assert.match(run(file('Knowledge'),'init',false),/containing this vault/);
console.log('Passed: four skill headers, setup, preservation, repeat init, links, attachments, conflicts, override, missing vault, portability, nested vault guard.');
