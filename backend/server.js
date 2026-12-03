// ========== IMPORTS - controla as ferramentas que o backend usa ==========
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const app = express();
const fs = require('fs');
const path = require('path');

// ========== MIDDLEWARE ==========
app.use(cors()); // deixa o frontend em localhost:5173 chamar o backend
app.use(express.json());
// ========== VALIDAR PESSOA - controla as regras do cadastro no backend ==========
// Se tiver errado aqui, o backend bloqueia e nem salva no banco
function validarPessoa(nome, email, telefone, idade, setor, usuario, senha) {
  if (!nome || !nome.trim()) {
    return 'Nome é obrigatório';
  }
  if (!email || !email.includes('@')) {
    return 'Email inválido, tem que ter @';
  }
  if (telefone) {
    const soNumeros = String(telefone).replace(/\D/g, '');
    if (soNumeros.length < 10 || soNumeros.length > 11) {
      return 'Telefone tem que ter 10 ou 11 dígitos';
    }
  }
  if (idade !== null && idade !== undefined && idade !== '') {
    const idadeNum = Number(idade);
    if (isNaN(idadeNum) || idadeNum < 0 || idadeNum > 120) {
      return 'Idade tem que ser entre 0 e 120';
    }
  }
  const setoresValidos = ['admin', 'compras', 'marketing', 'vendas'];
  if (setor && !setoresValidos.includes(setor)) {
    return 'Setor inválido';
  }
  if (usuario) {
    if (usuario.trim().length < 3) {
      return 'Usuário tem que ter no mínimo 3 letras';
    }
    if (!/^[A-Za-z0-9._-]+$/.test(usuario.trim())) {
      return 'Usuário só pode ter letras, números, ponto, underline e traço';
    }
  }
  if (senha) {
    if (String(senha).length < 4) {
      return 'Senha tem que ter no mínimo 4 caracteres';
    }
  }
  return null;
}

// ========== POOL - controla a conexao com o banco ==========
// Pega do backend/.env. Se nao tiver .env, usa esses valores padrao
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '1234',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'crudstarter9'
});

pool.on('error', (err) => {
  console.error('Erro no pool do banco:', err.message);
});

// ========== MIGRATIONS - usa os arquivos .sql, NAO cria tabela aqui ==========
// O backend so LE e RODA o que esta em backend/migrations/
// Se precisar mudar tabela, muda la no .sql, nunca aqui
async function rodarMigrations() {
  try {
    const pasta = path.join(__dirname, 'migrations');
    const arquivos = fs.readdirSync(pasta).filter(f => f.endsWith('.sql')).sort();
    for (const arquivo of arquivos) {
      const sql = fs.readFileSync(path.join(pasta, arquivo), 'utf8');
      console.log(`Rodando migration: ${arquivo}`);
      await pool.query(sql);
    }
    console.log('Migrations prontas');
  } catch (err) {
    console.error('Erro ao rodar migration, tentando de novo em 3s:', err.message);
    setTimeout(rodarMigrations, 3000);
  }
}

// CHAMA MIGRATIONS - roda quando o backend liga
rodarMigrations();

// ========== GET /pessoas - BUSCAR TODOS - lista todas as pessoas pro frontend ==========
app.get('/pessoas', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM pessoas ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro no banco' });
  }
});

// Busca os produtos - SO vendas e admin podem ver
app.get('/produtos', async (req, res) => {
  try {
    const tipo = req.query.tipo;
    if (tipo !== 'vendas' && tipo !== 'admin') {
      return res.status(403).json({ erro: 'So vendas e admin podem ver produtos' });
    }
    const result = await pool.query("SELECT id, nome, preco, quantidade, descricao, setor FROM produtos WHERE setor = 'vendas' ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao buscar produtos' });
  }
});

// ========== GET /produtos/:id/fornecedores - EMPRESAS DE UM PRODUTO P/ COMPRAR EM ATACADO ==========
// Usado na pagina de Compras, na coluna "Empresas para comprar em atacado"
app.get('/produtos/:id/fornecedores', async (req, res) => {
  try {
    const tipo = req.query.tipo;
    if (tipo !== 'compras' && tipo !== 'admin') {
      return res.status(403).json({ erro: 'So compras e admin podem ver fornecedores' });
    }
    const cidade = req.query.cidade || 'Manaus';
    const estado = req.query.estado || 'AM';
    const result = await pool.query(`
      SELECT
        f.id AS fornecedor_id,
        f.nome AS empresa,
        f.telefone,
        f.bairro,
        f.cidade,
        f.estado,
        pf.preco_atacado,
        pf.quantidade_minima,
        (pf.preco_atacado * pf.quantidade_minima) AS valor_total,
        pf.prazo_entrega_dias
      FROM fornecedores f
      JOIN produto_fornecedores pf ON pf.fornecedor_id = f.id
      WHERE pf.produto_id = $1
        AND UPPER(TRIM(f.cidade)) = UPPER(TRIM($2))
        AND UPPER(TRIM(f.estado)) = UPPER(TRIM($3))
      ORDER BY pf.preco_atacado ASC
    `, [req.params.id, cidade, estado]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao buscar fornecedores' });
  }
});

// ========== GET /compras/produtos - LISTA P/ PAGINA DE COMPRAS ==========
// O /produtos original so libera vendas/admin, esse aqui libera compras/admin
app.get('/compras/produtos', async (req, res) => {
  try {
    const tipo = req.query.tipo;
    if (tipo !== 'compras' && tipo !== 'admin') {
      return res.status(403).json({ erro: 'So compras e admin podem ver' });
    }
    const result = await pool.query("SELECT id, nome, preco, quantidade, descricao, setor FROM produtos ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao buscar produtos' });
  }
});

// ========== GET /compras/resumo - 2 CARDS DA PAGINA DE COMPRAS ==========
// faturamento_total = quanto ja vendeu em Vendas (soma de vendas_realizadas)
// valor_investimento = lucro em cima de cada venda: (preco venda - menor preco atacado) x qtd vendida

 // ========== GET /compras/resumo - 2 CARDS DA PAGINA DE COMPRAS ==========
// faturamento_total AGORA = SO A MARGEM DE LUCRO: (venda - atacado) x qtd
app.get('/compras/resumo', async (req, res) => {
  try {
    const tipo = req.query.tipo;
    if (tipo !== 'compras' && tipo !== 'admin') {
      return res.status(403).json({ erro: 'So compras e admin podem ver' });
    }
    const result = await pool.query(`
      SELECT
        COALESCE(SUM((p.preco - COALESCE(pf.min_atacado, p.preco)) * v.quantidade), 0) AS faturamento_total,
        COALESCE(SUM((p.preco - COALESCE(pf.min_atacado, p.preco)) * v.quantidade), 0) AS valor_investimento,
        COALESCE(SUM(v.valor_total), 0) AS valor_bruto_vendido,
        COALESCE(SUM(COALESCE(pf.min_atacado, 0) * v.quantidade), 0) AS custo_atacado
      FROM vendas_realizadas v
      JOIN produtos p ON p.id = v.produto_id
      LEFT JOIN (
        SELECT produto_id, MIN(preco_atacado) AS min_atacado
        FROM produto_fornecedores
        GROUP BY produto_id
      ) pf ON pf.produto_id = v.produto_id
    `);
    res.json({
      faturamento_total: Number(result.rows[0].faturamento_total || 0),
      valor_investimento: Number(result.rows[0].valor_investimento || 0),
      valor_bruto_vendido: Number(result.rows[0].valor_bruto_vendido || 0),
      custo_atacado: Number(result.rows[0].custo_atacado || 0)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao buscar resumo de compras' });
  }
});

// ========== POST /login - LOGIN UNICO, SEM DUPLICATA ==========
// 1 - olha nos fixos (usuarios) | 2 - olha nos cadastrados (pessoas) | fixo nao tem id, cadastrado tem id
// CORRIGIDO: tabela usuarios NAO tem coluna nome, entao o SELECT nao pode pedir nome
app.post('/login', async (req, res) => {
  try {
    const { usuario, senha } = req.body
    let result = await pool.query(
      'SELECT usuario, tipo FROM usuarios WHERE usuario = $1 AND senha = $2',
      [usuario, senha]
    )
    if (result.rows.length > 0) {
      return res.json({ tipo: result.rows[0].tipo, nome: result.rows[0].usuario })
    }
    result = await pool.query(
      'SELECT id, nome, setor AS tipo, usuario FROM pessoas WHERE usuario = $1 AND senha = $2',
      [usuario, senha]
    )
    if (result.rows.length === 0) {
      return res.status(401).json({ erro: 'Usuário ou senha errados!' })
    }
    return res.json({ tipo: result.rows[0].tipo, nome: result.rows[0].nome, id: result.rows[0].id })
  } catch (err) {
    console.error('Erro no login:', err.message)
    res.status(500).json({ erro: 'Erro no banco no login' })
  }
})

// ==========  BUSCAR PERFIL DE UMA PESSOA - so mostra, nao edita ==========
app.get('/perfil/:pessoa_id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM perfil_usuario WHERE pessoa_id = $1', [req.params.pessoa_id])
    res.json(result.rows[0] || null)
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao buscar perfil' })
  }
})

// ========== POST /perfil - SALVAR / EDITAR PERFIL - UNICO, TRAVADO SO ADMIN ==========
// CORRIGIDO: sem ON CONFLICT, porque pessoa_id nao e UNIQUE no banco.
// Faz SELECT primeiro: se ja existe faz UPDATE, se nao existe faz INSERT.
app.post('/perfil', async (req, res) => {
  try {
    if (req.body.tipo !== 'admin') {
      return res.status(403).json({ erro: 'Só o admin pode editar perfil.' })
    }
    const { pessoa_id, foto, bio, cargo, instagram, whatsapp } = req.body
    if (!pessoa_id) return res.status(400).json({ erro: 'Falta pessoa_id' })

    const fotoFinal = foto || '/desenho.webp'
    const bioFinal = bio || ''
    const cargoFinal = cargo || ''
    const instaFinal = instagram || ''
    const whatsFinal = whatsapp || ''

    const existe = await pool.query('SELECT id FROM perfil_usuario WHERE pessoa_id = $1', [pessoa_id])

    let result
    if (existe.rows.length > 0) {
      result = await pool.query(`
        UPDATE perfil_usuario SET
          foto = $2,
          bio = $3,
          cargo = $4,
          instagram = $5,
          whatsapp = $6
        WHERE pessoa_id = $1
        RETURNING *
      `, [pessoa_id, fotoFinal, bioFinal, cargoFinal, instaFinal, whatsFinal])
    } else {
      result = await pool.query(`
        INSERT INTO perfil_usuario (pessoa_id, foto, bio, cargo, instagram, whatsapp)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `, [pessoa_id, fotoFinal, bioFinal, cargoFinal, instaFinal, whatsFinal])
    }
    res.json(result.rows[0])
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Erro ao salvar perfil' })
  }
})

// ========== GET /acessos-perfil - LISTAR ACESSOS - SO ADMIN VE quem viu qual perfil ==========
app.get('/acessos-perfil', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM acessos_perfil ORDER BY id DESC LIMIT 50')
    res.json(result.rows)
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao listar acessos' })
  }
})

// Pega a meta atual - todo mundo pode ver
app.get('/meta-vendas', async (req, res) => {
  const r = await pool.query('SELECT valor FROM meta_vendas WHERE id = 1');
  const total = await pool.query('SELECT COALESCE(SUM(valor_total),0) as total FROM vendas_realizadas');
  res.json({ meta: Number(r.rows[0]?.valor || 10000), vendido: Number(total.rows[0]?.total || 0) });
});

// Admin muda a meta
app.put('/meta-vendas', async (req, res) => {
  const { valor, tipo } = req.body;
  if (tipo !== 'admin') return res.status(403).json({ erro: 'Só admin muda a meta!' });
  await pool.query('UPDATE meta_vendas SET valor = $1, atualizado_em = NOW() WHERE id = 1', [valor]);
  res.json({ ok: true });
});

// ========== REGISTRAR VENDA - SÓ ADMIN, COM QUEM VENDEU + O QUE VENDEU ==========
app.post('/vendas', async (req, res) => {
  console.log('CHEGOU NO BACKEND:', req.body);
  const { produto_id, quantidade, vendedor_id, vendedor_nome, tipo } = req.body;
  if (tipo !== 'admin') return res.status(403).json({ erro: 'Só admin registra venda!' });
  if (!vendedor_id) return res.status(400).json({ erro: 'Escolhe quem vendeu!' });
  try {
    const prod = await pool.query('SELECT * FROM produtos WHERE id = $1', [produto_id]);
    if (prod.rows.length === 0) return res.status(404).json({ erro: 'Produto não achado!' });
    if (prod.rows[0].quantidade < quantidade) return res.status(400).json({ erro: 'Estoque insuficiente!' });
    const valorTotal = Number(prod.rows[0].preco) * Number(quantidade);
    await pool.query('UPDATE produtos SET quantidade = quantidade - $1 WHERE id = $2', [quantidade, produto_id]);
    await pool.query(
      'INSERT INTO vendas_realizadas (produto_id, produto_nome, quantidade, valor_total, vendedor_id, vendedor_nome) VALUES ($1,$2,$3,$4,$5,$6)',
      [produto_id, prod.rows[0].nome, quantidade, valorTotal, vendedor_id, vendedor_nome]
    );
    res.json({ ok: true, valorTotal });
  } catch (err) {
    console.log('Erro ao registrar venda:', err);
    res.status(500).json({ erro: 'Erro ao registrar venda no backend' });
  }
});

// Lista as vendas - pra mostrar quem vendeu o quem vendeu
app.get('/vendas', async (req, res) => {
  const r = await pool.query('SELECT * FROM vendas_realizadas ORDER BY criado_em DESC LIMIT 20');
  res.json(r.rows);
});

// ========== POST /leads - SALVAR LEAD DO MARKETING - vem do Quero crescer ==========
app.post('/leads', async (req, res) => {
  try {
    const { nome, whatsapp, precisa } = req.body
    if (!nome || !nome.trim()) return res.status(400).json({ erro: 'Nome é obrigatório' })
    const soNumeros = (whatsapp || '').replace(/\D/g, '')
    if (soNumeros.length < 10) return res.status(400).json({ erro: 'WhatsApp com DDD é obrigatório' })
    const result = await pool.query(
      'INSERT INTO leads (nome, whatsapp, precisa) VALUES ($1, $2, $3) RETURNING *',
      [nome.trim(), whatsapp, precisa || 'Quero mais clientes no insta']
    )
    res.json(result.rows[0])
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Erro ao salvar lead' })
  }
})

// ========== GET /leads - LISTAR LEADS - SO ADMIN VE ==========
app.get('/leads', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM leads ORDER BY id DESC')
    res.json(result.rows)
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Erro ao listar leads' })
  }
})

// ========== DELETE /leads/id - APAGAR LEAD - botao Ja atendi ==========
app.delete('/leads/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM leads WHERE id = $1', [req.params.id])
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao apagar lead' })
  }
})

// ========== GET /pessoas/id - Buscar 1 pessoa por id ==========
app.get('/pessoas/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await pool.query('SELECT * FROM pessoas WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Pessoa não encontrada' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro no banco' });
  }
});

// ========== POST /pessoas - Cadastrar pessoa nova ==========
app.post('/pessoas', async (req, res) => {
  try {
    const { nome, email, telefone, idade, setor, usuario, senha } = req.body;
    const erro = validarPessoa(nome, email, telefone, idade, setor, usuario, senha);
    if (erro) {
      return res.status(400).json({ erro });
    }
    const result = await pool.query(
      'INSERT INTO pessoas (nome, email, telefone, idade, setor, usuario, senha) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [nome.trim(), email.trim(), telefone || null, idade === '' ? null : idade, setor || 'admin', usuario ? usuario.trim() : null, senha || null]
    );
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      if (String(err.detail || '').includes('usuario')) {
        return res.status(400).json({ erro: 'Esse usuário já está cadastrado' });
      }
      return res.status(400).json({ erro: 'Esse email já está cadastrado' });
    }
    console.error(err);
    res.status(500).json({ erro: 'Erro no banco' });
  }
});

// ========== PUT /pessoas/id - Editar pessoa ==========
app.put('/pessoas/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nome, email, telefone, idade, setor, usuario, senha } = req.body;
    const erro = validarPessoa(nome, email, telefone, idade, setor, usuario, senha);
    if (erro) {
      return res.status(400).json({ erro });
    }
    const result = await pool.query(
      'UPDATE pessoas SET nome = $1, email = $2, telefone = $3, idade = $4, setor = $5, usuario = $6, senha = $7 WHERE id = $8 RETURNING *',
      [nome.trim(), email.trim(), telefone || null, idade === '' ? null : idade, setor || 'admin', usuario ? usuario.trim() : null, senha || null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Pessoa não encontrada' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      if (String(err.detail || '').includes('usuario')) {
        return res.status(400).json({ erro: 'Esse usuário já está cadastrado' });
      }
      return res.status(400).json({ erro: 'Esse email já está cadastrado' });
    }
    console.error(err);
    res.status(500).json({ erro: 'Erro no banco' });
  }
});

// ========== DELETE /pessoas/id - Deletar pessoa ==========
app.delete('/pessoas/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await pool.query(
      'DELETE FROM pessoas WHERE id = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Pessoa não encontrada' });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro no banco' });
  }
});

// ========== PRODUTOS - Cadastrar ==========
app.post('/produtos', async (req, res) => {
  console.log('CHEGOU CADASTRAR PRODUTO', req.body);
  try {
    const { nome, preco, quantidade, descricao, setor } = req.body;
    if (!nome || !nome.trim()) {
      return res.status(400).json({ erro: 'Nome do produto é obrigatório' });
    }
    const livre = await pool.query(`
      SELECT COALESCE(MIN(s.id), (SELECT COALESCE(MAX(id), 0) + 1 FROM produtos)) AS proximo_id
      FROM generate_series(1, (SELECT COALESCE(MAX(id), 0) + 1 FROM produtos)) s(id)
      WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE id = s.id)
    `);
    const proximoId = livre.rows[0].proximo_id;
    console.log('Próximo id livre vai ser:', proximoId);
    const result = await pool.query(
      'INSERT INTO produtos (id, nome, preco, quantidade, descricao, setor) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [proximoId, nome.trim(), preco || 0, quantidade || 0, descricao || '', setor || 'vendas']
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    console.log('ERRO DE VERDADE NO BANCO', err.message);
    res.status(500).json({ erro: 'Erro no banco' + err.message});
  }
});

// ========== PRODUTOS - Deletar ==========
app.delete('/produtos/:id', async (req, res) => {
  const tipo = req.query.tipo;
  if (tipo !== 'admin') {
    return res.status(403).json({ erro: 'Só o admin pode excluir produtos!' });
  }
  try {
    const id = Number(req.params.id);
    const result = await pool.query('DELETE FROM produtos WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    await pool.query("SELECT setval('produtos_id_seq', (SELECT COALESCE(MAX(id), 1) FROM produtos))");
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro no banco' });
  }
});

//  EDITAR - SÓ ADMIN!
app.put('/produtos/:id', async (req, res) => {
  const tipo = req.query.tipo;
  if (tipo !== 'admin') {
    return res.status(403).json({ erro: 'Só o admin pode editar produtos!' });
  }
  try {
    const { id } = req.params;
    const { nome, preco, quantidade, descricao } = req.body;
    const result = await pool.query(
      'UPDATE produtos SET nome = $1, preco = $2, quantidade = $3, descricao = $4 WHERE id = $5 RETURNING *',
      [nome, preco, quantidade, descricao || '', id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ========== POST /compras/solicitar - COMPRAS PEDE, ADMIN APROVA ==========
app.post('/compras/solicitar', async (req, res) => {
  try {
    const { produto_id, fornecedor_id, quantidade, solicitado_por } = req.body;
    if (!produto_id || !fornecedor_id || !quantidade) {
      return res.status(400).json({ erro: 'Falta produto, fornecedor ou quantidade' });
    }
    const pf = await pool.query(
      'SELECT pf.preco_atacado, p.nome AS produto_nome, f.nome AS empresa FROM produto_fornecedores pf JOIN produtos p ON p.id = pf.produto_id JOIN fornecedores f ON f.id = pf.fornecedor_id WHERE pf.produto_id = $1 AND pf.fornecedor_id = $2',
      [produto_id, fornecedor_id]
    );
    if (pf.rows.length === 0) return res.status(404).json({ erro: 'Fornecedor não achado para esse produto' });

    const preco = Number(pf.rows[0].preco_atacado);
    const valorTotal = preco * Number(quantidade);

    const result = await pool.query(
      `INSERT INTO solicitacoes_compras (produto_id, produto_nome, fornecedor_id, empresa, preco_atacado, quantidade, valor_total, status, solicitado_por)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'pendente',$8) RETURNING *`,
      [produto_id, pf.rows[0].produto_nome, fornecedor_id, pf.rows[0].empresa, preco, quantidade, valorTotal, solicitado_por || 'compras']
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao criar solicitação' });
  }
});

// ========== GET /compras/solicitacoes - ADMIN VÊ TODAS ==========
app.get('/compras/solicitacoes', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM solicitacoes_compras ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao listar solicitações' });
  }
});

// ========== PUT /compras/solicitacoes/:id/aprovar - ADMIN APROVA, COM TRAVA DE SALDO ==========
app.put('/compras/solicitacoes/:id/aprovar', async (req, res) => {
  try {
    if (req.body.tipo !== 'admin') return res.status(403).json({ erro: 'Só admin aprova' });
    const s = await pool.query('SELECT * FROM solicitacoes_compras WHERE id = $1', [req.params.id]);
    if (s.rows.length === 0) return res.status(404).json({ erro: 'Solicitação não achada' });
    if (s.rows[0].status !== 'pendente') return res.status(400).json({ erro: 'Já foi respondida' });

    // ===== TRAVA DO SALDO =====
    const lucro = await pool.query(`
      SELECT COALESCE(SUM((p.preco - COALESCE(pf.min_atacado, p.preco)) * v.quantidade), 0) AS total
      FROM vendas_realizadas v
      JOIN produtos p ON p.id = v.produto_id
      LEFT JOIN (
        SELECT produto_id, MIN(preco_atacado) AS min_atacado
        FROM produto_fornecedores GROUP BY produto_id
      ) pf ON pf.produto_id = v.produto_id
    `);
    const gasto = await pool.query(`SELECT COALESCE(SUM(valor_total), 0) AS total FROM solicitacoes_compras WHERE status = 'aprovada'`);
    const saldo = Number(lucro.rows[0].total) - Number(gasto.rows[0].total);
    const valorCompra = Number(s.rows[0].valor_total);

    if (valorCompra > saldo) {
      return res.status(400).json({
        erro: `Saldo insuficiente! Saldo: R$ ${saldo.toFixed(2)} | Essa compra custa: R$ ${valorCompra.toFixed(2)} | Falta: R$ ${(valorCompra - saldo).toFixed(2)}`
      });
    }
    // ===== FIM DA TRAVA =====

    await pool.query('UPDATE produtos SET quantidade = quantidade + $1 WHERE id = $2', [s.rows[0].quantidade, s.rows[0].produto_id]);
    const result = await pool.query("UPDATE solicitacoes_compras SET status = 'aprovada' WHERE id = $1 RETURNING *", [req.params.id]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao aprovar' });
  }
});

// ========== GET /compras/saldo - SALDO DA EMPRESA ==========
app.get('/compras/saldo', async (req, res) => {
  try {
    const lucro = await pool.query(`
      SELECT COALESCE(SUM((p.preco - COALESCE(pf.min_atacado, p.preco)) * v.quantidade), 0) AS total
      FROM vendas_realizadas v
      JOIN produtos p ON p.id = v.produto_id
      LEFT JOIN (
        SELECT produto_id, MIN(preco_atacado) AS min_atacado
        FROM produto_fornecedores GROUP BY produto_id
      ) pf ON pf.produto_id = v.produto_id
    `);
    const gasto = await pool.query(`SELECT COALESCE(SUM(valor_total), 0) AS total FROM solicitacoes_compras WHERE status = 'aprovada'`);
    const pendente = await pool.query(`SELECT COALESCE(SUM(valor_total), 0) AS total FROM solicitacoes_compras WHERE status = 'pendente'`);
    const saldo = Number(lucro.rows[0].total) - Number(gasto.rows[0].total);
    res.json({
      lucro: Number(lucro.rows[0].total),
      gasto_aprovado: Number(gasto.rows[0].total),
      pendente: Number(pendente.rows[0].total),
      saldo
    });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao buscar saldo' });
  }
});

// ========== PUT /compras/solicitacoes/:id/rejeitar - ADMIN REJEITA ==========
app.put('/compras/solicitacoes/:id/rejeitar', async (req, res) => {
  try {
    if (req.body.tipo !== 'admin') return res.status(403).json({ erro: 'Só admin rejeita' });
    const result = await pool.query("UPDATE solicitacoes_compras SET status = 'rejeitada' WHERE id = $1 RETURNING *", [req.params.id]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao rejeitar' });
  }
});

// ========== LIGAR SERVIDOR ==========
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Backend rodando em http://localhost:${PORT}`));