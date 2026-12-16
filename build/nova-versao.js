// Troca a versão do SatirIRC em todo lugar de uma vez: npm run versao -- 0.1c
// (package.json: versaoExibida, version e o nome dos instaladores). O app, o Sobre, o
// /ctcp VERSION, os zips do Mac e o atualizador leem daí.
//
// SEMPRE suba a versão antes de gerar instalador pra publicar: o atualizador dos outros só
// percebe que tem coisa nova se o número mudar. "0.1b" < "0.1c" < "0.1" < "0.2".
//
// Também cria novidades/SatirIRC-novidades-<versão>.txt pra escrever o que mudou (aparece na
// janela "Saiu versão nova" e na página da versão no GitHub).
const fs = require('fs');
const path = require('path');

const nova = (process.argv[2] || '').trim();
const m = nova.match(/^(\d+)\.(\d+)([a-z]?)$/);
if (!m) {
  console.error('Uso: npm run versao -- 0.1c   (número.número e, se for beta, uma letra)');
  process.exit(1);
}
const arq = path.join(__dirname, '..', 'package.json');
const texto = fs.readFileSync(arq, 'utf8');
const pacote = JSON.parse(texto);
const velha = pacote.versaoExibida;
const letra = m[3] ? m[3].charCodeAt(0) - 96 : 0;
const semver = `${m[1]}.${m[2]}.${letra}${m[3] ? '-beta' : ''}`;

let t = texto
  .replace(/("versaoExibida":\s*")[^"]*"/, `$1${nova}"`)
  .replace(/("version":\s*")[^"]*"/, `$1${semver}"`)
  .replace(/("artifactName":\s*"SatirIRC-(?:Instalar|Portatil)-)[^"$]*(\.\$\{ext\}")/g, `$1${nova}$2`);
fs.writeFileSync(arq, t);

const notas = path.join(__dirname, '..', 'novidades', `SatirIRC-novidades-${nova}.txt`);
fs.mkdirSync(path.dirname(notas), { recursive: true });
if (!fs.existsSync(notas)) fs.writeFileSync(notas, '- \n');
console.log(`versão ${velha} -> ${nova} (package ${semver})`);
console.log(`escreva o que mudou em ${path.relative(process.cwd(), notas)} (uma linha por novidade)`);
// As Patch Notes do Manual (F1) vêm do ui/notas.js: a versão nova entra NO TOPO, com os créditos de quem ajudou.
const N = require('../ui/notas.js');
if (!N.length || N[0].numero !== nova) console.log(`e escreva as Patch Notes da ${nova} no topo do ui/notas.js (voz do Satirzinho dev, com os créditos de quem testou)`);
