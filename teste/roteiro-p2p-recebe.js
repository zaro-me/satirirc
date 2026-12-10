// Roteiro P2P, lado de quem recebe ("Destino"). Veja roteiro-p2p-manda.js.
const dadosDeTeste = (n) => { const a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = (i * 31 + (i >> 8)) & 255; return a; };
const hex = (buf) => Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('');

rodar(async () => {
  await esperarModal('Bem-vinde');
  preencher('nick', 'Destino');
  clicar('Conectar');
  await esperarModal('Registrar o apelido', 15000);
  clicar('Agora não');
  await esperarModal('Lista de canais', 8000);
  clicar('Fechar');
  const S = window.__satirirc;
  // avisa o outro app (ele espera esta mensagem)
  await esperar(() => S.redes.get('satirismo').irc.registrado, 10000, 'conectar');
  const botao = (txt) => [...document.querySelectorAll('.linha.t-transfer button')].find((x) => x.textContent === txt && !x.closest('.linha').dataset.usado);
  // Repete o "pronto" até a oferta chegar: o outro app pode conectar depois deste.
  const avisar = setInterval(() => S.processar('/msg Remetente pronto'), 3000);
  S.processar('/msg Remetente pronto');
  try { await esperar(() => botao('Aceitar'), 60000, 'oferta chegar'); } finally { clearInterval(avisar); }
  verificar(textoTela().includes('quer te mandar "vídeo do e-2K.mp4" (3,0 MB) direto'), 'oferta aparece com nome e tamanho');
  await T.foto('49-p2p-oferta');
  const aceitar = botao('Aceitar');
  aceitar.closest('.linha').dataset.usado = '1';
  aceitar.click();
  const t1 = () => [...S.P2P.lista.values()].find((t) => t.nome === 'vídeo do e-2K.mp4');
  await esperar(() => ['concluido', 'falhou'].includes(t1().estado), 90000, 'receber');
  verificar(t1().estado === 'concluido', 'arquivo recebido: ' + t1().estado + ' ' + (t1().motivo || ''));
  const esperado = hex(await crypto.subtle.digest('SHA-256', dadosDeTeste(3 * 1024 * 1024 + 123)));
  verificar(t1().sha256 === esperado, 'os 3 MB chegaram idênticos (sha256 confere)');
  verificar(/vídeo do e-2K\.mp4$/.test(t1().caminho), 'gravado com o nome certo: ' + t1().caminho);
  await T.foto('51-p2p-recebido');

  // o segundo é um .exe: avisa que é programa e a gente recusa
  await esperar(() => botao('Recusar'), 30000, 'segunda oferta');
  verificar(textoTela().includes('É um programa'), 'aviso de programa no .exe');
  botao('Recusar').click();
  const t2 = () => [...S.P2P.lista.values()].find((t) => t.nome === 'virus-de-verdade.exe');
  await esperar(() => t2().estado === 'recusado', 3000, 'recusar');
  verificar(true, '.exe recusado');

  // ---- ataques, direto na porta de entrada do P2P (sem passar pelo servidor)
  const P = S.P2P;
  const pendentes = () => [...P.lista.values()].filter((t) => t.papel === 'recebe' && t.estado === 'oferta');
  const antes = pendentes().length;
  for (let i = 0; i < 8; i++) await P.chegou('satirismo', 'Spammer', `OFERTA spam${String(i).padStart(6, '0')} 100 lixo${i}.txt`);
  verificar(pendentes().length - antes === 2, 'enxurrada de ofertas: só 2 da mesma pessoa ficam na tela');
  for (let i = 0; i < 20; i++) await P.chegou('satirismo', 'Bot' + i, `OFERTA bots${String(i).padStart(6, '0')} 100 x.txt`);
  verificar(pendentes().length <= 10, 'no máximo 10 ofertas esperando, somando todo mundo: ' + pendentes().length);
  await P.chegou('satirismo', 'Outro', 'OFERTA grande0001 99999999999999999999 x.bin');
  await P.chegou('satirismo', 'Outro', 'OFERTA quebrad001 12.5 x.bin');
  verificar(!P.lista.has('grande0001') && !P.lista.has('quebrad001'), 'tamanho absurdo ou quebrado é ignorado');
  verificar(P._limparNome('foto\u202Egpj.exe') === 'fotogpj.exe', 'caractere que inverte o texto some do nome');
  verificar(P._limparNome('a\r\nb\x00c') === 'abc', 'quebra de linha e caractere de controle somem do nome');
  {
    // bomba de compressão: 2 MB de "A" comprimidos viram poucos KB
    const s = new Blob(['A'.repeat(2 * 1024 * 1024)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const z = new Uint8Array(await new Response(s).arrayBuffer());
    let bin = '';
    for (const x of z) bin += String.fromCharCode(x);
    const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    let erro = '';
    try { await P._descomprimir(b64); } catch (e) { erro = e.message; }
    verificar(/grande demais/.test(erro), 'bomba de compressão na combinação é barrada (' + z.length + ' bytes que virariam 2 MB)');
  }
  // SDP de quem não está na transferência não entra
  await P.chegou('satirismo', 'Intruso', `SDP ${t1().id} 1 1 AAAA`);
  verificar(t1().estado === 'concluido', 'intruso não mexe em transferência dos outros');
  // nome perigoso no disco
  {
    const h = await window.ponte.direto.abrir('CON.txt', 3);
    window.ponte.direto.escrever(h, new Uint8Array([1, 2, 3]));
    const r = await window.ponte.direto.fechar(h);
    verificar(/[\\/]_CON\.txt$/.test(r.caminho), 'CON.txt (aparelho do Windows) vira _CON.txt: ' + r.caminho);
    const h2 = await window.ponte.direto.abrir('..\\..\\fuga.txt', 1);
    window.ponte.direto.escrever(h2, new Uint8Array([1]));
    const r2 = await window.ponte.direto.fechar(h2);
    const pasta = (c) => c.replace(/[\\/][^\\/]+$/, '');
    verificar(pasta(r2.caminho) === pasta(t1().caminho),'nome com ..\\ não sai da pasta: ' + r2.caminho);
    let erro = '';
    try { await window.ponte.direto.abrir('enorme.bin', 2 ** 52); } catch (e) { erro = e.message; }
    verificar(/não cabe no disco/.test(erro), 'arquivo maior que o disco é recusado antes de começar');
  }
  await dormir(3000);   // dá tempo do RECUSO chegar do outro lado antes de fechar
});
