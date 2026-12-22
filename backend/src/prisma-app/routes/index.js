const express = require("express");
const { db } = require("../../prisma/db.ts");
const { BigNumber } = require("@prisma/orm-postgres/runtime");
const router = express.Router();
const tables = db.orm.public;

const number = (value) => (value == null ? value : Number(value.toString()));
const decimal = (value) => new BigNumber(String(value));
const personDto = ({ senha, ...person }) => person;
const productDto = (product) => ({
  id: product.id,
  nome: product.nome,
  preco: number(product.preco),
  quantidade: product.quantidade,
  descricao: product.descricao,
  setor: product.setor,
  imagem_url: product.imagemUrl,
});
const profileDto = (profile) =>
  profile && {
    id: profile.id,
    pessoa_id: profile.pessoaId,
    foto: profile.foto,
    bio: profile.bio,
    cargo: profile.cargo,
    instagram: profile.instagram,
    whatsapp: profile.whatsapp,
  };
const accessDto = (access) => ({
  id: access.id,
  quem_viu_id: access.quemViuId,
  quem_viu_nome: access.quemViuNome,
  perfil_id: access.perfilId,
  perfil_nome: access.perfilNome,
  criado_em: access.criadoEm,
});
const saleDto = (sale) => ({
  id: sale.id,
  produto_id: sale.produtoId,
  produto_nome: sale.produtoNome,
  quantidade: sale.quantidade,
  valor_total: number(sale.valorTotal),
  vendedor_id: sale.vendedorId,
  vendedor_nome: sale.vendedorNome,
  criado_em: sale.criadoEm,
});
const purchaseDto = (purchase) => ({
  id: purchase.id,
  produto_id: purchase.produtoId,
  produto_nome: purchase.produtoNome,
  fornecedor_id: purchase.fornecedorId,
  empresa: purchase.empresa,
  preco_atacado: number(purchase.precoAtacado),
  quantidade: purchase.quantidade,
  valor_total: number(purchase.valorTotal),
  status: purchase.status,
  solicitado_por: purchase.solicitadoPor,
  criado_em: purchase.criadoEm,
});
const idFrom = (value) => Number(value);
const isAdmin = (session) =>
  Boolean(session && (session.tipo === "admin" || session.setores.includes("admin")));
const isSupplyStaff = (session) =>
  Boolean(
    session &&
      (session.tipo === "admin" ||
        session.tipo === "fornecimentos" ||
        session.tipo === "coordenador" ||
        session.setores.includes("admin") ||
        session.setores.includes("fornecimentos") ||
        session.setores.includes("coordenador")),
  );

function validatePerson({ nome, email, telefone, idade, usuario, senha, setores }) {
  if (!nome || !nome.trim()) return "Nome é obrigatório";
  if (!email || !email.includes("@")) return "Email inválido, tem que ter @";
  if (telefone) {
    const digits = String(telefone).replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 11)
      return "Telefone tem que ter 10 ou 11 dígitos";
  }
  if (idade !== null && idade !== undefined && idade !== "") {
    const age = Number(idade);
    if (!Number.isFinite(age) || age < 0 || age > 120)
      return "Idade tem que ser entre 0 e 120";
  }
  const validSectors = ["admin", "compras", "fornecimentos", "vendas", "marketing", "coordenador", "cliente"];
  if (Array.isArray(setores)) {
    if (setores.length === 0) return "Marca pelo menos 1 setor";
    for (const sector of setores) {
      if (!validSectors.includes(sector)) return "Setor inválido: " + sector;
    }
  } else if (setores && !validSectors.includes(setores)) {
    return "Setor inválido";
  }
  if (usuario) {
    if (usuario.trim().length < 3) return "Usuário tem que ter no mínimo 3 letras";
    if (!/^[A-Za-z0-9._-]+$/.test(usuario.trim()))
      return "Usuário só pode ter letras, números, ponto, underline e traço";
  }
  if (senha && String(senha).length < 4)
    return "Senha tem que ter no mínimo 4 caracteres";
  return null;
}

async function profitSummary(client = tables) {
  const sales = await client.VendasRealizadas.include("produto").all();
  const supplierPrices = await client.ProdutoFornecedores.all();
  const lowestPrice = new Map();
  for (const link of supplierPrices) {
    const prior = lowestPrice.get(link.produtoId);
    if (prior === undefined || number(link.precoAtacado) < prior)
      lowestPrice.set(link.produtoId, number(link.precoAtacado));
  }
  return sales.reduce((sum, sale) => {
    if (!sale.produto) return sum;
    const basePrice = number(sale.produto.preco);
    return sum + (basePrice - (lowestPrice.get(sale.produtoId) ?? basePrice)) * sale.quantidade;
  }, 0);
}

router.get("/pessoas", async (_req, res) => {
  const people = await tables.Pessoas.orderBy((person) => person.id.asc()).all();
  res.json(people.map(personDto));
});

router.get("/produtos", async (req, res) => {
  const tipo = req.query.tipo;
  if (!["vendas", "admin", "coordenador", "cliente"].includes(tipo))
    return res.status(403).json({ erro: "So vendas, admin, coordenador e cliente podem ver produtos" });
  const products = await tables.Produtos.where({ setor: "vendas" })
    .orderBy((product) => product.id.asc())
    .all();
  res.json(products.map(productDto));
});

router.get("/prisma/produtos", async (_req, res) => {
  const products = await tables.Produtos.orderBy((product) => product.id.asc()).all();
  res.json(products.map(productDto));
});

router.get("/produtos/:id/fornecedores", async (req, res) => {
  if (!["compras", "admin"].includes(req.query.tipo))
    return res.status(403).json({ erro: "So compras e admin podem ver fornecedores" });
  const city = String(req.query.cidade || "Manaus").trim().toUpperCase();
  const state = String(req.query.estado || "AM").trim().toUpperCase();
  const links = await tables.ProdutoFornecedores.where({ produtoId: idFrom(req.params.id) })
    .include("fornecedor")
    .include("produto")
    .all();
  res.json(
    links
      .filter(
        ({ fornecedor }) =>
          fornecedor &&
          String(fornecedor.cidade || "").trim().toUpperCase() === city &&
          String(fornecedor.estado || "").trim().toUpperCase() === state,
      )
      .sort((a, b) => number(a.precoAtacado) - number(b.precoAtacado))
      .map(({ fornecedor, produto, precoAtacado, quantidadeMinima, prazoEntregaDias }) => ({
        fornecedor_id: fornecedor.id,
        empresa: fornecedor.nome,
        telefone: fornecedor.telefone,
        bairro: fornecedor.bairro,
        cidade: fornecedor.cidade,
        estado: fornecedor.estado,
        produto_imagem: produto?.imagemUrl,
        preco_atacado: number(precoAtacado),
        quantidade_minima: quantidadeMinima,
        valor_total: number(precoAtacado) * quantidadeMinima,
        prazo_entrega_dias: prazoEntregaDias,
      })),
  );
});

router.get("/compras/produtos", async (req, res) => {
  if (!["compras", "admin"].includes(req.query.tipo))
    return res.status(403).json({ erro: "So compras e admin podem ver" });
  const products = await tables.Produtos.orderBy((product) => product.id.asc()).all();
  res.json(products.map(productDto));
});

router.get("/compras/resumo", async (req, res) => {
  if (!["compras", "admin"].includes(req.query.tipo))
    return res.status(403).json({ erro: "So compras e admin podem ver" });
  const sales = await tables.VendasRealizadas.include("produto").all();
  const links = await tables.ProdutoFornecedores.all();
  const prices = new Map();
  for (const link of links) {
    const price = number(link.precoAtacado);
    if (!prices.has(link.produtoId) || price < prices.get(link.produtoId))
      prices.set(link.produtoId, price);
  }
  const summary = sales.reduce(
    (totals, sale) => {
      if (!sale.produto) return totals;
      const price = number(sale.produto.preco);
      const cost = prices.get(sale.produtoId) ?? price;
      totals.faturamento_total += (price - cost) * sale.quantidade;
      totals.valor_investimento += (price - cost) * sale.quantidade;
      totals.valor_bruto_vendido += number(sale.valorTotal);
      totals.custo_atacado += (prices.get(sale.produtoId) ?? 0) * sale.quantidade;
      return totals;
    },
    { faturamento_total: 0, valor_investimento: 0, valor_bruto_vendido: 0, custo_atacado: 0 },
  );
  res.json(summary);
});

router.post("/login", async (req, res) => {
  const { usuario, senha } = req.body;
  const staffLogin = await tables.Usuarios.where({ usuario, senha }).first();
  if (staffLogin) {
    const token = req.createSession(staffLogin.tipo, null, [staffLogin.tipo]);
    return res.json({ tipo: staffLogin.tipo, nome: staffLogin.usuario, token });
  }
  const person =
    (await tables.Pessoas.where({ usuario, senha }).first()) ||
    (await tables.Pessoas.where({
      email: String(usuario || "").trim().toLowerCase(),
      senha,
    }).first());
  if (!person) return res.status(401).json({ erro: "Usuário ou senha errados!" });
  const tipo = person.setor || "admin";
  const setores = person.setores?.filter(Boolean).length ? person.setores : [tipo];
  const token = req.createSession(tipo, person.id, setores);
  res.json({ tipo, setores, nome: person.nome, id: person.id, token });
});

router.post("/cadastro", async (req, res) => {
  const nome = String(req.body?.nome || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const senha = String(req.body?.senha || "");
  if (!nome) return res.status(400).json({ erro: "Nome é obrigatório" });
  if (nome.length > 100)
    return res.status(400).json({ erro: "Nome deve ter no máximo 100 caracteres" });
  if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ erro: "Informe um e-mail válido" });
  if (senha.length < 4 || senha.length > 100)
    return res.status(400).json({ erro: "Senha deve ter entre 4 e 100 caracteres" });
  if (await tables.Pessoas.where({ email }).first())
    return res.status(409).json({ erro: "Este e-mail já está cadastrado" });

  const person = await tables.Pessoas.create({
    nome,
    email,
    setor: "cliente",
    setores: ["cliente"],
    usuario: null,
    senha,
  });
  res.status(201).json(personDto(person));
});

router.post("/logout", (req, res) => {
  req.removeSession();
  res.json({ ok: true });
});

router.get("/perfil/:pessoa_id", async (req, res) => {
  const profile = await tables.PerfilUsuario.where({ pessoaId: idFrom(req.params.pessoa_id) }).first();
  res.json(profileDto(profile));
});

router.post("/perfil", async (req, res) => {
  if (req.body.tipo !== "admin")
    return res.status(403).json({ erro: "Só o admin pode editar perfil." });
  const pessoaId = idFrom(req.body.pessoa_id);
  if (!pessoaId) return res.status(400).json({ erro: "Falta pessoa_id" });
  const profileData = {
    foto: req.body.foto || "/desenho.webp",
    bio: req.body.bio || "",
    cargo: req.body.cargo || "",
    instagram: req.body.instagram || "",
    whatsapp: req.body.whatsapp || "",
  };
  const existing = await tables.PerfilUsuario.where({ pessoaId }).first();
  const profile = existing
    ? await tables.PerfilUsuario.where({ id: existing.id }).updateFirst(profileData)
    : await tables.PerfilUsuario.create({ pessoaId, ...profileData });
  res.json(profileDto(profile));
});

router.get("/acessos-perfil", async (_req, res) => {
  const accesses = await tables.AcessosPerfil.orderBy((access) => access.id.desc())
    .limit(50)
    .all();
  res.json(accesses.map(accessDto));
});

router.get("/meta-vendas", async (_req, res) => {
  const [goal, totals] = await Promise.all([
    tables.MetaVendas.first({ id: 1 }),
    tables.VendasRealizadas.aggregate((aggregate) => ({ total: aggregate.sum("valorTotal") })),
  ]);
  res.json({ meta: number(goal?.valor) || 10000, vendido: number(totals.total) || 0 });
});

router.put("/meta-vendas", async (req, res) => {
  if (req.body.tipo !== "admin")
    return res.status(403).json({ erro: "Só admin muda a meta!" });
  await tables.MetaVendas.where({ id: 1 }).updateFirst({
    valor: decimal(req.body.valor),
    atualizadoEm: new Date(),
  });
  res.json({ ok: true });
});

router.post("/vendas", async (req, res) => {
  const { produto_id, quantidade, vendedor_id, vendedor_nome, tipo } = req.body;
  if (tipo !== "admin")
    return res.status(403).json({ erro: "Só admin registra venda!" });
  if (!vendedor_id) return res.status(400).json({ erro: "Escolhe quem vendeu!" });
  const qty = Number(quantidade);
  if (!Number.isSafeInteger(qty) || qty <= 0)
    return res.status(400).json({ erro: "Quantidade inválida" });
  const result = await db.transaction(async (tx) => {
    const productId = idFrom(produto_id);
    const product = await tx.orm.public.Produtos.where({ id: productId }).forUpdate().first();
    if (!product) return { status: 404, body: { erro: "Produto não achado!" } };
    if (Number(product.quantidade) < qty)
      return { status: 400, body: { erro: "Estoque insuficiente!" } };
    const total = number(product.preco) * qty;
    await tx.orm.public.Produtos.where({ id: productId }).updateFirst({
      quantidade: Number(product.quantidade) - qty,
    });
    await tx.orm.public.VendasRealizadas.create({
      produtoId: productId,
      produtoNome: product.nome,
      quantidade: qty,
      valorTotal: decimal(total.toFixed(2)),
      vendedorId: idFrom(vendedor_id),
      vendedorNome: vendedor_nome || null,
    });
    return { status: 200, body: { ok: true, valorTotal: total } };
  });
  res.status(result.status).json(result.body);
});

router.get("/vendas", async (_req, res) => {
  const sales = await tables.VendasRealizadas.orderBy((sale) => sale.criadoEm.desc())
    .limit(20)
    .all();
  res.json(sales.map(saleDto));
});

router.post("/pedidos", async (req, res) => {
  const session = req.session;
  const pessoaId = Number(req.body?.pessoa_id);
  const items = req.body?.itens;
  if (!Number.isSafeInteger(pessoaId) || pessoaId <= 0)
    return res.status(400).json({ erro: "Cliente inválido" });
  if (!session || session.id !== pessoaId || (session.tipo !== "cliente" && !session.setores.includes("cliente")))
    return res.status(403).json({ erro: "Somente clientes podem fazer pedidos" });
  if (!Array.isArray(items) || items.length === 0)
    return res.status(400).json({ erro: "O carrinho está vazio" });

  const quantities = new Map();
  for (const item of items) {
    const productId = Number(item?.produto_id);
    const qty = Number(item?.quantidade);
    if (!Number.isSafeInteger(productId) || productId <= 0 || !Number.isSafeInteger(qty) || qty <= 0)
      return res.status(400).json({ erro: "Produto ou quantidade inválida" });
    const totalQty = (quantities.get(productId) || 0) + qty;
    if (!Number.isSafeInteger(totalQty))
      return res.status(400).json({ erro: "Quantidade inválida" });
    quantities.set(productId, totalQty);
  }

  const result = await db.transaction(async (tx) => {
    const person = await tx.orm.public.Pessoas.first({ id: pessoaId });
    if (!person || (person.setor !== "cliente" && !person.setores?.includes("cliente")))
      return { status: 403, body: { erro: "A conta não pertence ao setor Cliente" } };
    const lines = [];
    let totalCents = 0;
    for (const [productId, qty] of [...quantities.entries()].sort((a, b) => a[0] - b[0])) {
      const product = await tx.orm.public.Produtos.where({ id: productId, setor: "vendas" })
        .forUpdate()
        .first();
      if (!product)
        return { status: 404, body: { erro: "Um produto não foi encontrado" } };
      if (Number(product.quantidade) < qty)
        return {
          status: 409,
          body: { erro: `Estoque insuficiente para ${product.nome}. Atualize o catálogo e tente novamente.` },
        };
      const priceCents = Math.round(number(product.preco) * 100);
      const subtotalCents = priceCents * qty;
      if (!Number.isSafeInteger(priceCents) || priceCents < 0 ||
          !Number.isSafeInteger(subtotalCents) || totalCents + subtotalCents > 9999999999)
        return { status: 400, body: { erro: "O valor do pedido é inválido" } };
      totalCents += subtotalCents;
      lines.push({ product, qty, subtotal: (subtotalCents / 100).toFixed(2) });
    }
    for (const { product, qty } of lines) {
      await tx.orm.public.Produtos.where({ id: product.id }).updateFirst({
        quantidade: Number(product.quantidade) - qty,
      });
    }
    const order = await tx.orm.public.Pedidos.create({
      pessoaId,
      clienteNome: person.nome,
      valorTotal: decimal((totalCents / 100).toFixed(2)),
      status: "pedido_finalizado",
    });
    for (const { product, qty, subtotal } of lines) {
      await tx.orm.public.PedidoItens.create({
        pedidoId: order.id,
        produtoId: product.id,
        produtoNome: product.nome,
        quantidade: qty,
        precoUnitario: product.preco,
        subtotal: decimal(subtotal),
      });
    }
    return { status: 201, body: { id: order.id, valor_total: (totalCents / 100).toFixed(2) } };
  });
  res.status(result.status).json(result.body);
});

router.get("/pedidos", async (req, res) => {
  if (!isSupplyStaff(req.session))
    return res.status(403).json({ erro: "Somente admin, fornecimentos e coordenador podem ver os pedidos" });
  const orders = await tables.Pedidos.include("pedidoItens", (items) =>
    items.orderBy((item) => item.id.asc()),
  )
    .orderBy([(order) => order.criadoEm.desc(), (order) => order.id.desc()])
    .all();
  res.json(
    orders.map((order) => ({
      id: order.id,
      cliente_nome: order.clienteNome,
      valor_total: number(order.valorTotal),
      status: order.status,
      criado_em: order.criadoEm,
      itens: order.pedidoItens.map((item) => ({
        produto_nome: item.produtoNome,
        quantidade: item.quantidade,
        preco_unitario: number(item.precoUnitario),
        subtotal: number(item.subtotal),
      })),
    })),
  );
});

router.put("/pedidos/:id/status", async (req, res) => {
  if (!isSupplyStaff(req.session))
    return res.status(403).json({ erro: "Somente admin, fornecimentos e coordenador podem atualizar os pedidos" });
  const id = idFrom(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0)
    return res.status(400).json({ erro: "Pedido inválido" });
  const status = req.body?.status;
  const validStatuses = [
    "pedido_finalizado",
    "em_andamento",
    "pedido_enviado",
    "pedido_separado",
    "pedido_cancelado",
  ];
  if (!validStatuses.includes(status))
    return res.status(400).json({ erro: "Situação do pedido inválida" });
  const order = await tables.Pedidos.where({ id }).updateFirst({ status });
  if (!order) return res.status(404).json({ erro: "Pedido não encontrado" });
  res.json({ id: order.id, status: order.status });
});

router.post("/leads", async (req, res) => {
  const { nome, whatsapp, precisa } = req.body;
  if (!nome || !nome.trim()) return res.status(400).json({ erro: "Nome é obrigatório" });
  const digits = (whatsapp || "").replace(/\D/g, "");
  if (digits.length < 10)
    return res.status(400).json({ erro: "WhatsApp com DDD é obrigatório" });
  const lead = await tables.Leads.create({
    nome: nome.trim(),
    whatsapp,
    precisa: precisa || "Quero mais clientes no insta",
  });
  res.json(lead);
});

router.get("/leads", async (_req, res) => {
  res.json(await tables.Leads.orderBy((lead) => lead.id.desc()).all());
});

router.delete("/leads/:id", async (req, res) => {
  await tables.Leads.where({ id: idFrom(req.params.id) }).deleteFirst();
  res.json({ ok: true });
});

router.get("/pessoas/:id", async (req, res) => {
  const person = await tables.Pessoas.first({ id: idFrom(req.params.id) });
  if (!person) return res.status(404).json({ erro: "Pessoa não encontrada" });
  res.json(personDto(person));
});

router.post("/pessoas", async (req, res) => {
  if (!isAdmin(req.session))
    return res.status(403).json({ erro: "Somente o admin pode cadastrar pessoas" });
  const { nome, email, telefone, idade, setor, setores, usuario, senha } = req.body;
  const selectedSectors = Array.isArray(setores) && setores.length ? setores : setor ? [setor] : ["admin"];
  const error = validatePerson({ nome, email, telefone, idade, usuario, senha, setores: selectedSectors });
  if (error) return res.status(400).json({ erro: error });
  const person = await tables.Pessoas.create({
    nome: nome.trim(),
    email: email.trim(),
    telefone: telefone || null,
    idade: idade === "" ? null : idade == null ? null : Number(idade),
    setor: selectedSectors[0],
    setores: selectedSectors,
    usuario: usuario ? usuario.trim() : null,
    senha: senha || null,
  });
  res.json(personDto(person));
});

router.put("/pessoas/:id", async (req, res) => {
  if (!isAdmin(req.session))
    return res.status(403).json({ erro: "Somente o admin pode editar pessoas" });
  const id = idFrom(req.params.id);
  const { nome, email, telefone, idade, setor, setores, usuario, senha } = req.body;
  const selectedSectors = Array.isArray(setores) && setores.length ? setores : setor ? [setor] : ["admin"];
  const error = validatePerson({ nome, email, telefone, idade, usuario, senha, setores: selectedSectors });
  if (error) return res.status(400).json({ erro: error });
  const current = await tables.Pessoas.first({ id });
  if (!current) return res.status(404).json({ erro: "Pessoa não encontrada" });
  const person = await tables.Pessoas.where({ id }).updateFirst({
    nome: nome.trim(),
    email: email.trim(),
    telefone: telefone || null,
    idade: idade === "" ? null : idade == null ? null : Number(idade),
    setor: selectedSectors[0],
    setores: selectedSectors,
    usuario: usuario ? usuario.trim() : null,
    senha: senha ? senha : current.senha,
  });
  res.json(personDto(person));
});

router.delete("/pessoas/:id", async (req, res) => {
  if (!isAdmin(req.session))
    return res.status(403).json({ erro: "Somente o admin pode excluir pessoas" });
  const person = await tables.Pessoas.where({ id: idFrom(req.params.id) }).deleteFirst();
  if (!person) return res.status(404).json({ erro: "Pessoa não encontrada" });
  res.json({ ok: true });
});

router.post("/produtos", async (req, res) => {
  const { nome, preco, quantidade, descricao, setor, imagem_url } = req.body;
  if (!nome || !nome.trim())
    return res.status(400).json({ erro: "Nome do produto é obrigatório" });
  const product = await tables.Produtos.create({
    nome: nome.trim(),
    preco: decimal(preco || 0),
    quantidade: quantidade || 0,
    descricao: descricao || "",
    setor: setor || "vendas",
    ...(imagem_url ? { imagemUrl: imagem_url } : {}),
  });
  res.json(productDto(product));
});

router.delete("/produtos/:id", async (req, res) => {
  if (req.query.tipo !== "admin")
    return res.status(403).json({ erro: "Só o admin pode excluir produtos!" });
  const product = await tables.Produtos.where({ id: idFrom(req.params.id) }).deleteFirst();
  if (!product) return res.status(404).json({ erro: "Produto não encontrado" });
  res.json({ ok: true });
});

router.put("/produtos/:id", async (req, res) => {
  if (req.query.tipo !== "admin")
    return res.status(403).json({ erro: "Só o admin pode editar produtos!" });
  const { nome, preco, quantidade, descricao, imagem_url } = req.body;
  const product = await tables.Produtos.where({ id: idFrom(req.params.id) }).updateFirst({
    nome,
    preco: decimal(preco),
    quantidade,
    descricao: descricao || "",
    ...(imagem_url ? { imagemUrl: imagem_url } : {}),
  });
  if (!product) return res.status(404).json({ erro: "Produto não encontrado" });
  res.json(productDto(product));
});

router.post("/compras/solicitar", async (req, res) => {
  const { produto_id, fornecedor_id, quantidade, solicitado_por } = req.body;
  if (!produto_id || !fornecedor_id || !quantidade)
    return res.status(400).json({ erro: "Falta produto, fornecedor ou quantidade" });
  const link = await tables.ProdutoFornecedores.where({
    produtoId: idFrom(produto_id),
    fornecedorId: idFrom(fornecedor_id),
  })
    .include("produto")
    .include("fornecedor")
    .first();
  if (!link) return res.status(404).json({ erro: "Fornecedor não achado para esse produto" });
  const price = number(link.precoAtacado);
  const purchase = await tables.SolicitacoesCompras.create({
    produtoId: idFrom(produto_id),
    produtoNome: link.produto.nome,
    fornecedorId: idFrom(fornecedor_id),
    empresa: link.fornecedor.nome,
    precoAtacado: decimal(price.toFixed(2)),
    quantidade: Number(quantidade),
    valorTotal: decimal((price * Number(quantidade)).toFixed(2)),
    status: "pendente",
    solicitadoPor: solicitado_por || "compras",
  });
  res.json(purchaseDto(purchase));
});

router.get("/compras/solicitacoes", async (_req, res) => {
  const purchases = await tables.SolicitacoesCompras.orderBy((purchase) => purchase.id.desc()).all();
  res.json(purchases.map(purchaseDto));
});

router.put("/compras/solicitacoes/:id/aprovar", async (req, res) => {
  if (req.body.tipo !== "admin") return res.status(403).json({ erro: "Só admin aprova" });
  const result = await db.transaction(async (tx) => {
    const id = idFrom(req.params.id);
    const purchase = await tx.orm.public.SolicitacoesCompras.where({ id }).forUpdate().first();
    if (!purchase) return { status: 404, body: { erro: "Solicitação não achada" } };
    if (purchase.status !== "pendente")
      return { status: 400, body: { erro: "Já foi respondida" } };
    const profit = await profitSummary(tx.orm.public);
    const approved = await tx.orm.public.SolicitacoesCompras
      .where({ status: "aprovada" })
      .aggregate((aggregate) => ({ total: aggregate.sum("valorTotal") }));
    const balance = profit - (number(approved.total) || 0);
    const cost = number(purchase.valorTotal);
    if (cost > balance)
      return {
        status: 400,
        body: { erro: `Saldo insuficiente! Saldo: R$ ${balance.toFixed(2)} | Essa compra custa: R$ ${cost.toFixed(2)} | Falta: R$ ${(cost - balance).toFixed(2)}` },
      };
    if (purchase.produtoId != null) {
      const product = await tx.orm.public.Produtos.where({ id: purchase.produtoId }).forUpdate().first();
      if (product)
        await tx.orm.public.Produtos.where({ id: purchase.produtoId }).updateFirst({
          quantidade: Number(product.quantidade || 0) + Number(purchase.quantidade || 0),
        });
    }
    const updated = await tx.orm.public.SolicitacoesCompras.where({ id }).updateFirst({ status: "aprovada" });
    return { status: 200, body: updated };
  });
  res.status(result.status).json(result.body?.id ? purchaseDto(result.body) : result.body);
});

router.get("/compras/saldo", async (_req, res) => {
  const [profit, approved, pending] = await Promise.all([
    profitSummary(),
    tables.SolicitacoesCompras.where({ status: "aprovada" })
      .aggregate((aggregate) => ({ total: aggregate.sum("valorTotal") })),
    tables.SolicitacoesCompras.where({ status: "pendente" })
      .aggregate((aggregate) => ({ total: aggregate.sum("valorTotal") })),
  ]);
  const approvedTotal = number(approved.total) || 0;
  res.json({
    lucro: profit,
    gasto_aprovado: approvedTotal,
    pendente: number(pending.total) || 0,
    saldo: profit - approvedTotal,
  });
});

router.put("/compras/solicitacoes/:id/rejeitar", async (req, res) => {
  if (req.body.tipo !== "admin") return res.status(403).json({ erro: "Só admin rejeita" });
  const purchase = await tables.SolicitacoesCompras.where({ id: idFrom(req.params.id) })
    .updateFirst({ status: "rejeitada" });
  if (!purchase) return res.status(404).json({ erro: "Solicitação não achada" });
  res.json(purchaseDto(purchase));
});

router.get("/fornecedores", async (_req, res) => {
  const suppliers = await tables.Fornecedores.include("produtoFornecedores", (links) =>
    links.orderBy((link) => link.produtoId.asc()),
  )
    .orderBy((supplier) => supplier.id.asc())
    .all();
  res.json(
    suppliers.map((supplier) => {
      const links = supplier.produtoFornecedores.map((link) => ({
        produto_id: link.produtoId,
        preco_atacado: number(link.precoAtacado),
        quantidade_minima: link.quantidadeMinima,
        prazo_entrega_dias: link.prazoEntregaDias,
      }));
      return {
        ...supplier,
        produtos: links,
        produtos_ids: links.map((link) => link.produto_id),
        preco_atacado: links[0]?.preco_atacado ?? null,
        quantidade_minima: links[0]?.quantidade_minima ?? null,
        prazo_entrega_dias: links[0]?.prazo_entrega_dias ?? null,
      };
    }),
  );
});

function supplierProducts(body) {
  if (Array.isArray(body.produtos) && body.produtos.length && typeof body.produtos[0] === "object")
    return body.produtos.map((item) => ({ id: idFrom(item.produto_id), price: Number(item.preco_atacado) }));
  if (Array.isArray(body.produtos_ids) && body.produtos_ids.length)
    return body.produtos_ids.map((id) => ({ id: idFrom(id), price: Number(body.preco_atacado) }));
  return body.produto_id
    ? [{ id: idFrom(body.produto_id), price: Number(body.preco_atacado) }]
    : [];
}

router.post("/fornecedores", async (req, res) => {
  if (!["coordenador", "admin"].includes(req.body.tipo))
    return res.status(403).json({ erro: "Só coordenador e admin cadastram fornecedor" });
  const { nome, telefone, bairro, cidade, estado, quantidade_minima, prazo_entrega_dias } = req.body;
  if (!nome || !nome.trim()) return res.status(400).json({ erro: "Nome do fornecedor é obrigatório" });
  if (!cidade || !estado) return res.status(400).json({ erro: "Cidade e estado são obrigatórios" });
  const supplier = await db.transaction(async (tx) => {
    const created = await tx.orm.public.Fornecedores.create({
      nome: nome.trim(),
      telefone: telefone || "",
      bairro: bairro || "",
      cidade: cidade.trim(),
      estado: estado.trim().toUpperCase(),
    });
    for (const item of supplierProducts(req.body)) {
      if (!item.price) continue;
      await tx.orm.public.ProdutoFornecedores.create({
        produtoId: item.id,
        fornecedorId: created.id,
        precoAtacado: decimal(item.price.toFixed(2)),
        quantidadeMinima: Number(quantidade_minima || 50),
        prazoEntregaDias: Number(prazo_entrega_dias || 180),
      });
    }
    return created;
  });
  res.json(supplier);
});

router.put("/fornecedores/:id", async (req, res) => {
  if (!["coordenador", "admin"].includes(req.body.tipo))
    return res.status(403).json({ erro: "Só coordenador e admin editam fornecedor" });
  const id = idFrom(req.params.id);
  const body = req.body;
  const updated = await db.transaction(async (tx) => {
    const supplier = await tx.orm.public.Fornecedores.where({ id }).updateFirst({
      nome: body.nome?.trim() || "",
      telefone: body.telefone || "",
      bairro: body.bairro || "",
      cidade: body.cidade?.trim() || "",
      estado: (body.estado || "").trim().toUpperCase(),
    });
    if (!supplier) return null;
    if (Array.isArray(body.produtos) || Array.isArray(body.produtos_ids)) {
      await tx.orm.public.ProdutoFornecedores.where({ fornecedorId: id }).deleteAll();
      for (const item of supplierProducts(body)) {
        if (!item.price) continue;
        await tx.orm.public.ProdutoFornecedores.create({
          produtoId: item.id,
          fornecedorId: id,
          precoAtacado: decimal(item.price.toFixed(2)),
          quantidadeMinima: Number(body.quantidade_minima || 50),
          prazoEntregaDias: Number(body.prazo_entrega_dias || 180),
        });
      }
    }
    return supplier;
  });
  if (!updated) return res.status(404).json({ erro: "Fornecedor não encontrado" });
  res.json({ ok: true });
});

router.delete("/fornecedores/:id", async (req, res) => {
  if (!["coordenador", "admin"].includes(req.query.tipo))
    return res.status(403).json({ erro: "Só coordenador e admin apagam" });
  const supplier = await tables.Fornecedores.where({ id: idFrom(req.params.id) }).deleteFirst();
  if (!supplier) return res.status(404).json({ erro: "Fornecedor não encontrado" });
  res.json({ ok: true });
});

module.exports = router;
