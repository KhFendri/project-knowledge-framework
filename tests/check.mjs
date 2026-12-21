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
  assert.ok(skill.startsWith('---\nname: pkf-'+s+'\ndescription: '));
  assert.match(skill,/^description: [^:\n]{20,1024}\n---\n/m);
}
const p=project('Project A');
const file=rel=>path.join(p,rel);
fs.writeFileSync(file('AGENTS.md'),'Existing rules\r\n');
assert.equal(JSON.parse(run(p)).created,true);
// Guard the capture contract for existing projects and newly seeded vaults.
const capture=fs.readFileSync(path.join(plugin,'skills/pkf-capture/SKILL.md'),'utf8');
const playbook=fs.readFileSync(file('Knowledge/Playbook.md'),'utf8');
for(const rules of [capture,playbook]){
  assert.match(rules,/future teammate misunderstand/);
  assert.match(rules,/nothing qualifies, leave the vault unchanged/);
  assert.match(rules,/design language/);
  assert.match(rules,/Skip activity logs/);
  assert.match(rules,/lasting dependency/);
}
const asset=fs.readFileSync(file('Knowledge/Templates/Asset.md'),'utf8');
assert.match(asset,/editable master/);
assert.match(asset,/Design and usage/);
assert.doesNotMatch(asset,/Decisions and constraints/);
console.log('Passed: relevance guidance and asset template.');

const agent=fs.readFileSync(file('AGENTS.md'),'utf8');
assert.ok(agent.startsWith('Existing rules\r\n'));
assert.equal(JSON.parse(run(p,'check')).notes,5);
fs.appendFileSync(file('Knowledge/Start Here.md'),'\nSaved fact\n');
assert.equal(JSON.parse(run(p)).created,false);
assert.equal(fs.readFileSync(file('AGENTS.md'),'utf8'),agent);
assert.match(fs.readFileSync(file('Knowledge/Start Here.md'),'utf8'),/Saved fact/);
fs.appendFileSync(file('Knowledge/Start Here.md'),'\n[[Missing record]]');
assert.match(run(p,'check',false),/Missing record/);
fs.writeFileSync(file('Knowledge/Missing record.md'),'[Model](Assets/Model%201.step)');
assert.match(run(p,'check',false),/Model 1.step/);
fs.mkdirSync(file('Knowledge/Assets'));
fs.writeFileSync(file('Knowledge/Assets/Model 1.step'),'fixture');
run(p,'check');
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
