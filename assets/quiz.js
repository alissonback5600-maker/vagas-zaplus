/* Quiz de qualificação · Zaplus Car Santa Rosa
   Sem coleta de dados: as respostas ficam só no navegador do candidato
   e vão para o WhatsApp da loja quando ele toca no botão. */
(function () {
  "use strict";

  var WHATSAPP = "5555996135375";

  var OBRIGADO_TITULO = "Obrigado pelo interesse em trabalhar na Zaplus Car!";
  var OBRIGADO = 'Para esta vaga, precisamos de alguém com ensino médio completo e que more em Santa Rosa ou região. Fique de olho no nosso Instagram, <a href="https://www.instagram.com/zapluscarsantarosa/" rel="noopener">@zapluscarsantarosa</a>: novas vagas podem aparecer por lá.';

  var PERGUNTA_ENSINO = { id: "ensino", texto: "Você tem ensino médio completo?", rotulo: "Ensino médio", opcoes: ["Sim", "Não"], elimina: "Não" };
  var PERGUNTA_REGIAO = { id: "regiao", texto: "Você mora em Santa Rosa ou numa cidade perto?", rotulo: "Mora na região", opcoes: ["Sim", "Não"], elimina: "Não" };

  var QUIZZES = {
    vendedor: {
      vaga: "vendedor(a)",
      inicio: "Olá! Quero me candidatar à vaga de vendedor(a).",
      perguntas: [
        PERGUNTA_ENSINO,
        PERGUNTA_REGIAO,
        { id: "exp", texto: "Você já trabalhou com vendas?", rotulo: "Experiência com vendas", opcoes: ["Não", "Sim, menos de 1 ano", "Sim, de 1 a 3 anos", "Sim, mais de 3 anos"] },
        { id: "onde", texto: "Onde você já vendeu?", rotulo: "Onde vendeu", opcoes: ["Loja física", "Autopeças ou produtos para carro", "Telefone ou internet", "Nunca vendi"] },
        { id: "olhando", texto: "Um cliente entra e diz: \"só estou olhando\". O que você faz?", rotulo: "Cliente \"só olhando\"", opcoes: ["Deixo ele à vontade e espero ele chamar", "Pergunto qual é o carro dele e o que ele quer resolver", "Já mostro as promoções do dia"] },
        { id: "meta", texto: "Como você se sente trabalhando com meta e comissão?", rotulo: "Meta e comissão", opcoes: ["Gosto, me motiva", "Tranquilo", "Prefiro sem meta"] },
        { id: "carro", texto: "Você gosta de cuidar de carro (lavar, polir, encerar)?", rotulo: "Cuidar de carro", opcoes: ["Sim, cuido do meu", "Um pouco", "Não, mas quero aprender"] },
        { id: "inicio", texto: "Quando você poderia começar?", rotulo: "Pode começar", opcoes: ["Imediatamente", "Em até 30 dias", "Mais de 30 dias"] }
      ]
    },
    caixa: {
      vaga: "operador(a) de caixa",
      inicio: "Olá! Quero me candidatar à vaga de operador(a) de caixa.",
      perguntas: [
        PERGUNTA_ENSINO,
        PERGUNTA_REGIAO,
        { id: "exp", texto: "Você já trabalhou com caixa ou atendimento?", rotulo: "Experiência", opcoes: ["Com caixa", "Só com atendimento", "Ainda não"] },
        { id: "usou", texto: "O que você já usou no dia a dia?", dica: "(pode marcar mais de uma)", rotulo: "Já usou", opcoes: ["Maquininha de cartão", "Pix", "Sistema de loja", "Nenhum"], multipla: true, exclusiva: "Nenhum" },
        { id: "falta", texto: "No fim do dia, o caixa fecha com R$ 20 a menos. O que você faz?", rotulo: "Caixa com R$ 20 a menos", opcoes: ["Completo do meu bolso e não falo nada", "Confiro os comprovantes de novo e aviso o responsável", "Deixo para conferir amanhã"] },
        { id: "contas", texto: "Como você se sai com contas e troco?", rotulo: "Contas e troco", opcoes: ["Muito bem", "Mais ou menos", "Tenho dificuldade"] },
        { id: "inicio", texto: "Quando você poderia começar?", rotulo: "Pode começar", opcoes: ["Imediatamente", "Em até 30 dias", "Mais de 30 dias"] }
      ]
    }
  };

  var ICONE_WPP = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.3-.1Z"/></svg>';

  var raiz = document.getElementById("quiz");
  if (!raiz) return;
  var quiz = QUIZZES[raiz.getAttribute("data-quiz")];
  if (!quiz) return;

  var palco = document.getElementById("palco");
  var barra = document.getElementById("barra");
  var barraWrap = document.getElementById("barra-wrap");
  var contador = document.getElementById("contador");
  var btnVoltar = document.getElementById("voltar");

  var total = quiz.perguntas.length;
  var respostas = {};     // id -> string ou array
  var historico = [];     // telas anteriores: número da pergunta, "fim" ou "obrigado"
  var tela = 0;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function valorTexto(p) {
    var v = respostas[p.id];
    return Array.isArray(v) ? v.join(", ") : v;
  }

  function mensagem() {
    var partes = quiz.perguntas.map(function (p) {
      var v = p.elimina ? "sim" : valorTexto(p);
      return p.rotulo + ": " + v;
    });
    return quiz.inicio + " " + partes.join(" · ");
  }

  function linkWhatsApp() {
    return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensagem());
  }

  function progresso(n) {
    var pct = Math.round((n / total) * 100);
    barra.style.width = pct + "%";
    barraWrap.setAttribute("aria-valuenow", String(pct));
  }

  function focarTitulo() {
    var t = palco.querySelector("h1,h2");
    if (t) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }

  function ir(nova) {
    historico.push(tela);
    tela = nova;
    render();
  }

  function voltar() {
    if (!historico.length) return;
    tela = historico.pop();
    render();
  }

  function render() {
    btnVoltar.hidden = historico.length === 0;
    if (tela === "obrigado") return renderObrigado();
    if (tela === "fim") return renderFim();
    renderPergunta(quiz.perguntas[tela]);
  }

  function renderPergunta(p) {
    contador.textContent = "Pergunta " + (tela + 1) + " de " + total;
    progresso(tela);
    var atual = respostas[p.id];
    var html = '<h1 id="titulo">' + esc(p.texto) + "</h1>";
    if (p.dica) html += '<p class="dica">' + esc(p.dica) + "</p>";
    html += '<ul class="opcoes"' + (p.multipla ? ' role="group" aria-labelledby="titulo"' : "") + ">";
    p.opcoes.forEach(function (o, i) {
      if (p.multipla) {
        var marcado = Array.isArray(atual) && atual.indexOf(o) > -1;
        html += '<li><button type="button" class="opcao" role="checkbox" aria-checked="' + marcado + '" data-i="' + i + '"><span class="marca" aria-hidden="true"></span>' + esc(o) + "</button></li>";
      } else {
        html += '<li><button type="button" class="opcao" aria-pressed="' + (atual === o) + '" data-i="' + i + '">' + esc(o) + "</button></li>";
      }
    });
    html += "</ul>";
    if (p.multipla) {
      var algum = Array.isArray(atual) && atual.length > 0;
      html += '<button type="button" class="botao" id="continuar"' + (algum ? "" : " disabled") + ">Continuar</button>";
    }
    palco.innerHTML = html;

    Array.prototype.forEach.call(palco.querySelectorAll(".opcao"), function (b) {
      b.addEventListener("click", function () {
        var o = p.opcoes[+b.getAttribute("data-i")];
        if (p.multipla) {
          var lista = Array.isArray(respostas[p.id]) ? respostas[p.id].slice() : [];
          var pos = lista.indexOf(o);
          if (pos > -1) lista.splice(pos, 1);
          else if (o === p.exclusiva) lista = [o];
          else {
            lista = lista.filter(function (x) { return x !== p.exclusiva; });
            lista.push(o);
          }
          // mantém a ordem das opções
          respostas[p.id] = p.opcoes.filter(function (x) { return lista.indexOf(x) > -1; });
          Array.prototype.forEach.call(palco.querySelectorAll(".opcao"), function (bb) {
            var oo = p.opcoes[+bb.getAttribute("data-i")];
            bb.setAttribute("aria-checked", String(respostas[p.id].indexOf(oo) > -1));
          });
          document.getElementById("continuar").disabled = respostas[p.id].length === 0;
          return;
        }
        respostas[p.id] = o;
        if (p.elimina && o === p.elimina) return ir("obrigado");
        ir(tela + 1 < total ? tela + 1 : "fim");
      });
    });

    var cont = document.getElementById("continuar");
    if (cont) cont.addEventListener("click", function () {
      if (!respostas[p.id] || !respostas[p.id].length) return;
      ir(tela + 1 < total ? tela + 1 : "fim");
    });
    focarTitulo();
  }

  function renderFim() {
    contador.textContent = "Respostas concluídas";
    progresso(total);
    var itens = quiz.perguntas.map(function (p) {
      var v = p.elimina ? "Sim" : valorTexto(p);
      return "<li><b>" + esc(p.rotulo) + ":</b> " + esc(v) + "</li>";
    }).join("");
    palco.innerHTML =
      '<h1 id="titulo">Pronto! Agora é só enviar seu currículo.</h1>' +
      '<a class="botao wpp" id="enviar" href="' + esc(linkWhatsApp()) + '" rel="noopener">' + ICONE_WPP + "Enviar currículo no WhatsApp</a>" +
      '<p class="aviso">Depois de abrir o WhatsApp, anexe seu currículo (PDF ou foto).</p>' +
      '<h2 class="resumo-titulo">Suas respostas</h2>' +
      '<ul class="resumo">' + itens + "</ul>";
    focarTitulo();
  }

  function renderObrigado() {
    contador.textContent = "";
    progresso(total);
    palco.innerHTML = '<div class="obrigado"><h1 id="titulo">' + OBRIGADO_TITULO + "</h1><p>" + OBRIGADO + "</p></div>";
    focarTitulo();
  }

  btnVoltar.addEventListener("click", voltar);
  render();
})();
