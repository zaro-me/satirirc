// node --test teste/ponte-satigames.cjs
const test=require('node:test'), assert=require('node:assert/strict');
const {once}=require('node:events');
test('ponte só encaminha sinalização de uma aba autorizada',async()=>{
  const comandos=[], app=require('../satigames')(x=>comandos.push(x),async()=>true,0);
  await once(app.servidor,'listening');
  const base='http://127.0.0.1:'+app.servidor.address().port;
  const post=(rota,token='1',body=[],origin='https://satirismo.org')=>fetch(base+rota,{
    method:'POST',headers:{origin,'X-SatiGames':token,'Content-Type':'application/json'},body:JSON.stringify(body)
  });
  try {
    assert.equal((await post('/sala')).status,503);
    app.estado('Teste');
    assert.equal((await post('/sala','1',[],'https://cidades.satirismo.org')).status,403);
    const res=await post('/sala'), stream=res.body.pipeThrough(new TextDecoderStream()).getReader();
    const [evento,nick,token]=JSON.parse((await stream.read()).value);
    assert.equal(evento,'nick');assert.equal(nick,'Teste');
    assert.equal((await post('/sala')).status,409);
    assert.equal((await post('/enviar','errada')).status,403);
    assert.equal((await post('/enviar',token,[['receber','Outro','teste']])).status,400);
    assert.equal((await post('/enviar',token,[['anuncio',null,'oi\r\nQUIT']])).status,400);
    const anuncio='SatiGames • chutambo • abriu sala 1234567890abcdef • /lfg chutambo';
    assert.equal((await post('/enviar',token,[['anuncio',null,anuncio]])).status,204);
    assert.deepEqual(comandos,[['entrar'],['anuncio',null,anuncio]]);
    app.receber(['anuncio','Outro','conversa']);
    app.receber(['anuncio','Outro',anuncio]);
    assert.deepEqual(JSON.parse((await stream.read()).value),['anuncio','Outro',anuncio]);
    app.estado(null);
    assert.equal((await stream.read()).done,true);
    assert.equal((await post('/enviar',token)).status,403);
  } finally {app.estado(null); app.servidor.close();app.servidor.closeAllConnections();}
});
