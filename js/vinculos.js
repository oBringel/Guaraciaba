// vinculos.js — liga os elementos marcados no HTML aos dados do JSON.
//
//   data-campo="email"      → substitui o texto do elemento
//   data-link="tjce"        → define o href do link
//   data-email="pedido"     → monta um link de e-mail com o assunto padrão
//   data-texto="email"      → preenche também o texto do link

import { consultarTodos } from "./utilitarios.js";

/** Textos simples que podem ser usados em data-campo / data-texto. */
export function valores(cartorio) {
  const { identificacao, endereco, contato, atendimento, responsaveis } = cartorio;

  return {
    nomeCurto: identificacao.nomeCurto,
    descritor: identificacao.descritor,
    nomeOficial: identificacao.nomeOficial,
    titular: identificacao.titular,
    cns: identificacao.cns,
    comarca: identificacao.comarca,
    cidade: endereco.cidade,
    uf: endereco.uf,
    endereco: endereco.logradouro,
    enderecoCompleto: `${endereco.logradouro} · ${endereco.cidade} – ${endereco.uf}`,
    cep: endereco.cep,
    email: contato.email,
    horario: atendimento.resumo,
    responsavelOuvidoria: responsaveis.ouvidoria,
    encarregado: responsaveis.encarregado,
    privacidadeAtualizadoEm: responsaveis.privacidadeAtualizadoEm,
    ano: String(new Date().getFullYear())
  };
}

export function linkEmail(cartorio, assunto = "duvida") {
  const titulo = cartorio.assuntos[assunto] || cartorio.assuntos.duvida;
  return `mailto:${cartorio.contato.email}?subject=${encodeURIComponent(titulo)}`;
}

export function destinos(cartorio) {
  const consulta =
    cartorio.endereco.consultaMapa ||
    `${cartorio.endereco.logradouro}, ${cartorio.endereco.cidade} - ${cartorio.endereco.uf}`;
  const enderecoCodificado = encodeURIComponent(consulta);

  return {
    email: linkEmail(cartorio, "duvida"),
    mapa: `https://www.google.com/maps?q=${enderecoCodificado}`,
    mapaEmbed: `https://www.google.com/maps?q=${enderecoCodificado}&output=embed`,
    ...cartorio.links
  };
}

export function preencherVinculos(cartorio, raiz = document) {
  const textos = valores(cartorio);
  const links = destinos(cartorio);

  consultarTodos("[data-campo]", raiz).forEach((elemento) => {
    const chave = elemento.dataset.campo;
    if (textos[chave] !== undefined) {
      elemento.textContent = textos[chave];
    }
  });

  consultarTodos("[data-link]", raiz).forEach((elemento) => {
    const url = links[elemento.dataset.link];
    if (!url) return;

    elemento.setAttribute("href", url);

    if (elemento.dataset.texto && textos[elemento.dataset.texto] !== undefined) {
      elemento.textContent = textos[elemento.dataset.texto];
    }

    if (/^https?:/i.test(url)) {
      elemento.setAttribute("target", "_blank");
      elemento.setAttribute("rel", "external noopener");
    }
  });

  // Botões de e-mail: o texto é só o endereço, para o visitante poder ler e
  // copiar. O assunto continua sendo definido pelo data-email de cada botão.
  consultarTodos("[data-email]", raiz).forEach((elemento) => {
    elemento.setAttribute("href", linkEmail(cartorio, elemento.dataset.email));
    elemento.textContent = textos.email;
    elemento.setAttribute("title", `Enviar e-mail para ${textos.email}`);
  });
}

async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const copiou = document.execCommand && document.execCommand("copy");
    area.remove();
    return Boolean(copiou);
  }
}

// Nem todo aparelho tem um aplicativo de e-mail: nesse caso o link mailto não
// abre nada. Depois do clique oferecemos copiar o endereço ou abrir no webmail.
function montarAjudaEmail(cartorio, assunto) {
  const email = cartorio.contato.email;
  const titulo = cartorio.assuntos[assunto] || cartorio.assuntos.duvida;
  const assuntoCodificado = encodeURIComponent(titulo);

  const caixa = document.createElement("div");
  caixa.className = "ajuda-email";

  const pergunta = document.createElement("p");
  pergunta.textContent = "O aplicativo de e-mail não abriu? Use uma destas opções:";
  caixa.append(pergunta);

  const acoes = document.createElement("p");
  acoes.className = "ajuda-email__acoes";

  const copiar = document.createElement("button");
  copiar.type = "button";
  copiar.className = "botao botao--secundario";
  copiar.textContent = "Copiar endereço";
  copiar.addEventListener("click", async () => {
    const copiou = await copiarTexto(email);
    copiar.textContent = copiou ? "Endereço copiado" : email;
    window.setTimeout(() => {
      copiar.textContent = "Copiar endereço";
    }, 3000);
  });
  acoes.append(copiar);

  [
    ["Gmail", `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${assuntoCodificado}`],
    ["Outlook", `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(email)}&subject=${assuntoCodificado}`]
  ].forEach(([nome, url]) => {
    const link = document.createElement("a");
    link.className = "botao botao--secundario";
    link.href = url;
    link.target = "_blank";
    link.rel = "external noopener";
    link.textContent = `Abrir no ${nome}`;
    acoes.append(link);
  });

  const fechar = document.createElement("button");
  fechar.type = "button";
  fechar.className = "ajuda-email__fechar";
  fechar.textContent = "Fechar";
  fechar.addEventListener("click", () => caixa.remove());
  acoes.append(fechar);

  caixa.append(acoes);
  return caixa;
}

export function ativarAjudaEmail(cartorio) {
  let caixa = null;

  document.addEventListener("click", (evento) => {
    const botao = evento.target.closest && evento.target.closest("[data-email]");
    if (!botao) return;

    const assunto = botao.dataset.email;

    // Dá tempo de o aplicativo de e-mail abrir antes de mostrar as opções.
    window.setTimeout(() => {
      if (caixa) caixa.remove();

      caixa = montarAjudaEmail(cartorio, assunto);
      const ancora = botao.closest("p") || botao;
      ancora.parentElement.insertBefore(caixa, ancora.nextSibling);
    }, 800);
  });
}
