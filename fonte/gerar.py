"""Junta modelo.html, regras.js e as tabelas em um único index.html. Rodar: python3 fonte/gerar.py"""
import csv, json, pathlib

aqui = pathlib.Path(__file__).parent


def base36(n):
    s = ""
    while True:
        n, r = divmod(n, 36)
        s = "0123456789abcdefghijklmnopqrstuvwxyz"[r] + s
        if not n:
            return s


ceps = {}
with open(aqui / "cep_ibge.csv", encoding="utf-8") as f:
    for r in csv.DictReader(f):
        ceps.setdefault(r["ibge"].strip()[:6], []).append(int(r["cep"]))
# Cada CEP é guardado como a diferença para o anterior, para o arquivo ficar pequeno.
compacto = {}
for ibge, lista in ceps.items():
    lista.sort()
    compacto[ibge] = " ".join(base36(b - a) for a, b in zip([0] + lista, lista))

with open(aqui / "municipios.csv", encoding="utf-8") as f:
    municipios = {r["ibge"]: r["municipio"] for r in csv.DictReader(f)}

dados = json.dumps({"ceps": compacto, "municipios": municipios}, ensure_ascii=False, separators=(",", ":"))
html = (aqui / "modelo.html").read_text(encoding="utf-8")
html = html.replace("/*REGRAS*/", (aqui / "regras.js").read_text(encoding="utf-8")).replace("/*DADOS*/", dados)
(aqui.parent / "index.html").write_text(html, encoding="utf-8")
print("index.html:", len(html.encode()), "bytes")
