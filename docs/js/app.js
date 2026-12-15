/*
 * Telas da versão web do Keystation.
 *
 * A loja é uma página só: cada tela é uma função que devolve o HTML e o endereço depois do #
 * diz qual tela mostrar (#/catalogo, #/jogo/hades, #/cofre...). Assim o GitHub Pages, que só
 * serve arquivos estáticos, consegue abrir qualquer página direto pelo link.
 */

const $app = document.getElementById("app");
const POR_PAGINA = 8;
let limparTela = null; // função que a tela atual deixa para parar timers ao sair dela

// ---------- Utilitários de tela ----------

function esc(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

const preco = (c) => Loja.formatarPreco(c);
const dataCurta = (iso) => new Date(iso).toLocaleDateString("pt-BR");
const dataHora = (iso) =>
  new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

function ir(rota) {
  if (location.hash === rota) renderizar();
  else location.hash = rota;
}

function linkCatalogo(params = {}) {
  const busca = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "" && v != null && v !== false));
  const texto = busca.toString();
  return "#/catalogo" + (texto ? "?" + texto : "");
}

function aviso(mensagem, tipo = "ok") {
  const area = document.getElementById("avisos");
  const el = document.createElement("div");
  el.className = `aviso aviso-${tipo}`;
  el.setAttribute("role", "status");
  el.innerHTML = `${icone(tipo === "erro" ? "circle-alert" : "circle-check", 18)}<span>${esc(mensagem)}</span>`;
  area.appendChild(el);
  setTimeout(() => el.classList.add("saindo"), 2800);
  setTimeout(() => el.remove(), 3200);
}

function exigirLogin(destino) {
  if (Loja.usuarioAtual()) return true;
  ir("#/entrar?voltar=" + encodeURIComponent(destino));
  return false;
}

// ---------- Componentes ----------

function seloPlataforma(nome) {
  return `<span class="selo selo-escuro">${esc(nome)}</span>`;
}

function blocoPreco(item, grande = false) {
  const classe = grande ? "preco preco-grande" : "preco";
  if (!item.desconto) return `<div class="${classe}"><strong>${preco(item.preco)}</strong></div>`;
  return `<div class="${classe}"><s>${preco(item.preco)}</s><strong class="verde">${preco(item.precoFinal)}</strong></div>`;
}

function botaoCarrinho(item, texto = false) {
  if (item.estoque === 0) {
    return `<button class="btn-carrinho" disabled aria-label="Esgotado">${icone("ban", 18)}${texto ? "<span>Esgotado</span>" : ""}</button>`;
  }
  if (Loja.noCarrinho(item.id)) {
    return `<a class="btn-carrinho no-carrinho" href="#/carrinho" aria-label="Já está no carrinho">${icone("check", 18)}${texto ? "<span>No carrinho</span>" : ""}</a>`;
  }
  return `<button class="btn-carrinho" data-acao="adicionar" data-id="${item.id}" aria-label="Adicionar ${esc(item.produto.titulo)} ao carrinho">${icone("shopping-cart", 18)}${texto ? "<span>Adicionar</span>" : ""}</button>`;
}

function cardJogo(item) {
  const href = `#/jogo/${item.produto.slug}?plataforma=${item.plataforma.slug}`;
  return `
    <article class="card-jogo">
      <a class="capa" href="${href}">
        <img src="${item.produto.capa}" alt="${esc(item.produto.titulo)}" loading="lazy">
        ${item.desconto ? `<span class="selo selo-roxo canto-se">-${item.desconto}%</span>` : ""}
        ${item.estoque === 0 ? `<span class="selo selo-escuro canto-sd">Esgotado</span>` : ""}
        <span class="selo selo-escuro canto-ie">${esc(item.plataforma.nome)}</span>
        ${item.produto.categoria === "DLC" ? `<span class="selo selo-ciano canto-id">DLC</span>` : ""}
      </a>
      <div class="card-corpo">
        <span class="card-dev">${esc(item.produto.desenvolvedora)}</span>
        <a class="card-titulo" href="${href}">${esc(item.produto.titulo)}</a>
        <div class="card-rodape">
          ${blocoPreco(item)}
          ${botaoCarrinho(item)}
        </div>
      </div>
    </article>`;
}

function cabecalhoSecao(titulo, nomeIcone, link, textoLink = "Ver todos") {
  return `
    <div class="secao-topo">
      <h2>${icone(nomeIcone, 24)}${titulo}</h2>
      ${link ? `<a href="${link}">${textoLink} ${icone("arrow-right", 16)}</a>` : ""}
    </div>`;
}

function vazio(nomeIcone, titulo, texto, acao = "") {
  return `
    <div class="vazio">
      ${icone(nomeIcone, 48)}
      <h2>${titulo}</h2>
      <p>${texto}</p>
      ${acao}
    </div>`;
}

function campo(rotulo, entrada, erro = "") {
  return `<label class="campo"><span>${rotulo}</span>${entrada}${erro ? `<small class="erro">${erro}</small>` : ""}</label>`;
}

function campoSenha(nome, rotulo, extras = "") {
  return `
    <label class="campo"><span>${rotulo}</span>
      <div class="senha">
        <input type="password" name="${nome}" ${extras}>
        <button type="button" data-acao="mostrar-senha" aria-label="Mostrar senha">${icone("eye", 18)}</button>
      </div>
    </label>`;
}

// ---------- Telas da loja ----------

function telaInicio() {
  const { ofertas, lancamentos, maisVendidos } = Loja.vitrine(4);
  const categorias = [
    ["acao", "flame"],
    ["rpg", "swords"],
    ["indie", "gamepad-2"],
    ["mundo-aberto", "compass"],
  ];
  const vitrine = (titulo, nomeIcone, link, itens) =>
    itens.length ? `<section class="secao">${cabecalhoSecao(titulo, nomeIcone, link)}<div class="grade-jogos">${itens.map(cardJogo).join("")}</div></section>` : "";

  return `
    <section class="hero">
      <div class="hero-texto">
        <span class="hero-selo">${icone("sparkles", 16)} Chaves Digitais Instantâneas</span>
        <h1>Sua próxima aventura épica começa <span>aqui</span>.</h1>
        <p>Adquira chaves originais para Steam, PlayStation e Xbox com entrega imediata, os melhores preços do mercado e garantia total.</p>
        <div><a class="btn btn-primario" href="#/catalogo">Explorar Catálogo</a></div>
      </div>
      <div class="hero-imagem">
        <img src="https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1000&auto=format&fit=crop" alt="">
      </div>
    </section>

    <section class="vantagens">
      <div>${icone("zap", 32)}<div><h3>Entrega Instantânea</h3><p>Receba sua chave direto no cofre em segundos após a confirmação.</p></div></div>
      <div>${icone("shield-check", 32)}<div><h3>100% Garantido</h3><p>Chaves oficiais obtidas diretamente de distribuidores autorizados.</p></div></div>
      <div>${icone("trophy", 32)}<div><h3>Melhores Preços</h3><p>Descontos imperdíveis em todas as suas compras.</p></div></div>
    </section>

    <section class="secao">
      ${cabecalhoSecao("Navegue por Categorias", "compass", "#/catalogo", "Ver todas")}
      <div class="grade-categorias">
        ${categorias
          .map(([slug, ic]) => {
            const genero = GENEROS.find((g) => g.slug === slug);
            return `<a class="card-categoria" href="${linkCatalogo({ genero: slug })}">${icone(ic, 28)}<span>${genero.nome}</span></a>`;
          })
          .join("")}
      </div>
    </section>

    ${vitrine("Ofertas", "percent", linkCatalogo({ ofertas: 1, ordem: "desconto" }), ofertas)}
    ${vitrine("Lançamentos", "sparkles", linkCatalogo({ ordem: "lancamentos" }), lancamentos)}
    ${vitrine("Mais vendidos", "trending-up", "#/catalogo", maisVendidos)}`;
}

function telaCatalogo(params) {
  const filtros = {
    q: params.get("q") || "",
    genero: params.get("genero") || "",
    plataforma: params.get("plataforma") || "",
    dev: params.get("dev") || "",
    min: params.get("min") || "",
    max: params.get("max") || "",
    ofertas: params.get("ofertas") === "1",
    ordem: params.get("ordem") || "relevancia",
  };
  const itens = Loja.buscar(filtros);
  const paginas = Math.max(1, Math.ceil(itens.length / POR_PAGINA));
  const pagina = Math.min(Math.max(1, Number(params.get("pagina")) || 1), paginas);
  const visiveis = itens.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  const opcoes = (lista, atual) =>
    `<option value="">Todos</option>` + lista.map(([v, t]) => `<option value="${esc(v)}" ${v === atual ? "selected" : ""}>${esc(t)}</option>`).join("");

  const titulo = filtros.ofertas
    ? "Ofertas"
    : filtros.plataforma
      ? `Jogos para ${PLATAFORMAS.find((p) => p.slug === filtros.plataforma)?.nome || ""}`
      : filtros.genero
        ? GENEROS.find((g) => g.slug === filtros.genero)?.nome || "Catálogo"
        : "Catálogo";

  const temFiltro = filtros.q || filtros.genero || filtros.plataforma || filtros.dev || filtros.min || filtros.max || filtros.ofertas;

  const paginacao =
    paginas > 1
      ? `<nav class="paginacao" aria-label="Páginas">
          ${Array.from({ length: paginas }, (_, i) => i + 1)
            .map((n) => `<a href="${linkCatalogo({ ...filtros, ofertas: filtros.ofertas ? 1 : "", pagina: n })}" class="${n === pagina ? "atual" : ""}" ${n === pagina ? 'aria-current="page"' : ""}>${n}</a>`)
            .join("")}
        </nav>`
      : "";

  return `
    <div class="titulo-pagina">
      <h1>${esc(titulo)}</h1>
      <p>${itens.length} ${itens.length === 1 ? "resultado" : "resultados"}${filtros.q ? ` para “${esc(filtros.q)}”` : ""}</p>
    </div>
    <div class="catalogo">
      <form class="filtros" id="form-filtros">
        <button type="button" class="filtros-abrir" data-acao="filtros">${icone("sliders-horizontal", 18)} Filtros</button>
        <div class="filtros-corpo">
          ${campo("Buscar", `<input type="search" name="q" value="${esc(filtros.q)}" placeholder="Jogo ou desenvolvedora">`)}
          ${campo("Gênero", `<select name="genero">${opcoes(GENEROS.map((g) => [g.slug, g.nome]), filtros.genero)}</select>`)}
          ${campo("Plataforma", `<select name="plataforma">${opcoes(PLATAFORMAS.map((p) => [p.slug, p.nome]), filtros.plataforma)}</select>`)}
          ${campo("Desenvolvedora", `<select name="dev">${opcoes(Loja.desenvolvedoras().map((d) => [d, d]), filtros.dev)}</select>`)}
          <div class="campo"><span>Preço (R$)</span>
            <div class="faixa">
              <input type="number" name="min" min="0" step="1" placeholder="Mín." value="${esc(filtros.min)}" aria-label="Preço mínimo">
              <input type="number" name="max" min="0" step="1" placeholder="Máx." value="${esc(filtros.max)}" aria-label="Preço máximo">
            </div>
          </div>
          <label class="check"><input type="checkbox" name="ofertas" value="1" ${filtros.ofertas ? "checked" : ""}> Só jogos em oferta</label>
          <div class="filtros-botoes">
            <button class="btn btn-primario" type="submit">Aplicar</button>
            ${temFiltro ? `<a class="btn btn-secundario" href="#/catalogo">Limpar</a>` : ""}
          </div>
        </div>
      </form>

      <div class="catalogo-lista">
        <div class="ordenar">
          <label>Ordenar por
            <select id="ordem">
              ${[
                ["relevancia", "Relevância"],
                ["menor-preco", "Menor preço"],
                ["maior-preco", "Maior preço"],
                ["lancamentos", "Lançamentos"],
                ["desconto", "Maior desconto"],
              ]
                .map(([v, t]) => `<option value="${v}" ${v === filtros.ordem ? "selected" : ""}>${t}</option>`)
                .join("")}
            </select>
          </label>
        </div>
        ${
          visiveis.length
            ? `<div class="grade-jogos">${visiveis.map(cardJogo).join("")}</div>${paginacao}`
            : vazio("search-x", "Nenhum jogo encontrado", "Tente outro termo ou remova alguns filtros.", `<a class="btn btn-secundario" href="#/catalogo">Ver o catálogo completo</a>`)
        }
      </div>
    </div>`;
}

function telaJogo(slug, params) {
  const produto = Loja.produtoPorSlug(slug);
  if (!produto) return telaNaoEncontrada();

  const versoes = produto.versoes.map((v) => Loja.montarItem(produto, v));
  const item = versoes.find((v) => v.plataforma.slug === params.get("plataforma")) || versoes.find((v) => v.estoque > 0) || versoes[0];
  const base = produto.base ? Loja.produtoPorSlug(produto.base) : null;
  const familia = Loja.familia(produto)
    .map((p) => p.versoes.map((v) => Loja.montarItem(p, v)).find((v) => v.plataforma.slug === item.plataforma.slug))
    .filter(Boolean);
  const midias = [...(produto.trailer ? [{ tipo: "video", id: produto.trailer }] : []), ...produto.galeria.map((src) => ({ tipo: "imagem", src }))];
  const generos = produto.generos.map((g) => GENEROS.find((x) => x.slug === g).nome);

  const linhaRequisito = (rotulo, chave) =>
    `<tr><th>${rotulo}</th><td>${esc(produto.requisitos.minimo[chave])}</td><td>${esc(produto.requisitos.recomendado[chave])}</td></tr>`;

  return `
    <nav class="trilha"><a href="#/">Início</a> / <a href="#/catalogo">Catálogo</a> / <span>${esc(produto.titulo)}</span></nav>
    <div class="produto">
      <div class="galeria">
        <div class="galeria-palco" id="palco">${midiaPalco(midias[0], produto)}</div>
        <div class="galeria-miniaturas">
          ${midias
            .map(
              (m, i) => `
            <button class="miniatura ${i === 0 ? "ativa" : ""}" data-acao="midia" data-indice="${i}" aria-label="${m.tipo === "video" ? "Ver trailer" : `Ver imagem ${i}`}">
              <img src="${m.tipo === "video" ? `https://i.ytimg.com/vi/${m.id}/mqdefault.jpg` : m.src}" alt="" loading="lazy">
              ${m.tipo === "video" ? `<span class="play">${icone("play", 20)}</span>` : ""}
            </button>`
            )
            .join("")}
        </div>
      </div>

      <aside class="compra">
        <span class="selo selo-ciano">${CATEGORIAS[produto.categoria]}</span>
        <h1>${esc(produto.titulo)}</h1>
        <p class="compra-dev">${esc(produto.desenvolvedora)}</p>
        ${
          base
            ? `<div class="alerta">${icone("info", 18)}<span>Requer o jogo base <a href="#/jogo/${base.slug}?plataforma=${item.plataforma.slug}">${esc(base.titulo)}</a> para jogar.</span></div>`
            : ""
        }
        ${
          versoes.length > 1
            ? `<div class="plataformas" role="radiogroup" aria-label="Plataforma">
                ${versoes
                  .map(
                    (v) =>
                      `<a href="#/jogo/${slug}?plataforma=${v.plataforma.slug}" class="${v.id === item.id ? "ativa" : ""}" role="radio" aria-checked="${v.id === item.id}">${esc(v.plataforma.nome)}${v.estoque === 0 ? " <small>(esgotado)</small>" : ""}</a>`
                  )
                  .join("")}
              </div>`
            : `<p class="compra-plataforma">${icone(item.plataforma.slug === "steam" ? "monitor" : "gamepad-2", 18)} ${esc(item.plataforma.nome)}</p>`
        }
        <div class="compra-preco">
          ${item.desconto ? `<span class="selo selo-roxo">-${item.desconto}%</span>` : ""}
          ${blocoPreco(item, true)}
        </div>
        ${
          item.estoque === 0
            ? `<button class="btn btn-bloco" disabled>Esgotado nesta plataforma</button>`
            : `<button class="btn btn-sucesso btn-bloco" data-acao="comprar" data-id="${item.id}">${icone("zap", 18)} Comprar agora</button>
               ${Loja.noCarrinho(item.id) ? `<a class="btn btn-secundario btn-bloco" href="#/carrinho">${icone("check", 18)} Já está no carrinho</a>` : `<button class="btn btn-secundario btn-bloco" data-acao="adicionar" data-id="${item.id}">${icone("shopping-cart", 18)} Adicionar ao carrinho</button>`}`
        }
        <ul class="compra-info">
          <li>${icone("zap", 16)} Chave entregue no cofre após o pagamento</li>
          <li>${icone("rotate-ccw", 16)} Reembolso em até 7 dias, se a chave não for revelada</li>
          ${item.estoque > 0 && item.estoque <= 3 ? `<li class="laranja">${icone("triangle-alert", 16)} Últimas ${item.estoque} chaves</li>` : ""}
        </ul>
      </aside>
    </div>

    <div class="produto-detalhes">
      <section class="caixa">
        <h2>Sobre o jogo</h2>
        ${produto.descricao.map((p) => `<p>${esc(p)}</p>`).join("")}
      </section>
      <section class="caixa ficha">
        <h2>Informações</h2>
        <dl>
          <dt>Desenvolvedora</dt><dd>${esc(produto.desenvolvedora)}</dd>
          <dt>Publicadora</dt><dd>${esc(produto.publicadora)}</dd>
          <dt>Lançamento</dt><dd>${dataCurta(item.lancamento + "T12:00:00")}</dd>
          <dt>Gêneros</dt><dd>${generos.map((g) => `<span class="tag">${g}</span>`).join(" ")}</dd>
        </dl>
      </section>
    </div>

    ${
      produto.requisitos && item.plataforma.temRequisitos
        ? `<section class="caixa">
            <h2>Requisitos de sistema</h2>
            <div class="tabela-rolagem">
              <table class="tabela">
                <thead><tr><th></th><th>Mínimos</th><th>Recomendados</th></tr></thead>
                <tbody>
                  ${linhaRequisito("Sistema", "so")}
                  ${linhaRequisito("Processador", "processador")}
                  ${linhaRequisito("Memória", "memoria")}
                  ${linhaRequisito("Placa de vídeo", "video")}
                  ${linhaRequisito("Armazenamento", "espaco")}
                </tbody>
              </table>
            </div>
          </section>`
        : ""
    }

    ${
      familia.length
        ? `<section class="secao">${cabecalhoSecao("Outras edições e DLCs", "layers")}<div class="grade-jogos">${familia.map(cardJogo).join("")}</div></section>`
        : ""
    }`;
}

function midiaPalco(midia, produto) {
  if (midia.tipo === "video") {
    // O player só carrega depois do clique, para a página abrir rápido.
    return `<button class="trailer" data-acao="trailer" data-id="${midia.id}" aria-label="Assistir ao trailer">
      <img src="https://i.ytimg.com/vi/${midia.id}/hqdefault.jpg" alt="Trailer de ${esc(produto.titulo)}">
      <span class="play grande">${icone("play", 36)}</span>
    </button>`;
  }
  return `<img src="${midia.src}" alt="Imagem de ${esc(produto.titulo)}">`;
}

function telaCarrinho() {
  const resumo = Loja.resumoCarrinho();
  if (!resumo.itens.length) {
    return `<div class="titulo-pagina"><h1>Carrinho</h1></div>${vazio("shopping-cart", "Seu carrinho está vazio", "Escolha um jogo no catálogo e ele aparece aqui.", `<a class="btn btn-primario" href="#/catalogo">Explorar Catálogo</a>`)}`;
  }
  return `
    <div class="titulo-pagina"><h1>Carrinho</h1><p>${resumo.itens.length} ${resumo.itens.length === 1 ? "jogo" : "jogos"}</p></div>
    <div class="duas-colunas">
      <div class="lista-itens">
        ${resumo.itens
          .map(
            (item) => `
          <div class="linha-item">
            <a href="#/jogo/${item.produto.slug}?plataforma=${item.plataforma.slug}" class="linha-capa"><img src="${item.produto.capa}" alt=""></a>
            <div class="linha-info">
              <a href="#/jogo/${item.produto.slug}?plataforma=${item.plataforma.slug}"><strong>${esc(item.produto.titulo)}</strong></a>
              <span>${seloPlataforma(item.plataforma.nome)} ${item.produto.categoria === "DLC" ? '<span class="selo selo-ciano">DLC</span>' : ""}</span>
              ${item.estoque === 0 ? `<small class="erro">Esgotou. Remova para continuar.</small>` : ""}
            </div>
            <div class="linha-preco">${blocoPreco(item)}</div>
            <button class="btn-icone" data-acao="remover" data-id="${item.id}" aria-label="Remover ${esc(item.produto.titulo)}">${icone("trash-2", 18)}</button>
          </div>`
          )
          .join("")}
      </div>
      ${caixaResumo(resumo, true)}
    </div>`;
}

function caixaResumo(resumo, comCupom) {
  const formCupom = resumo.codigoCupom
    ? `<div class="cupom-ativo ${resumo.avisoCupom ? "invalido" : ""}">
        ${icone("ticket-percent", 18)}<span><strong>${esc(resumo.codigoCupom)}</strong>${resumo.avisoCupom ? `<small>${esc(resumo.avisoCupom)}</small>` : ""}</span>
        <button type="button" data-acao="remover-cupom" aria-label="Remover cupom">${icone("x", 16)}</button>
      </div>`
    : `<form class="cupom" id="form-cupom">
        <input name="codigo" placeholder="Cupom de desconto" aria-label="Cupom de desconto" autocomplete="off">
        <button class="btn btn-secundario" type="submit">Aplicar</button>
      </form>
      <p class="dica">Teste os cupons <b>KEY10</b> ou <b>BEMVINDO20</b>.</p>`;

  return `
    <aside class="caixa resumo">
      <h2>Resumo</h2>
      ${comCupom ? formCupom : ""}
      <dl>
        <dt>Subtotal</dt><dd>${preco(resumo.subtotal)}</dd>
        ${resumo.desconto ? `<dt>Cupom ${esc(resumo.cupom.codigo)}</dt><dd class="verde">- ${preco(resumo.desconto)}</dd>` : ""}
        <dt class="total">Total</dt><dd class="total">${preco(resumo.total)}</dd>
      </dl>
      ${comCupom ? `<button class="btn btn-sucesso btn-bloco" data-acao="ir-checkout">Finalizar compra</button>` : ""}
      <p class="dica">${icone("info", 14)} Produto digital: sem frete.</p>
    </aside>`;
}

function telaCheckout() {
  if (!exigirLogin("#/checkout")) return null;
  const resumo = Loja.resumoCarrinho();
  if (!resumo.itens.length) return telaCarrinho();
  const usuario = Loja.usuarioAtual();
  return `
    <div class="titulo-pagina"><h1>Confirmar pedido</h1><p>Confira os jogos antes de ir para o pagamento.</p></div>
    <div class="duas-colunas">
      <div class="caixa">
        <h2>Itens</h2>
        <ul class="lista-simples">
          ${resumo.itens.map((i) => `<li><span>${esc(i.produto.titulo)} ${seloPlataforma(i.plataforma.nome)}</span><b>${preco(i.precoFinal)}</b></li>`).join("")}
        </ul>
        <h2>Entrega</h2>
        <p class="texto-apoio">As chaves vão para o <b>cofre</b> da conta <b>${esc(usuario.email)}</b> assim que o pagamento for aprovado.</p>
        <p class="texto-apoio">${icone("clock", 14)} Ao confirmar, as chaves ficam reservadas por ${Loja.MINUTOS_RESERVA} minutos para você pagar.</p>
      </div>
      <div>
        ${caixaResumo(resumo, false)}
        <button class="btn btn-sucesso btn-bloco" data-acao="confirmar-pedido">Confirmar e pagar</button>
        <a class="btn btn-secundario btn-bloco" href="#/carrinho">Voltar ao carrinho</a>
      </div>
    </div>`;
}

const METODOS = [
  { valor: "pix", titulo: "Pix (Instantâneo)", dica: "Aprovação imediata e liberação instantânea no cofre", icone: "qr-code" },
  { valor: "cartao", titulo: "Cartão de Crédito", dica: "Pague com segurança", icone: "credit-card" },
  { valor: "boleto", titulo: "Boleto Bancário", dica: "Compensação em até 1 dia útil", icone: "file-text" },
];

function telaPagamento(id) {
  if (!exigirLogin(`#/pagamento/${id}`)) return null;
  const pedido = Loja.pedidoPorId(id);
  if (!pedido) return telaNaoEncontrada();
  if (pedido.status === "PAGO") {
    ir(`#/sucesso/${id}`);
    return null;
  }
  if (pedido.status === "CANCELADO") {
    return vazio("clock", "Pedido cancelado", "O pedido foi cancelado ou o prazo de 15 minutos acabou. Os jogos voltaram para o seu carrinho.", `<a class="btn btn-primario" href="#/carrinho">Ir para o carrinho</a>`);
  }

  // Atualiza o contador de tempo; quando zera, a tela mostra o pedido cancelado.
  const prazo = Loja.prazoPagamento(pedido).getTime();
  const timer = setInterval(() => {
    const el = document.getElementById("contador");
    const resta = prazo - Date.now();
    if (resta <= 0) {
      clearInterval(timer);
      renderizar();
      return;
    }
    if (el) el.textContent = new Date(resta).toISOString().slice(14, 19);
  }, 1000);
  limparTela = () => clearInterval(timer);
  const resta = Math.max(0, prazo - Date.now());

  return `
    <div class="titulo-pagina">
      <h1>Pagamento</h1>
      <p>Pedido <b>${pedido.numero}</b> · ${pedido.itens.length} ${pedido.itens.length === 1 ? "jogo" : "jogos"} · <b>${preco(pedido.total)}</b></p>
    </div>
    <div class="alerta alerta-tempo">${icone("clock", 18)}<span>As chaves estão reservadas. Pague em <b id="contador">${new Date(resta).toISOString().slice(14, 19)}</b> ou o pedido é cancelado.</span></div>
    <form id="form-pagamento" class="pagamento" novalidate>
      <div class="caixa">
        <h2>Selecione o método de pagamento</h2>
        <div class="metodos">
          ${METODOS.map(
            (m, i) => `
            <label class="metodo">
              <input type="radio" name="metodo" value="${m.valor}" ${i === 0 ? "checked" : ""}>
              <span>${icone(m.icone, 24)}<span><strong>${m.titulo}</strong><small>${m.dica}</small></span></span>
            </label>`
          ).join("")}
        </div>
      </div>
      <div class="caixa">
        <h2>Dados do pagamento</h2>
        ${campo("CPF", `<input name="cpf" inputmode="numeric" placeholder="000.000.000-00" maxlength="14" data-mascara="cpf" autocomplete="off">`)}
        <div data-metodo="cartao" hidden>
          ${campo("Nome impresso no cartão", `<input name="titular" autocomplete="cc-name">`)}
          ${campo("Número do cartão", `<input name="cartao" inputmode="numeric" placeholder="4242 4242 4242 4242" maxlength="23" data-mascara="cartao" autocomplete="cc-number">`)}
          <div class="faixa">
            ${campo("Validade (MM/AA)", `<input name="validade" inputmode="numeric" placeholder="12/30" maxlength="5" data-mascara="validade" autocomplete="cc-exp">`)}
            ${campo("CVV", `<input name="cvv" inputmode="numeric" maxlength="4" autocomplete="cc-csc">`)}
          </div>
          <p class="dica">Simulação: use o cartão de teste 4242 4242 4242 4242 com qualquer validade futura. Nenhum dado sai do seu navegador.</p>
        </div>
        <div data-metodo="pix" class="pix">
          <div class="qr">${icone("qr-code", 120)}</div>
          <div>
            <p class="texto-apoio">Simulação: este QR Code é falso. Use o botão abaixo para aprovar o pagamento.</p>
            <input readonly value="00020126580014br.gov.bcb.pix0136keystation-simulado5204000053039865802BR" aria-label="Pix copia e cola simulado">
          </div>
        </div>
        <div data-metodo="boleto" hidden>
          <p class="texto-apoio">Simulação: esta linha digitável é falsa. Use o botão abaixo para aprovar o pagamento.</p>
          <input readonly value="34191.79001 01043.510047 91020.150008 1 99990000027989" aria-label="Linha digitável simulada">
        </div>
        <p class="erro" id="erro-pagamento" role="alert"></p>
        <button class="btn btn-sucesso btn-bloco" type="submit" id="btn-pagar">Simular pagamento</button>
      </div>
    </form>
    <button class="btn btn-secundario" data-acao="cancelar-pedido" data-id="${pedido.id}">Cancelar pedido</button>`;
}

function telaSucesso(id) {
  if (!exigirLogin(`#/sucesso/${id}`)) return null;
  const pedido = Loja.pedidoPorId(id);
  if (!pedido || pedido.status !== "PAGO") return telaNaoEncontrada();
  return `
    <div class="sucesso caixa">
      <span class="sucesso-icone">${icone("circle-check", 56)}</span>
      <h1>Pagamento aprovado!</h1>
      <p>Pedido <b>${pedido.numero}</b> · ${preco(pedido.total)}</p>
      <p class="texto-apoio">Suas chaves já estão no cofre. Elas ficam ocultas até você clicar em “Revelar Chave”.</p>
      <div class="botoes">
        <a class="btn btn-sucesso" href="#/cofre">${icone("key-round", 18)} Ir para o cofre</a>
        <a class="btn btn-secundario" href="#/pedidos/${pedido.id}">Ver pedido</a>
      </div>
    </div>`;
}

// ---------- Autenticação ----------

function cartaoAuth(titulo, subtitulo, corpo, rodape) {
  return `
    <div class="auth">
      <div class="auth-card">
        <a href="#/" class="logo">${icone("key-round", 28)}<span>Keystation</span></a>
        <h1>${titulo}</h1>
        <p class="texto-apoio">${subtitulo}</p>
        ${corpo}
        <p class="auth-rodape">${rodape}</p>
      </div>
    </div>`;
}

function telaEntrar(params) {
  if (Loja.usuarioAtual()) {
    ir(params.get("voltar") || "#/conta");
    return null;
  }
  return cartaoAuth(
    "Entrar",
    "Acesse sua conta para comprar e ver suas chaves.",
    `<form id="form-entrar" data-voltar="${esc(params.get("voltar") || "")}" novalidate>
      ${campo("E-mail", `<input type="email" name="email" autocomplete="email" required>`)}
      ${campoSenha("senha", "Senha", 'autocomplete="current-password" required')}
      <a class="link-pequeno" href="#/esqueci-senha">Esqueci minha senha</a>
      <p class="erro" id="erro-form" role="alert"></p>
      <button class="btn btn-primario btn-bloco" type="submit">Entrar</button>
    </form>
    <div class="ou"><span>ou</span></div>
    <button class="btn btn-secundario btn-bloco" data-acao="demo">${icone("user", 18)} Entrar com a conta de demonstração</button>`,
    `Ainda não tem conta? <a href="#/cadastro${params.get("voltar") ? "?voltar=" + encodeURIComponent(params.get("voltar")) : ""}">Cadastre-se</a>`
  );
}

function telaCadastro(params) {
  if (Loja.usuarioAtual()) {
    ir("#/conta");
    return null;
  }
  return cartaoAuth(
    "Criar conta",
    "Leva menos de um minuto. A conta fica salva só neste navegador.",
    `<form id="form-cadastro" data-voltar="${esc(params.get("voltar") || "")}" novalidate>
      <div class="faixa">
        ${campo("Nome", `<input name="nome" autocomplete="given-name" required>`)}
        ${campo("Sobrenome", `<input name="sobrenome" autocomplete="family-name" required>`)}
      </div>
      ${campo("E-mail", `<input type="email" name="email" autocomplete="email" required>`)}
      ${campoSenha("senha", "Senha (mínimo de 8 caracteres)", 'autocomplete="new-password" minlength="8" required')}
      ${campoSenha("confirmacao", "Confirmar senha", 'autocomplete="new-password" required')}
      <label class="check"><input type="checkbox" name="termos"> Li e aceito os <a href="#/ajuda/termos" target="_blank">Termos de Serviço</a></label>
      <p class="erro" id="erro-form" role="alert"></p>
      <button class="btn btn-primario btn-bloco" type="submit">Criar conta</button>
    </form>`,
    `Já tem conta? <a href="#/entrar">Entrar</a>`
  );
}

function telaEsqueciSenha() {
  return cartaoAuth(
    "Recuperar senha",
    "Informe o e-mail da conta.",
    `<form id="form-esqueci" novalidate>
      ${campo("E-mail", `<input type="email" name="email" required>`)}
      <p class="erro" id="erro-form" role="alert"></p>
      <button class="btn btn-primario btn-bloco" type="submit">Enviar link</button>
    </form>`,
    `<a href="#/entrar">Voltar para o login</a>`
  );
}

// ---------- Área do cliente ----------

function layoutConta(ativa, conteudo) {
  const usuario = Loja.usuarioAtual();
  const links = [
    ["conta", "Meus Dados", "user"],
    ["pedidos", "Meus Pedidos", "package"],
    ["cofre", "Minhas Chaves", "key-round"],
  ];
  return `
    <div class="conta">
      <aside class="conta-menu caixa">
        <div class="conta-usuario">
          <span class="avatar">${esc((usuario.nome[0] || "?").toUpperCase())}</span>
          <div><strong>${esc(usuario.nome)} ${esc(usuario.sobrenome)}</strong><small>${esc(usuario.email)}</small></div>
        </div>
        <nav>
          ${links.map(([rota, texto, ic]) => `<a href="#/${rota}" class="${rota === ativa ? "ativa" : ""}">${icone(ic, 18)}${texto}</a>`).join("")}
          <button data-acao="sair">${icone("log-out", 18)}Sair</button>
        </nav>
      </aside>
      <div class="conta-conteudo">${conteudo}</div>
    </div>`;
}

function telaConta() {
  if (!exigirLogin("#/conta")) return null;
  const u = Loja.usuarioAtual();
  return layoutConta(
    "conta",
    `<div class="titulo-pagina"><h1>Meus Dados</h1></div>
    <form class="caixa" id="form-dados" novalidate>
      <h2>Dados pessoais</h2>
      <div class="faixa">
        ${campo("Nome", `<input name="nome" value="${esc(u.nome)}" required>`)}
        ${campo("Sobrenome", `<input name="sobrenome" value="${esc(u.sobrenome)}" required>`)}
      </div>
      ${campo("E-mail", `<input value="${esc(u.email)}" disabled>`)}
      <button class="btn btn-primario" type="submit">Salvar</button>
    </form>
    <form class="caixa" id="form-senha" novalidate>
      <h2>Alterar senha</h2>
      ${campoSenha("atual", "Senha atual")}
      ${campoSenha("nova", "Nova senha (mínimo de 8 caracteres)")}
      <p class="erro" id="erro-senha" role="alert"></p>
      <button class="btn btn-primario" type="submit">Alterar senha</button>
    </form>
    <div class="caixa">
      <h2>Dados da demonstração</h2>
      <p class="texto-apoio">Contas, pedidos e chaves ficam salvos só neste navegador. Para começar do zero, apague tudo.</p>
      <button class="btn btn-perigo" data-acao="resetar">${icone("trash-2", 18)} Apagar os dados da demonstração</button>
    </div>`
  );
}

const STATUS_PEDIDO = {
  PENDENTE: ["Pendente", "laranja"],
  PAGO: ["Aprovado", "verde"],
  CANCELADO: ["Cancelado", "vermelho"],
};
const STATUS_ITEM = {
  PENDENTE: ["Aguardando pagamento", "laranja"],
  ENTREGUE: ["Entregue", "verde"],
  REEMBOLSADO: ["Reembolsado", "ciano"],
  CANCELADO: ["Cancelado", "vermelho"],
};
const NOME_METODO = { pix: "Pix", cartao: "Cartão de crédito", boleto: "Boleto" };

function statusPedido(pedido) {
  if (pedido.status === "PAGO" && pedido.itens.every((i) => i.status === "REEMBOLSADO")) return ["Reembolsado", "ciano"];
  return STATUS_PEDIDO[pedido.status];
}

function telaPedidos() {
  if (!exigirLogin("#/pedidos")) return null;
  const pedidos = Loja.pedidosDoUsuario();
  const conteudo = pedidos.length
    ? pedidos
        .map((p) => {
          const [texto, cor] = statusPedido(p);
          return `
        <a class="caixa card-pedido" href="#/pedidos/${p.id}">
          <div class="card-pedido-topo">
            <div><strong>Pedido ${p.numero}</strong><small>${dataHora(p.criadoEm)}</small></div>
            <span class="status ${cor}">${texto}</span>
          </div>
          <div class="card-pedido-capas">${p.itens.map((i) => `<img src="${i.capa}" alt="${esc(i.titulo)}" title="${esc(i.titulo)}">`).join("")}</div>
          <div class="card-pedido-rodape"><span>${p.itens.length} ${p.itens.length === 1 ? "jogo" : "jogos"}</span><b>${preco(p.total)}</b></div>
        </a>`;
        })
        .join("")
    : vazio("package", "Nenhum pedido ainda", "Quando você comprar um jogo, o pedido aparece aqui.", `<a class="btn btn-primario" href="#/catalogo">Explorar Catálogo</a>`);
  return layoutConta("pedidos", `<div class="titulo-pagina"><h1>Meus Pedidos</h1></div><div class="lista-pedidos">${conteudo}</div>`);
}

function telaPedido(id) {
  if (!exigirLogin(`#/pedidos/${id}`)) return null;
  const pedido = Loja.pedidoPorId(id);
  if (!pedido) return telaNaoEncontrada();
  const [texto, cor] = statusPedido(pedido);
  const devolvido = pedido.itens.reduce((s, i) => s + (i.reembolso ? i.reembolso.valor : 0), 0);

  const itens = pedido.itens
    .map((item) => {
      const [st, stCor] = STATUS_ITEM[item.status];
      const motivo = Loja.motivoSemReembolso(pedido, item);
      let acao = "";
      if (item.status === "ENTREGUE" && !motivo) {
        acao = `<button class="btn btn-secundario btn-pequeno" data-acao="reembolsar" data-pedido="${pedido.id}" data-item="${item.id}">${icone("rotate-ccw", 16)} Pedir reembolso</button>`;
      } else if (item.status === "ENTREGUE") {
        acao = `<small class="texto-apoio">Sem reembolso: ${motivo.charAt(0).toLowerCase() + motivo.slice(1)}</small>`;
      } else if (item.reembolso) {
        acao = `<small class="texto-apoio">Devolvido ${preco(item.reembolso.valor)} em ${dataCurta(item.reembolso.em)}</small>`;
      }
      return `
      <div class="linha-item">
        <a href="#/jogo/${item.slug}" class="linha-capa"><img src="${item.capa}" alt=""></a>
        <div class="linha-info">
          <strong>${esc(item.titulo)}</strong>
          <span>${seloPlataforma(item.plataforma)} <span class="status ${stCor}">${st}</span></span>
          ${acao}
        </div>
        <div class="linha-preco"><strong>${preco(item.preco)}</strong></div>
      </div>`;
    })
    .join("");

  return layoutConta(
    "pedidos",
    `<a class="voltar" href="#/pedidos">${icone("arrow-left", 16)} Meus Pedidos</a>
    <div class="titulo-pagina titulo-com-status"><h1>Pedido ${pedido.numero}</h1><span class="status ${cor}">${texto}</span></div>
    ${
      pedido.status === "PENDENTE"
        ? `<div class="alerta alerta-tempo">${icone("clock", 18)}<span>Aguardando pagamento até ${dataHora(Loja.prazoPagamento(pedido).toISOString())}.</span><a class="btn btn-sucesso btn-pequeno" href="#/pagamento/${pedido.id}">Pagar agora</a></div>`
        : ""
    }
    <div class="lista-itens">${itens}</div>
    <div class="duas-colunas">
      <div class="caixa">
        <h2>Detalhes</h2>
        <dl class="ficha-dl">
          <dt>Feito em</dt><dd>${dataHora(pedido.criadoEm)}</dd>
          ${pedido.pagoEm ? `<dt>Pago em</dt><dd>${dataHora(pedido.pagoEm)}</dd><dt>Pagamento</dt><dd>${NOME_METODO[pedido.metodo]}</dd>` : ""}
          ${pedido.pagoEm ? `<dt>Reembolso até</dt><dd>${dataHora(Loja.prazoReembolso(pedido).toISOString())}</dd>` : ""}
        </dl>
        ${pedido.status === "PAGO" ? `<p class="texto-apoio">${icone("info", 14)} O reembolso vale por jogo, em até ${Loja.DIAS_REEMBOLSO} dias, enquanto a chave não for revelada. <a href="#/ajuda/reembolso">Ver a política</a></p>` : ""}
      </div>
      <aside class="caixa resumo">
        <h2>Valores</h2>
        <dl>
          <dt>Subtotal</dt><dd>${preco(pedido.subtotal)}</dd>
          ${pedido.desconto ? `<dt>Cupom ${esc(pedido.cupom)}</dt><dd class="verde">- ${preco(pedido.desconto)}</dd>` : ""}
          <dt class="total">Total</dt><dd class="total">${preco(pedido.total)}</dd>
          ${devolvido ? `<dt>Reembolsado</dt><dd class="ciano">${preco(devolvido)}</dd>` : ""}
        </dl>
      </aside>
    </div>`
  );
}

function telaCofre(params) {
  if (!exigirLogin("#/cofre")) return null;
  const filtro = params.get("filtro") || "todas";
  const todas = Loja.chavesDoUsuario();
  const chaves = todas.filter((c) => (filtro === "ocultas" ? !c.chaveRevelada : filtro === "reveladas" ? c.chaveRevelada : true));
  const abas = [
    ["todas", "Todas", todas.length],
    ["ocultas", "Ocultas", todas.filter((c) => !c.chaveRevelada).length],
    ["reveladas", "Reveladas", todas.filter((c) => c.chaveRevelada).length],
  ];

  const cards = chaves
    .map(
      (c) => `
    <article class="card-chave">
      <div class="card-chave-banner">
        <img src="${c.capa}" alt="">
        ${c.chaveRevelada ? `<span class="selo selo-verde canto-se">CHAVE REVELADA</span>` : `<span class="selo selo-escuro canto-se"><i class="ponto"></i>CHAVE PROTEGIDA</span>`}
        <span class="selo selo-escuro canto-sd">${esc(c.plataforma)}</span>
      </div>
      <div class="card-chave-corpo">
        <h3><a href="#/jogo/${c.slug}">${esc(c.titulo)}</a></h3>
        <small class="texto-apoio">Comprado em ${dataCurta(c.pedido.pagoEm)} · Pedido ${c.pedido.numero}</small>
        <span class="rotulo">${c.chaveRevelada ? "CÓDIGO DE ATIVAÇÃO" : "SUA CHAVE ESTÁ OCULTA"}</span>
        ${
          c.chaveRevelada
            ? `<div class="chave-revelada"><code>${esc(c.chave)}</code></div>
               <div class="chave-acoes"><button class="btn btn-secundario btn-pequeno" data-acao="copiar" data-chave="${esc(c.chave)}">${icone("copy", 16)} Copiar</button><span class="copiado" hidden>${icone("check", 16)} Copiado!</span></div>`
            : `<div class="chave-oculta">${icone("lock", 16)}<span>•••••-•••••-•••••</span></div>
               <button class="btn btn-sucesso btn-bloco" data-acao="revelar" data-id="${c.id}">${icone("eye", 18)} Revelar Chave</button>
               <small class="texto-apoio">Depois de revelada, a chave não pode mais ser reembolsada.</small>`
        }
      </div>
    </article>`
    )
    .join("");

  return layoutConta(
    "cofre",
    `<div class="titulo-pagina"><h1>Minhas Chaves</h1><p>O cofre guarda as chaves dos jogos que você comprou.</p></div>
    ${
      todas.length
        ? `<div class="abas">${abas.map(([v, t, n]) => `<a href="#/cofre?filtro=${v}" class="${v === filtro ? "ativa" : ""}">${t} <span>${n}</span></a>`).join("")}</div>
           ${chaves.length ? `<div class="grade-chaves">${cards}</div>` : vazio("key-round", "Nada por aqui", "Nenhuma chave neste filtro.")}`
        : vazio("key-round", "Seu cofre está vazio", "As chaves dos jogos que você comprar aparecem aqui.", `<a class="btn btn-primario" href="#/catalogo">Explorar Catálogo</a>`)
    }
    <div class="caixa ajuda-cofre">
      ${icone("headphones", 24)}<div><strong>Problema com alguma chave?</strong><p class="texto-apoio">Veja <a href="#/ajuda/steam">como resgatar na Steam</a> ou fale com o <a href="#/suporte">suporte</a>.</p></div>
    </div>`
  );
}

// ---------- Suporte e ajuda ----------

function telaSuporte() {
  const u = Loja.usuarioAtual();
  return `
    <div class="titulo-pagina"><h1>Central de Suporte</h1><p>Precisa de ajuda com alguma chave ou pagamento? Mande uma mensagem.</p></div>
    <div class="duas-colunas">
      <form class="caixa" id="form-suporte" novalidate>
        <h2>Enviar nova mensagem</h2>
        <div class="faixa">
          ${campo("Nome", `<input name="nome" value="${u ? esc(u.nome + " " + u.sobrenome) : ""}" required>`)}
          ${campo("E-mail", `<input type="email" name="email" value="${u ? esc(u.email) : ""}" required>`)}
        </div>
        ${campo("Assunto", `<select name="assunto" required><option value="">Selecione</option>${ASSUNTOS_SUPORTE.map((a) => `<option>${a}</option>`).join("")}</select>`)}
        ${campo("Mensagem", `<textarea name="mensagem" rows="6" placeholder="Descreva sua dúvida ou problema detalhadamente..." required></textarea>`)}
        <p class="erro" id="erro-form" role="alert"></p>
        <button class="btn btn-primario" type="submit">${icone("send", 18)} Enviar</button>
      </form>
      <aside class="contatos">
        <div class="caixa">${icone("mail", 24)}<div><strong>E-mail</strong><p class="texto-apoio">suporte@keystation.com.br<br>Respondemos em até 2 horas</p></div></div>
        <div class="caixa">${icone("message-circle", 24)}<div><strong>Chat ao vivo</strong><p class="texto-apoio">Disponível 24/7 para clientes</p></div></div>
        <div class="caixa">${icone("book-open", 24)}<div><strong>Ajuda rápida</strong><p class="texto-apoio"><a href="#/ajuda/steam">Resgatar na Steam</a><br><a href="#/ajuda/reembolso">Política de reembolso</a></p></div></div>
      </aside>
    </div>`;
}

function paginaAjuda(titulo, subtitulo, secoes) {
  return `
    <article class="ajuda caixa">
      <h1>${titulo}</h1>
      <p class="texto-apoio">${subtitulo}</p>
      ${secoes.map(([h, p]) => `<h2>${h}</h2>${p}`).join("")}
    </article>`;
}

function telaReembolso() {
  return paginaAjuda("Política de Reembolso", "Garantia e regras de reembolso da Keystation.", [
    ["1. Condições para reembolso", `<p>O reembolso pode ser pedido em até <b>7 dias corridos</b> após a compra, desde que a chave digital <b>ainda não tenha sido revelada</b> no cofre.</p>`],
    ["2. Reembolso por jogo", `<p>Num pedido com vários jogos, cada um é reembolsado separadamente. Se o pedido usou cupom, o desconto é dividido entre os jogos, de forma proporcional ao preço de cada um.</p>`],
    ["3. Como pedir", `<p>Abra <a href="#/pedidos">Meus Pedidos</a>, entre no pedido e clique em <b>Pedir reembolso</b> no jogo. O valor é devolvido na hora e a chave volta para o estoque da loja.</p>`],
    ["4. Chaves com defeito", `<p>Se a chave apresentar falha de ativação comprovada, a equipe faz a troca imediata ou o reembolso integral depois da análise do <a href="#/suporte">suporte</a>.</p>`],
  ]);
}

function telaGuiaSteam() {
  const passos = [
    ["Abra o aplicativo da Steam", "Entre na sua conta no aplicativo da Steam no computador."],
    ["Vá em “Adicionar um Jogo”", "No canto inferior esquerdo, clique em “Adicionar um Jogo” e depois em “Ativar um produto na Steam...”."],
    ["Copie a chave do cofre", `No <a href="#/cofre">Cofre Keystation</a>, clique em “Revelar Chave” e depois em “Copiar”.`],
    ["Cole e confirme", "Cole o código, aceite o contrato e pronto: o jogo aparece na sua biblioteca para baixar."],
  ];
  return `
    <article class="ajuda caixa">
      <h1>Como resgatar sua chave na Steam</h1>
      <p class="texto-apoio">Siga o passo a passo abaixo para ativar seu jogo em poucos segundos.</p>
      <ol class="passos">${passos.map(([t, p]) => `<li><strong>${t}</strong><p>${p}</p></li>`).join("")}</ol>
    </article>`;
}

function telaTermos() {
  return paginaAjuda("Termos de Serviço", "Última atualização: outubro de 2026 · Projeto A3 de Sistemas de Comunicação e Redes.", [
    ["1. Visão geral", `<p>A Keystation é um projeto acadêmico. Esta versão é uma <b>demonstração</b>: nenhum pagamento é cobrado e as chaves são fictícias.</p>`],
    ["2. Natureza dos produtos", `<p>Os produtos são chaves digitais de ativação, entregues no cofre da conta depois da aprovação do pagamento. Não há envio físico nem frete.</p>`],
    ["3. Cadastro e segurança da conta", `<p>Cada conta é pessoal. Nesta demonstração, os dados ficam salvos apenas no navegador de quem usa a loja.</p>`],
    ["4. Pagamentos", `<p>Pix, cartão de crédito e boleto são simulados. Ao confirmar o pedido, as chaves ficam reservadas por 15 minutos; sem pagamento nesse prazo, o pedido é cancelado e os jogos voltam para o carrinho.</p>`],
    ["5. Propriedade intelectual", `<p>Nomes, capas e imagens dos jogos pertencem às respectivas empresas e são usados apenas para fins educacionais.</p>`],
    ["6. Suporte", `<p>Dúvidas podem ser enviadas pela <a href="#/suporte">Central de Suporte</a>.</p>`],
  ]);
}

function telaNaoEncontrada() {
  return vazio("map-pin-off", "Página não encontrada", "O endereço não existe ou o conteúdo foi removido.", `<a class="btn btn-primario" href="#/">Voltar para o início</a>`);
}

// ---------- Rotas ----------

const ROTAS = [
  [/^\/$/, () => telaInicio()],
  [/^\/catalogo$/, (_, p) => telaCatalogo(p)],
  [/^\/jogo\/([\w-]+)$/, (m, p) => telaJogo(m[1], p)],
  [/^\/carrinho$/, () => telaCarrinho()],
  [/^\/checkout$/, () => telaCheckout()],
  [/^\/pagamento\/([\w-]+)$/, (m) => telaPagamento(m[1])],
  [/^\/sucesso\/([\w-]+)$/, (m) => telaSucesso(m[1])],
  [/^\/entrar$/, (_, p) => telaEntrar(p)],
  [/^\/cadastro$/, (_, p) => telaCadastro(p)],
  [/^\/esqueci-senha$/, () => telaEsqueciSenha()],
  [/^\/conta$/, () => telaConta()],
  [/^\/pedidos$/, () => telaPedidos()],
  [/^\/pedidos\/([\w-]+)$/, (m) => telaPedido(m[1])],
  [/^\/cofre$/, (_, p) => telaCofre(p)],
  [/^\/suporte$/, () => telaSuporte()],
  [/^\/ajuda\/reembolso$/, () => telaReembolso()],
  [/^\/ajuda\/steam$/, () => telaGuiaSteam()],
  [/^\/ajuda\/termos$/, () => telaTermos()],
];

let ultimaRota = null;

function renderizar() {
  if (limparTela) {
    limparTela();
    limparTela = null;
  }
  const hash = location.hash.slice(1) || "/";
  const [caminho, busca = ""] = hash.split("?");
  const params = new URLSearchParams(busca);

  let html = null;
  let achou = false;
  for (const [regex, tela] of ROTAS) {
    const m = caminho.match(regex);
    if (m) {
      achou = true;
      html = tela(m, params);
      break;
    }
  }
  if (!achou) html = telaNaoEncontrada();
  if (html === null) return; // a tela redirecionou

  $app.innerHTML = html;
  atualizarCabecalho(caminho);
  fecharMenu();
  // Volta ao topo ao trocar de tela, mas não ao reabrir a mesma (ex: depois de adicionar ao carrinho).
  if (caminho !== ultimaRota) window.scrollTo(0, 0);
  ultimaRota = caminho;
  document.title = tituloDaAba(caminho);
  prepararFormularios();
}

function tituloDaAba(caminho) {
  const m = caminho.match(/^\/jogo\/([\w-]+)$/);
  if (m) {
    const p = Loja.produtoPorSlug(m[1]);
    if (p) return `${p.titulo} | Keystation`;
  }
  const nomes = {
    "/catalogo": "Catálogo",
    "/carrinho": "Carrinho",
    "/checkout": "Confirmar pedido",
    "/entrar": "Entrar",
    "/cadastro": "Criar conta",
    "/conta": "Meus Dados",
    "/pedidos": "Meus Pedidos",
    "/cofre": "Minhas Chaves",
    "/suporte": "Suporte",
  };
  return nomes[caminho] ? `${nomes[caminho]} | Keystation` : "Keystation | Chaves de jogos digitais";
}

function atualizarCabecalho(caminho) {
  const usuario = Loja.usuarioAtual();
  const qtd = Loja.resumoCarrinho().itens.length;
  document.getElementById("acoes-usuario").innerHTML = `
    <a href="#/carrinho" class="btn-redondo" aria-label="Carrinho${qtd ? `, ${qtd} ${qtd === 1 ? "item" : "itens"}` : ""}">
      ${icone("shopping-cart", 20)}${qtd ? `<span class="contador">${qtd}</span>` : ""}
    </a>
    ${
      usuario
        ? `<a href="#/conta" class="btn-redondo" aria-label="Minha conta">${icone("user", 20)}</a>
           <button class="btn-redondo" data-acao="sair" aria-label="Sair">${icone("log-out", 20)}</button>`
        : `<a href="#/entrar" class="btn btn-primario btn-entrar">Entrar</a>`
    }`;
  // O catálogo tem a própria busca.
  document.getElementById("busca-topo").hidden = caminho === "/catalogo";
  document.getElementById("abrir-busca").hidden = caminho === "/catalogo";
  document.querySelectorAll(".menu a").forEach((a) => {
    a.classList.toggle("ativa", a.getAttribute("href") === location.hash || (a.getAttribute("href") === "#/catalogo" && location.hash === "#/catalogo"));
  });
}

// ---------- Menu lateral e busca do topo ----------

function abrirMenu() {
  document.body.classList.add("menu-aberto");
  document.getElementById("btn-menu").setAttribute("aria-expanded", "true");
}
function fecharMenu() {
  document.body.classList.remove("menu-aberto");
  document.getElementById("btn-menu").setAttribute("aria-expanded", "false");
}

document.getElementById("btn-menu").addEventListener("click", () => {
  document.body.classList.contains("menu-aberto") ? fecharMenu() : abrirMenu();
});
document.getElementById("fundo-menu").addEventListener("click", fecharMenu);
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  fecharMenu();
  document.body.classList.remove("busca-aberta");
});

document.getElementById("abrir-busca").addEventListener("click", () => {
  document.body.classList.add("busca-aberta");
  document.querySelector("#busca-topo input").focus();
});
document.getElementById("fechar-busca").addEventListener("click", () => document.body.classList.remove("busca-aberta"));
document.getElementById("busca-topo").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = e.target.q.value.trim();
  e.target.q.value = "";
  document.body.classList.remove("busca-aberta");
  ir(linkCatalogo({ q }));
});

// ---------- Ações (cliques) ----------

document.addEventListener("click", async (e) => {
  const alvo = e.target.closest("[data-acao]");
  if (!alvo) return;
  const acao = alvo.dataset.acao;

  try {
    switch (acao) {
      case "adicionar": {
        Loja.adicionarAoCarrinho(alvo.dataset.id);
        aviso(`${Loja.itemPorId(alvo.dataset.id).produto.titulo} foi para o carrinho.`);
        renderizar();
        break;
      }
      case "comprar": {
        Loja.adicionarAoCarrinho(alvo.dataset.id);
        ir("#/carrinho");
        break;
      }
      case "remover":
        Loja.removerDoCarrinho(alvo.dataset.id);
        renderizar();
        break;
      case "remover-cupom":
        Loja.removerCupom();
        renderizar();
        break;
      case "ir-checkout":
        ir("#/checkout");
        break;
      case "confirmar-pedido": {
        const pedido = Loja.criarPedido();
        ir(`#/pagamento/${pedido.id}`);
        break;
      }
      case "cancelar-pedido":
        if (!confirm("Cancelar o pedido? Os jogos voltam para o carrinho.")) return;
        Loja.cancelarPedido(alvo.dataset.id);
        aviso("Pedido cancelado. Os jogos voltaram para o carrinho.");
        ir("#/carrinho");
        break;
      case "sair":
        Loja.sair();
        aviso("Você saiu da conta.");
        ir("#/");
        break;
      case "demo": {
        await Loja.entrarComDemo();
        const voltar = document.getElementById("form-entrar")?.dataset.voltar;
        aviso("Você entrou com a conta de demonstração.");
        ir(voltar || "#/conta");
        break;
      }
      case "mostrar-senha": {
        const input = alvo.parentElement.querySelector("input");
        const mostrar = input.type === "password";
        input.type = mostrar ? "text" : "password";
        alvo.innerHTML = icone(mostrar ? "eye-off" : "eye", 18);
        alvo.setAttribute("aria-label", mostrar ? "Esconder senha" : "Mostrar senha");
        break;
      }
      case "revelar": {
        if (!confirm("Revelar a chave? Depois de revelada, ela não pode mais ser reembolsada.")) return;
        Loja.revelarChave(alvo.dataset.id);
        renderizar();
        break;
      }
      case "copiar": {
        await navigator.clipboard.writeText(alvo.dataset.chave);
        const ok = alvo.parentElement.querySelector(".copiado");
        ok.hidden = false;
        setTimeout(() => (ok.hidden = true), 2500);
        break;
      }
      case "reembolsar": {
        if (!confirm("Pedir o reembolso deste jogo? A chave sai do seu cofre.")) return;
        const valor = Loja.reembolsar(alvo.dataset.pedido, alvo.dataset.item);
        aviso(`Reembolso aprovado: ${preco(valor)} devolvidos.`);
        renderizar();
        break;
      }
      case "resetar":
        if (!confirm("Apagar contas, pedidos e chaves desta demonstração?")) return;
        Loja.resetar();
        aviso("Os dados da demonstração foram apagados.");
        ir("#/");
        break;
      case "filtros":
        alvo.closest(".filtros").classList.toggle("aberto");
        break;
      case "midia": {
        const midias = document.querySelectorAll(".miniatura");
        midias.forEach((m) => m.classList.toggle("ativa", m === alvo));
        const slug = location.hash.match(/jogo\/([\w-]+)/)[1];
        const produto = Loja.produtoPorSlug(slug);
        const lista = [...(produto.trailer ? [{ tipo: "video", id: produto.trailer }] : []), ...produto.galeria.map((src) => ({ tipo: "imagem", src }))];
        document.getElementById("palco").innerHTML = midiaPalco(lista[Number(alvo.dataset.indice)], produto);
        break;
      }
      case "trailer":
        alvo.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${alvo.dataset.id}?autoplay=1" title="Trailer" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
        break;
    }
  } catch (erro) {
    aviso(erro.message, "erro");
    renderizar();
  }
});

// ---------- Formulários ----------

function prepararFormularios() {
  // Máscaras de CPF, cartão e validade enquanto a pessoa digita.
  document.querySelectorAll("[data-mascara]").forEach((input) => {
    const mascara = { cpf: "mascaraCpf", cartao: "mascaraCartao", validade: "mascaraValidade" }[input.dataset.mascara];
    input.addEventListener("input", () => (input.value = Validacao[mascara](input.value)));
  });
  document.querySelectorAll('input[name="cvv"]').forEach((input) => {
    input.addEventListener("input", () => (input.value = Validacao.apenasDigitos(input.value).slice(0, 4)));
  });

  const ordem = document.getElementById("ordem");
  if (ordem) {
    ordem.addEventListener("change", () => {
      const params = new URLSearchParams(location.hash.split("?")[1] || "");
      params.set("ordem", ordem.value);
      params.delete("pagina");
      ir("#/catalogo?" + params.toString());
    });
  }

  const pagamento = document.getElementById("form-pagamento");
  if (pagamento) {
    const trocar = () => {
      const metodo = pagamento.metodo.value;
      pagamento.querySelectorAll("[data-metodo]").forEach((el) => (el.hidden = el.dataset.metodo !== metodo));
      const pedido = Loja.pedidoPorId(location.hash.split("/")[2]);
      document.getElementById("btn-pagar").textContent = metodo === "cartao" && pedido ? `Pagar ${preco(pedido.total)}` : "Simular pagamento";
    };
    pagamento.querySelectorAll('input[name="metodo"]').forEach((r) => r.addEventListener("change", trocar));
    trocar();
  }
}

function mostrarErro(id, mensagem) {
  const el = document.getElementById(id);
  if (el) el.textContent = mensagem;
}

document.addEventListener("submit", async (e) => {
  const form = e.target;
  if (!form.id || form.id === "busca-topo") return;
  e.preventDefault();
  const dados = Object.fromEntries(new FormData(form));

  try {
    switch (form.id) {
      case "form-filtros": {
        ir(linkCatalogo({ ...dados, ordem: new URLSearchParams(location.hash.split("?")[1] || "").get("ordem") || "" }));
        break;
      }
      case "form-cupom": {
        if (!dados.codigo.trim()) return;
        const cupom = Loja.aplicarCupom(dados.codigo);
        aviso(`Cupom ${cupom.codigo} aplicado.`);
        renderizar();
        break;
      }
      case "form-entrar": {
        if (!Validacao.emailValido(dados.email) || !dados.senha) return mostrarErro("erro-form", "Preencha o e-mail e a senha.");
        await Loja.entrar(dados.email, dados.senha);
        aviso("Bem-vindo de volta!");
        ir(form.dataset.voltar || "#/conta");
        break;
      }
      case "form-cadastro": {
        if (!dados.nome.trim() || !dados.sobrenome.trim()) return mostrarErro("erro-form", "Preencha o nome e o sobrenome.");
        if (!Validacao.emailValido(dados.email)) return mostrarErro("erro-form", "Digite um e-mail válido.");
        if (dados.senha.length < 8) return mostrarErro("erro-form", "A senha precisa ter pelo menos 8 caracteres.");
        if (dados.senha !== dados.confirmacao) return mostrarErro("erro-form", "As senhas não conferem.");
        if (!dados.termos) return mostrarErro("erro-form", "Aceite os Termos de Serviço para continuar.");
        await Loja.cadastrar(dados);
        aviso("Conta criada!");
        ir(form.dataset.voltar || "#/conta");
        break;
      }
      case "form-esqueci": {
        if (!Validacao.emailValido(dados.email)) return mostrarErro("erro-form", "Digite um e-mail válido.");
        form.outerHTML = `<div class="alerta">${icone("mail", 18)}<span>Se existir uma conta com esse e-mail, enviamos um link para criar uma nova senha. (Na demonstração, nenhum e-mail é enviado.)</span></div>`;
        break;
      }
      case "form-dados": {
        if (!dados.nome.trim() || !dados.sobrenome.trim()) return aviso("Preencha o nome e o sobrenome.", "erro");
        Loja.atualizarNome(dados.nome, dados.sobrenome);
        aviso("Dados salvos.");
        renderizar();
        break;
      }
      case "form-senha": {
        if (dados.nova.length < 8) return mostrarErro("erro-senha", "A nova senha precisa ter pelo menos 8 caracteres.");
        await Loja.trocarSenha(dados.atual, dados.nova);
        aviso("Senha alterada.");
        form.reset();
        mostrarErro("erro-senha", "");
        break;
      }
      case "form-pagamento": {
        const erro = validarPagamento(dados);
        if (erro) return mostrarErro("erro-pagamento", erro);
        const botao = document.getElementById("btn-pagar");
        botao.disabled = true;
        botao.textContent = "Processando...";
        await new Promise((r) => setTimeout(r, 900));
        const id = location.hash.split("/")[2];
        Loja.pagarPedido(id, dados.metodo);
        ir(`#/sucesso/${id}`);
        break;
      }
      case "form-suporte": {
        if (!dados.nome.trim() || !Validacao.emailValido(dados.email) || !dados.assunto || dados.mensagem.trim().length < 10) {
          return mostrarErro("erro-form", "Preencha todos os campos. A mensagem precisa ter pelo menos 10 caracteres.");
        }
        const chamado = Loja.abrirChamado(dados);
        form.outerHTML = `<div class="caixa sucesso">${icone("circle-check", 48)}<h2>Mensagem enviada!</h2><p class="texto-apoio">Protocolo <b>${chamado.protocolo}</b>. Na demonstração, o chamado fica salvo só no seu navegador.</p></div>`;
        break;
      }
    }
  } catch (erro) {
    if (form.querySelector("#erro-form")) mostrarErro("erro-form", erro.message);
    else if (form.querySelector("#erro-senha")) mostrarErro("erro-senha", erro.message);
    else if (form.querySelector("#erro-pagamento")) mostrarErro("erro-pagamento", erro.message);
    else aviso(erro.message, "erro");
  }
});

function validarPagamento(d) {
  if (!Validacao.cpfValido(d.cpf)) return "Digite um CPF válido.";
  if (d.metodo === "cartao") {
    if (d.titular.trim().length < 3) return "Digite o nome impresso no cartão.";
    if (!Validacao.cartaoValido(d.cartao)) return "Número de cartão inválido.";
    if (!Validacao.validadeValida(d.validade)) return "Validade inválida ou vencida.";
    if (!/^\d{3,4}$/.test(d.cvv)) return "Digite o CVV.";
  }
  return null;
}

// ---------- Início ----------

window.addEventListener("hashchange", renderizar);
window.addEventListener("storage", renderizar); // outra aba mudou o carrinho ou a conta
document.getElementById("ano").textContent = new Date().getFullYear();
renderizar();
