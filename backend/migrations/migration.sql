CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  usuario VARCHAR(50) NOT NULL UNIQUE,
  senha VARCHAR(100) NOT NULL,
  tipo VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS vendas (
  id SERIAL PRIMARY KEY,
  item VARCHAR(100) NOT NULL,
  quantidade INTEGER NOT NULL,
  preco NUMERIC(10,2),
  setor VARCHAR(50) DEFAULT 'vendas'
);

CREATE TABLE IF NOT EXISTS marketing (
  id SERIAL PRIMARY KEY,
  item VARCHAR(100) NOT NULL,
  quantidade INTEGER NOT NULL,
  preco NUMERIC(10,2),
  setor VARCHAR(50) DEFAULT 'marketing'
);

CREATE TABLE IF NOT EXISTS compras (
  id SERIAL PRIMARY KEY,
  item VARCHAR(100) NOT NULL,
  quantidade INTEGER NOT NULL,
  preco NUMERIC(10,2),
  setor VARCHAR(50) DEFAULT 'compras'
);

CREATE TABLE IF NOT EXISTS produtos (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  preco DECIMAL(10,2) NOT NULL,
  quantidade INT DEFAULT 0,
  descricao TEXT DEFAULT '',
  setor VARCHAR(20) DEFAULT 'vendas',
  criado_em TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pessoas (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  telefone VARCHAR(20),
  idade INT,
  setor VARCHAR(20) DEFAULT 'admin',
  usuario VARCHAR(50),
  senha VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS pedidos (
  id SERIAL PRIMARY KEY,
  pessoa_id INTEGER REFERENCES pessoas(id) ON DELETE SET NULL,
  cliente_nome VARCHAR(100) NOT NULL,
  valor_total NUMERIC(10,2) NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'confirmado',
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pedido_itens (
  id SERIAL PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  produto_id INTEGER REFERENCES produtos(id) ON DELETE SET NULL,
  produto_nome VARCHAR(100) NOT NULL,
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  preco_unitario NUMERIC(10,2) NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS perfil_usuario (
  id SERIAL PRIMARY KEY,
  pessoa_id INTEGER REFERENCES pessoas(id) ON DELETE CASCADE,
  foto VARCHAR(255),
  bio TEXT,
  cargo VARCHAR(100),
  instagram VARCHAR(100),
  whatsapp VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS acessos_perfil (
  id SERIAL PRIMARY KEY,
  quem_viu_id INTEGER REFERENCES pessoas(id) ON DELETE SET NULL,
  quem_viu_nome VARCHAR(100),
  perfil_id INTEGER REFERENCES perfil_usuario(id) ON DELETE CASCADE,
  perfil_nome VARCHAR(100),
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  whatsapp VARCHAR(20) NOT NULL,
  precisa VARCHAR(100) NOT NULL,
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS meta_vendas (
  id INT PRIMARY KEY DEFAULT 1,
  valor NUMERIC(10,2) NOT NULL DEFAULT 10000,
  atualizado_em TIMESTAMP DEFAULT NOW()
);
INSERT INTO meta_vendas (id, valor) VALUES (1, 10000) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS vendas_realizadas (
  id SERIAL PRIMARY KEY,
  produto_id INTEGER REFERENCES produtos(id) ON DELETE SET NULL,
  produto_nome VARCHAR(100),
  quantidade INT NOT NULL DEFAULT 1,
  valor_total NUMERIC(10,2) NOT NULL DEFAULT 0,
  vendedor_id INTEGER,
  vendedor_nome TEXT,
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS fornecedores (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  cnpj VARCHAR(20),
  telefone VARCHAR(30),
  email VARCHAR(100),
  endereco VARCHAR(255),
  bairro VARCHAR(100),
  cidade VARCHAR(100),
  estado CHAR(2),
  cep VARCHAR(9)
);

CREATE TABLE IF NOT EXISTS produto_fornecedores (
  id SERIAL PRIMARY KEY,
  produto_id INTEGER NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
  fornecedor_id INT NOT NULL REFERENCES fornecedores(id) ON DELETE CASCADE,
  preco_atacado NUMERIC(10,2) NOT NULL,
  quantidade_minima INT DEFAULT 50,
  prazo_entrega_dias INT,
  UNIQUE (produto_id, fornecedor_id)
);

CREATE TABLE IF NOT EXISTS solicitacoes_compras (
  id SERIAL PRIMARY KEY,
  produto_id INTEGER REFERENCES produtos(id),
  produto_nome VARCHAR(100),
  fornecedor_id INTEGER REFERENCES fornecedores(id),
  empresa VARCHAR(100),
  preco_atacado NUMERIC(10,2),
  quantidade INTEGER,
  valor_total NUMERIC(10,2),
  status VARCHAR(20) DEFAULT 'pendente',
  solicitado_por VARCHAR(100),
  criado_em TIMESTAMP DEFAULT NOW()
);

ALTER TABLE fornecedores
  ADD COLUMN IF NOT EXISTS endereco VARCHAR(255),
  ADD COLUMN IF NOT EXISTS bairro VARCHAR(100),
  ADD COLUMN IF NOT EXISTS estado CHAR(2),
  ADD COLUMN IF NOT EXISTS cep VARCHAR(9);

ALTER TABLE produto_fornecedores 
  DROP COLUMN IF EXISTS localizacao_empresa,
  DROP COLUMN IF EXISTS valor_total;

ALTER TABLE produtos ADD COLUMN IF NOT EXISTS quantidade INT DEFAULT 0;
ALTER TABLE produtos ADD COLUMN IF NOT EXISTS descricao TEXT DEFAULT '';
ALTER TABLE produtos ADD COLUMN IF NOT EXISTS setor VARCHAR(20) DEFAULT 'vendas';
ALTER TABLE produtos ADD COLUMN IF NOT EXISTS criado_em TIMESTAMPTZ DEFAULT now();

-- 002: pessoa pode ter mais de 1 setor (checkbox)
ALTER TABLE pessoas ADD COLUMN IF NOT EXISTS setores TEXT[] DEFAULT ARRAY['admin'];

-- Adiciona coluna de foto do produto (link da imagem)
ALTER TABLE produtos ADD COLUMN IF NOT EXISTS imagem_url TEXT DEFAULT '';

-- Estado de coluna para que fique oculto caso esgote o estoque
ALTER TABLE produtos ADD COLUMN IF NOT EXISTS oculto BOOLEAN DEFAULT FALSE;



UPDATE pessoas SET setores = ARRAY[setor] WHERE setores IS NULL OR array_length(setores, 1) IS NULL;
UPDATE pessoas SET setores = ARRAY['admin'] WHERE setor = 'admin' AND (setores IS NULL OR array_length(setores, 1) IS NULL);

INSERT INTO produtos (nome, preco, quantidade, descricao, setor, oculto) VALUES
  ('Tecpix', 299.90, 50, 'Camera mais vendida do mercado!', 'vendas', FALSE),
  ('Caneta', 2.99, 50, 'Caneta esferografica', 'vendas', FALSE),
  ('Mouse gamer', 699.50, 50, 'Mouse gamer ergonomico', 'vendas', FALSE),
  ('SSD SATA 3 2TB', 2999.99, 50, 'SSD elite', 'vendas', FALSE),
  ('Teclado gamer', 150, 50, 'Teclado mecanico gamer', 'vendas', FALSE)
ON CONFLICT (nome) DO NOTHING;

INSERT INTO usuarios (usuario, senha, tipo) VALUES
  ('admin', '1234', 'admin'),
  ('compras', '1234', 'compras'),
  ('vendas', '1234', 'vendas'),
  ('marketing', '1234', 'marketing'),
  ('coordenador', '1234', 'coordenador'),
  ('cliente', '1234', 'cliente')
ON CONFLICT (usuario) DO NOTHING;

INSERT INTO fornecedores (nome, telefone, bairro, cidade, estado)
SELECT 'Atacadão Manaus', '(92) 99999-0001', 'Distrito Industrial', 'Manaus', 'AM'
WHERE NOT EXISTS (SELECT 1 FROM fornecedores WHERE nome = 'Atacadão Manaus');

INSERT INTO fornecedores (nome, telefone, bairro, cidade, estado)
SELECT 'Distribuidora Amazonas', '(92) 99999-0002', 'Centro', 'Manaus', 'AM'
WHERE NOT EXISTS (SELECT 1 FROM fornecedores WHERE nome = 'Distribuidora Amazonas');

INSERT INTO fornecedores (nome, telefone, bairro, cidade, estado)
SELECT 'Bemol', '(92) 99999-0003', 'Centro', 'Manaus', 'AM'
WHERE NOT EXISTS (SELECT 1 FROM fornecedores WHERE nome = 'Bemol');

INSERT INTO produto_fornecedores (produto_id, fornecedor_id, preco_atacado, quantidade_minima, prazo_entrega_dias)
SELECT p.id, f.id, 50, 50, 180
FROM produtos p, fornecedores f
WHERE p.nome = 'Tecpix'
  AND f.nome = 'Atacadão Manaus'
  AND NOT EXISTS (
    SELECT 1 FROM produto_fornecedores pf
    WHERE pf.produto_id = p.id AND pf.fornecedor_id = f.id
  );

INSERT INTO produto_fornecedores (produto_id, fornecedor_id, preco_atacado, quantidade_minima, prazo_entrega_dias)
SELECT p.id, f.id, 0.99, 50, 180
FROM produtos p, fornecedores f
WHERE p.nome = 'Caneta'
  AND f.nome = 'Distribuidora Amazonas'
  AND NOT EXISTS (
    SELECT 1 FROM produto_fornecedores pf
    WHERE pf.produto_id = p.id AND pf.fornecedor_id = f.id
  );

INSERT INTO produto_fornecedores (produto_id, fornecedor_id, preco_atacado, quantidade_minima, prazo_entrega_dias)
SELECT p.id, f.id, 200, 50, 180
FROM produtos p, fornecedores f
WHERE p.nome = 'Mouse gamer'
  AND f.nome = 'Bemol'
  AND NOT EXISTS (
    SELECT 1 FROM produto_fornecedores pf
    WHERE pf.produto_id = p.id AND pf.fornecedor_id = f.id
  );

INSERT INTO produto_fornecedores (produto_id, fornecedor_id, preco_atacado, quantidade_minima, prazo_entrega_dias)
SELECT p.id, f.id, 1000, 10, 180
FROM produtos p, fornecedores f
WHERE p.nome = 'SSD SATA 3 2TB'
  AND f.nome = 'Bemol'
  AND NOT EXISTS (
    SELECT 1 FROM produto_fornecedores pf
    WHERE pf.produto_id = p.id AND pf.fornecedor_id = f.id
  );
  