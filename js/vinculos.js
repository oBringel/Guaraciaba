// vinculos.js — liga os elementos marcados no HTML aos dados do JSON.
//
//   data-campo="email"      → substitui o texto do elemento
//   data-link="tjce"        → define o href do link
//   data-email="pedido"     → monta um link de e-mail com o assunto padrão
//   data-texto="email"      → preenche também o texto do link

import { consultarTodos } from "./utilitarios.js?v=2";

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

// Endereço da tela de escrita do Gmail, já com destinatário e assunto.
// O link mailto não serve: sem um aplicativo de e-mail configurado o
// navegador só cancela a ação, sem abrir nada.
export function linkGmail(cartorio, assunto = "duvida") {
  const email = cartorio.contato.email;
  const titulo = cartorio.assuntos[assunto] || cartorio.assuntos.duvida;
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(titulo)}`;
}

export function ativarBotoesEmail(cartorio) {
  document.addEventListener("click", (evento) => {
    const botao = evento.target.closest && evento.target.closest("[data-email]");
    if (!botao) return;

    // O href continua mailto para quem abre o link sem JavaScript.
    // No clique normal abrimos o Gmail em outra aba.
    evento.preventDefault();
    window.open(linkGmail(cartorio, botao.dataset.email), "_blank", "noopener");
  });
}
