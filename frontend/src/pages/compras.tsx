import { lazy, Suspense, useCallback, useEffect, useState } from 'react';

const LazyAnuncio = lazy(() => import('./anuncio'));

export type FornecedorCompras = {
  fornecedor_id: number;
  empresa: string;
  nome?: string;
  telefone: string;
  bairro: string;
  cidade: string;
  estado: string;
  produto_id: number;
  produto_nome: string;
  preco_atacado: number;
  quantidade_minima: number;
  valor_total: number;
  prazo_entrega_dias: number;
};

type ComprasProps = Readonly<{
  aba: 'compras' | 'anuncio-compras';
  tipoUsuario: string;
  nomeLogado: string;
  usuario: string;
  produtos: Array<{
    id: number;
    nome: string;
    preco: number | string;
    descricao?: string | null;
    imagem_url?: string | null;
  }>;
  carregarProdutos: () => Promise<void>;
}>;

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function agruparFornecedoresPorEmpresa(fornecedores: FornecedorCompras[]) {
  return fornecedores.reduce<Record<string, FornecedorCompras[]>>(
    (empresas, fornecedor) => {
      empresas[fornecedor.empresa] = empresas[fornecedor.empresa] ?? [];
      empresas[fornecedor.empresa].push(fornecedor);
      return empresas;
    },
    {},
  );
}

export default function Compras({
  aba,
  tipoUsuario,
  nomeLogado,
  usuario,
  produtos,
  carregarProdutos,
}: ComprasProps) {
  const [fornecedoresCompras, setFornecedoresCompras] = useState<
    FornecedorCompras[]
  >([]);
  const [precoVendaPorProduto, setPrecoVendaPorProduto] = useState<
    Record<number, number>
  >({});
  const [resumo, setResumo] = useState({
    faturamento_total: 0,
    valor_investimento: 0,
  });
  const [pedidoEnviado, setPedidoEnviado] = useState('');
  const empresas = agruparFornecedoresPorEmpresa(fornecedoresCompras);

  const carregarCompras = useCallback(async (): Promise<void> => {
    try {
      const rResumo = await fetch(`${BASE}/compras/resumo?tipo=${tipoUsuario}`);
      const resumoCompras = await rResumo.json();
      setResumo({
        faturamento_total: Number(resumoCompras.faturamento_total || 0),
        valor_investimento: Number(resumoCompras.valor_investimento || 0),
      });
      const res = await fetch(`${BASE}/compras/produtos?tipo=${tipoUsuario}`);
      const produtosCompras = await res.json();
      if (!Array.isArray(produtosCompras)) return;
      const mapa: Record<number, number> = {};
      for (const produto of produtosCompras)
        mapa[produto.id] = Number(produto.preco);
      setPrecoVendaPorProduto(mapa);
      const listasFornecedores = await Promise.all(
        produtosCompras.map(async (produto) => {
          const r = await fetch(
            `${BASE}/produtos/${produto.id}/fornecedores?tipo=${tipoUsuario}&cidade=Manaus&estado=AM`,
          );
          const lista = await r.json();
          return Array.isArray(lista) ? lista.map((fornecedor) => {
            const precoAtacado = Number(fornecedor.preco_atacado || 0);
            const quantidadeMinima = Number(fornecedor.quantidade_minima || 0);
            return {
              ...fornecedor,
              empresa: fornecedor.empresa || fornecedor.nome || 'Sem nome',
              produto_id: produto.id,
              produto_nome: produto.nome,
              preco_atacado: precoAtacado,
              quantidade_minima: quantidadeMinima,
              valor_total: Number(
                fornecedor.valor_total ?? precoAtacado * quantidadeMinima,
              ),
              prazo_entrega_dias: Number(fornecedor.prazo_entrega_dias || 0),
            };
          }) : [];
        }),
      );
      setFornecedoresCompras(listasFornecedores.flat());
    } catch {
      /* ignora */
    }
  }, [tipoUsuario]);

  async function solicitarCompra(
    fornecedor: FornecedorCompras,
  ): Promise<void> {
    const quantidadeTexto = prompt(
      `Quantas unidades de ${fornecedor.produto_nome} comprar de ${fornecedor.empresa}?\nMínimo: ${fornecedor.quantidade_minima} unid.`,
      String(fornecedor.quantidade_minima),
    );
    if (!quantidadeTexto) return;
    const quantidade = Number(quantidadeTexto);
    if (isNaN(quantidade) || quantidade <= 0) {
      alert('Coloca uma quantidade válida!');
      return;
    }
    try {
      const res = await fetch(`${BASE}/compras/solicitar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          produto_id: fornecedor.produto_id,
          fornecedor_id: fornecedor.fornecedor_id,
          quantidade,
          solicitado_por: nomeLogado || usuario || 'compras',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.erro || 'Erro ao enviar solicitação');
        return;
      }
      setPedidoEnviado(`${fornecedor.empresa}-${fornecedor.produto_id}`);
      alert(
        `Solicitação enviada para o admin aprovar!\n${quantidade}x ${fornecedor.produto_nome} - R$ ${Number(data.valor_total).toFixed(2)}`,
      );
    } catch {
      alert('Erro ao conectar no backend');
    }
  }

  useEffect(() => {
    if (aba === 'compras') void carregarCompras();
    void carregarProdutos();
  }, [aba, carregarCompras, carregarProdutos]);

  if (aba === 'anuncio-compras') {
    return (
      <Suspense
        fallback={
          <div role="status" aria-live="polite">
            Carregando anúncio...
          </div>
        }
      >
        <LazyAnuncio produtos={produtos} />
      </Suspense>
    );
  }

  return (
    <div>
      <h2 style={{ textAlign: 'center' }}>Compras - Atacado</h2>
      <p style={{ textAlign: 'center', color: '#9ca3af' }}>
        Manaus / AM - só empresas daqui
      </p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <div
          style={{
            background: '#1f2028',
            padding: 16,
            borderRadius: 12,
            flex: 1,
            minWidth: 220,
            textAlign: 'center',
            border: '1px solid #22c55e',
          }}
        >
          <div style={{ fontSize: 26 }}>💰</div>
          <div style={{ fontSize: 22, fontWeight: 800 }}>
            R$ {resumo.valor_investimento.toFixed(2)}
          </div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>Valor para investimento</div>
          <div style={{ fontSize: 12, color: '#9ca3af' }}>
            Lucro em cima de cada venda feita em Vendas
            <br />
            (Venda - Atacado) x Qtd vendida
          </div>
        </div>
        <div
          style={{
            background: '#1f2028',
            padding: 16,
            borderRadius: 12,
            flex: 1,
            minWidth: 220,
            textAlign: 'center',
            border: '1px solid #3b82f6',
          }}
        >
          <div style={{ fontSize: 26 }}>📈</div>
          <div style={{ fontSize: 22, fontWeight: 800 }}>
            R$ {resumo.faturamento_total.toFixed(2)}
          </div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>Faturamento total (lucro)</div>
          <div style={{ fontSize: 12, color: '#9ca3af' }}>
            Só a margem: (Venda - Atacado) x Qtd vendida
          </div>
        </div>
      </div>
      {Object.keys(empresas).length === 0 ? (
        <p style={{ textAlign: 'center', color: '#9ca3af' }}>
          Nenhuma empresa em Manaus/AM ainda.
        </p>
      ) : (
        <div className="compras-fornecedores-grid">
          {Object.entries(empresas).map(([empresa, itens]) => (
            <div
              key={empresa}
              style={{
                background: '#1f2028',
                padding: 16,
                borderRadius: 12,
                border: '1px solid #8b5cf6',
              }}
              className="compras-fornecedor-card"
            >
              <h3 style={{ marginTop: 0 }}>{empresa}</h3>
              <p style={{ color: '#c4b5fd', fontSize: 13 }}>
                {itens[0].bairro} - {itens[0].cidade}/{itens[0].estado} - {itens[0].telefone}
              </p>
              {itens.map((fornecedor) => {
                const precoVenda = precoVendaPorProduto[fornecedor.produto_id] || 0;
                const economia = precoVenda - Number(fornecedor.preco_atacado);
                const produto = produtos.find((item) => item.id === fornecedor.produto_id);
                return (
                  <div
                    key={`${fornecedor.fornecedor_id}-${fornecedor.produto_id}`}
                    style={{
                      background: '#2e303a',
                      padding: 12,
                      borderRadius: 10,
                      marginBottom: 10,
                    }}
                  >
                    {produto?.imagem_url ? (
                      <img
                        src={produto.imagem_url}
                        alt={fornecedor.produto_nome}
                        style={{
                          width: '100%',
                          height: 120,
                          objectFit: 'cover',
                          borderRadius: 8,
                          marginBottom: 6,
                        }}
                      />
                    ) : null}
                    <b>{fornecedor.produto_nome}</b>
                    <p style={{ margin: '6px 0', fontSize: 13 }}>
                      Venda: <b>R$ {precoVenda.toFixed(2)}</b> | Atacado:{' '}
                      <b>R$ {Number(fornecedor.preco_atacado).toFixed(2)}</b>
                      <br />
                      <span style={{ color: '#22c55e', fontWeight: 700 }}>
                        Você economiza R$ {economia.toFixed(2)} por unidade
                      </span>
                      <br />
                      Mínimo: <b>{fornecedor.quantidade_minima} unid.</b> | Prazo:{' '}
                      {fornecedor.prazo_entrega_dias} dias
                    </p>
                    <p style={{ fontSize: 16, fontWeight: 800, color: '#22c55e', margin: '6px 0 2px 0' }}>
                      Total do lote mínimo: R$ {Number(fornecedor.valor_total).toFixed(2)}
                    </p>
                    <p style={{ fontSize: 12, color: '#9ca3af', margin: '0 0 8px 0' }}>
                      {fornecedor.quantidade_minima} unid. x R$ {Number(fornecedor.preco_atacado).toFixed(2)}
                    </p>
                    <button
                      onClick={() => void solicitarCompra(fornecedor)}
                      style={{
                        background: '#22c55e',
                        color: '#fff',
                        border: 'none',
                        padding: '8px 14px',
                        borderRadius: 8,
                        cursor: 'pointer',
                        width: '100%',
                        fontWeight: 700,
                      }}
                    >
                      {pedidoEnviado === `${empresa}-${fornecedor.produto_id}`
                        ? 'Pedido enviado ✓'
                        : 'Comprar'}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
