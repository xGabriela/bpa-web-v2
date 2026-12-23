# Processador BPA - Rede Cuidar, versão 2

Página que corrige CEP, IBGE e código de logradouro do arquivo de exportação do BPA (SIA/DATASUS) e mostra os campos de cada linha conforme o layout.

O arquivo é processado no navegador e não é enviado a nenhum servidor. Os CEPs que não estão na tabela são consultados no [ViaCEP](https://viacep.com.br/): vai só o CEP ou, na busca por rua, o estado, a cidade e o nome da rua.

**Nunca coloque arquivos BPA reais neste repositório.** Ele é público, e esses arquivos têm dados de pacientes.

## Estrutura

- `index.html`: a página pronta. É gerada, não edite direto.
- `fonte/regras.js`: posições do layout e regras de correção.
- `fonte/modelo.html`: a tela.
- `fonte/cep_ibge.csv` e `fonte/municipios.csv`: tabelas de CEP e de municípios.
- `testes/`: testes e um arquivo de exemplo com dados inventados.

## Alterar

```
python3 fonte/gerar.py
node --test testes/regras.test.js
```
