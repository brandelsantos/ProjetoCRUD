import { useCallback, useEffect, useState } from 'react';
import FeedbackMessage from '../Componentes/FeedbackMessage';
import Botao from '../Componentes/botao';

type PedidoItem = {
  produto_nome: string;
  quantidade: number;
  preco_unitario: number | string;
  subtotal: number | string;
};

const SITUACOES = [
  { valor: 'pedido_finalizado', nome: 'Pedido finalizado', cor: '#2563eb' },
  { valor: 'em_andamento', nome: 'Pedido em andamento', cor: '#d97706' },
  { valor: 'pedido_enviado', nome: 'Pedido enviado', cor: '#7c3aed' },
  { valor: 'pedido_separado', nome: 'Pedido separado', cor: '#0891b2' },
  { valor: 'pedido_cancelado', nome: 'Pedido cancelado', cor: '#dc2626' },
] as const;

type SituacaoPedido = (typeof SITUACOES)[number]['valor'];
type FiltroSituacao = 'todos' | SituacaoPedido;

type PedidoCliente = {
  id: number;
  cliente_nome: string;
  valor_total: number | string;
  status: SituacaoPedido;
  criado_em: string;
  itens: PedidoItem[];
};

type FornecimentosProps = Readonly<{
  aba: 'fornecimentos';
  temAcesso: boolean;
  token: string;
}>;

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function normalizarSituacao(status: string): SituacaoPedido {
  if (status === 'em_separacao') return 'em_andamento';
  return (
    SITUACOES.find((situacao) => situacao.valor === status)?.valor ||
    'pedido_finalizado'
  );
}

export default function Fornecimentos({
  aba,
  temAcesso,
  token,
}: FornecimentosProps) {
  const [pedidos, setPedidos] = useState<PedidoCliente[]>([]);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [pedidoAtualizando, setPedidoAtualizando] = useState<number | null>(null);
  const [filtro, setFiltro] = useState<FiltroSituacao>('todos');

  const carregarPedidos = useCallback(async (): Promise<void> => {
    if (!token) return;
    setCarregando(true);
    setErro('');
    setSucesso('');
    try {
      const res = await fetch(`${BASE}/pedidos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as PedidoCliente[] | { erro?: string };
      if (!res.ok) {
        throw new Error(
          !Array.isArray(data) && data.erro
            ? data.erro
            : 'Erro ao carregar os pedidos',
        );
      }
      if (!Array.isArray(data)) {
        throw new Error('Resposta invalida de pedidos');
      }
      setPedidos(
        data.map((pedido) => ({
          ...pedido,
          status: normalizarSituacao(pedido.status),
        })),
      );
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Erro ao carregar os pedidos');
    } finally {
      setCarregando(false);
    }
  }, [token]);

  async function atualizarSituacao(
    pedidoId: number,
    status: SituacaoPedido,
  ): Promise<void> {
    if (
      status === 'pedido_cancelado' &&
      !confirm(`Cancelar o pedido #${pedidoId}? Esta alteração será registrada.`)
    )
      return;
    setPedidoAtualizando(pedidoId);
    setErro('');
    setSucesso('');
    try {
      const res = await fetch(`${BASE}/pedidos/${pedidoId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as { erro?: string; status?: string };
      if (!res.ok) {
        throw new Error(data.erro || 'Não foi possível atualizar o pedido');
      }
      setPedidos((atuais) =>
        atuais.map((pedido) =>
          pedido.id === pedidoId
            ? { ...pedido, status: normalizarSituacao(data.status || status) }
            : pedido,
        ),
      );
      setSucesso(`Situação do pedido #${pedidoId} atualizada.`);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível atualizar o pedido',
      );
    } finally {
      setPedidoAtualizando(null);
    }
  }

  useEffect(() => {
    if (aba === 'fornecimentos' && temAcesso) {
      void carregarPedidos();
    }
  }, [aba, temAcesso, carregarPedidos]);

  if (!temAcesso) return null;

  const pedidosFiltrados =
    filtro === 'todos'
      ? pedidos
      : pedidos.filter((pedido) => pedido.status === filtro);

  return (
    <main>
      <h2 style={{ textAlign: 'center' }}>Fornecimentos</h2>
      <p style={{ textAlign: 'center', color: '#9ca3af' }}>
        Pedidos recebidos da loja apos o cliente finalizar a compra
      </p>

      <section
        style={{
          background: '#2e303a',
          padding: 16,
          borderRadius: 12,
        }}
      >
        <h3 style={{ marginTop: 0 }}>Movimentações por situação</h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 10,
            marginBottom: 20,
          }}
        >
          <Botao
            type="button"
            onClick={() => setFiltro('todos')}
            aria-pressed={filtro === 'todos'}
            style={{
              background: filtro === 'todos' ? '#374151' : '#1f2028',
              color: '#fff',
              border: filtro === 'todos' ? '2px solid #9ca3af' : '1px solid #4b5563',
              padding: 12,
              borderRadius: 10,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <span style={{ display: 'block', fontWeight: 700 }}>Todos os pedidos</span>
            <span>{pedidos.length}</span>
          </Botao>
          {SITUACOES.map((situacao) => {
            const quantidade = pedidos.filter(
              (pedido) => pedido.status === situacao.valor,
            ).length;
            return (
              <Botao
                key={situacao.valor}
                type="button"
                onClick={() => setFiltro(situacao.valor)}
                aria-pressed={filtro === situacao.valor}
                style={{
                  background: filtro === situacao.valor ? situacao.cor : '#1f2028',
                  color: '#fff',
                  border:
                    filtro === situacao.valor
                      ? `2px solid ${situacao.cor}`
                      : '1px solid #4b5563',
                  padding: 12,
                  borderRadius: 10,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ display: 'block', fontWeight: 700 }}>
                  {situacao.nome}
                </span>
                <span>{quantidade}</span>
              </Botao>
            );
          })}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 12,
          }}
        >
          <h3 style={{ margin: 0 }}>
            {filtro === 'todos'
              ? `Pedidos recebidos - ${pedidos.length}`
              : `${SITUACOES.find((situacao) => situacao.valor === filtro)?.nome} - ${pedidosFiltrados.length}`}
          </h3>
          <Botao
            type="button"
            onClick={() => void carregarPedidos()}
            disabled={carregando}
            style={{
              background: '#3b82f6',
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: 8,
              cursor: carregando ? 'wait' : 'pointer',
            }}
          >
            {carregando ? 'Atualizando...' : 'Atualizar'}
          </Botao>
        </div>

        {erro && <FeedbackMessage tone="error">{erro}</FeedbackMessage>}
        {sucesso && <FeedbackMessage tone="success">{sucesso}</FeedbackMessage>}
        {carregando && (
          <p role="status" aria-live="polite">
            Carregando pedidos...
          </p>
        )}
        {!erro && pedidos.length === 0 && !carregando && (
          <p>Nenhum pedido recebido ainda.</p>
        )}
        {!erro && pedidos.length > 0 && pedidosFiltrados.length === 0 && (
          <p>Nenhum pedido nesta situação.</p>
        )}
        {pedidosFiltrados.map((pedido) => (
          <article
            key={pedido.id}
            style={{
              background: '#1f2028',
              padding: 14,
              borderRadius: 10,
              marginBottom: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <b>Pedido #{pedido.id} - {pedido.cliente_nome}</b>
              <span
                style={{
                  background:
                    SITUACOES.find((situacao) => situacao.valor === pedido.status)
                      ?.cor || '#374151',
                  color: '#fff',
                  padding: '4px 8px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {SITUACOES.find((situacao) => situacao.valor === pedido.status)?.nome}
              </span>
            </div>
            <div style={{ color: '#9ca3af', fontSize: 13, marginBottom: 8 }}>
              {new Date(pedido.criado_em).toLocaleString('pt-BR')}
            </div>
            {pedido.itens.map((item, index) => (
              <div
                key={`${pedido.id}-${item.produto_nome}-${index}`}
                style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
              >
                <span>{item.quantidade} × {item.produto_nome}</span>
                <b>R$ {Number(item.subtotal).toFixed(2)}</b>
              </div>
            ))}
            <div
              style={{
                borderTop: '1px solid #4b5563',
                marginTop: 8,
                paddingTop: 8,
                textAlign: 'right',
                color: '#22c55e',
              }}
            >
              <b>Total: R$ {Number(pedido.valor_total).toFixed(2)}</b>
            </div>
            <div
              aria-label={`Atualizar situação do pedido ${pedido.id}`}
              style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}
            >
              {SITUACOES.map((situacao) => (
                <Botao
                  key={situacao.valor}
                  type="button"
                  onClick={() => void atualizarSituacao(pedido.id, situacao.valor)}
                  disabled={
                    pedidoAtualizando === pedido.id ||
                    pedido.status === situacao.valor
                  }
                  aria-pressed={pedido.status === situacao.valor}
                  style={{
                    background: situacao.cor,
                    color: '#fff',
                    border:
                      pedido.status === situacao.valor
                        ? '2px solid #fff'
                        : '2px solid transparent',
                    padding: '7px 10px',
                    borderRadius: 8,
                    cursor:
                      pedidoAtualizando === pedido.id ||
                      pedido.status === situacao.valor
                        ? 'not-allowed'
                        : 'pointer',
                    opacity: pedidoAtualizando === pedido.id ? 0.6 : 1,
                  }}
                >
                  {pedidoAtualizando === pedido.id
                    ? 'Salvando...'
                    : situacao.nome}
                </Botao>
              ))}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
