// paginas.js — blocos que cada página monta a partir dos arquivos JSON.
// O HTML da página indica o que deve aparecer com data-render="nome-do-bloco".

import { esc, consultar, consultarTodos, juntar } from "./utilitarios.js?v=4";
import { acordeao, aviso, lista } from "./componentes.js?v=4";
import { destinos } from "./vinculos.js?v=4";

const numero = (indice) => String(indice + 1).padStart(2, "0");

export function cartoesAtribuicoes({ atribuicoes }) {
  const cartoes = atribuicoes
    .map(
      (atribuicao, indice) => `          <article class="cartao cartao--link">
            <span class="cartao__numero" aria-hidden="true">${numero(indice)}</span>
            <h3 class="cartao__titulo"><a href="${esc(atribuicao.arquivo)}">${esc(atribuicao.titulo)}</a></h3>
            <p>${esc(atribuicao.resumo)}</p>
            <p class="cartao__rodape"><a href="${esc(atribuicao.arquivo)}">Conhecer serviços &rarr;</a></p>
          </article>`
    )
    .join("\n");

  return `        <div class="grade grade--atribuicoes">
${cartoes}
        </div>`;
}

export function blocoContato(cartorio) {
  const { atendimento } = cartorio;

  const linhasHorario = atendimento.tabela
    .map(
      (linha) =>
        `              <tr><th scope="row">${esc(linha.dia)}</th><td>${esc(linha.horario)}</td></tr>`
    )
    .join("\n");

  return `      <div class="contato-grade">
        <div class="contato-coluna">
          <section class="painel contato-cartao" aria-labelledby="contato-nome">
            <h3 class="contato-cartao__titulo" id="contato-nome" data-campo="nomeCurto"></h3>

            <div class="contato-item">
              <span class="contato-item__icone" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                  <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </span>
              <div class="contato-item__conteudo">
                <h4>Endereço</h4>
                <address>
                  <span data-campo="endereco"></span><br />
                  <span data-campo="cidade"></span> – <span data-campo="uf"></span><br />
                  <span class="contato-item__cep">CEP <span data-campo="cep"></span></span>
                </address>
              </div>
            </div>

            <div class="contato-item">
              <span class="contato-item__icone" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                  <rect x="3" y="5.5" width="18" height="13" rx="2" />
                  <path d="m3.5 7 8.5 6 8.5-6" />
                </svg>
              </span>
              <div class="contato-item__conteudo">
                <h4>Atendimento por e-mail</h4>
                <p class="contato-item__email" data-campo="email"></p>
              </div>
            </div>

            <a class="botao botao--principal contato-cartao__acao" data-email="duvida">
              Enviar e-mail
              <span aria-hidden="true">&rarr;</span>
            </a>
            <p class="contato-cartao__ajuda">Abre o Gmail em uma nova aba.</p>
          </section>

          <section class="painel contato-horarios" aria-labelledby="contato-horarios-titulo">
            <h3 class="contato-cartao__titulo" id="contato-horarios-titulo">Horário de atendimento</h3>
            <table class="horarios" aria-labelledby="contato-horarios-titulo">
              <tbody>
${linhasHorario}
              </tbody>
            </table>
            <p class="contato-horarios__nota">${esc(atendimento.observacao)}</p>
          </section>
        </div>

        <section class="mapa contato-mapa" aria-labelledby="contato-mapa-titulo">
          <div class="contato-mapa__cabecalho">
            <h3 class="contato-cartao__titulo" id="contato-mapa-titulo">Localização</h3>
            <a class="botao contato-mapa__acao" data-link="mapa">Como chegar <span aria-hidden="true">&nearr;</span></a>
          </div>
          <iframe
            src="${esc(destinos(cartorio).mapaEmbed)}"
            title="Mapa com a localização do cartório"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"></iframe>
        </section>
      </div>`;
}

export function dadosServentia(cartorio, { atribuicoes }) {
  const nomes = atribuicoes.map((atribuicao) => esc(atribuicao.titulo)).join(" &middot; ");

  return `        <div class="painel">
          <dl class="dados">
            <dt>Denominação oficial</dt>
            <dd><span data-campo="nomeOficial"></span></dd>
            <dt>Titular</dt>
            <dd><span data-campo="titular"></span></dd>
            <dt>Código Nacional da Serventia (CNS)</dt>
            <dd><span data-campo="cns"></span></dd>
            <dt>Comarca</dt>
            <dd><span data-campo="comarca"></span> – <span data-campo="uf"></span></dd>
            <dt>Atribuições</dt>
            <dd>${nomes}</dd>
            <dt>Endereço</dt>
            <dd>
              <span data-campo="endereco"></span> &middot;
              <span data-campo="cidade"></span> –
              <span data-campo="uf"></span> &middot; CEP
              <span data-campo="cep"></span>
            </dd>
            <dt>Atendimento</dt>
            <dd><span data-campo="horario"></span></dd>
          </dl>
        </div>`;
}

export function blocoOuvidoria() {
  return `      <div class="painel painel--destaque">
        <dl class="dados">
          <dt>Responsável</dt>
          <dd><span data-campo="responsavelOuvidoria"></span></dd>
          <dt>E-mail</dt>
          <dd><a data-link="email" data-texto="email"></a></dd>
          <dt>Presencialmente</dt>
          <dd><span data-campo="enderecoCompleto"></span></dd>
          <dt>Horário</dt>
          <dd><span data-campo="horario"></span></dd>
        </dl>
      </div>`;
}

export function blocoPrivacidade() {
  return `      <div class="painel">
        <dl class="dados">
          <dt>Encarregado (DPO)</dt>
          <dd><span data-campo="encarregado"></span></dd>
          <dt>E-mail</dt>
          <dd><a data-link="email" data-texto="email"></a></dd>
          <dt>Presencialmente</dt>
          <dd>
            <span data-campo="enderecoCompleto"></span> &middot;
            <span data-campo="horario"></span>
          </dd>
        </dl>
      </div>`;
}

export function portaisCertidoes({ portaisCertidoes }) {
  const itens = portaisCertidoes
    .map(
      (portal) => `          <li>
            <a data-link="${esc(portal.link)}">
              ${esc(portal.titulo)}
              <span>${esc(portal.descricao)}</span>
            </a>
          </li>`
    )
    .join("\n");

  return `        <div class="painel">
          <ul class="lista-links">
${itens}
          </ul>
        </div>`;
}

export function certidoesBalcao({ certidoesBalcao }) {
  return lista(certidoesBalcao);
}

export function faq({ faq }) {
  return juntar(faq.map((item) => acordeao({ titulo: item.pergunta, html: item.html })));
}

export function modelos({ modelos }) {
  const itens = modelos
    .map(
      (modelo) => `          <li>
            <a href="${esc(modelo.arquivo)}" download>
              ${esc(modelo.titulo)}
              <span>${esc(modelo.descricao)}</span>
            </a>
          </li>`
    )
    .join("\n");

  return `        <div class="painel">
          <ul class="lista-links">
${itens}
          </ul>
        </div>`;
}

export function sobreApresentacao({ sobre }) {
  return `<div class="prosa">${sobre.apresentacao}</div>`;
}

export function sobreMissaoVisaoValores({ sobre }) {
  const cartao = (titulo, texto) => `        <article class="cartao">
          <h3 class="cartao__titulo">${esc(titulo)}</h3>
          <p>${esc(texto)}</p>
        </article>`;

  return `      <div class="grade">
${cartao("Missão", sobre.missao)}
${cartao("Visão", sobre.visao)}
${cartao("Valores", sobre.valores)}
      </div>`;
}

export function ods({ ods }) {
  const cartoes = ods
    .map(
      (objetivo) => `          <article class="cartao cartao--ods">
            <div class="cartao__frente">
              <span class="cartao__numero" aria-hidden="true">${esc(objetivo.codigo)}</span>
              <h3 class="cartao__titulo">${esc(objetivo.titulo)}</h3>
            </div>
            <div class="cartao__corpo">
              <p>${esc(objetivo.texto)}</p>
              <ul>
${objetivo.itens.map((item) => `                <li>${esc(item)}</li>`).join("\n")}
              </ul>
            </div>
          </article>`
    )
    .join("\n");

  return `        <div class="grade grade--ods">
${cartoes}
        </div>`;
}

/** Preenche os blocos data-render da página atual. */
export function renderizarConteudo({ cartorio, servicos, conteudo }) {
  const blocos = {
    "cartoes-atribuicoes": () => cartoesAtribuicoes(servicos),
    "aviso-rcpn": () => aviso(conteudo.avisoRegistroCivil),
    apresentacao: () => sobreApresentacao(conteudo),
    "missao-visao-valores": () => sobreMissaoVisaoValores(conteudo),
    "dados-serventia": () => dadosServentia(cartorio, servicos),
    contato: () => blocoContato(cartorio),
    "portais-certidoes": () => portaisCertidoes(conteudo),
    "certidoes-balcao": () => certidoesBalcao(conteudo),
    faq: () => faq(conteudo),
    modelos: () => modelos(conteudo),
    ods: () => ods(conteudo),
    ouvidoria: () => blocoOuvidoria(),
    "privacidade-responsavel": () => blocoPrivacidade()
  };

  consultarTodos("[data-render]").forEach((alvo) => {
    const bloco = blocos[alvo.dataset.render];
    if (bloco) alvo.innerHTML = bloco();
  });

  const idServico = document.body.dataset.servico;
  if (idServico) preencherServico(servicos, idServico);
}

/** Monta a lista de serviços e os acordeões de documentos de uma atribuição. */
export function preencherServico({ atribuicoes }, id) {
  const atribuicao = atribuicoes.find((item) => item.id === id);
  if (!atribuicao) return;

  const intro = consultar('[data-servico="intro"]');
  if (intro) intro.textContent = atribuicao.intro;

  const listaServicos = consultar('[data-servico="lista"]');
  if (listaServicos) listaServicos.innerHTML = lista(atribuicao.servicos);

  const documentos = consultar('[data-servico="documentos"]');
  if (documentos) {
    documentos.innerHTML = juntar(
      atribuicao.documentos.map((documento) =>
        acordeao({
          titulo: documento.titulo,
          html: `            <ul>\n${documento.itens
            .map((item) => `              <li>${esc(item)}</li>`)
            .join("\n")}\n            </ul>`
        })
      )
    );
  }

  const blocoAviso = consultar('[data-servico="aviso"]');
  if (blocoAviso && atribuicao.aviso) blocoAviso.innerHTML = aviso(atribuicao.aviso);
}
