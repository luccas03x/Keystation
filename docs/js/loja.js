/*
 * Regras da loja na versão web.
 *
 * No projeto original, estas regras ficam nos services de src/core/modules e gravam no
 * PostgreSQL. Aqui elas foram reescritas em JavaScript puro e guardam tudo no localStorage,
 * para a loja funcionar no GitHub Pages sem servidor. As regras são as mesmas:
 * estoque de chaves, cupons, reserva de 15 minutos, chave oculta e reembolso em até 7 dias.
 */

const Loja = (() => {
  const CHAVE_STORAGE = "keystation:v1";
  const MINUTOS_RESERVA = 15;
  const DIAS_REEMBOLSO = 7;
  const DIA_MS = 24 * 60 * 60 * 1000;
  const VISITANTE = "visitante";

  // ---------- Utilitários ----------

  const centavos = (valor) => Math.round(valor * 100);

  /** Tira acentos e deixa em minúsculas, para a busca achar "acao" em "Ação". */
  function normalizar(texto) {
    return String(texto).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  }

  function gerarId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  async function hashSenha(senha) {
    const bytes = new TextEncoder().encode("keystation:" + senha);
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
  }

  // ---------- Estado salvo no navegador ----------

  /** Estoque inicial: as mesmas chaves que o seed cria (PREFIXO-00001-SUFIXO). */
  function estoqueInicial() {
    const estoque = {};
    for (const produto of PRODUTOS) {
      for (const versao of produto.versoes) {
        const plataforma = PLATAFORMAS.find((p) => p.slug === versao.plataforma);
        const codigos = [];
        for (let i = 1; i <= versao.chaves; i++) {
          codigos.push(`${produto.prefixo}-${String(i).padStart(5, "0")}-${plataforma.sufixo}`);
        }
        estoque[idVersao(produto.slug, versao.plataforma)] = codigos;
      }
    }
    return estoque;
  }

  function estadoVazio() {
    return {
      usuarios: [],
      sessao: null,
      carrinhos: {},
      pedidos: [],
      estoque: estoqueInicial(),
      chamados: [],
      proximoPedido: 1001,
    };
  }

  let estado = carregar();

  function carregar() {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE));
      if (salvo && salvo.estoque) return salvo;
    } catch {
      // localStorage bloqueado ou com dado inválido: começa do zero.
    }
    return estadoVazio();
  }

  function salvar() {
    try {
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estado));
    } catch {
      // Sem localStorage (aba anônima em alguns navegadores): a loja funciona até recarregar.
    }
  }

  function resetar() {
    estado = estadoVazio();
    salvar();
  }

  // ---------- Catálogo ----------

  function idVersao(slug, plataforma) {
    return `${slug}:${plataforma}`;
  }

  function produtoPorSlug(slug) {
    return PRODUTOS.find((p) => p.slug === slug) || null;
  }

  /** Junta o produto com uma das versões dele e calcula preço final e estoque. */
  function montarItem(produto, versao) {
    const id = idVersao(produto.slug, versao.plataforma);
    const preco = centavos(versao.preco);
    const precoFinal = versao.desconto ? Math.round((preco * (100 - versao.desconto)) / 100) : preco;
    const vendidas = estado.pedidos
      .filter((p) => p.status === "PAGO")
      .flatMap((p) => p.itens)
      .filter((i) => i.versaoId === id && i.status === "ENTREGUE").length;
    return {
      id,
      produto,
      plataforma: PLATAFORMAS.find((p) => p.slug === versao.plataforma),
      preco,
      precoFinal,
      desconto: versao.desconto,
      lancamento: versao.lancamento,
      estoque: (estado.estoque[id] || []).length,
      vendas: produto.vendas + vendidas,
    };
  }

  function todosOsItens() {
    return PRODUTOS.flatMap((produto) => produto.versoes.map((versao) => montarItem(produto, versao)));
  }

  function itemPorId(id) {
    return todosOsItens().find((item) => item.id === id) || null;
  }

  /**
   * Busca do catálogo, com os mesmos filtros da loja original:
   * texto, gênero, plataforma, desenvolvedora, faixa de preço, só ofertas e ordenação.
   */
  function buscar({ q = "", genero = "", plataforma = "", dev = "", min = "", max = "", ofertas = false, ordem = "relevancia" } = {}) {
    const termo = normalizar(q);
    let itens = todosOsItens().filter((item) => {
      if (termo) {
        const alvo = normalizar(`${item.produto.titulo} ${item.produto.desenvolvedora} ${item.produto.publicadora}`);
        if (!termo.split(/\s+/).every((parte) => alvo.includes(parte))) return false;
      }
      if (genero && !item.produto.generos.includes(genero)) return false;
      if (plataforma && item.plataforma.slug !== plataforma) return false;
      if (dev && item.produto.desenvolvedora !== dev) return false;
      if (min !== "" && item.precoFinal < centavos(Number(min))) return false;
      if (max !== "" && item.precoFinal > centavos(Number(max))) return false;
      if (ofertas && !item.desconto) return false;
      return true;
    });

    const ordenacoes = {
      relevancia: (a, b) => (b.estoque > 0) - (a.estoque > 0) || b.vendas - a.vendas,
      "menor-preco": (a, b) => a.precoFinal - b.precoFinal,
      "maior-preco": (a, b) => b.precoFinal - a.precoFinal,
      lancamentos: (a, b) => b.lancamento.localeCompare(a.lancamento),
      desconto: (a, b) => (b.desconto || 0) - (a.desconto || 0),
    };
    itens.sort(ordenacoes[ordem] || ordenacoes.relevancia);
    return itens;
  }

  function vitrine(tamanho = 4) {
    const disponiveis = todosOsItens().filter((i) => i.estoque > 0);
    return {
      ofertas: disponiveis.filter((i) => i.desconto).sort((a, b) => b.desconto - a.desconto).slice(0, tamanho),
      lancamentos: [...disponiveis].sort((a, b) => b.lancamento.localeCompare(a.lancamento)).slice(0, tamanho),
      maisVendidos: [...disponiveis].sort((a, b) => b.vendas - a.vendas).slice(0, tamanho),
    };
  }

  /** Jogo base, DLCs e edições do mesmo jogo, para a seção "Outras edições e DLCs". */
  function familia(produto) {
    const raiz = produto.base || produto.slug;
    return PRODUTOS.filter((p) => p.slug !== produto.slug && (p.slug === raiz || p.base === raiz));
  }

  function desenvolvedoras() {
    return [...new Set(PRODUTOS.map((p) => p.desenvolvedora))].sort((a, b) => a.localeCompare(b));
  }

  // ---------- Conta ----------

  function usuarioAtual() {
    return estado.usuarios.find((u) => u.id === estado.sessao) || null;
  }

  async function cadastrar({ nome, sobrenome, email, senha }) {
    email = normalizar(email);
    if (estado.usuarios.some((u) => u.email === email)) {
      throw new Error("Já existe uma conta com este e-mail.");
    }
    const usuario = {
      id: gerarId(),
      nome: nome.trim(),
      sobrenome: sobrenome.trim(),
      email,
      senha: await hashSenha(senha),
      criadoEm: new Date().toISOString(),
    };
    estado.usuarios.push(usuario);
    iniciarSessao(usuario.id);
    return usuario;
  }

  async function entrar(email, senha) {
    const usuario = estado.usuarios.find((u) => u.email === normalizar(email));
    if (!usuario || usuario.senha !== (await hashSenha(senha))) {
      throw new Error("E-mail ou senha incorretos.");
    }
    iniciarSessao(usuario.id);
    return usuario;
  }

  /** Conta pronta para quem só quer testar a loja sem se cadastrar. */
  async function entrarComDemo() {
    const email = "demo@keystation.com";
    const existente = estado.usuarios.find((u) => u.email === email);
    if (existente) {
      iniciarSessao(existente.id);
      return existente;
    }
    return cadastrar({ nome: "Visitante", sobrenome: "Demo", email, senha: "demo12345" });
  }

  /** Ao entrar, os jogos que o visitante colocou no carrinho passam para a conta. */
  function iniciarSessao(id) {
    estado.sessao = id;
    const doVisitante = estado.carrinhos[VISITANTE];
    if (doVisitante && doVisitante.itens.length) {
      const carrinho = carrinhoBruto();
      for (const item of doVisitante.itens) {
        if (!carrinho.itens.includes(item)) carrinho.itens.push(item);
      }
      carrinho.cupom = carrinho.cupom || doVisitante.cupom;
      delete estado.carrinhos[VISITANTE];
    }
    salvar();
  }

  function sair() {
    estado.sessao = null;
    salvar();
  }

  function atualizarNome(nome, sobrenome) {
    const usuario = usuarioAtual();
    usuario.nome = nome.trim();
    usuario.sobrenome = sobrenome.trim();
    salvar();
  }

  async function trocarSenha(atual, nova) {
    const usuario = usuarioAtual();
    if (usuario.senha !== (await hashSenha(atual))) throw new Error("A senha atual está incorreta.");
    usuario.senha = await hashSenha(nova);
    salvar();
  }

  // ---------- Carrinho e cupom ----------

  function carrinhoBruto() {
    const dono = estado.sessao || VISITANTE;
    if (!estado.carrinhos[dono]) estado.carrinhos[dono] = { itens: [], cupom: null };
    return estado.carrinhos[dono];
  }

  function noCarrinho(id) {
    return carrinhoBruto().itens.includes(id);
  }

  function adicionarAoCarrinho(id) {
    const item = itemPorId(id);
    if (!item) throw new Error("Jogo não encontrado.");
    if (item.estoque === 0) throw new Error("Este jogo está esgotado nesta plataforma.");
    const carrinho = carrinhoBruto();
    // Cada chave é de uso único: o carrinho guarda no máximo uma de cada jogo e plataforma.
    if (!carrinho.itens.includes(id)) carrinho.itens.push(id);
    salvar();
  }

  function removerDoCarrinho(id) {
    const carrinho = carrinhoBruto();
    carrinho.itens = carrinho.itens.filter((i) => i !== id);
    salvar();
  }

  function calcularDescontoCupom(subtotal, cupom) {
    const bruto = cupom.tipo === "PERCENTUAL" ? Math.round((subtotal * cupom.valor) / 100) : centavos(cupom.valor);
    return Math.min(Math.max(bruto, 0), subtotal);
  }

  function validarCupom(codigo, subtotal) {
    const cupom = CUPONS.find((c) => c.codigo === String(codigo).trim().toUpperCase());
    if (!cupom) throw new Error("Cupom inválido ou expirado.");
    if (cupom.minimo && subtotal < centavos(cupom.minimo)) {
      throw new Error(`Este cupom vale para compras a partir de ${formatarPreco(centavos(cupom.minimo))}.`);
    }
    return cupom;
  }

  function aplicarCupom(codigo) {
    const { subtotal } = resumoCarrinho();
    const cupom = validarCupom(codigo, subtotal);
    carrinhoBruto().cupom = cupom.codigo;
    salvar();
    return cupom;
  }

  function removerCupom() {
    carrinhoBruto().cupom = null;
    salvar();
  }

  /** Itens com preço atual, subtotal, desconto do cupom e total. */
  function resumoCarrinho() {
    const carrinho = carrinhoBruto();
    const itens = carrinho.itens.map(itemPorId).filter(Boolean);
    const subtotal = itens.reduce((soma, i) => soma + i.precoFinal, 0);
    let cupom = null;
    let desconto = 0;
    let avisoCupom = null;
    if (carrinho.cupom) {
      try {
        cupom = validarCupom(carrinho.cupom, subtotal);
        desconto = calcularDescontoCupom(subtotal, cupom);
      } catch (erro) {
        // O carrinho mudou e o cupom deixou de valer: avisa em vez de sumir com ele.
        avisoCupom = erro.message;
      }
    }
    return { itens, subtotal, cupom, codigoCupom: carrinho.cupom, avisoCupom, desconto, total: subtotal - desconto };
  }

  // ---------- Pedidos ----------

  function pedidosDoUsuario() {
    expirarPedidos();
    return estado.pedidos
      .filter((p) => p.usuarioId === estado.sessao)
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  }

  function pedidoPorId(id) {
    expirarPedidos();
    return estado.pedidos.find((p) => p.id === id && p.usuarioId === estado.sessao) || null;
  }

  /**
   * Fecha o carrinho num pedido PENDENTE. As chaves ficam reservadas por 15 minutos:
   * nesse tempo ninguém mais compra a mesma chave. Se o pagamento não vier, elas voltam.
   */
  function criarPedido() {
    expirarPedidos();
    const resumo = resumoCarrinho();
    if (!resumo.itens.length) throw new Error("Seu carrinho está vazio.");
    if (resumo.avisoCupom) throw new Error(resumo.avisoCupom);
    const esgotados = resumo.itens.filter((i) => i.estoque === 0);
    if (esgotados.length) {
      throw new Error(`Esgotou enquanto estava no carrinho: ${esgotados.map((i) => i.produto.titulo).join(", ")}.`);
    }

    const pedido = {
      id: gerarId(),
      numero: `KS-${estado.proximoPedido++}`,
      usuarioId: estado.sessao,
      criadoEm: new Date().toISOString(),
      status: "PENDENTE",
      pagoEm: null,
      metodo: null,
      cupom: resumo.cupom ? resumo.cupom.codigo : null,
      subtotal: resumo.subtotal,
      desconto: resumo.desconto,
      total: resumo.total,
      itens: resumo.itens.map((item) => ({
        id: gerarId(),
        versaoId: item.id,
        slug: item.produto.slug,
        titulo: item.produto.titulo,
        capa: item.produto.capa,
        plataforma: item.plataforma.nome,
        preco: item.precoFinal,
        status: "PENDENTE",
        chave: estado.estoque[item.id].shift(),
        chaveRevelada: false,
        reembolso: null,
      })),
    };
    estado.pedidos.push(pedido);
    estado.carrinhos[estado.sessao] = { itens: [], cupom: null };
    salvar();
    return pedido;
  }

  function prazoPagamento(pedido) {
    return new Date(new Date(pedido.criadoEm).getTime() + MINUTOS_RESERVA * 60 * 1000);
  }

  /** Devolve as chaves ao estoque e os jogos ao carrinho. */
  function liberarPedido(pedido) {
    const carrinho = estado.carrinhos[pedido.usuarioId] || { itens: [], cupom: null };
    for (const item of pedido.itens) {
      if (item.status !== "PENDENTE") continue;
      estado.estoque[item.versaoId].unshift(item.chave);
      item.chave = null;
      item.status = "CANCELADO";
      if (!carrinho.itens.includes(item.versaoId)) carrinho.itens.push(item.versaoId);
    }
    if (pedido.cupom && !carrinho.cupom) carrinho.cupom = pedido.cupom;
    estado.carrinhos[pedido.usuarioId] = carrinho;
  }

  function expirarPedidos(agora = new Date()) {
    let mudou = false;
    for (const pedido of estado.pedidos) {
      if (pedido.status === "PENDENTE" && agora > prazoPagamento(pedido)) {
        pedido.status = "CANCELADO";
        liberarPedido(pedido);
        mudou = true;
      }
    }
    if (mudou) salvar();
  }

  function cancelarPedido(id) {
    const pedido = pedidoPorId(id);
    if (!pedido || pedido.status !== "PENDENTE") throw new Error("Este pedido não pode mais ser cancelado.");
    pedido.status = "CANCELADO";
    liberarPedido(pedido);
    salvar();
  }

  /** Pagamento simulado: aprova na hora e entrega as chaves no cofre, ainda ocultas. */
  function pagarPedido(id, metodo) {
    const pedido = pedidoPorId(id);
    if (!pedido) throw new Error("Pedido não encontrado.");
    if (pedido.status === "CANCELADO") throw new Error("O prazo de 15 minutos acabou e o pedido foi cancelado. Os jogos voltaram para o carrinho.");
    if (pedido.status === "PAGO") return pedido;
    pedido.status = "PAGO";
    pedido.metodo = metodo;
    pedido.pagoEm = new Date().toISOString();
    for (const item of pedido.itens) item.status = "ENTREGUE";
    salvar();
    return pedido;
  }

  // ---------- Cofre e reembolso ----------

  function chavesDoUsuario() {
    return pedidosDoUsuario()
      .filter((p) => p.status === "PAGO")
      .flatMap((pedido) => pedido.itens.filter((i) => i.status === "ENTREGUE").map((item) => ({ ...item, pedido })));
  }

  function revelarChave(itemId) {
    for (const pedido of pedidosDoUsuario()) {
      const item = pedido.itens.find((i) => i.id === itemId);
      if (item && item.status === "ENTREGUE") {
        item.chaveRevelada = true;
        salvar();
        return item.chave;
      }
    }
    throw new Error("Chave não encontrada.");
  }

  function prazoReembolso(pedido) {
    return new Date(new Date(pedido.pagoEm).getTime() + DIAS_REEMBOLSO * DIA_MS);
  }

  /** Por que o item não pode ser reembolsado agora, ou null se pode. */
  function motivoSemReembolso(pedido, item, agora = new Date()) {
    if (item.status === "REEMBOLSADO") return "Este jogo já foi reembolsado.";
    if (pedido.status !== "PAGO") return "O pedido não foi pago.";
    if (item.status !== "ENTREGUE") return "A chave ainda não foi entregue.";
    if (item.chaveRevelada) return "A chave já foi revelada no cofre.";
    if (agora > prazoReembolso(pedido)) return "Passou o prazo de 7 dias.";
    return null;
  }

  /**
   * Devolve um jogo do pedido. O desconto do cupom é dividido entre os jogos, e o último
   * jogo leva o que sobrou do total, para a soma dos reembolsos bater com o valor pago.
   */
  function reembolsar(pedidoId, itemId) {
    const pedido = pedidoPorId(pedidoId);
    const item = pedido && pedido.itens.find((i) => i.id === itemId);
    if (!item) throw new Error("Item não encontrado.");
    const motivo = motivoSemReembolso(pedido, item);
    if (motivo) throw new Error(motivo);

    const entregues = pedido.itens.filter((i) => i.status === "ENTREGUE");
    const jaDevolvido = pedido.itens.reduce((soma, i) => soma + (i.reembolso ? i.reembolso.valor : 0), 0);
    const valor =
      entregues.length === 1 ? pedido.total - jaDevolvido : Math.round((item.preco * pedido.total) / pedido.subtotal);

    item.status = "REEMBOLSADO";
    item.reembolso = { valor, em: new Date().toISOString() };
    // A chave nunca foi vista, então volta para o estoque.
    estado.estoque[item.versaoId].unshift(item.chave);
    salvar();
    return valor;
  }

  // ---------- Suporte ----------

  function abrirChamado(dados) {
    const chamado = { id: gerarId(), protocolo: `SUP-${Date.now().toString().slice(-6)}`, criadoEm: new Date().toISOString(), ...dados };
    estado.chamados.push(chamado);
    salvar();
    return chamado;
  }

  // ---------- Formatação ----------

  const formatoPreco = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  function formatarPreco(valorEmCentavos) {
    return formatoPreco.format(valorEmCentavos / 100);
  }

  return {
    MINUTOS_RESERVA,
    DIAS_REEMBOLSO,
    normalizar,
    resetar,
    produtoPorSlug,
    itemPorId,
    montarItem,
    buscar,
    vitrine,
    familia,
    desenvolvedoras,
    usuarioAtual,
    cadastrar,
    entrar,
    entrarComDemo,
    sair,
    atualizarNome,
    trocarSenha,
    noCarrinho,
    adicionarAoCarrinho,
    removerDoCarrinho,
    aplicarCupom,
    removerCupom,
    resumoCarrinho,
    pedidosDoUsuario,
    pedidoPorId,
    criarPedido,
    prazoPagamento,
    cancelarPedido,
    pagarPedido,
    chavesDoUsuario,
    revelarChave,
    prazoReembolso,
    motivoSemReembolso,
    reembolsar,
    abrirChamado,
    formatarPreco,
  };
})();
