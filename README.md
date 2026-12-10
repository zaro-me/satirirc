<p align="center"><img src="ui/logo.png" width="96" alt="Satirzinho"></p>

# SatirIRC

O cliente de IRC do [SATIRISMO.ORG](https://satirismo.org). Abre, conecta e pronto. Igual os scripts de mIRC de 1997, só que sem vírus (e agora com o código aberto pra você conferir).

> ⚠️ **Só pra maiores de 18.** Humor ácido, palavrão, sátira de política, de religião, da internet e de você. Os personagens do Satirismo não têm filtro.

## Baixar

- **Pelo site:** [satirismo.org](https://satirismo.org) (a caixinha "Baixe o SatirIRC").
- **Aqui:** [Releases](https://github.com/zaro-me/satirirc/releases): Windows (instalador ou portátil) e Mac (Apple Silicon ou Intel).

Cada versão traz o SHA-256 de cada arquivo. Cola no [VirusTotal](https://www.virustotal.com) e confere. Depois de instalado, o app avisa sozinho quando sai versão nova.

O instalador ainda não tem assinatura digital, então o Windows pode mostrar o aviso azul do SmartScreen ("Mais informações" → "Executar assim mesmo"). No Mac tem um passo a passo no LEIA-ME que vem dentro do zip.

## O que tem

- Visual Retrô (ou terminal, no modo escuro), janelas soltas, árvore de canais e abas, inspirado no mIRC dos anos 90.
- Conecta no SATIRISMO.ORG sozinho e em redes brasileiras e portuguesas (BrasIRC, VirtuaLife, PTnet...) com um clique.
- Mostra o que rolou no canal antes de você entrar.
- Ausente com apelido (`Fulano|cagando`, ou o que você inventar), `/np` do que está tocando, macros, personagens do Satirismo, `/som`.
- Manda arquivo direto pra pessoa (P2P, criptografado, sem passar pelo servidor).
- Fundo das conversas com o Satirzinho, bandeja, atualizador e botão de Feedback.

Tudo em detalhe (inclusive pra quem vai mexer no código e rodar os testes): [LEIA-ME.md](LEIA-ME.md).

## Rodar do código

```
npm install
npm start
```

Testes: `node teste/servidor-falso.js` sobe um servidor IRC de mentira, e os roteiros em `teste/` dirigem o app sozinhos (veja o LEIA-ME).

## Mandou bem, deu pau, quer coisa nova?

Use o botão **📣 Feedback** dentro do app (vai com print da tela) ou abra uma [issue](https://github.com/zaro-me/satirirc/issues).

## Licença

O **código** é [GPL-3.0](LICENSE): pode usar, estudar, mudar e redistribuir, desde que o que você distribuir continue aberto sob a mesma licença.

Os **personagens, falas, logo, sons e nome do Satirismo** não são GPL: veja [CONTEUDO.md](CONTEUDO.md).
