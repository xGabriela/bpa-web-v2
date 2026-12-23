// Monta arquivos BPA inventados, no tamanho do layout (351 + CR LF).
const BPA = require('../fonte/regras.js');
function linha(r) {
  const s = Array(351).fill(' '), p = (i, v) => [...v].forEach((c, k) => { s[i - 1 + k] = c; });
  const d = { cnes: '1234567', cmp: '202611', cnsmed: '700000000000001', cbo: '225125', data: '20261105', flh: '001', seq: '01', pa: '0301010072', cns: '700000000000002', sexo: 'F', ibge: '320230', idade: '040', qt: '000001', org: 'BPA', nome: 'PACIENTE TESTE', nasc: '19860310', raca: '03', nac: '010', cep: '29560000', log: '081', end: 'RUA INVENTADA', num: '10', bairro: 'CENTRO', ...r };
  p(1, '03'); p(3, d.cnes); p(10, d.cmp); p(16, d.cnsmed); p(31, d.cbo); p(37, d.data); p(45, d.flh); p(48, d.seq); p(50, d.pa); p(60, d.cns); p(75, d.sexo); p(76, d.ibge); p(86, d.idade); p(89, d.qt); p(95, '01'); p(110, d.org); p(113, d.nome); p(143, d.nasc); p(151, d.raca); p(157, d.nac); p(192, d.cep); p(200, d.log); p(203, d.end); p(243, d.num); p(248, d.bairro); p(350, 'N'); p(351, 'N');
  return s.join('');
}
function arquivo(regs) {
  const ls = regs.map((r, i) => ({ corpo: linha({ seq: String(i % 99 + 1).padStart(2, '0'), ...r }), fim: '\r\n' }));
  const ctrl = BPA.controle([{ corpo: '' }, ...ls]);
  const cab = '01#BPA#202611' + String(ls.length).padStart(6, '0') + '000001' + ctrl + 'REDE CUIDAR TESTE'.padEnd(30) + 'TESTE '.padEnd(6) + '00000000000000' + 'SECRETARIA INVENTADA'.padEnd(40) + 'E' + 'TESTE'.padEnd(10);
  return BPA.fechar([{ corpo: cab, fim: '\r\n' }, ...ls]);
}
module.exports = { linha, arquivo };
