# STUDIO v4 — App do Consultório (Dr. José Linhares · MFC)

Centro de comando do marketing de guerrilha: **Visão · Peças · Kit · Impressão · Marca · Digital · Acervo**.
Padrão de entrega: 9.9/10 · selo CFM em tudo · mandado “apenas imprimir e desfilar”.

## Como abrir
- **Qualquer navegador**: dê duplo clique no `index.html` (ou arraste p/ o navegador).
- **Com servidor (recomendado)**: `python3 -m http.server 8450` nesta pasta → http://127.0.0.1:8450

## Publicar (GitHub Pages)
1. Crie um repositório no GitHub (ex.: `studio`).
2. Suba **todo o conteúdo desta pasta** para a raiz do repo (o `index.html` na raiz).
3. Settings → Pages → Branch `main` / root → Save.
4. O site sobe em `https://<usuario>.github.io/studio/`.
- Para domínio próprio (.me depois): Settings → Pages → Custom domain + CNAME.

## Motor de impressão (opcional, local)
O app procura um **motor de produção** nesta ordem:
1. `http://127.0.0.1:8150` (a máquina onde a HP está)
2. `http://10.0.0.36:8150` (ASUS na rede local)
3. `http://100.93.65.32:8150` (ASUS via Tailscale)

Se encontrar, a aba **Impressão** envia o job direto para a HP (PageSize=A4 travado no motor, escala 100%).
Se não encontrar (site publicado), o botão **PDF** de cada peça baixa o arquivo pronto para imprimir em escala 100%.

### O motor (na máquina da HP)
- Serviço: `systemctl --user studio-app` (porta 8150)
- API: `POST /imprimir {items:[{key, copies, pages}], queue}` · `GET /api/data` · `GET /preview/<pdf>` · `GET /pdf/<pdf>`
- Chaves: 00 calibração · 01 folder · 02p/02s/02n ímã (POA/RS, SC, Nacional) · 03 base metálica · 04 marcador · 05 NFC · 06 porta-copos · 07 folheto · 08 logo vinil · 09 cartão-chaveiro

## Estrutura
```
index.html   UI (abas + estilos)
app.js       lógica (motor, peças, impressão, checklists, acervo)
data.js      dados (estudio.json + WhatsApp nível 0 + GMN + sistema de marca)
assets/
  prev/      previews PNG das peças (1ª página de cada PDF)
  pdf/       PDFs prontos para impressão (escala 100%, A4)
  logos/     4 estágios do logo (completo, compacto, mono, linha-dourada, original)
  acervo/    gravuras de POA, posts, perfil
```

## Regras de produção (resumo)
- HP Smart Tank 581: **escala 100%** (PageSize=A4 já travado) · bandeja traseira, 5–8 folhas · antes de imprimir, arrume o papel.
- Duplex manual: frente (p.1) → vire pela **borda curta** → verso (p.2).
- Manta magnética e metalizado **nunca** passam pela HP.
- Corte só linha reta na desfiladora (círculo/curva = estilete).
- QR: quiet zone 4 módulos; no kraft, QR em campo branco matte colado.
