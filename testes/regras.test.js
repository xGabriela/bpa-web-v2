// Rodar: node --test testes/regras.test.js     (todas as linhas são inventadas)
const test = require('node:test'), assert = require('node:assert');
const BPA = require('../fonte/regras.js');
const fs = require('fs'), path = require('path');
const tabela = new Map(fs.readFileSync(path.join(__dirname, '../fonte/cep_ibge.csv'), 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split(',')));
const { linha, arquivo } = require('./exemplo.js');
const cep = l => l.corpo.slice(191, 199), ibge = l => l.corpo.slice(75, 81), log = l => l.corpo.slice(199, 202);
const roda = (r, c, e) => BPA.processar(BPA.abrir(arquivo([r])).linhas, tabela, c, e);

test('acentos: só mudam os bytes corrigidos e o tamanho é o mesmo', () => {
  const b = arquivo([{ nome: 'JOÃO DA CONCEIÇÃO', log: '000' }]);
  const s = BPA.fechar(BPA.processar(BPA.abrir(b).linhas, tabela).saida);
  assert.equal(s.length, b.length);
  const dif = [...b].map((x, i) => x !== s[i] ? i : -1).filter(i => i >= 0);
  assert.ok(dif.length && dif.every(i => i - 132 >= 199 && i - 132 < 202));
});
test('arquivo em UTF-8 (baixado do site antigo) é realinhado', () => {
  const b = arquivo([{ nome: 'JOÃO' }]);
  const u = Buffer.from(Buffer.from(b).toString('latin1'), 'utf8');
  const a = BPA.abrir(new Uint8Array(u));
  assert.ok(a.eraUtf8); assert.deepEqual(BPA.fechar(a.linhas), b);
});
test('RUA ALEGRE com CEP de Guaçuí continua em Guaçuí', () => {
  const r = roda({ end: 'RUA ALEGRE', cep: '29560000', ibge: '320230' });
  assert.equal(cep(r.saida[1]), '29560000'); assert.equal(ibge(r.saida[1]), '320230'); assert.equal(r.grupos.length, 0);
});
test('município no nome vale quando o CEP não existe, e vai para conferência', () => {
  const r = roda({ end: 'CENTRO GUAÇUÍ', cep: '99999998' });
  assert.equal(cep(r.saida[1]), '29560000'); assert.equal(ibge(r.saida[1]), '320230'); assert.equal(r.grupos[0].tipo, 'nome');
});
test('nome de município dentro de outra palavra não conta', () => {
  assert.equal(roda({ end: 'RUA ALEGRETE', cep: '99999998' }).grupos[0].tipo, 'desconhecido');
});
test('CEPs extintos nunca são gravados', () => {
  const r = roda({ end: 'IUNA', cep: '' });
  assert.equal(cep(r.saida[1]).trim(), ''); assert.equal(ibge(r.saida[1]), '320300');
  const x = roda({ end: 'RUA IPIRANGA', cep: '29390000', ibge: '320530' });
  assert.equal(ibge(x.saida[1]), '320300'); assert.equal(x.grupos[0].tipo, 'extinto'); assert.equal(x.consultar.length, 0);
});
test('Apiacá, "C", logradouro e tabela seguem como antes', () => {
  let r = roda({ cep: '29450000' }); assert.equal(cep(r.saida[1]), '29450001'); assert.equal(ibge(r.saida[1]), '320050');
  r = roda({ end: 'C', cep: '29010001' }); assert.equal(cep(r.saida[1]), '29560000'); assert.equal(ibge(r.saida[1]), '320230');
  r = roda({ log: '   ' }); assert.equal(log(r.saida[1]), '081');
  r = roda({ cep: '29010001', ibge: '320230' }); assert.equal(ibge(r.saida[1]), '320530');
});
test('ViaCEP: pede só o que falta, usa a resposta, e "não existe" fica pendente', () => {
  let r = roda({ cep: '01001000', ibge: '320230' }); assert.deepEqual(r.consultar, ['01001000']);
  r = roda({ cep: '01001000', ibge: '320230' }, new Map([['01001000', { ibge: '355030' }]]));
  assert.equal(ibge(r.saida[1]), '355030'); assert.equal(r.grupos.length, 0);
  r = roda({ cep: '01001000' }, new Map([['01001000', null]])); assert.equal(r.grupos.length, 1); assert.equal(r.consultar.length, 0);
});
test('escolha da pessoa e "manter" são respeitados', () => {
  const linhaN = { end: 'RUA ALEGRE', cep: '99999998', ibge: '320530' };
  const chave = roda(linhaN).grupos[0].chave;
  let r = roda(linhaN, undefined, new Map([[chave, { cep: '29387004', ibge: '320300' }]]));
  assert.equal(cep(r.saida[1]), '29387004'); assert.equal(ibge(r.saida[1]), '320300');
  r = roda(linhaN, undefined, new Map([[chave, { manter: true }]]));
  assert.equal(cep(r.saida[1]), '99999998'); assert.equal(ibge(r.saida[1]), '320530');
});
test('linhas BPA-C e curtas passam sem alteração', () => {
  const l = [{ corpo: 'x', fim: '\r\n' }, { corpo: '02' + '1'.repeat(46), fim: '\r\n' }, { corpo: '03abc', fim: '' }];
  const r = BPA.processar(l, tabela); assert.deepEqual(r.saida, l); assert.deepEqual(r.curtas, [2]);
});
test('controle do cabeçalho não muda com as correções', () => {
  const a = BPA.abrir(arquivo([{ log: '000' }, { cep: '29450000' }])).linhas;
  assert.equal(a[0].corpo.slice(25, 29), BPA.controle(a)); assert.equal(BPA.controle(a), BPA.controle(BPA.processar(a, tabela).saida));
});
test('campos do layout cobrem as posições 1 a 351 sem sobra', () => {
  const u = new Array(352).fill(0);
  for (const g of BPA.INDIVIDUAL) for (const c of g.campos) for (let p = c[1]; p <= c[2]; p++) u[p]++;
  assert.ok(u.slice(1).every(x => x === 1));
});
test('nome da rua para busca', () => {
  assert.equal(BPA.nomeDaRua('R. ESPIRITO SANTO, 120'), 'ESPIRITO SANTO');
  assert.equal(BPA.nomeDaRua('AV LOURDES ABEL N 45'), 'LOURDES ABEL');
  assert.equal(BPA.nomeDaRua('RUA IPIRANGA'), 'IPIRANGA');
});
