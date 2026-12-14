import { useCallback, useEffect, useState } from 'react';

type Produto = {
  id: number;
  nome: string;
  preco: number | string;
  quantidade: number | string;
  descricao?: string | null;
};

type Pessoa = {
  id: number;
  nome: string;
  usuario?: string | null;
  setor?: string | null;
  setores?: string[] | null;
};

type Venda = {
  id: number;
  vendedor_nome?: string | null;
  quantidade: number;
  produto_nome: string;
  valor_total: number | string;
  criado_em?: string | null;
};

type VendasPageProps = Readonly<{
  aba: string;
  temAcesso: (setor: string) => boolean;
  produtos: Produto[];
  pessoas: Pessoa[];
  tipoUsuario: string;
  carregarProdutos: () => Promise<void>;
}>;

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function VendasPage(props: VendasPageProps) {
  const {
    aba,
    temAcesso,
    produtos,
    pessoas,
    tipoUsuario,
    carregarProdutos,
  } = props;

  const [metaVendas, setMetaVendas] = useState(10000);
  const [vendidoVendas, setVendidoVendas] = useState(0);
  const [novaMeta, setNovaMeta] = useState('');
  const [vendaProdutoId, setVendaProdutoId] = useState('');
  const [vendaQtd, setVendaQtd] = useState('1');
  const [ultimasVendas, setUltimasVendas] = useState<Venda[]>([]);
  const [vendaVendedorId, setVendaVendedorId] = useState('');
  const [novoProdutoNome, setNovoProdutoNome] = useState('');
  const [novoProdutoPreco, setNovoProdutoPreco] = useState('');
  const [novoProdutoQtd, setNovoProdutoQtd] = useState('');
  const [novoProdutoDescricao, setNovoProdutoDescricao] = useState('');
  const [novoProdutoFoto, setNovoProdutoFoto] = useState('');

  const carregarMetaVendas = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch(`${BASE}/meta-vendas`);
      const data = await res.json();
      setMetaVendas(Number(data.meta || 10000));
      setVendidoVendas(Number(data.vendido || 0));
      const resV = await fetch(`${BASE}/vendas`);
      const dadosVendas = await resV.json();
      if (Array.isArray(dadosVendas)) setUltimasVendas(dadosVendas);
      else setUltimasVendas([]);
    } catch {
      /* ignora */
    }
  }, []);

  async function salvarMetaVendas(): Promise<void> {
    await fetch(`${BASE}/meta-vendas`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        valor: Number(novaMeta),
        tipo: tipoUsuario,
      }),
    });
    setNovaMeta('');
    await carregarMetaVendas();
  }

  async function registrarVenda(): Promise<void> {
    if (!vendaVendedorId) {
      alert('Escolhe quem vendeu!');
      return;
    }
    if (!vendaProdutoId) {
      alert('Escolhe o produto!');
      return;
    }
    const vendedor = pessoas.find((p) => p.id === Number(vendaVendedorId));
    const res = await fetch(`${BASE}/vendas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        produto_id: Number(vendaProdutoId),
        quantidade: Number(vendaQtd),
        vendedor_id: Number(vendaVendedorId),
        vendedor_nome: vendedor?.nome || '',
        tipo: tipoUsuario,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert('Erro do backend: ' + data.erro);
      return;
    }
    alert(
      `Venda registrada! ${vendedor?.nome} vendeu - R$ ${data.valorTotal}`,
    );
    setVendaVendedorId('');
    setVendaProdutoId('');
    setVendaQtd('1');
    await carregarMetaVendas();
    await carregarProdutos();
  }

  async function cadastrarProduto(): Promise<void> {
    if (!novoProdutoNome.trim()) {
      alert('Coloca o nome do produto!');
      return;
    }
    if (!novoProdutoPreco.trim()) {
      alert('Coloca o preço!');
      return;
    }
    if (!novoProdutoQtd.trim()) {
      alert('Coloca a quantidade');
      return;
    }
    try {
      const res = await fetch(`${BASE}/produtos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: novoProdutoNome.trim(),
          preco: Number(novoProdutoPreco),
          quantidade: Number(novoProdutoQtd),
          descricao: novoProdutoDescricao.trim(),
          imagem_url: novoProdutoFoto.trim() || null,
          setor: 'vendas',
          tipo: tipoUsuario,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.erro || 'Erro ao cadastrar produto');
        return;
      }
      alert('Produto cadastrado com sucesso!');
      setNovoProdutoNome('');
      setNovoProdutoPreco('');
      setNovoProdutoQtd('');
      setNovoProdutoDescricao('');
      setNovoProdutoFoto('');
      void carregarProdutos();
    } catch {
      alert('Erro ao conectar no backend');
    }
  }

  async function excluirProduto(id: number): Promise<void> {
    if (tipoUsuario !== 'admin') {
      alert('Só o admin pode excluir!');
      return;
    }
    if (!confirm('Tem certeza que quer excluir este produto?')) return;
    await fetch(`${BASE}/produtos/${id}?tipo=${tipoUsuario}`, {
      method: 'DELETE',
    });
    void carregarProdutos();
  }

  async function editarProduto(prod: Produto): Promise<void> {
    if (tipoUsuario !== 'admin') {
      alert('Só o admin pode editar!');
      return;
    }
    const novoNome = prompt('Novo nome:', prod.nome);
    if (novoNome === null) return;
    const novoPreco = prompt('Novo preço:', String(prod.preco));
    if (novoPreco === null) return;
    const novaQtd = prompt('Nova quantidade:', String(prod.quantidade));
    if (novaQtd === null) return;
    const novaDescricao = prompt('Nova descrição:', prod.descricao || '');
    await fetch(`${BASE}/produtos/${prod.id}?tipo=${tipoUsuario}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: novoNome,
        preco: Number(novoPreco),
        quantidade: Number(novaQtd),
        descricao: novaDescricao || '',
      }),
    });
    void carregarProdutos();
  }

  useEffect(() => {
    if (aba === 'vendas') void carregarMetaVendas();
  }, [aba, carregarMetaVendas]);

  if (aba !== 'vendas' || !temAcesso('vendas')) return null;

  return (

        <div>
          <h2 style={{ textAlign: 'center' }}>💰 Dashboard Vendas</h2>
          <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
            Aqui você vê quanto tem pra vender, se bateu a meta e o que está
            acabando!
          </p>
          {(() => {
            const totalEstoque = produtos.reduce(
              (soma, p) => soma + Number(p.preco) * Number(p.quantidade),
              0,
            );
            const totalQtd = produtos.reduce(
              (soma, p) => soma + Number(p.quantidade),
              0,
            );
            const maisCaro =
              produtos.length > 0
                ? produtos.reduce(
                    (a, b) => (Number(a.preco) > Number(b.preco) ? a : b),
                    produtos[0],
                  )
                : null;
            const maisBarato =
              produtos.length > 0
                ? produtos.reduce(
                    (a, b) => (Number(a.preco) < Number(b.preco) ? a : b),
                    produtos[0],
                  )
                : null;
            const quaseAcabando = produtos.filter(
              (p) => Number(p.quantidade) < 5,
            );
            return (
              <>
                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    flexWrap: 'wrap',
                    marginBottom: 12,
                  }}
                >
                  <div
                    style={{
                      background: '#1f2028',
                      padding: 16,
                      borderRadius: 12,
                      flex: 1,
                      minWidth: 160,
                      textAlign: 'center',
                      border: '1px solid #22c55e',
                    }}
                  >
                    <div style={{ fontSize: 26 }}>💰</div>
                    <div style={{ fontSize: 22, fontWeight: 800 }}>
                      R$ {totalEstoque.toFixed(2)}
                    </div>
                    <div style={{ fontSize: 12, color: '#9ca3af' }}>
                      Faturamento se vender tudo
                    </div>
                  </div>
                  <div
                    style={{
                      background: '#1f2028',
                      padding: 16,
                      borderRadius: 12,
                      flex: 1,
                      minWidth: 160,
                      textAlign: 'center',
                      border: '1px solid #3b82f6',
                    }}
                  >
                    <div style={{ fontSize: 26 }}>📦</div>
                    <div style={{ fontSize: 22, fontWeight: 800 }}>
                      {produtos.length} produtos / {totalQtd} unid.
                    </div>
                    <div style={{ fontSize: 12, color: '#9ca3af' }}>
                      Total em estoque
                    </div>
                  </div>
                  <div
                    style={{
                      background: '#1f2028',
                      padding: 16,
                      borderRadius: 12,
                      flex: 1,
                      minWidth: 160,
                      textAlign: 'center',
                      border: '1px solid #f59e0b',
                    }}
                  >
                    <div style={{ fontSize: 26 }}>🏆</div>
                    <div style={{ fontSize: 16, fontWeight: 800 }}>
                      {maisCaro
                        ? `${maisCaro.nome} - R$ ${maisCaro.preco}`
                        : '-'}
                    </div>
                    <div style={{ fontSize: 12, color: '#9ca3af' }}>
                      Produto mais caro
                    </div>
                  </div>
                  <div
                    style={{
                      background: '#1f2028',
                      padding: 16,
                      borderRadius: 12,
                      flex: 1,
                      minWidth: 160,
                      textAlign: 'center',
                      border: '1px solid #ec4899',
                    }}
                  >
                    <div style={{ fontSize: 26 }}>🔥</div>
                    <div style={{ fontSize: 16, fontWeight: 800 }}>
                      {maisBarato
                        ? `${maisBarato.nome} - R$ ${maisBarato.preco}`
                        : '-'}
                    </div>
                    <div style={{ fontSize: 12, color: '#9ca3af' }}>
                      Produto mais barato
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    background: '#1f2028',
                    padding: 16,
                    borderRadius: 12,
                    marginBottom: 12,
                    border: '1px solid #22c55e',
                  }}
                >
                  <h3 style={{ margin: '0 0 8px 0', textAlign: 'center' }}>
                    🎯 Meta do mês
                  </h3>
                  {temAcesso('admin') && (
                    <div
                      style={{
                        background: '#2e303a',
                        padding: 12,
                        borderRadius: 10,
                        marginBottom: 12,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          gap: 8,
                          justifyContent: 'center',
                          flexWrap: 'wrap',
                          marginBottom: 10,
                        }}
                      >
                        <label style={{ color: '#e5e7eb', fontSize: 13 }}>
                          Nova meta R${' '}
                          <input
                            type="number"
                            value={novaMeta}
                            onChange={(e) => setNovaMeta(e.target.value)}
                            placeholder={String(metaVendas)}
                            style={{
                              width: 100,
                              padding: 6,
                              borderRadius: 6,
                              background: '#1f2028',
                              color: '#fff',
                              border: '1px solid #4b5563',
                              marginLeft: 4,
                            }}
                          />
                        </label>
                        <button
                          onClick={() => void salvarMetaVendas()}
                          style={{
                            background: '#3b82f6',
                            color: '#fff',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: 6,
                            cursor: 'pointer',
                          }}
                        >
                          Salvar meta
                        </button>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          gap: 8,
                          justifyContent: 'center',
                          flexWrap: 'wrap',
                        }}
                      >
                        <select
                          value={vendaVendedorId}
                          onChange={(e) => setVendaVendedorId(e.target.value)}
                          style={{
                            padding: 10,
                            borderRadius: 8,
                            background: '#2e303a',
                            color: '#fff',
                            fontWeight: 600,
                          }}
                        >
                          <option value="">Quem vendeu?</option>
                          {pessoas
                            .filter(
                              (p) =>
                                (p.setor || 'admin') === 'vendas' ||
                                (p.setores || []).includes('vendas') ||
                                (p.setor || 'admin') === 'admin',
                            )
                            .map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.nome} - @{p.usuario}
                              </option>
                            ))}
                        </select>
                        <select
                          value={vendaProdutoId}
                          onChange={(e) => setVendaProdutoId(e.target.value)}
                          style={{
                            padding: 6,
                            borderRadius: 6,
                            background: '#1f2028',
                            color: '#fff',
                          }}
                        >
                          <option value="">Escolhe o produto vendido...</option>
                          {produtos.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nome} - R$ {p.preco} ({p.quantidade} em
                              estoque)
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          value={vendaQtd}
                          onChange={(e) => setVendaQtd(e.target.value)}
                          min="1"
                          style={{
                            width: 60,
                            padding: 6,
                            borderRadius: 6,
                            background: '#1f2028',
                            color: '#fff',
                            border: '1px solid #4b5563',
                          }}
                        />
                        <button
                          onClick={() => void registrarVenda()}
                          style={{
                            background: '#22c55e',
                            color: '#fff',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: 6,
                            cursor: 'pointer',
                            fontWeight: 700,
                          }}
                        >
                          Registrar venda
                        </button>
                      </div>
                    </div>
                  )}
                  {(() => {
                    const faltaMeta = Math.max(0, metaVendas - vendidoVendas);
                    const pctMeta =
                      metaVendas > 0
                        ? Math.min(
                            100,
                            Math.round((vendidoVendas / metaVendas) * 100),
                          )
                        : 0;
                    return (
                      <>
                        <p
                          style={{
                            textAlign: 'center',
                            color: '#e5e7eb',
                            fontSize: 14,
                          }}
                        >
                          Meta: <b>R$ {metaVendas.toFixed(2)}</b> | Já vendido:{' '}
                          <b style={{ color: '#22c55e' }}>
                            R$ {vendidoVendas.toFixed(2)}
                          </b>
                        </p>
                        <div
                          style={{
                            background: '#2e303a',
                            height: 22,
                            borderRadius: 20,
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${pctMeta}%`,
                              background:
                                pctMeta >= 100 ? '#22c55e' : '#f59e0b',
                              height: '100%',
                              textAlign: 'center',
                              color: '#fff',
                              fontWeight: 700,
                              fontSize: 13,
                              lineHeight: '22px',
                            }}
                          >
                            {pctMeta}%
                          </div>
                        </div>
                        <p
                          style={{
                            textAlign: 'center',
                            margin: '8px 0 0 0',
                            color: '#e5e7eb',
                            fontSize: 13,
                          }}
                        >
                          {pctMeta >= 100
                            ? '🎉 Meta batida! Parabéns!'
                            : `Falta R$ ${faltaMeta.toFixed(2)} pra bater a meta!`}
                          {tipoUsuario === 'vendas' && (
                            <>
                              <br />
                              <span style={{ color: '#9ca3af', fontSize: 12 }}>
                                A meta e as vendas são definidas pelo admin,
                                aqui é só visualização! 👀
                              </span>
                            </>
                          )}
                        </p>
                      </>
                    );
                  })()}
                  {ultimasVendas.length > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <h4 style={{ textAlign: 'center' }}>🧾 Últimas vendas</h4>
                      <ul style={{ padding: 0 }}>
                        {ultimasVendas.slice(0, 5).map((v) => (
                          <li
                            key={v.id}
                            style={{
                              background: '#2e303a',
                              padding: 8,
                              borderRadius: 8,
                              marginBottom: 6,
                              listStyle: 'none',
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: 13,
                            }}
                          >
                            <span>
                              <b>{v.vendedor_nome || 'Sem vendedor'}</b> vendeu{' '}
                              {v.quantidade}x {v.produto_nome}
                            </span>
                            <span>
                              <b>R$ {Number(v.valor_total).toFixed(2)}</b> -{' '}
                              {v.criado_em
                                ? new Date(v.criado_em).toLocaleDateString(
                                    'pt-BR',
                                  )
                                : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                {quaseAcabando.length > 0 && (
                  <div
                    style={{
                      background: '#7f1d1d',
                      padding: 14,
                      borderRadius: 12,
                      marginBottom: 12,
                      textAlign: 'center',
                    }}
                  >
                    <b>
                      ⚠ Atenção! {quaseAcabando.length} produto(s) quase
                      acabando:
                    </b>
                    <br />
                    <span style={{ fontSize: 13 }}>
                      {quaseAcabando
                        .map((p) => `${p.nome} (${p.quantidade} unid.)`)
                        .join(' • ')}
                    </span>
                  </div>
                )}
              </>
            );
          })()}
          {temAcesso('vendas') && (
            <div
              style={{
                background: '#1f2028',
                padding: 16,
                borderRadius: 12,
                marginBottom: 12,
                border: '1px solid #3b82f6',
              }}
            >
              <h3 style={{ margin: '0 0 10px 0', textAlign: 'center' }}>
                Cadastrar Produto Novo
              </h3>
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <input
                  placeholder="Nome do produto"
                  value={novoProdutoNome}
                  onChange={(e) => setNovoProdutoNome(e.target.value)}
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: '#2e303a',
                    color: '#fff',
                    border: '1px solid #4b5563',
                    minWidth: 200,
                  }}
                />
                <input
                  placeholder="Preço"
                  value={novoProdutoPreco}
                  onChange={(e) => setNovoProdutoPreco(e.target.value)}
                  style={{
                    width: 110,
                    padding: 10,
                    borderRadius: 8,
                    background: '#2e303a',
                    color: '#fff',
                    border: '1px solid #4b5563',
                  }}
                />
                <input
                  placeholder="Qtd"
                  value={novoProdutoQtd}
                  onChange={(e) => setNovoProdutoQtd(e.target.value)}
                  style={{
                    width: 70,
                    padding: 10,
                    borderRadius: 8,
                    background: '#2e303a',
                    color: '#fff',
                    border: '1px solid #4b5563',
                  }}
                />
                <input
                  placeholder="Descrição"
                  value={novoProdutoDescricao}
                  onChange={(e) => setNovoProdutoDescricao(e.target.value)}
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: '#2e303a',
                    color: '#fff',
                    border: '1px solid #4b5563',
                    minWidth: 100,
                  }}
                />
                <input
                  placeholder="Link da foto do produto"
                  value={novoProdutoFoto}
                  onChange={(e) => setNovoProdutoFoto(e.target.value)}
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: '#2e303a',
                    color: '#fff',
                    border: '1px solid #4b5563',
                    minWidth: 200,
                  }}
                />
                <button
                  onClick={() => void cadastrarProduto()}
                  style={{
                    background: '#3b82f6',
                    color: '#fff',
                    border: 'none',
                    padding: '10px 18px',
                    borderRadius: 8,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Cadastrar produto
                </button>
              </div>
            </div>
          )}
          <h3>Controle de Produtos - Time de Vendas</h3>
          {produtos.length === 0 ? (
            <p style={{ color: '#9ca3af' }}>Nenhum produto ainda.</p>
          ) : (
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                background: '#030303',
              }}
            >
              <thead>
                <tr
                  style={{
                    background: '#1bbe18',
                    color: '#030303',
                    textAlign: 'left',
                  }}
                >
                  <th style={{ padding: 8, border: '1px solid #030303' }}>
                    ID
                  </th>
                  <th style={{ padding: 8, border: '1px solid #030303' }}>
                    Nome
                  </th>
                  <th style={{ padding: 8, border: '1px solid #030303' }}>
                    Preço
                  </th>
                  <th style={{ padding: 8, border: '1px solid #030303' }}>
                    Qtd
                  </th>
                  <th style={{ padding: 8, border: '1px solid #030303' }}>
                    Descrição
                  </th>
                  <th style={{ padding: 8, border: '1px solid #030303' }}>
                    Total
                  </th>
                  <th style={{ padding: 8, border: '1px solid #030303' }}>
                    Status
                  </th>
                  {temAcesso('admin') && (
                    <th style={{ padding: 8, border: '1px solid #030303' }}>
                      Ações
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {produtos.map((p) => {
                  let status;
                  if (Number(p.quantidade) === 0)
                    status = (
                      <span
                        style={{
                          background: '#ef4444',
                          padding: '4px 8px',
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        ESGOTADO
                      </span>
                    );
                  else if (Number(p.quantidade) < 5)
                    status = (
                      <span
                        style={{
                          background: '#f59e0b',
                          padding: '4px 8px',
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        QUASE ACABANDO
                      </span>
                    );
                  else
                    status = (
                      <span
                        style={{
                          background: '#22c55e',
                          padding: '4px 8px',
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        EM ESTOQUE
                      </span>
                    );
                  return (
                    <tr key={p.id}>
                      <td style={{ padding: 8, border: '1px solid #030303' }}>
                        {p.id}
                      </td>
                      <td style={{ padding: 8, border: '1px solid #030303' }}>
                        <b>{p.nome}</b>
                      </td>
                      <td style={{ padding: 8, border: '1px solid #030303' }}>
                        R$ {p.preco}
                      </td>
                      <td style={{ padding: 8, border: '1px solid #030303' }}>
                        {p.quantidade}
                      </td>
                      <td style={{ padding: 8, border: '1px solid #030303' }}>
                        {p.descricao}
                      </td>
                      <td style={{ padding: 8, border: '1px solid #030303' }}>
                        R$ {(Number(p.preco) * Number(p.quantidade)).toFixed(2)}
                      </td>
                      <td style={{ padding: 8, border: '1px solid #030303' }}>
                        {status}
                      </td>
                      {temAcesso('admin') && (
                        <td style={{ padding: 8, border: '1px solid #030303' }}>
                          <button
                            onClick={() => void editarProduto(p)}
                            style={{
                              background: '#f59e0b',
                              color: '#fff',
                              border: 'none',
                              padding: '6px 10px',
                              borderRadius: 6,
                              marginRight: 6,
                              cursor: 'pointer',
                            }}
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => void excluirProduto(p.id)}
                            style={{
                              background: '#ef4444',
                              color: '#fff',
                              border: 'none',
                              padding: '6px 10px',
                              borderRadius: 6,
                              cursor: 'pointer',
                            }}
                          >
                            Excluir
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
  );
}
