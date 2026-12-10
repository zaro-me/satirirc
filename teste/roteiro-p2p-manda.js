// Roteiro P2P, lado de quem manda ("Remetente"). Roda junto com roteiro-p2p-recebe.js, cada um
// com a sua pasta de dados, no mesmo servidor falso. Manda 3 MB direto e depois um .exe que a outra
// ponta recusa.
const dadosDeTeste = (n) => { const a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = (i * 31 + (i >> 8)) & 255; return a; };

rodar(async () => {
  await esperarModal('Bem-vinde');
  preencher('nick', 'Remetente');
  clicar('Conectar');
  await esperarModal('Registrar o apelido', 15000);
  clicar('Agora não');
  await esperarModal('Lista de canais', 8000);
  clicar('Fechar');
  const S = window.__satirirc;
  const r = S.redes.get('satirismo');

  // espera o outro app avisar que está pronto
  await esperar(() => { const b = S.acharBuffer(r, 'Destino'); return b && b.linhas.some((l) => l.texto === 'pronto'); }, 60000, 'o Destino ficar pronto');
  const b = S.buffer(r, 'Destino', 'pv');
  S.abrir(b.chave);
  S.enviarArquivo(b, new File([dadosDeTeste(3 * 1024 * 1024 + 123)], 'vídeo do e-2K.mp4'));
  await esperar(() => document.querySelector('.linha.t-transfer'), 3000, 'linha da oferta');
  verificar(textoTela().includes('Esperando aceitar'), 'oferta enviada, esperando aceitar');
  const t1 = () => [...S.P2P.lista.values()].find((t) => t.nome === 'vídeo do e-2K.mp4');
  await esperar(() => t1().pc && t1().pc.localDescription, 20000, 'combinação montada');
  {
    // Os IPs da rede de casa não vão pra outra ponta: viram nomes .local (mDNS).
    const sdp = t1().pc.localDescription.sdp;
    const hosts = sdp.split(/\r?\n/).filter((l) => /^a=candidate:/.test(l) && / typ host/.test(l));
    const privado = hosts.find((l) => / (10\.\d+|192\.168|172\.(1[6-9]|2\d|3[01]))\.\d+\.\d+ /.test(l));
    verificar(!privado, 'IP da rede de casa não vai na combinação (' + hosts.length + ' candidatos host, todos .local)');
  }
  await esperar(() => ['transferindo', 'finalizando', 'concluido'].includes(t1().estado), 40000, 'começar a transferência');
  await T.foto('50-p2p-mandando');
  await esperar(() => t1().estado === 'concluido' || t1().estado === 'falhou', 60000, 'terminar');
  verificar(t1().estado === 'concluido', 'arquivo entregue direto: ' + t1().estado + ' ' + (t1().motivo || ''));
  verificar(textoTela().includes('sem passar pelo servidor'), 'linha diz que foi direto');

  // segundo: um .exe, que o outro lado recusa
  S.enviarArquivo(b, new File([dadosDeTeste(2000)], 'virus-de-verdade.exe'));
  const t2 = () => [...S.P2P.lista.values()].find((t) => t.nome === 'virus-de-verdade.exe');
  await esperar(() => t2() && t2().estado === 'recusado', 30000, 'recusa do .exe');
  verificar(textoTela().includes('Destino recusou'), 'recusa aparece pra quem mandou');
  await T.foto('52-p2p-recusado');
});
