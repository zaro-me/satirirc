// Ponte entre a página e o processo principal. A página só enxerga window.ponte.
const { contextBridge, ipcRenderer } = require('electron');

const ouvir = (canal) => (fn) => {
  const h = (_e, dados) => fn(dados);
  ipcRenderer.on(canal, h);
  return () => ipcRenderer.removeListener(canal, h);
};

contextBridge.exposeInMainWorld('ponte', {
  jogos: {
    enviar: dados => ipcRenderer.send('jogos:evento',dados),
    aoComando: ouvir('jogos:comando'),
  },
  plataforma: process.platform === 'darwin' ? 'mac' : 'windows',
  versao: ipcRenderer.sendSync('app:versao'),
  idioma: ipcRenderer.sendSync('app:idioma'),
  atualizacao: {
    procurar: () => ipcRenderer.send('atualizacao:procurar'),
    baixarEInstalar: (info) => ipcRenderer.invoke('atualizacao:baixar-e-instalar', info),
    aoTer: ouvir('atualizacao:tem'),
    aoNada: ouvir('atualizacao:nada'),
    aoErro: ouvir('atualizacao:erro'),
    aoAndar: ouvir('atualizacao:andamento'),
  },
  irc: {
    conectar: (id, servidor) => ipcRenderer.invoke('irc:conectar', id, servidor),
    enviar: (id, linha) => ipcRenderer.send('irc:enviar', id, linha),
    desconectar: (id) => ipcRenderer.send('irc:desconectar', id),
    aoReceber: ouvir('irc:linha'),
    aoMudarEstado: ouvir('irc:estado'),
  },
  config: {
    ler: () => ipcRenderer.invoke('cfg:ler'),
    salvar: (cfg) => ipcRenderer.invoke('cfg:salvar', cfg),
    salvarSenha: (senha, rede) => ipcRenderer.invoke('senha:salvar', senha, rede),
    lerSenha: (rede) => ipcRenderer.invoke('senha:ler', rede),
  },
  feedback: {
    print: () => ipcRenderer.invoke('feedback:print'),
    enviar: (dados) => ipcRenderer.invoke('feedback:enviar', dados),
  },
  fundo: {
    guardar: (bytes) => ipcRenderer.invoke('fundo:guardar', bytes),
    ler: () => ipcRenderer.invoke('fundo:ler'),
  },
  sons: {
    guardar: (nome, bytes) => ipcRenderer.invoke('sons:guardar', nome, bytes),
    ler: (nome) => ipcRenderer.invoke('sons:ler', nome),
    listar: () => ipcRenderer.invoke('sons:listar'),
    apagar: (nome) => ipcRenderer.invoke('sons:apagar', nome),
  },
  arquivos: {
    enviar: (nome, bytes, token) => ipcRenderer.invoke('arquivos:enviar', nome, bytes, token),
    ouvir: (url) => ipcRenderer.invoke('arquivos:ouvir', url),
    guardarSom: (url) => ipcRenderer.invoke('arquivos:guardar-som', url),
  },
  direto: {
    abrir: (nome, tamanho) => ipcRenderer.invoke('p2p:abrir', nome, tamanho),
    escrever: (h, bytes) => ipcRenderer.send('p2p:escrever', h, bytes),
    fechar: (h) => ipcRenderer.invoke('p2p:fechar', h),
    descartar: (h) => ipcRenderer.send('p2p:descartar', h),
    mostrar: (caminho) => ipcRenderer.send('p2p:mostrar', caminho),
  },
  fserv: {
    estado: () => ipcRenderer.invoke('fserv:estado'),
    escolher: () => ipcRenderer.invoke('fserv:escolher'),
    desligar: () => ipcRenderer.invoke('fserv:desligar'),
    listar: (caminho, maxBytes) => ipcRenderer.invoke('fserv:listar', caminho, maxBytes),
    abrir: (caminho, maxBytes) => ipcRenderer.invoke('fserv:abrir', caminho, maxBytes),
    ler: (h, pos, n) => ipcRenderer.invoke('fserv:ler', h, pos, n),
    fechar: (h) => ipcRenderer.send('fserv:fechar', h),
  },
  conversas: {
    anotar: (rede, nome, linha) => ipcRenderer.send('conversas:anotar', rede, nome, linha),
    ler: (rede, nome, quantas) => ipcRenderer.invoke('conversas:ler', rede, nome, quantas),
    abrirPasta: () => ipcRenderer.send('conversas:abrir-pasta'),
  },
  aoIrFechar: ouvir('app:vai-fechar'),
  podeFechar: () => ipcRenderer.send('app:pode-fechar'),
  sair: () => ipcRenderer.send('app:sair'),
  reiniciar: () => ipcRenderer.send('app:reiniciar'),
  tocandoAgora: () => ipcRenderer.invoke('tocando-agora'),
  segundosOcioso: () => ipcRenderer.invoke('ocioso'),
  fusoDoSistema: () => ipcRenderer.invoke('sistema:fuso'),
  abrirLink: (url) => ipcRenderer.send('abrir-link', url),
  e2kAberto: () => ipcRenderer.invoke('e2k:aberto'),
  chamarAtencao: (titulo, corpo) => ipcRenderer.send('chamar-atencao', { titulo, corpo }),
  teste: {
    foto: (nome) => ipcRenderer.invoke('teste:foto', nome),
    mouse: (passos) => ipcRenderer.invoke('teste:mouse', passos),
    log: (msg) => ipcRenderer.send('teste:log', String(msg)),
    fim: (codigo) => ipcRenderer.send('teste:fim', codigo),
    janela: (acao) => ipcRenderer.invoke('teste:janela', acao),
    env: (nome) => ipcRenderer.invoke('teste:env', nome),
  },
});
