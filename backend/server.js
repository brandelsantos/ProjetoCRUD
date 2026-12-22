// ========== IMPORTS ==========
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const { randomBytes } = require("crypto");
const app = express();
const fs = require("fs");
const path = require("path");

// ========== MIDDLEWARE ==========
app.use(cors());
app.use(express.json());

// ========== VALIDAR PESSOA =========
function validarPessoa(
  nome,
  email,
  telefone,
  idade,
  setor,
  usuario,
  senha,
  setores,
) {
  if (!nome || !nome.trim()) return "Nome é obrigatório";
  if (!email || !email.includes("@")) return "Email inválido, tem que ter @";
  if (telefone) {
    const soNumeros = String(telefone).replace(/\D/g, "");
    if (soNumeros.length < 10 || soNumeros.length > 11)
      return "Telefone tem que ter 10 ou 11 dígitos";
  }
  if (idade !== null && idade !== undefined && idade !== "") {
    const idadeNum = Number(idade);
    if (isNaN(idadeNum) || idadeNum < 0 || idadeNum > 120)
      return "Idade tem que ser entre 0 e 120";
  }
  const setoresValidos = [
    "admin",
    "compras",
    "fornecimentos",
    "marketing",
    "vendas",
    "coordenador",
    "cliente",
  ];
 
  if (Array.isArray(setores)) {
    if (setores.length === 0) return "Marca pelo menos 1 setor";
    for (const s of setores) {
      if (!setoresValidos.includes(s)) return "Setor inválido: " + s;
    }
  } else if (setor && !setoresValidos.includes(setor)) return "Setor inválido";
  if (usuario) {
    if (usuario.trim().length < 3)
      return "Usuário tem que ter no mínimo 3 letras";
    if (!/^[A-Za-z0-9._-]+$/.test(usuario.trim()))
      return "Usuário só pode ter letras, números, ponto, underline e traço";
  }
  if (senha) {
    if (String(senha).length < 4)
      return "Senha tem que ter no mínimo 4 caracteres";
  }
  return null;
}

// ========== POOL ==========
const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "1234",
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "crudstarter9",
});
const sessoes = new Map();
const DURACAO_SESSAO_MS = 8 * 60 * 60 * 1000;

function criarSessao(tipo, id, setores) {
  const agora = Date.now();
  for (const [token, sessao] of sessoes) {
    if (sessao.expiraEm <= agora) sessoes.delete(token);
  }

  const token = randomBytes(32).toString("hex");
  sessoes.set(token, {
    tipo,
    id: id ?? null,
    setores,
    expiraEm: agora + DURACAO_SESSAO_MS,
  });
  return token;
}

function obterSessao(req) {
  const autorizacao = req.get("authorization") || "";
  const [esquema, token] = autorizacao.split(" ");
  if (esquema !== "Bearer" || !token) return null;

  const sessao = sessoes.get(token);
  if (!sessao || sessao.expiraEm <= Date.now()) {
    sessoes.delete(token);
    return null;
  }
  return sessao;
}

function sessaoEhAdmin(sessao) {
  return Boolean(
    sessao &&
      (sessao.tipo === "admin" || sessao.setores.includes("admin")),
  );
}

pool.on("error", (err) => {
  console.error("Erro no pool do banco:", err.message);
});

// ========== MIGRATIONS ==========
async function rodarMigrations() {
  try {
    const pasta = path.join(__dirname, "migrations");
    const arquivos = fs
      .readdirSync(pasta)
      .filter((f) => f.endsWith(".sql"))
      .sort();
    for (const arquivo of arquivos) {
      const sql = fs.readFileSync(path.join(pasta, arquivo), "utf8");
      console.log(`Rodando migration: ${arquivo}`);
      await pool.query(sql);
    }
    console.log("Migrations prontas");
  } catch (err) {
    console.error(
      "Erro ao rodar migration, tentando de novo em 3s:",
      err.message,
    );
    setTimeout(rodarMigrations, 3000);
  }
}
rodarMigrations();

// ========== GET /pessoas ==========
app.get("/pessoas", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, nome, email, telefone, idade, setor, setores, usuario FROM pessoas ORDER BY id",
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro no banco" });
  }
});

// Busca os produtos
app.get("/produtos", async (req, res) => {
  try {
    const tipo = req.query.tipo;
    if (
      tipo !== "vendas" &&
      tipo !== "admin" &&
      tipo !== "coordenador" &&
      tipo !== "cliente"
    ) {
      return res
        .status(403)
        .json({
          erro: "So vendas, admin, coordenador e cliente podem ver produtos",
        });
    }
    const result = await pool.query(
      "SELECT id, nome, preco, quantidade, descricao, setor, imagem_url FROM produtos WHERE setor = 'vendas' ORDER BY id",
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao buscar produtos" });
  }
});

// ========== GET /produtos/:id/fornecedores ==========
app.get("/produtos/:id/fornecedores", async (req, res) => {
  try {
    const tipo = req.query.tipo;
    if (tipo !== "compras" && tipo !== "admin") {
      return res
        .status(403)
        .json({ erro: "So compras e admin podem ver fornecedores" });
    }
    const cidade = req.query.cidade || "Manaus";
    const estado = req.query.estado || "AM";
    const result = await pool.query(
      `
      SELECT f.id AS fornecedor_id, f.nome AS empresa, f.telefone, f.bairro, f.cidade, f.estado, p.imagem_url AS produto_imagem,
        pf.preco_atacado, pf.quantidade_minima, (pf.preco_atacado * pf.quantidade_minima) AS valor_total, pf.prazo_entrega_dias
      FROM fornecedores f
      JOIN produto_fornecedores pf ON pf.fornecedor_id = f.id
      JOIN produtos p ON p.id = pf.produto_id
      WHERE pf.produto_id = $1 AND UPPER(TRIM(f.cidade)) = UPPER(TRIM($2)) AND UPPER(TRIM(f.estado)) = UPPER(TRIM($3))
      ORDER BY pf.preco_atacado ASC
    `,
      [req.params.id, cidade, estado],
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao buscar fornecedores" });
  }
});

// ========== GET /compras/produtos ==========
app.get("/compras/produtos", async (req, res) => {
  try {
    const tipo = req.query.tipo;
    if (tipo !== "compras" && tipo !== "admin")
      return res.status(403).json({ erro: "So compras e admin podem ver" });
    const result = await pool.query(
      "SELECT id, nome, preco, quantidade, descricao, setor, imagem_url FROM produtos ORDER BY id",
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao buscar produtos" });
  }
});

// ========== GET /compras/resumo ==========
app.get("/compras/resumo", async (req, res) => {
  try {
    const tipo = req.query.tipo;
    if (tipo !== "compras" && tipo !== "admin")
      return res.status(403).json({ erro: "So compras e admin podem ver" });
    const result = await pool.query(`
      SELECT
        COALESCE(SUM((p.preco - COALESCE(pf.min_atacado, p.preco)) * v.quantidade), 0) AS faturamento_total,
        COALESCE(SUM((p.preco - COALESCE(pf.min_atacado, p.preco)) * v.quantidade), 0) AS valor_investimento,
        COALESCE(SUM(v.valor_total), 0) AS valor_bruto_vendido,
        COALESCE(SUM(COALESCE(pf.min_atacado, 0) * v.quantidade), 0) AS custo_atacado
      FROM vendas_realizadas v
      JOIN produtos p ON p.id = v.produto_id
      LEFT JOIN ( SELECT produto_id, MIN(preco_atacado) AS min_atacado FROM produto_fornecedores GROUP BY produto_id ) pf ON pf.produto_id = v.produto_id
    `);
    res.json({
      faturamento_total: Number(result.rows[0].faturamento_total || 0),
      valor_investimento: Number(result.rows[0].valor_investimento || 0),
      valor_bruto_vendido: Number(result.rows[0].valor_bruto_vendido || 0),
      custo_atacado: Number(result.rows[0].custo_atacado || 0),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao buscar resumo de compras" });
  }
});

// ========== POST /login ==========
app.post("/login", async (req, res) => {
  try {
    const { usuario, senha } = req.body;
    let result = await pool.query(
      "SELECT usuario, tipo FROM usuarios WHERE usuario = $1 AND senha = $2",
      [usuario, senha],
    );
    if (result.rows.length > 0) {
      const tipo = result.rows[0].tipo;
      const token = criarSessao(tipo, null, [tipo]);
      return res.json({
        tipo,
        nome: result.rows[0].usuario,
        token,
      });
    }
    result = await pool.query(
      "SELECT id, nome, setor AS tipo, setores, usuario FROM pessoas WHERE usuario = $1 AND senha = $2",
      [usuario, senha],
    );
    if (result.rows.length === 0)
      return res.status(401).json({ erro: "Usuário ou senha errados!" });
    const tipo = result.rows[0].tipo;
    const setores =
      result.rows[0].setores && result.rows[0].setores.length > 0
        ? result.rows[0].setores
        : [tipo];
    const token = criarSessao(tipo, result.rows[0].id, setores);
    return res.json({
      tipo,
      setores,
      nome: result.rows[0].nome,
      id: result.rows[0].id,
      token,
    });
  } catch (err) {
    console.error("Erro no login:", err.message);
    res.status(500).json({ erro: "Erro no banco no login" });
  }
});

app.post("/logout", (req, res) => {
  const autorizacao = req.get("authorization") || "";
  const [esquema, token] = autorizacao.split(" ");
  if (esquema === "Bearer" && token) sessoes.delete(token);
  return res.json({ ok: true });
});

// ========== PERFIL ==========
app.get("/perfil/:pessoa_id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM perfil_usuario WHERE pessoa_id = $1",
      [req.params.pessoa_id],
    );
    res.json(result.rows[0] || null);
  } catch (e) {
    res.status(500).json({ erro: "Erro ao buscar perfil" });
  }
});
app.post("/perfil", async (req, res) => {
  try {
    if (req.body.tipo !== "admin")
      return res.status(403).json({ erro: "Só o admin pode editar perfil." });
    const { pessoa_id, foto, bio, cargo, instagram, whatsapp } = req.body;
    if (!pessoa_id) return res.status(400).json({ erro: "Falta pessoa_id" });
    const fotoFinal = foto || "/desenho.webp";
    const bioFinal = bio || "";
    const cargoFinal = cargo || "";
    const instaFinal = instagram || "";
    const whatsFinal = whatsapp || "";
    const existe = await pool.query(
      "SELECT id FROM perfil_usuario WHERE pessoa_id = $1",
      [pessoa_id],
    );
    let result;
    if (existe.rows.length > 0) {
      result = await pool.query(
        `UPDATE perfil_usuario SET foto = $2, bio = $3, cargo = $4, instagram = $5, whatsapp = $6 WHERE pessoa_id = $1 RETURNING *`,
        [pessoa_id, fotoFinal, bioFinal, cargoFinal, instaFinal, whatsFinal],
      );
    } else {
      result = await pool.query(
        `INSERT INTO perfil_usuario (pessoa_id, foto, bio, cargo, instagram, whatsapp) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [pessoa_id, fotoFinal, bioFinal, cargoFinal, instaFinal, whatsFinal],
      );
    }
    res.json(result.rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro ao salvar perfil" });
  }
});
app.get("/acessos-perfil", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM acessos_perfil ORDER BY id DESC LIMIT 50",
    );
    res.json(result.rows);
  } catch (e) {
    res.status(500).json({ erro: "Erro ao listar acessos" });
  }
});

// ========== META ==========
app.get("/meta-vendas", async (req, res) => {
  try {
    const r = await pool.query("SELECT valor FROM meta_vendas WHERE id = 1");
    const total = await pool.query(
      "SELECT COALESCE(SUM(valor_total),0) as total FROM vendas_realizadas",
    );
    res.json({
      meta: Number(r.rows[0]?.valor || 10000),
      vendido: Number(total.rows[0]?.total || 0),
    });
  } catch (e) {
    res.status(500).json({ erro: "Erro ao buscar meta" });
  }
});
app.put("/meta-vendas", async (req, res) => {
  const { valor, tipo } = req.body;
  if (tipo !== "admin")
    return res.status(403).json({ erro: "Só admin muda a meta!" });
  await pool.query(
    "UPDATE meta_vendas SET valor = $1, atualizado_em = NOW() WHERE id = 1",
    [valor],
  );
  res.json({ ok: true });
});

// ========== VENDAS ==========
app.post("/vendas", async (req, res) => {
  console.log("CHEGOU NO BACKEND:", req.body);
  const { produto_id, quantidade, vendedor_id, vendedor_nome, tipo } = req.body;
  if (tipo !== "admin")
    return res.status(403).json({ erro: "Só admin registra venda!" });
  if (!vendedor_id)
    return res.status(400).json({ erro: "Escolhe quem vendeu!" });
  try {
    const prod = await pool.query("SELECT * FROM produtos WHERE id = $1", [
      produto_id,
    ]);
    if (prod.rows.length === 0)
      return res.status(404).json({ erro: "Produto não achado!" });
    if (prod.rows[0].quantidade < quantidade)
      return res.status(400).json({ erro: "Estoque insuficiente!" });
    const valorTotal = Number(prod.rows[0].preco) * Number(quantidade);
    await pool.query(
      "UPDATE produtos SET quantidade = quantidade - $1 WHERE id = $2",
      [quantidade, produto_id],
    );
    await pool.query(
      "INSERT INTO vendas_realizadas (produto_id, produto_nome, quantidade, valor_total, vendedor_id, vendedor_nome) VALUES ($1,$2,$3,$4,$5,$6)",
      [
        produto_id,
        prod.rows[0].nome,
        quantidade,
        valorTotal,
        vendedor_id,
        vendedor_nome,
      ],
    );
    res.json({ ok: true, valorTotal });
  } catch (err) {
    console.log("Erro ao registrar venda:", err);
    res.status(500).json({ erro: "Erro ao registrar venda no backend" });
  }
});
app.get("/vendas", async (req, res) => {
  const r = await pool.query(
    "SELECT * FROM vendas_realizadas ORDER BY criado_em DESC LIMIT 20",
  );
  res.json(r.rows);
});

// ========== PEDIDOS DE CLIENTES ==========
app.post("/pedidos", async (req, res) => {
  const sessao = obterSessao(req);
  const { pessoa_id, itens } = req.body || {};

  const pessoaId = Number(pessoa_id);
  if (!Number.isSafeInteger(pessoaId) || pessoaId <= 0)
    return res.status(400).json({ erro: "Cliente inválido" });
  if (
    !sessao ||
    sessao.id !== pessoaId ||
    (sessao.tipo !== "cliente" && !sessao.setores.includes("cliente"))
  ) {
    return res.status(403).json({ erro: "Somente clientes podem fazer pedidos" });
  }
  if (!Array.isArray(itens) || itens.length === 0)
    return res.status(400).json({ erro: "O carrinho está vazio" });

  const quantidades = new Map();
  for (const item of itens) {
    const produtoId = Number(item?.produto_id);
    const quantidade = Number(item?.quantidade);
    if (
      !Number.isSafeInteger(produtoId) ||
      produtoId <= 0 ||
      !Number.isSafeInteger(quantidade) ||
      quantidade <= 0
    ) {
      return res.status(400).json({ erro: "Produto ou quantidade inválida" });
    }
    const soma = (quantidades.get(produtoId) || 0) + quantidade;
    if (!Number.isSafeInteger(soma))
      return res.status(400).json({ erro: "Quantidade inválida" });
    quantidades.set(produtoId, soma);
  }

  let conexao;
  let transacaoIniciada = false;
  try {
    conexao = await pool.connect();
    await conexao.query("BEGIN");
    transacaoIniciada = true;

    const pessoa = await conexao.query(
      "SELECT id, nome FROM pessoas WHERE id = $1 AND (setor = 'cliente' OR 'cliente' = ANY(COALESCE(setores, ARRAY[]::text[])))",
      [pessoaId],
    );
    if (pessoa.rows.length === 0) {
      await conexao.query("ROLLBACK");
      transacaoIniciada = false;
      return res.status(403).json({ erro: "A conta não pertence ao setor Cliente" });
    }

    const linhas = [];
    let totalCentavos = 0;
    const itensOrdenados = [...quantidades.entries()].sort(
      ([produtoA], [produtoB]) => produtoA - produtoB,
    );
    for (const [produtoId, quantidade] of itensOrdenados) {
      const resultado = await conexao.query(
        "SELECT id, nome, preco, quantidade FROM produtos WHERE id = $1 AND setor = 'vendas' FOR UPDATE",
        [produtoId],
      );
      if (resultado.rows.length === 0) {
        await conexao.query("ROLLBACK");
        transacaoIniciada = false;
        return res.status(404).json({ erro: "Um produto não foi encontrado" });
      }

      const produto = resultado.rows[0];
      if (Number(produto.quantidade) < quantidade) {
        await conexao.query("ROLLBACK");
        transacaoIniciada = false;
        return res.status(409).json({
          erro: `Estoque insuficiente para ${produto.nome}. Atualize o catálogo e tente novamente.`,
        });
      }

      const precoCentavos = Math.round(Number(produto.preco) * 100);
      const subtotalCentavos = precoCentavos * quantidade;
      if (
        !Number.isSafeInteger(precoCentavos) ||
        precoCentavos < 0 ||
        !Number.isSafeInteger(subtotalCentavos) ||
        totalCentavos + subtotalCentavos > 9999999999
      ) {
        await conexao.query("ROLLBACK");
        transacaoIniciada = false;
        return res.status(400).json({ erro: "O valor do pedido é inválido" });
      }
      totalCentavos += subtotalCentavos;
      linhas.push({
        ...produto,
        quantidade,
        subtotal: (subtotalCentavos / 100).toFixed(2),
      });

      const atualizacao = await conexao.query(
        "UPDATE produtos SET quantidade = quantidade - $1 WHERE id = $2 AND quantidade >= $1",
        [quantidade, produtoId],
      );
      if (atualizacao.rowCount === 0) {
        await conexao.query("ROLLBACK");
        transacaoIniciada = false;
        return res.status(409).json({
          erro: `Estoque insuficiente para ${produto.nome}. Atualize o catálogo e tente novamente.`,
        });
      }
    }

    const pedido = await conexao.query(
      "INSERT INTO pedidos (pessoa_id, cliente_nome, valor_total, status) VALUES ($1, $2, $3, $4) RETURNING id",
      [pessoaId, pessoa.rows[0].nome, (totalCentavos / 100).toFixed(2), "pedido_finalizado"],
    );
    for (const linha of linhas) {
      await conexao.query(
        "INSERT INTO pedido_itens (pedido_id, produto_id, produto_nome, quantidade, preco_unitario, subtotal) VALUES ($1, $2, $3, $4, $5, $6)",
        [
          pedido.rows[0].id,
          linha.id,
          linha.nome,
          linha.quantidade,
          linha.preco,
          linha.subtotal,
        ],
      );
    }

    await conexao.query("COMMIT");
    transacaoIniciada = false;
    return res.status(201).json({
      id: pedido.rows[0].id,
      valor_total: (totalCentavos / 100).toFixed(2),
    });
  } catch (err) {
    if (transacaoIniciada && conexao) {
      try {
        await conexao.query("ROLLBACK");
      } catch (erroRollback) {
        console.error("Erro ao desfazer pedido:", erroRollback);
      }
    }
    console.error("Erro ao registrar pedido:", err);
    return res.status(500).json({ erro: "Erro ao registrar pedido" });
  } finally {
    conexao?.release();
  }
});

app.get("/pedidos", async (req, res) => {
  const sessao = obterSessao(req);
  if (
    !sessao ||
    (
      sessao.tipo !== "admin" &&
      sessao.tipo !== "fornecimentos" &&
      sessao.tipo !== "coordenador" &&
      !sessao.setores.includes("admin") &&
      !sessao.setores.includes("fornecimentos") &&
      !sessao.setores.includes("coordenador")
    )
  )
    return res.status(403).json({ erro: "Somente admin, fornecimentos e coordenador podem ver os pedidos" });
  try {
    const resultado = await pool.query(
      `SELECT p.id, p.cliente_nome, p.valor_total, p.status, p.criado_em,
              COALESCE(
                json_agg(
                  json_build_object(
                    'produto_nome', i.produto_nome,
                    'quantidade', i.quantidade,
                    'preco_unitario', i.preco_unitario,
                    'subtotal', i.subtotal
                  ) ORDER BY i.id
                ) FILTER (WHERE i.id IS NOT NULL),
                '[]'::json
              ) AS itens
       FROM pedidos p
       LEFT JOIN pedido_itens i ON i.pedido_id = p.id
       GROUP BY p.id
       ORDER BY p.criado_em DESC, p.id DESC`,
    );
    return res.json(resultado.rows);
  } catch (err) {
    console.error("Erro ao listar pedidos:", err);
    return res.status(500).json({ erro: "Erro ao listar pedidos" });
  }
});

app.put("/pedidos/:id/status", async (req, res) => {
  const sessao = obterSessao(req);
  if (
    !sessao ||
    (
      sessao.tipo !== "admin" &&
      sessao.tipo !== "fornecimentos" &&
      sessao.tipo !== "coordenador" &&
      !sessao.setores.includes("admin") &&
      !sessao.setores.includes("fornecimentos") &&
      !sessao.setores.includes("coordenador")
    )
  )
    return res.status(403).json({ erro: "Somente admin, fornecimentos e coordenador podem atualizar os pedidos" });

  const id = Number(req.params.id);
  const { status } = req.body || {};
  const situacoesValidas = [
    "pedido_finalizado",
    "em_andamento",
    "pedido_enviado",
    "pedido_separado",
    "pedido_cancelado",
  ];
  if (!Number.isSafeInteger(id) || id <= 0)
    return res.status(400).json({ erro: "Pedido inválido" });
  if (!situacoesValidas.includes(status))
    return res.status(400).json({ erro: "Situação do pedido inválida" });

  try {
    const resultado = await pool.query(
      "UPDATE pedidos SET status = $1 WHERE id = $2 RETURNING id, status",
      [status, id],
    );
    if (resultado.rows.length === 0)
      return res.status(404).json({ erro: "Pedido não encontrado" });
    return res.json(resultado.rows[0]);
  } catch (err) {
    console.error("Erro ao atualizar situação do pedido:", err);
    return res.status(500).json({ erro: "Erro ao atualizar situação do pedido" });
  }
});

// ========== LEADS ==========
app.post("/leads", async (req, res) => {
  try {
    const { nome, whatsapp, precisa } = req.body;
    if (!nome || !nome.trim())
      return res.status(400).json({ erro: "Nome é obrigatório" });
    const soNumeros = (whatsapp || "").replace(/\D/g, "");
    if (soNumeros.length < 10)
      return res.status(400).json({ erro: "WhatsApp com DDD é obrigatório" });
    const result = await pool.query(
      "INSERT INTO leads (nome, whatsapp, precisa) VALUES ($1, $2, $3) RETURNING *",
      [nome.trim(), whatsapp, precisa || "Quero mais clientes no insta"],
    );
    res.json(result.rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro ao salvar lead" });
  }
});
app.get("/leads", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM leads ORDER BY id DESC");
    res.json(result.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro ao listar leads" });
  }
});
app.delete("/leads/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM leads WHERE id = $1", [req.params.id]);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ erro: "Erro ao apagar lead" });
  }
});

// ========== PESSOAS CRUD ==========
app.get("/pessoas/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await pool.query(
      "SELECT id, nome, email, telefone, idade, setor, setores, usuario FROM pessoas WHERE id = $1",
      [id],
    );
    if (result.rows.length === 0)
      return res.status(404).json({ erro: "Pessoa não encontrada" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro no banco" });
  }
});
app.post("/pessoas", async (req, res) => {
  if (!sessaoEhAdmin(obterSessao(req)))
    return res.status(403).json({ erro: "Somente o admin pode cadastrar pessoas" });
  try {
    const { nome, email, telefone, idade, setor, setores, usuario, senha } =
      req.body;
    // setores vem do checkbox do front (array). Se nao vier, usa o setor antigo.
    const listaSetores =
      Array.isArray(setores) && setores.length > 0
        ? setores
        : setor
          ? [setor]
          : ["admin"];
    const setorPrincipal = listaSetores[0];
    const erro = validarPessoa(
      nome,
      email,
      telefone,
      idade,
      setorPrincipal,
      usuario,
      senha,
      listaSetores,
    );
    if (erro) return res.status(400).json({ erro });
    const result = await pool.query(
      "INSERT INTO pessoas (nome, email, telefone, idade, setor, setores, usuario, senha) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, nome, email, telefone, idade, setor, setores, usuario",
      [
        nome.trim(),
        email.trim(),
        telefone || null,
        idade === "" ? null : idade,
        setorPrincipal,
        listaSetores,
        usuario ? usuario.trim() : null,
        senha || null,
      ],
    );
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      if (String(err.detail || "").includes("usuario"))
        return res
          .status(400)
          .json({ erro: "Esse usuário já está cadastrado" });
      return res.status(400).json({ erro: "Esse email já está cadastrado" });
    }
    console.error(err);
    res.status(500).json({ erro: "Erro no banco" });
  }
});
app.put("/pessoas/:id", async (req, res) => {
  if (!sessaoEhAdmin(obterSessao(req)))
    return res.status(403).json({ erro: "Somente o admin pode editar pessoas" });
  try {
    const id = Number(req.params.id);
    const { nome, email, telefone, idade, setor, setores, usuario, senha } =
      req.body;
    const listaSetores =
      Array.isArray(setores) && setores.length > 0
        ? setores
        : setor
          ? [setor]
          : ["admin"];
    const setorPrincipal = listaSetores[0];
    const erro = validarPessoa(
      nome,
      email,
      telefone,
      idade,
      setorPrincipal,
      usuario,
      senha,
      listaSetores,
    );
    if (erro) return res.status(400).json({ erro });
    const result = await pool.query(
      "UPDATE pessoas SET nome = $1, email = $2, telefone = $3, idade = $4, setor = $5, setores = $6, usuario = $7, senha = COALESCE(NULLIF($8, ''), senha) WHERE id = $9 RETURNING id, nome, email, telefone, idade, setor, setores, usuario",
      [
        nome.trim(),
        email.trim(),
        telefone || null,
        idade === "" ? null : idade,
        setorPrincipal,
        listaSetores,
        usuario ? usuario.trim() : null,
        senha || null,
        id,
      ],
    );
    if (result.rows.length === 0)
      return res.status(404).json({ erro: "Pessoa não encontrada" });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      if (String(err.detail || "").includes("usuario"))
        return res
          .status(400)
          .json({ erro: "Esse usuário já está cadastrado" });
      return res.status(400).json({ erro: "Esse email já está cadastrado" });
    }
    console.error(err);
    res.status(500).json({ erro: "Erro no banco" });
  }
});
app.delete("/pessoas/:id", async (req, res) => {
  if (!sessaoEhAdmin(obterSessao(req)))
    return res.status(403).json({ erro: "Somente o admin pode excluir pessoas" });
  try {
    const id = Number(req.params.id);
    const result = await pool.query(
      "DELETE FROM pessoas WHERE id = $1 RETURNING *",
      [id],
    );
    if (result.rows.length === 0)
      return res.status(404).json({ erro: "Pessoa não encontrada" });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro no banco" });
  }
});

// ========== PRODUTOS CRUD ==========
app.post("/produtos", async (req, res) => {
  console.log("CHEGOU CADASTRAR PRODUTO", req.body);
  try {
    const { nome, preco, quantidade, descricao, setor, imagem_url } = req.body;
    if (!nome || !nome.trim())
      return res.status(400).json({ erro: "Nome do produto é obrigatório" });
    const livre = await pool.query(
      `SELECT COALESCE(MIN(s.id), (SELECT COALESCE(MAX(id), 0) + 1 FROM produtos)) AS proximo_id FROM generate_series(1, (SELECT COALESCE(MAX(id), 0) + 1 FROM produtos)) s(id) WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE id = s.id)`,
    );
    const proximoId = livre.rows[0].proximo_id;
    const result = await pool.query(
      "INSERT INTO produtos (id, nome, preco, quantidade, descricao, setor, imagem_url) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
      [
        proximoId,
        nome.trim(),
        preco || 0,
        quantidade || 0,
        descricao || "",
        setor || "vendas",
        imagem_url || "",
      ],
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro no banco" + err.message });
  }
});
app.delete("/produtos/:id", async (req, res) => {
  const tipo = req.query.tipo;
  if (tipo !== "admin")
    return res.status(403).json({ erro: "Só o admin pode excluir produtos!" });
  try {
    const id = Number(req.params.id);
    const result = await pool.query(
      "DELETE FROM produtos WHERE id = $1 RETURNING *",
      [id],
    );
    if (result.rows.length === 0)
      return res.status(404).json({ erro: "Produto não encontrado" });
    await pool.query(
      "SELECT setval('produtos_id_seq', (SELECT COALESCE(MAX(id), 1) FROM produtos))",
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro no banco" });
  }
});
app.put("/produtos/:id", async (req, res) => {
  const tipo = req.query.tipo;
  if (tipo !== "admin")
    return res.status(403).json({ erro: "Só o admin pode editar produtos!" });
  try {
    const { id } = req.params;
    const { nome, preco, quantidade, descricao, imagem_url } = req.body;
    const result = await pool.query(
      "UPDATE produtos SET nome = $1, preco = $2, quantidade = $3, descricao = $4, imagem_url = COALESCE($5, imagem_url) WHERE id = $6 RETURNING *",
      [nome, preco, quantidade, descricao || "", imagem_url || null, id],
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ========== COMPRAS - SOLICITAR ==========
app.post("/compras/solicitar", async (req, res) => {
  try {
    const { produto_id, fornecedor_id, quantidade, solicitado_por } = req.body;
    if (!produto_id || !fornecedor_id || !quantidade)
      return res
        .status(400)
        .json({ erro: "Falta produto, fornecedor ou quantidade" });
    const pf = await pool.query(
      "SELECT pf.preco_atacado, p.nome AS produto_nome, f.nome AS empresa FROM produto_fornecedores pf JOIN produtos p ON p.id = pf.produto_id JOIN fornecedores f ON f.id = pf.fornecedor_id WHERE pf.produto_id = $1 AND pf.fornecedor_id = $2",
      [produto_id, fornecedor_id],
    );
    if (pf.rows.length === 0)
      return res
        .status(404)
        .json({ erro: "Fornecedor não achado para esse produto" });
    const preco = Number(pf.rows[0].preco_atacado);
    const valorTotal = preco * Number(quantidade);
    const result = await pool.query(
      `INSERT INTO solicitacoes_compras (produto_id, produto_nome, fornecedor_id, empresa, preco_atacado, quantidade, valor_total, status, solicitado_por) VALUES ($1,$2,$3,$4,$5,$6,$7,'pendente',$8) RETURNING *`,
      [
        produto_id,
        pf.rows[0].produto_nome,
        fornecedor_id,
        pf.rows[0].empresa,
        preco,
        quantidade,
        valorTotal,
        solicitado_por || "compras",
      ],
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao criar solicitação" });
  }
});
app.get("/compras/solicitacoes", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM solicitacoes_compras ORDER BY id DESC",
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ erro: "Erro ao listar solicitações" });
  }
});

// ========== APROVAR COM TRAVA DE SALDO ==========
app.put("/compras/solicitacoes/:id/aprovar", async (req, res) => {
  try {
    if (req.body.tipo !== "admin")
      return res.status(403).json({ erro: "Só admin aprova" });
    const s = await pool.query(
      "SELECT * FROM solicitacoes_compras WHERE id = $1",
      [req.params.id],
    );
    if (s.rows.length === 0)
      return res.status(404).json({ erro: "Solicitação não achada" });
    if (s.rows[0].status !== "pendente")
      return res.status(400).json({ erro: "Já foi respondida" });
    const lucro = await pool.query(
      `SELECT COALESCE(SUM((p.preco - COALESCE(pf.min_atacado, p.preco)) * v.quantidade), 0) AS total FROM vendas_realizadas v JOIN produtos p ON p.id = v.produto_id LEFT JOIN ( SELECT produto_id, MIN(preco_atacado) AS min_atacado FROM produto_fornecedores GROUP BY produto_id ) pf ON pf.produto_id = v.produto_id`,
    );
    const gasto = await pool.query(
      `SELECT COALESCE(SUM(valor_total), 0) AS total FROM solicitacoes_compras WHERE status = 'aprovada'`,
    );
    const saldo = Number(lucro.rows[0].total) - Number(gasto.rows[0].total);
    const valorCompra = Number(s.rows[0].valor_total);
    if (valorCompra > saldo) {
      return res
        .status(400)
        .json({
          erro: `Saldo insuficiente! Saldo: R$ ${saldo.toFixed(2)} | Essa compra custa: R$ ${valorCompra.toFixed(2)} | Falta: R$ ${(valorCompra - saldo).toFixed(2)}`,
        });
    }
    await pool.query(
      "UPDATE produtos SET quantidade = quantidade + $1 WHERE id = $2",
      [s.rows[0].quantidade, s.rows[0].produto_id],
    );
    const result = await pool.query(
      "UPDATE solicitacoes_compras SET status = 'aprovada' WHERE id = $1 RETURNING *",
      [req.params.id],
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao aprovar" });
  }
});

// ========== GET /compras/saldo ==========
app.get("/compras/saldo", async (req, res) => {
  try {
    const lucro = await pool.query(
      `SELECT COALESCE(SUM((p.preco - COALESCE(pf.min_atacado, p.preco)) * v.quantidade), 0) AS total FROM vendas_realizadas v JOIN produtos p ON p.id = v.produto_id LEFT JOIN ( SELECT produto_id, MIN(preco_atacado) AS min_atacado FROM produto_fornecedores GROUP BY produto_id ) pf ON pf.produto_id = v.produto_id`,
    );
    const gasto = await pool.query(
      `SELECT COALESCE(SUM(valor_total), 0) AS total FROM solicitacoes_compras WHERE status = 'aprovada'`,
    );
    const pendente = await pool.query(
      `SELECT COALESCE(SUM(valor_total), 0) AS total FROM solicitacoes_compras WHERE status = 'pendente'`,
    );
    const saldo = Number(lucro.rows[0].total) - Number(gasto.rows[0].total);
    res.json({
      lucro: Number(lucro.rows[0].total),
      gasto_aprovado: Number(gasto.rows[0].total),
      pendente: Number(pendente.rows[0].total),
      saldo,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao buscar saldo" });
  }
});

// ========== REJEITAR ==========
app.put("/compras/solicitacoes/:id/rejeitar", async (req, res) => {
  try {
    if (req.body.tipo !== "admin")
      return res.status(403).json({ erro: "Só admin rejeita" });
    const result = await pool.query(
      "UPDATE solicitacoes_compras SET status = 'rejeitada' WHERE id = $1 RETURNING *",
      [req.params.id],
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: "Erro ao rejeitar" });
  }
});

// ========== FORNECEDORES - COORDENADOR ==========
app.get("/fornecedores", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM fornecedores ORDER BY id");
    const lista = [];
    for (const f of result.rows) {
      const links = await pool.query(
        "SELECT produto_id, preco_atacado, quantidade_minima, prazo_entrega_dias FROM produto_fornecedores WHERE fornecedor_id = $1 ORDER BY produto_id",
        [f.id],
      );
      lista.push({
        ...f,
        produtos: links.rows,
        produtos_ids: links.rows.map((x) => x.produto_id),
        preco_atacado:
          links.rows.length > 0 ? Number(links.rows[0].preco_atacado) : null,
        quantidade_minima:
          links.rows.length > 0 ? links.rows[0].quantidade_minima : null,
        prazo_entrega_dias:
          links.rows.length > 0 ? links.rows[0].prazo_entrega_dias : null,
      });
    }
    res.json(lista);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao listar fornecedores" });
  }
});
app.post("/fornecedores", async (req, res) => {
  try {
    if (req.body.tipo !== "coordenador" && req.body.tipo !== "admin")
      return res
        .status(403)
        .json({ erro: "Só coordenador e admin cadastram fornecedor" });
    const {
      nome,
      telefone,
      bairro,
      cidade,
      estado,
      produto_id,
      produtos,
      produtos_ids,
      preco_atacado,
      quantidade_minima,
      prazo_entrega_dias,
    } = req.body;
    if (!nome || !nome.trim())
      return res.status(400).json({ erro: "Nome do fornecedor é obrigatório" });
    if (!cidade || !estado)
      return res.status(400).json({ erro: "Cidade e estado são obrigatórios" });
    const f = await pool.query(
      "INSERT INTO fornecedores (nome, telefone, bairro, cidade, estado) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [
        nome.trim(),
        telefone || "",
        bairro || "",
        cidade.trim(),
        estado.trim().toUpperCase(),
      ],
    );
    // Multi-produto: se vier lista, salva 1 linha em produto_fornecedores pra cada produto marcado.
    // Se vier só produto_id antigo, salva 1 linha como antes (compatibilidade).
    // Multi-produto com preco proprio por produto: produtos = [{ produto_id, preco_atacado }]
    // Se vier so produtos_ids (antigo), usa o preco unico pra todos. Se vier so produto_id, igual antes.
    let lista = [];
    if (
      Array.isArray(produtos) &&
      produtos.length > 0 &&
      typeof produtos[0] === "object"
    )
      lista = produtos.map((x) => ({
        id: Number(x.produto_id),
        preco: Number(x.preco_atacado),
      }));
    else if (Array.isArray(produtos_ids) && produtos_ids.length > 0)
      lista = produtos_ids.map((pid) => ({
        id: Number(pid),
        preco: Number(preco_atacado),
      }));
    else if (produto_id)
      lista = [{ id: Number(produto_id), preco: Number(preco_atacado) }];
    for (const item of lista) {
      if (!item.preco) continue;
      await pool.query(
        "INSERT INTO produto_fornecedores (produto_id, fornecedor_id, preco_atacado, quantidade_minima, prazo_entrega_dias) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (produto_id, fornecedor_id) DO UPDATE SET preco_atacado = $3, quantidade_minima = $4, prazo_entrega_dias = $5",
        [
          item.id,
          f.rows[0].id,
          item.preco,
          Number(quantidade_minima || 50),
          Number(prazo_entrega_dias || 180),
        ],
      );
    }
    res.json(f.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao cadastrar fornecedor" });
  }
});
app.put("/fornecedores/:id", async (req, res) => {
  try {
    if (req.body.tipo !== "coordenador" && req.body.tipo !== "admin")
      return res
        .status(403)
        .json({ erro: "Só coordenador e admin editam fornecedor" });
    const {
      nome,
      telefone,
      bairro,
      cidade,
      estado,
      produto_id,
      produtos,
      produtos_ids,
      preco_atacado,
      quantidade_minima,
      prazo_entrega_dias,
    } = req.body;
    const id = req.params.id;
    await pool.query(
      "UPDATE fornecedores SET nome=$1, telefone=$2, bairro=$3, cidade=$4, estado=$5 WHERE id=$6",
      [
        nome?.trim() || "",
        telefone || "",
        bairro || "",
        cidade?.trim() || "",
        (estado || "").trim().toUpperCase(),
        id,
      ],
    );
    // Preco POR PRODUTO: produtos = [{ produto_id, preco_atacado }]
    // Se vier produtos, apaga os links antigos e cria os novos com o preco de cada um.
    // Se vier so produtos_ids (antigo), usa o preco unico pra todos.
    if (Array.isArray(produtos) || Array.isArray(produtos_ids)) {
      let lista = [];
      if (
        Array.isArray(produtos) &&
        produtos.length > 0 &&
        typeof produtos[0] === "object"
      )
        lista = produtos.map((x) => ({
          id: Number(x.produto_id),
          preco: Number(x.preco_atacado),
        }));
      else if (Array.isArray(produtos_ids) && produtos_ids.length > 0)
        lista = produtos_ids.map((pid) => ({
          id: Number(pid),
          preco: Number(preco_atacado),
        }));
      else if (produto_id)
        lista = [{ id: Number(produto_id), preco: Number(preco_atacado) }];
      await pool.query(
        "DELETE FROM produto_fornecedores WHERE fornecedor_id = $1",
        [id],
      );
      for (const item of lista) {
        if (!item.preco) continue;
        await pool.query(
          "INSERT INTO produto_fornecedores (produto_id, fornecedor_id, preco_atacado, quantidade_minima, prazo_entrega_dias) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (produto_id, fornecedor_id) DO UPDATE SET preco_atacado = $3, quantidade_minima = $4, prazo_entrega_dias = $5",
          [
            item.id,
            id,
            item.preco,
            Number(quantidade_minima || 50),
            Number(prazo_entrega_dias || 180),
          ],
        );
      }
    }
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao editar fornecedor" });
  }
});
app.delete("/fornecedores/:id", async (req, res) => {
  try {
    if (req.query.tipo !== "coordenador" && req.query.tipo !== "admin")
      return res.status(403).json({ erro: "Só coordenador e admin apagam" });
    await pool.query("DELETE FROM fornecedores WHERE id = $1", [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ erro: "Erro ao apagar fornecedor" });
  }
});

// ========== LIGAR SERVIDOR ==========
const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
  console.log(`Backend rodando em http://localhost:${PORT}`),
);
