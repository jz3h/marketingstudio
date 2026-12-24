/* STUDIO v4 — app limpo (23/12) · camadas: Visão · Peças · Kit · Impressão · Marca · Digital · Acervo */
"use strict";

/* ---------- estado ---------- */
var T = null;                 // motor detectado {url, name}
var selPeça = "01";           // id da peça no painel de impressão
var selVar = null;            // variante (ímã: poa_rs/sc/nacional)
var faceSel = "todas";

function $(s){ return document.querySelector(s); }
function el(tag, cls, html){
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}
function esc(s){
  return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
  });
}
function pdfName(p){ return p.arq || (p.id + "_base.pdf"); }
function prevName(p){ return pdfName(p).replace(/\.pdf$/, "-1.png"); }
function motorKey(pid, variant){
  if (pid === "02"){
    var v = variant || "poa_rs";
    return {poa_rs:"02p", sc:"02s", nacional:"02n"}[v] || "02p";
  }
  return pid;
}
function variante(p){ return !!(p.variantes && Object.keys(p.variantes).length); }

/* ---------- motor de impressão ---------- */
var MOTOR_CANDIDATOS = [
  {url:"http://127.0.0.1:8150",  name:"esta máquina"},
  {url:"http://10.0.0.36:8150",  name:"ASUS (LAN 10.0.0.36)"},
  {url:"http://100.93.65.32:8150", name:"ASUS (Tailscale)"}
];
function probeMotor(url){
  var ctl = new AbortController();
  var tmo = setTimeout(function(){ ctl.abort(); }, 1500);
  return fetch(url + "/api/data", {signal: ctl.signal})
    .then(function(r){ clearTimeout(tmo); return r.ok ? url : null; })
    .catch(function(){ clearTimeout(tmo); return null; });
}
function detectarMotor(){
  var fila = Promise.resolve(null), i = 0;
  MOTOR_CANDIDATOS.forEach(function(c){
    fila = fila.then(function(achado){
      if (achado) return achado;
      return probeMotor(c.url).then(function(u){ return u ? {url:u, name:c.name} : null; });
    });
  });
  return fila.then(function(m){
    T = m;
    var foot = $("#foot-motor");
    var ti = document.getElementById("motor-titulo");
    if (T){
      if (ti) ti.textContent = "Motor conectado — " + T.name;
      foot.innerHTML = "MOTOR DE IMPRESSÃO: <b style='color:#7FD6A2'>conectado</b> (" + esc(T.name) + ") · HP Smart Tank 581 · PageSize=A4 travado";
      var d = document.getElementById("dot-motor");
      if (d){ d.className = "dot ok"; }
      enablePrintBtns(true);
    } else {
      if (ti) ti.textContent = "Motor não encontrado — use “PDF” e imprima em escala 100%";
      foot.innerHTML = "MOTOR DE IMPRESSÃO: <b style='color:#F0A58F'>não encontrado</b> — use “Baixar PDF” e imprima em escala 100%";
      var d2 = document.getElementById("dot-motor");
      if (d2){ d2.className = "dot no"; }
      enablePrintBtns(false);
    }
  });
}
function enablePrintBtns(on){
  document.querySelectorAll("[data-print]").forEach(function(b){ b.disabled = !on; });
  var f = $("#imprime-form");
  if (f) f.querySelector("[data-send]").disabled = !on;
}

/* ---------- abas ---------- */
var TABS = [
  ["visao","Visão"],["pecas","Peças"],["kit","Kit"],["impressao","Impressão"],
  ["marca","Marca"],["digital","Digital"],["acervo","Acervo"]
];
function abrirTab(id){
  document.querySelectorAll(".sec").forEach(function(s){ s.classList.toggle("on", s.dataset.tab === id); });
  document.querySelectorAll("#nav button").forEach(function(b){ b.classList.toggle("on", b.dataset.tab === id); });
  window.scrollTo({top:0, behavior:"instant"});
}
function renderNav(){
  var nav = $("#nav");
  TABS.forEach(function(t, i){
    var b = el("button", null, t[1]);
    b.dataset.tab = t[0];
    if (i === 0) b.classList.add("on");
    b.onclick = function(){ abrirTab(t[0]); };
    nav.appendChild(b);
  });
}

/* ---------- Visão ---------- */
function renderVisao(){
  var d = el("div", "sec");
  d.dataset.tab = "visao";
  var h = "";
  h += "<div class='kicker'>Missão atual</div>";
  h += "<h2 class='big'>Marketing de guerrilha como produtos — não como “kit”</h2>";
  h += "<div class='rule'></div>";
  h += "<p class='lead'>Cada brinde é uma <b>peça com função</b>: arte real, texto, paleta e fonte por material, corte e montagem. O app é o centro de comando — o mandado é <b>“apenas imprimir e desfilar”</b> (zero atrito).</p>";
  h += "<div class='grid g2'>";
  h += "<div class='card'><h3>Padrão de entrega</h3><p class='det'>9.9/10 com bancada de robôs avaliadores. “Se 9 já saiu ruim, 9.9 é o piso, não a meta.” Abaixo disso, itera até passar.</p></div>";
  h += "<div class='card'><h3>Posicionamento</h3><p class='det'>Médico especialista em pessoas, não em doenças. Cuidado integral em todas as fases da vida — sem nicho geriátrico, sem cara de postinho, sem frase moralista.</p></div>";
  h += "<div class='card'><h3>1 marca-mãe · 2 portas de entrada</h3><p class='det'>Moinhos / Famílias → acompanhamento &amp; coordenação do cuidado.<br>Bom Fim / Cultural → saúde integral &amp; vínculo (acolhimento diverso).<br>O que nunca muda: logo, paleta, tipografia, assinatura.</p></div>";
  h += "<div class='card'><h3>Bordões aprovados (Bíblia 18/12)</h3><ol style='margin-left:18px' class='det'>" + DATA.bordes.map(function(b){ return "<li>“" + esc(b) + "”</li>"; }).join("") + "</ol></div>";
  h += "</div>";
  d.innerHTML = h;
  return d;
}

/* ---------- Kit ---------- */
function renderKit(){
  var d = el("div", "sec");
  d.dataset.tab = "kit";
  var h = "";
  h += "<div class='kicker'>Montagem</div><h2 class='big'>O kit que abre a porta</h2><div class='rule'></div>";
  h += "<p class='lead'>Empacotamento premium com o que existe no inventário: celofane 8×10, juta 2mm, base metálica dobrada, NFC e prendedor. O unboxing <b>é</b> a peça.</p>";
  var mk = DATA.montagem_kit || {};
  h += "<div class='grid g2'>";
  h += "<div class='card'><h3>Conteúdo do kit</h3><ul style='margin-left:18px' class='det'>" + (mk.conteudo||[]).map(function(c){ return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></div>";
  h += "<div class='card'><h3>Passo a passo</h3><ol style='margin-left:18px' class='det'>" + (mk.passos||[]).map(function(p){ return "<li>" + esc(p) + "</li>"; }).join("") + "</ol></div>";
  h += "</div>";
  var ke = DATA.kit_empacotamento || {};
  if (ke && (ke.materiais || ke.passos)){
    h += "<div class='grid g2' style='margin-top:16px'>";
    h += "<div class='card'><h3>Materiais (por kit)</h3><ul style='margin-left:18px' class='det'>" + (ke.materiais||[]).map(function(m){ return "<li>" + esc(m) + "</li>"; }).join("") + "</ul></div>";
    h += "<div class='card'><h3>Embalagem (celofane + juta)</h3><ol style='margin-left:18px' class='det'>" + (ke.passos||[]).map(function(p){ return "<li>" + esc(p) + "</li>"; }).join("") + "</ol></div>";
    h += "</div>";
  }
  h += "<div class='aviso' style='max-width:70ch'>Antes de imprimir qualquer coisa: <b>arrume o papel na HP</b> (bandeja traseira, 5–8 folhas por vez). O motor já trava PageSize=A4 — não mexa no driver.</div>";
  d.innerHTML = h;
  return d;
}

/* ---------- Peças ---------- */
function renderPecas(){
  var d = el("div", "sec");
  d.dataset.tab = "pecas";
  var h = "";
  h += "<div class='kicker'>Produção</div><h2 class='big'>Peças do consultório</h2><div class='rule'></div>";
  h += "<p class='lead'>Arte real, pronto para imprimir em escala 100% (A4 travado no motor). Duplex manual: frente (p.1) → vire pela BORDA CURTA → verso (p.2).</p>";
  h += "<div class='pecas'>";
  DATA.pecas.forEach(function(p){
    var chips = "<span class='chip'>" + esc(p.papel) + "</span><span class='chip'>" + esc(p.rend) + "</span>";
    if (p.corte) chips += "<span class='chip g'>" + esc(p.corte) + "</span>";
    var vars = "";
    if (variante(p)){
      vars = "<div class='variants'>" + Object.keys(p.variantes).map(function(v){
        var nome = {poa_rs:"POA/RS", sc:"SC", nacional:"Nacional"}[v] || v;
        return "<button data-var='" + v + "'>" + nome + "</button>";
      }).join("") + "</div>";
    }
    var det = "";
    if (p.passos && p.passos.length){
      det = "<details class='det'><summary>Montar (" + p.passos.length + " passos)</summary><ol>" +
            p.passos.map(function(s){ return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></details>";
    }
    var avisos = "";
    if (p.avisos && p.avisos.length){
      avisos = p.avisos.map(function(a){ return "<div class='aviso'>" + esc(a) + "</div>"; }).join("");
    }
    var pag = "";
    if (p.duplex && p.faces){
      pag = "<label style='margin-top:6px'>Faces</label><select data-face>" +
        "<option value='todas'>Frente + verso (2 etapas)</option>" +
        p.faces.map(function(f){ return "<option value='" + f.pg + "'>Só face " + f.pg + " (" + f.por + ")</option>"; }).join("") +
        "</select>";
    }
    h += "<div class='peca' data-id='" + p.id + "'>" +
      "<div class='imgwrap'><img src='assets/prev/" + esc(prevName(p)) + "' alt='" + esc(p.nome) + "' loading='lazy' onerror=\"this.parentElement.style.display='none'\"></div>" +
      "<div class='body'><h3>" + esc(p.nome) + "</h3>" +
      "<div class='chips'>" + chips + "</div>" +
      vars +
      "<div class='small'>" + esc(p.mont && p.mont.length ? p.mont.join(" → ") : "") + "</div>" +
      det + avisos +
      "<div class='btns'>" +
        "<button class='btn' data-print data-id='" + p.id + "'>Imprimir</button>" +
        "<button class='btn ghost' onclick=\"window.open('assets/pdf/" + esc(pdfName(p)) + "')\">PDF</button>" +
      "</div></div></div>";
  });
  h += "</div>";
  d.innerHTML = h;
  // variantes
  d.querySelectorAll(".variants button").forEach(function(b){
    b.onclick = function(){
      var card = b.closest(".peca");
      card.querySelectorAll(".variants button").forEach(function(x){ x.classList.remove("on"); });
      b.classList.add("on");
      card.dataset.var = b.dataset.var;
    };
  });
  // botões imprimir (usam painel de impressão)
  d.querySelectorAll("[data-print]").forEach(function(b){
    b.onclick = function(){
      selPeça = b.dataset.id;
      abrirTab("impressao");
      var sel = $("#sel-pecas");
      if (sel) sel.value = selPeça;
      var card = b.closest(".peca");
      var v = card.dataset.var;
      if (v && $("#sel-var")){ $("#sel-var").style.display = "block"; $("#sel-var").value = v; selVar = v; }
    };
  });
  return d;
}

/* ---------- Impressão ---------- */
function renderImpressao(){
  var d = el("div", "sec");
  d.dataset.tab = "impressao";
  var h = "";
  h += "<div class='kicker'>Centro de produção</div><h2 class='big'>Imprimir</h2><div class='rule'></div>";
  h += "<div class='motor'><span class='dot' id='dot-motor'></span><div><b style='color:var(--navy)' id='motor-titulo'>Verificando motor…</b><div class='small' id='motor-sub'>HP Smart Tank 581 · fila Smart_Tank_581_Rede · PageSize=A4 travado · escala 100%</div></div></div>";
  h += "<form id='imprime-form' class='card' style='max-width:860px'>";
  h += "<div class='grid g2' style='gap:14px'>";
  h += "<div><label>Peça</label><select id='sel-pecas'>";
  DATA.pecas.forEach(function(p){
    h += "<option value='" + p.id + "'>" + esc(p.nome) + "</option>";
  });
  h += "</select></div>";
  h += "<div id='var-wrap' style='display:none'><label>Variante</label><select id='sel-var'>" +
       "<option value='poa_rs'>POA/RS</option><option value='sc'>SC</option><option value='nacional'>Nacional</option></select></div>";
  h += "<div><label>Quantidade (etapas)</label><input type='number' id='qtd' value='1' min='1' max='40'></div>";
  h += "<div><label>Faces</label><select id='sel-face'><option value='todas'>Tudo (frente+verso, se houver)</option><option value='1'>Só face 1</option><option value='2'>Só face 2</option></select></div>";
  h += "</div>";
  h += "<label class='det' style='display:flex;align-items:center;gap:8px;margin:10px 0 0;font-size:13px;text-transform:none;letter-spacing:0'><input type='checkbox' id='papel-ok' style='width:auto'> Papel já arrumado na bandeja traseira (5–8 folhas)</label>";
  h += "<div style='margin-top:14px'><button class='btn' type='submit' data-send>Gerar e enviar para a HP</button></div>";
  h += "</form>";
  h += "<div class='result' id='imprime-result'></div>";
  h += "<div class='card' style='margin-top:16px;max-width:860px'><h3>Regras da HP (não repetir os erros)</h3>" +
       "<ul style='margin-left:18px' class='det'>" +
       "<li>Escala <b>100%</b> — nunca “ajustar à página” (PageSize=A4 já está travado no motor).</li>" +
       "<li>Bandeja traseira, 5–8 folhas por vez; papel natural (Vergê/kraft) = fundo da peça.</li>" +
       "<li>Duplex manual: imprime a frente, <b>vira pela borda curta</b> e imprime o verso alinhado na moldura K100.</li>" +
       "<li>Manta magnética e metalizado <b>nunca</b> passam pela HP.</li>" +
       "</ul></div>";
  d.innerHTML = h;

  d.querySelector("#sel-pecas").onchange = function(){
    var p = DATA.pecas.filter(function(x){ return x.id === this.value; }.call(this))[0];
    d.querySelector("#var-wrap").style.display = variante(p) ? "block" : "none";
  };
  d.querySelector("#imprime-form").onsubmit = function(ev){
    ev.preventDefault();
    if (!T){ return; }
    if (!$("#papel-ok").checked){
      alert("Marque que o papel está arrumado antes de enviar (regra da casa).");
      return;
    }
    var pid = $("#sel-pecas").value;
    var p = DATA.pecas.filter(function(x){ return x.id === pid; })[0];
    var v = variante(p) ? $("#sel-var").value : null;
    var key = motorKey(pid, v);
    var copies = Math.max(1, parseInt($("#qtd").value, 10) || 1);
    var face = $("#sel-face").value;
    var items;
    if (p.faces && p.faces.length > 1 && face === "todas"){
      items = p.faces.map(function(f){ return {key: key, copies: copies, pages: f.pg}; });
    } else if (p.faces && p.faces.length > 1){
      items = [{key: key, copies: copies, pages: face}];
    } else {
      items = [{key: key, copies: copies, pages: null}];
    }
    var out = $("#imprime-result");
    out.style.display = "block";
    out.textContent = "Enviando… (o motor compila as peças e chama o CUPS)";
    fetch(T.url + "/imprimir", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({items: items, queue: "Smart_Tank_581_Rede", palette: DATA.paleta_oficial, voice: "bomfim"})
    }).then(function(r){ return r.json(); }).then(function(r){
      var linhas = [];
      linhas.push("MOTOR: " + T.url + "  ·  FILA: " + (r.queue || "Smart_Tank_581_Rede"));
      (r.build || []).forEach(function(m){ linhas.push(m); });
      (r.prints || []).forEach(function(m){
        linhas.push(m.rc === 0 ? "✔ " + m.pdf + " → na fila" : "✖ " + m.pdf + " :: " + m.msg);
      });
      if (!r.ok) linhas.push("STATUS: " + (r.error || "falha"));
      else linhas.push("STATUS: enviado. Acompanhe na HP (a fila vaza em ~1 min por etapa).");
      out.textContent = linhas.join("\n");
    }).catch(function(e){
      out.textContent = "ERRO DE REDE: " + e;
    });
  };
  return d;
}

/* ---------- Marca ---------- */
function renderMarca(){
  var d = el("div", "sec");
  d.dataset.tab = "marca";
  var m = DATA.marca;
  var h = "";
  h += "<div class='kicker'>Sistema</div><h2 class='big'>" + esc(m.titulo) + "</h2><div class='rule'></div>";
  h += "<p class='lead'>Cada material pede sua versão do logo. A flor da vida em traço fino não lê em tamanho pequeno — por isso o sistema tem estágios. Decisões 23/12.</p>";
  h += "<div class='logo-strip'>";
  m.estágios.forEach(function(e){
    var dark = e.n === "LINHA-DOURADA";
    h += "<figure class='" + (dark ? "dark" : "") + "'><img src='assets/logos/" + e.f + "' alt='" + esc(e.n) + "'><figcaption>" + esc(e.n) + "</figcaption><div class='small' style='font-size:10.5px;margin-top:3px'>" + esc(e.u) + "</div></figure>";
  });
  h += "</div>";
  h += "<div class='card' style='overflow-x:auto;margin-top:16px'><table class='mat'><thead><tr><th>Material</th><th>Paleta aplicada</th><th>Logo</th><th>Fonte</th><th>Por quê</th></tr></thead><tbody>";
  m.materiais.forEach(function(l){
    h += "<tr>" + l.map(function(c){ return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>";
  });
  h += "</tbody></table></div>";
  h += "<div class='card' style='margin-top:16px;max-width:820px'><h3>Regras inegociáveis</h3><ul style='margin-left:18px' class='det'>" +
       m.regras.map(function(r){ return "<li>" + esc(r) + "</li>"; }).join("") + "</ul></div>";
  d.innerHTML = h;
  return d;
}

/* ---------- Digital ---------- */
function renderDigital(){
  var d = el("div", "sec");
  d.dataset.tab = "digital";
  var w = DATA.whatsapp;
  var h = "";
  h += "<div class='kicker'>Nível 0</div><h2 class='big'>WhatsApp + Google Meu Negócio</h2><div class='rule'></div>";
  h += "<p class='lead'>Funil: <b>" + esc(DATA.funil) + "</b></p>";
  h += "<div class='grid g2'>";
  h += "<div class='card'><h3>Perfil comercial</h3><div class='det msg' style='border:0;padding:0;margin:0'><div class='txt'>" + esc(w.perfil) + "</div></div>" +
       "<div class='small' style='margin-top:8px'><b>Número público nos brindes/QR:</b> " + esc(w.numero) + "</div>" +
       "<div class='small' style='margin-top:4px'><b>Disposição:</b> " + esc(w.disposicao) + "</div></div>";
  h += "<div class='card'><h3>Saudação padrão</h3><div class='msg'><button class='btn ghost copy' data-copy=\"'saud'\">Copiar</button><div class='txt' id='tx-saud'>" + esc(w.saudacao) + "</div></div>" +
       "<h3 style='margin-top:14px'>Google Meu Negócio</h3>" +
       "<ul class='checklist' id='gmn-list'>" + DATA.gmn.itens.map(function(i, ix){
         return "<li data-i='" + ix + "'>" + esc(i) + "</li>";
       }).join("") + "</ul><div class='small'>Status: " + esc(DATA.gmn.status) + " — clique nos itens para marcar (fica salvo neste aparelho).</div></div>";
  h += "</div>";
  h += "<div class='grid g2' style='margin-top:16px'>";
  Object.keys(w.rapidas).forEach(function(k){
    var id = "r" + k.replace(/\W+/g, "");
    h += "<div class='card'><h3>" + esc(k) + "</h3><div class='msg'><button class='btn ghost copy' data-copy='" + id + "'>Copiar</button><div class='txt' id='tx-" + id + "'>" + esc(w.rapidas[k]) + "</div></div></div>";
  });
  h += "</div>";
  d.innerHTML = h;
  d.querySelectorAll("[data-copy]").forEach(function(b){
    b.onclick = function(){
      var alvo = b.dataset.copy;
      var txt = (alvo === "saud" ? $("#tx-saud") : $("#tx-" + alvo));
      if (!txt) return;
      navigator.clipboard.writeText(txt.textContent).then(function(){
        b.textContent = "copiado ✓";
        setTimeout(function(){ b.textContent = "Copiar"; }, 1500);
      }).catch(function(){ prompt("Copie manualmente:", txt.textContent); });
    };
  });
  // checklist persistente
  var KEY = "gmn_done";
  var done = JSON.parse(localStorage.getItem(KEY) || "[]");
  var lista = d.querySelectorAll("#gmn-list li");
  lista.forEach(function(li){
    if (done.indexOf(li.dataset.i) >= 0) li.classList.add("done");
    li.onclick = function(){
      li.classList.toggle("done");
      done = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (li.classList.contains("done")) done.push(li.dataset.i);
      else done = done.filter(function(x){ return x !== li.dataset.i; });
      localStorage.setItem(KEY, JSON.stringify(done));
    };
  });
  return d;
}

/* ---------- Acervo ---------- */
function renderAcervo(){
  var d = el("div", "sec");
  d.dataset.tab = "acervo";
  var A = DATA.acervo_mapa;
  var h = "";
  h += "<div class='kicker'>Arquivo</div><h2 class='big'>Acervo</h2><div class='rule'></div>";
  h += "<p class='lead'>Logos (4 estágios + originais), gravuras de Porto Alegre em linha contínua e posts do perfil. Clique para ampliar.</p>";
  h += "<h3 class='serif' style='margin:8px 0;color:var(--navy)'>Logos</h3><div class='gal logo'>" +
       A.logos.map(function(f){ return "<figure><img src='assets/logos/" + f + "' alt='" + f + "' onclick=\"abrirLightbox('assets/logos/" + f + "')\"></figure>"; }).join("") +
       "</div>";
  h += "<h3 class='serif' style='margin:18px 0 8px;color:var(--navy)'>Gravuras em linha contínua</h3><div class='gal'>" +
       A.gravuras.map(function(f){ return "<img src='assets/acervo/gravuras/" + f + "' alt='" + f + "' loading='lazy' onclick=\"abrirLightbox('assets/acervo/gravuras/" + f + "')\">"; }).join("") +
       "</div>";
  h += "<h3 class='serif' style='margin:18px 0 8px;color:var(--navy)'>Posts / perfil</h3><div class='gal'>" +
       A.posts.map(function(f){ return "<img src='assets/acervo/posts/" + f + "' alt='" + f + "' loading='lazy' onclick=\"abrirLightbox('assets/acervo/posts/" + f + "')\">"; }).join("") +
       "</div>";
  d.innerHTML = h;
  return d;
}
function abrirLightbox(src){
  var L = $("#light");
  L.querySelector("img").src = src;
  L.style.display = "flex";
}

/* ---------- boot ---------- */
function boot(){
  renderNav();
  var main = $("#main");
  [renderVisao, renderPecas, renderKit, renderImpressao, renderMarca, renderDigital, renderAcervo].forEach(function(fn){
    main.appendChild(fn());
  });
  detectarMotor();
  var h0 = (location.hash || "").replace("#", "");
  abrirTab(TABS.some(function(t){ return t[0] === h0; }) ? h0 : "visao");
}
document.addEventListener("DOMContentLoaded", boot);
