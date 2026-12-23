// Regras do BPA. Sem acesso à tela nem à internet: recebe dados, devolve dados.
// Posições conforme Layout_Exportacao_BPA (contadas a partir de 1, fim incluso).
const BPA = (() => {
  const CABECALHO = [
    ['cbc-hdr', 1, 2, 'Indicador de linha'],
    ['cbc-hdr', 3, 7, 'Início do cabeçalho'],
    ['cbc-mvm', 8, 13, 'Competência', 'mes'],
    ['cbc-lin', 14, 19, 'Número de linhas gravadas', 'num'],
    ['cbc-flh', 20, 25, 'Quantidade de folhas', 'num'],
    ['cbc-smt-vrf', 26, 29, 'Campo de controle'],
    ['cbc-rsp', 30, 59, 'Órgão de origem'],
    ['cbc-sgl', 60, 65, 'Sigla do órgão'],
    ['cbc-cgccpf', 66, 79, 'CNPJ/CPF do prestador'],
    ['cbc-dst', 80, 119, 'Órgão de destino'],
    ['cbc-dst-in', 120, 120, 'Tipo do destino', { E: 'Estadual', M: 'Municipal' }],
    ['cbc_versao', 121, 130, 'Versão do sistema'],
  ];
  const CONSOLIDADO = [
    ['prd-ident', 1, 2, 'Tipo de linha', { '02': 'BPA consolidado' }],
    ['prd-cnes', 3, 9, 'CNES'],
    ['prd-cmp', 10, 15, 'Competência', 'mes'],
    ['prd_cbo', 16, 21, 'CBO do profissional'],
    ['prd-flh', 22, 24, 'Folha', 'num'],
    ['prd-seq', 25, 26, 'Sequência na folha', 'num'],
    ['prd-pa', 27, 36, 'Procedimento', 'proc'],
    ['prd-ldade', 37, 39, 'Idade', 'num'],
    ['prd-qt', 40, 45, 'Quantidade', 'num'],
    ['prd-org', 46, 48, 'Origem das informações'],
  ];
  const SIM_NAO = { S: 'Sim', N: 'Não' };
  const INDIVIDUAL = [
    { grupo: 'Paciente', campos: [
      ['prd-nmpac', 113, 142, 'Nome'],
      ['prd-cnspac', 60, 74, 'CNS'],
      ['prd_cpf_pcnte', 339, 349, 'CPF'],
      ['prd-dtnasc', 143, 150, 'Nascimento', 'dia'],
      ['prd-ldade', 86, 88, 'Idade', 'num'],
      ['prd-sexo', 75, 75, 'Sexo', { M: 'Masculino', F: 'Feminino' }],
      ['prd-raca', 151, 152, 'Raça/cor', { '01': 'Branca', '02': 'Preta', '03': 'Parda', '04': 'Amarela', '05': 'Indígena', '99': 'Sem informação' }],
      ['prd-etnia', 153, 156, 'Etnia'],
      ['prd-nac', 157, 159, 'Nacionalidade'],
      ['prd_situacao_rua', 350, 350, 'Situação de rua', SIM_NAO],
      ['prd_sem_cpf', 351, 351, 'Sem CPF/registro civil', SIM_NAO],
    ] },
    { grupo: 'Endereço e contato', campos: [
      ['prd_cep_pcnte', 192, 199, 'CEP', 'cep'],
      ['prd-ibge', 76, 81, 'Município (IBGE)', 'ibge'],
      ['prd_lograd_pcnte', 200, 202, 'Código do logradouro'],
      ['prd_end_pcnte', 203, 232, 'Endereço'],
      ['prd_num_pcnte', 243, 247, 'Número'],
      ['prd_compl_pcnte', 233, 242, 'Complemento'],
      ['prd_bairro_pcnte', 248, 277, 'Bairro'],
      ['prd_ddtel_pcnte', 278, 288, 'Telefone'],
      ['prd_email_pcnte', 289, 328, 'E-mail'],
    ] },
    { grupo: 'Atendimento', campos: [
      ['prd_dtaten', 37, 44, 'Data do atendimento', 'dia'],
      ['prd-pa', 50, 59, 'Procedimento', 'proc'],
      ['prd-qt', 89, 94, 'Quantidade', 'num'],
      ['prd-cid', 82, 85, 'CID-10'],
      ['prd-caten', 95, 96, 'Caráter de atendimento'],
      ['prd-naut', 97, 109, 'Número da autorização'],
      ['prd_srv', 160, 162, 'Serviço'],
      ['prd_clf', 163, 165, 'Classificação'],
    ] },
    { grupo: 'Estabelecimento e profissional', campos: [
      ['prd-cnes', 3, 9, 'CNES'],
      ['prd_cnsmed', 16, 30, 'CNS do profissional'],
      ['prd_cbo', 31, 36, 'CBO do profissional'],
      ['prd_equipe_seq', 166, 173, 'Sequência da equipe'],
      ['prd_equipe_area', 174, 177, 'Área da equipe'],
      ['prd_ine', 329, 338, 'INE da equipe'],
      ['prd_cnpj', 178, 191, 'CNPJ (OPM)'],
    ] },
    { grupo: 'Controle', campos: [
      ['prd-ident', 1, 2, 'Tipo de linha', { '03': 'BPA individualizado' }],
      ['prd-cmp', 10, 15, 'Competência', 'mes'],
      ['prd-flh', 45, 47, 'Folha', 'num'],
      ['prd-seq', 48, 49, 'Sequência na folha', 'num'],
      ['prd-org', 110, 112, 'Origem das informações'],
    ] },
  ];

  const POS = { ibge: [76, 81], cep: [192, 199], logradouro: [200, 202], endereco: [203, 232], numero: [243, 247], bairro: [248, 277] };
  const NOME_CAMPO = { ibge: 'IBGE', cep: 'CEP', logradouro: 'Cód. logradouro' };

  // cep: CEP geral da cidade. Iúna e Irupi não têm mais: passaram a ter CEP por rua.
  const MUNICIPIOS = {
    'GUACUI': { cep: '29560000', ibge: '320230' },
    'IRUPI': { cep: null, ibge: '320265' },
    'IUNA': { cep: null, ibge: '320300' },
    'ALEGRE': { cep: '29500000', ibge: '320020' },
    'APIACA': { cep: '29450001', ibge: '320050' },
    'IBITIRAMA': { cep: '29540000', ibge: '320255' },
    'MUNIZ FREIRE': { cep: '29380000', ibge: '320370' },
  };
  const CEP_EXTINTO = { '29390000': '320300', '29398000': '320265' };

  const ler = (linha, [ini, fim]) => linha.slice(ini - 1, fim);
  const gravar = (linha, [ini, fim], valor) =>
    linha.slice(0, ini - 1) + valor.padEnd(fim - ini + 1).slice(0, fim - ini + 1) + linha.slice(fim);
  const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const soCep = s => s.replace(/[-.\s]/g, '');

  // Um byte = um caractere, para o arquivo sair com os mesmos bytes que entraram.
  function abrir(bytes) {
    let texto = null, eraUtf8 = false;
    if (bytes.some(b => b > 127)) {
      try {
        const t = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes).replace(/^\ufeff/, '');
        if (!/[^\u0000-\u00ff]/.test(t)) { texto = t; eraUtf8 = true; }
      } catch { /* não é UTF-8 */ }
    }
    if (texto === null) {
      const partes = [];
      for (let i = 0; i < bytes.length; i += 8192) partes.push(String.fromCharCode.apply(null, bytes.subarray(i, i + 8192)));
      texto = partes.join('');
    }
    const linhas = (texto.match(/[^\n]*\n|[^\n]+$/g) || []).map(l => {
      const corpo = l.replace(/\r?\n$/, '');
      return { corpo, fim: l.slice(corpo.length) };
    });
    return { linhas, eraUtf8 };
  }
  function fechar(linhas) {
    const texto = linhas.map(l => l.corpo + l.fim).join('');
    const bytes = new Uint8Array(texto.length);
    for (let i = 0; i < texto.length; i++) bytes[i] = texto.charCodeAt(i);
    return bytes;
  }

  function municipioNoTexto(endereco) {
    const e = semAcento(endereco);
    for (const nome in MUNICIPIOS) if (new RegExp('(^|[^A-Z])' + nome + '([^A-Z]|$)').test(e)) return nome;
    return null;
  }

  /*
   * tabela:    Map cep -> ibge (6 dígitos)
   * consultas: Map cep -> {ibge,...} se o ViaCEP achou, null se disse que não existe
   * escolhas:  Map chave do grupo -> {cep, ibge} ou {manter: true}
   */
  function processar(linhas, tabela, consultas = new Map(), escolhas = new Map()) {
    const saida = [], mudancas = [], grupos = new Map(), consultar = new Set(), curtas = [];
    let registros = 0, alteradas = 0;

    linhas.forEach((orig, i) => {
      const l = orig.corpo;
      if (i === 0 || l.slice(0, 2) !== '03') { saida.push(orig); return; }
      registros++;
      if (l.length < 202) { curtas.push(i); saida.push(orig); return; }

      const cepLido = ler(l, POS.cep).trim();
      const cep = soCep(cepLido);
      const ibge = ler(l, POS.ibge).trim();
      const endereco = ler(l, POS.endereco).trim();
      const novo = {}, porque = {};
      const por = (campo, valor, motivo) => { novo[campo] = valor; porque[campo] = motivo; };

      const lograd = ler(l, POS.logradouro).trim();
      if (lograd === '' || lograd === '000') por('logradouro', '081', 'Código vazio ou 000');

      if (endereco.toUpperCase() === 'C') {
        por('cep', '29560000', 'Endereço só com "C": Guaçuí');
        por('ibge', '320230', 'Endereço só com "C": Guaçuí');
      } else if (cep === '29450000') {
        por('cep', '29450001', 'CEP antigo de Apiacá');
        por('ibge', '320050', 'CEP antigo de Apiacá');
      } else if (tabela.has(cep) && !CEP_EXTINTO[cep]) {
        por('ibge', tabela.get(cep), 'IBGE do CEP, pela tabela');
      } else if (!CEP_EXTINTO[cep] && consultas.get(cep)) {
        por('ibge', consultas.get(cep).ibge, 'IBGE do CEP, pelo ViaCEP');
      } else {
        if (/^\d{8}$/.test(cep) && !CEP_EXTINTO[cep] && !/^(\d)\1{7}$/.test(cep) && !consultas.has(cep)) consultar.add(cep);
        const bairro = ler(l, POS.bairro).trim();
        const numero = ler(l, POS.numero).trim();
        const chave = [cepLido, ibge, semAcento(endereco), semAcento(bairro)].join('|');
        const nome = CEP_EXTINTO[cep] ? null : municipioNoTexto(endereco);
        const daCidade = CEP_EXTINTO[cep] || (nome && MUNICIPIOS[nome].ibge) || null;
        const escolha = escolhas.get(chave);

        if (escolha && !escolha.manter) {
          por('cep', escolha.cep, 'Escolhido por você');
          por('ibge', escolha.ibge, 'Escolhido por você');
        } else if (!escolha && CEP_EXTINTO[cep]) {
          por('ibge', daCidade, 'Cidade do CEP antigo');
        } else if (!escolha && nome) {
          if (MUNICIPIOS[nome].cep) por('cep', MUNICIPIOS[nome].cep, 'Município citado no endereço');
          por('ibge', daCidade, 'Município citado no endereço');
        }

        let g = grupos.get(chave);
        if (!g) {
          g = {
            chave, cep: cepLido, ibge, endereco, bairro, numeros: new Set(), linhas: [],
            ibgeCidade: daCidade || ibge, escolha: escolha || null,
            tipo: CEP_EXTINTO[cep] ? 'extinto' : nome ? 'nome' : cep === '' ? 'vazio' : 'desconhecido',
            sugerido: nome ? MUNICIPIOS[nome].cep : null,
            naoConsultado: consultar.has(cep),
          };
          grupos.set(chave, g);
        }
        g.linhas.push(i);
        if (numero) g.numeros.add(numero);
      }

      let r = l;
      for (const campo of ['cep', 'ibge', 'logradouro']) {
        if (!(campo in novo)) continue;
        const antes = ler(l, POS[campo]);
        r = gravar(r, POS[campo], novo[campo]);
        const depois = ler(r, POS[campo]);
        if (antes !== depois) mudancas.push({ i, campo, antes, depois, motivo: porque[campo] });
      }
      if (r !== l) alteradas++;
      saida.push({ corpo: r, fim: orig.fim });
    });
    return { saida, mudancas, grupos: [...grupos.values()], consultar: [...consultar], curtas, registros, alteradas };
  }

  // Campo de controle do cabeçalho: resto de soma(procedimento + quantidade) por 1111, mais 1111.
  function controle(linhas) {
    let soma = 0;
    linhas.forEach(({ corpo: l }, i) => {
      if (i === 0) return;
      const p = l.slice(0, 2) === '03' ? [[50, 59], [89, 94]] : l.slice(0, 2) === '02' ? [[27, 36], [40, 45]] : [];
      for (const q of p) soma = (soma + (parseInt(ler(l, q), 10) || 0)) % 1111;
    });
    return String(soma + 1111);
  }

  // Tira tipo de via, número e complemento, para procurar só pelo nome da rua.
  function nomeDaRua(endereco) {
    let s = endereco.replace(/[,;].*$/, '').replace(/\b(N|NO|NR|Nº|N°)\.?\s*\d.*$/i, '').replace(/\s\d+\s*$/, '');
    s = s.replace(/^\s*(RUA|R|AVENIDA|AV|TRAVESSA|TV|TRAV|PRACA|PRAÇA|PC|PCA|RODOVIA|ROD|ESTRADA|EST|ALAMEDA|AL|BECO|LADEIRA|LAD|VILA|VL)(\.\s*|\s+)/i, '');
    return s.replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  }

  return { CABECALHO, CONSOLIDADO, INDIVIDUAL, POS, NOME_CAMPO, MUNICIPIOS, ler, abrir, fechar, processar, controle, nomeDaRua, semAcento, soCep };
})();
if (typeof module !== 'undefined') module.exports = BPA;
