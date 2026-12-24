'use strict';
// Uma única aba. Nada de comandos IRC livres, histórico, senhas ou mensagens de conversa.
const http = require('node:http');
const {randomBytes} = require('node:crypto');
const origem = 'https://satirismo.org';
const nick = /^[\p{L}\d_|\\[\]{}^~\x60-]{1,32}$/u;
const anuncio = /^SatiGames • (chutambo|chutebolas) • (?:fechou sala [a-f0-9]{16}|abriu sala [a-f0-9]{16} • \/lfg \1)$/;
const pacote = /^1 (?:chutambo|chutebolas) (?:(?:SALA|CONVITE) [a-f0-9]{16}|(?:SAIR|BLOQUEADO) [a-f0-9]{16} [a-f0-9]{16}|(?:OK|PEDIR) [a-f0-9]{16} [a-f0-9]{16} \d{1,3}|SDP [a-f0-9]{16} [a-f0-9]{16} \d{1,2} \d{1,2} [a-zA-Z0-9+/=]{1,260})$/;
function valido([tipo, de, texto]) {
  if (typeof texto !== 'string' || /[\r\n\0]/.test(texto)) return false;
  if (tipo === 'anuncio') return de === null && anuncio.test(texto);
  return tipo === 'receber' && typeof de === 'string' && nick.test(de) && pacote.test(texto);
}

module.exports = function ponte(enviar, autorizar, porta = 18276) {
  let cliente, apelido, pedindo = false;
  function evento(dados) {
    if (cliente && !cliente.res.write(JSON.stringify(dados)+'\n')) cliente.res.destroy();
  }
  function estado(nome) {
    if (apelido !== nome) {
      cliente?.res.end();
      cliente = null;
      apelido = nome;
    }
  }
  const servidor = http.createServer({maxHeaderSize:4096}, async (req,res) => {
    const fim = n => { res.writeHead(n); res.end(); };
    if (req.headers.host !== '127.0.0.1:'+servidor.address()?.port || req.headers.origin !== origem ||
        !['/sala','/enviar'].includes(req.url)) return fim(403);
    res.setHeader('Access-Control-Allow-Origin',origem);
    res.setHeader('Cache-Control','no-store');
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods','POST');
      res.setHeader('Access-Control-Allow-Headers','Content-Type, X-SatiGames');
      res.setHeader('Access-Control-Allow-Private-Network','true');
      return fim(204);
    }
    if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json' ||
        !(Number(req.headers['content-length']) <= 24000) || req.headers['transfer-encoding']) return fim(400);
    try {
      let body='';
      req.setEncoding('utf8');
      for await (const chunk of req) body+=chunk;
      const chave = req.headers['x-satigames'];
      if (req.url === '/sala') {
        if (chave !== '1' || body !== '[]') return fim(403);
        const eu = apelido;
        if (!eu || !nick.test(eu)) return fim(503);
        if (cliente || pedindo) return fim(409);
        pedindo=true;
        let ok;
        try { ok = await autorizar(eu); } finally { pedindo=false; }
        if (!ok || eu !== apelido || res.destroyed) return fim(403);
        const sessao = cliente = {res, chave:randomBytes(24).toString('hex'), inicio:Date.now(), n:0};
        res.setHeader('Content-Type','application/x-ndjson');
        const ping=setInterval(()=>evento(['ping']),12000);
        res.on('close',()=>{clearInterval(ping);if(cliente===sessao) cliente=null;});
        evento(['nick',eu,sessao.chave]);
        enviar(['entrar']);
        return;
      }
      if (!cliente || chave !== cliente.chave) return fim(403);
      const lista=JSON.parse(body);
      if (!Array.isArray(lista) || lista.length>50 ||
          !lista.every(item=>Array.isArray(item) && item.length===3 && valido(item))) return fim(400);
      if (Date.now()-cliente.inicio>10000) { cliente.inicio=Date.now(); cliente.n=0; }
      if ((cliente.n+=lista.length)>80) return fim(429);
      for (const item of lista) enviar(item);
      fim(204);
    } catch { if (!res.headersSent) fim(400); else res.destroy(); }
  });
  servidor.maxConnections=8;
  servidor.setTimeout(45000);
  servidor.on('error',e=>console.warn('Ponte do SatiGames indisponível:',e.code));
  servidor.listen(porta,'127.0.0.1');
  return {servidor,estado, receber(item) {
    if (!cliente || typeof item[1] !== 'string' || !nick.test(item[1])) return;
    if (item[0]==='entrou' || (item[0]==='anuncio' ? valido(['anuncio',null,item[2]]) : valido(item))) evento(item);
  }};
};
