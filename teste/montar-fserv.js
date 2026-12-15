// Monta a pasta que o roteiro-fserv-dono.js compartilha, com as armadilhas que a FServ tem que
// esconder ou barrar. Uso: node teste/montar-fserv.js <pasta-base>
// Cria <pasta-base>/compartilhada (a FServ) e <pasta-base>/fora (o que não pode vazar).
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const base = path.resolve(process.argv[2] || 'pasta-fserv');
const dadosDeTeste = (n) => { const a = Buffer.alloc(n); for (let i = 0; i < n; i++) a[i] = (i * 31 + (i >> 8)) & 255; return a; };
fs.rmSync(base, { recursive: true, force: true });
const pasta = path.join(base, 'compartilhada');
const fora = path.join(base, 'fora');
fs.mkdirSync(path.join(pasta, 'musica'), { recursive: true });
fs.mkdirSync(path.join(pasta, 'sistema'), { recursive: true });
fs.mkdirSync(fora, { recursive: true });

fs.writeFileSync(path.join(pasta, 'texto.txt'), dadosDeTeste(200000));       // vai e volta com sha256
fs.writeFileSync(path.join(pasta, 'musica', 'faixa.mp3'), dadosDeTeste(1000));
fs.writeFileSync(path.join(pasta, 'programa.exe'), dadosDeTeste(2000));      // aviso de programa
fs.writeFileSync(path.join(pasta, 'grande.bin'), dadosDeTeste(400000));      // acima do limite do teste
fs.writeFileSync(path.join(pasta, 'vazio.txt'), '');                         // vazio não aparece
fs.writeFileSync(path.join(pasta, '.escondido'), 'ponto na frente');
fs.writeFileSync(path.join(pasta, 'oculto.txt'), 'oculto do Windows');
fs.writeFileSync(path.join(pasta, 'sistema', 'dentro.txt'), 'dentro de pasta de sistema');
fs.writeFileSync(path.join(fora, 'segredo.txt'), 'NUNCA SAI DAQUI');

if (process.platform === 'win32') {
  const rodar = (exe, args) => { const r = spawnSync(exe, args, { windowsHide: true }); if (r.status !== 0) throw new Error(`${exe} ${args.join(' ')}: ${r.stderr || r.stdout}`); };
  rodar('attrib', ['+h', path.join(pasta, 'oculto.txt')]);
  rodar('attrib', ['+s', path.join(pasta, 'sistema')]);
  // junction: o "atalho de pasta" que não precisa de admin
  rodar(process.env.ComSpec || 'cmd.exe', ['/d', '/c', 'mklink', '/J', path.join(pasta, 'atalho'), fora]);
} else {
  fs.symlinkSync(fora, path.join(pasta, 'atalho'));
}
console.log(pasta);
