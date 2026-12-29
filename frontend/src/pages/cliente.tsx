import { useState, type Dispatch, type SetStateAction } from 'react';
import FeedbackMessage from '../Componentes/FeedbackMessage';
import Botao from '../Componentes/botao';

type Produto = Readonly<{
  id: number;
  nome: string;
  preco: number | string;
  quantidade: number | string;
  descricao?: string | null;
  imagem_url?: string | null;
}>;

type ClienteProps = Readonly<{
  produtos: Produto[];
  carrinho: Record<number, number>;
  setCarrinho: Dispatch<SetStateAction<Record<number, number>>>;
  statusProdutos: StatusProdutos;
  erroProdutos: string;
  temAcessoCliente: boolean;
  ehCliente: boolean;
  idPessoaLogada: number | null;
  token: string;
  carregarProdutos: () => Promise<void>;
}>;

type PedidoResponse = Readonly<{
  id?: number;
  valor_total?: number | string;
  erro?: string;
}>;

type StatusProdutos = 'idle' | 'loading' | 'success' | 'error';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export default function Cliente({
  produtos,
  carrinho,
  setCarrinho,
  statusProdutos,
  erroProdutos,
  temAcessoCliente,
  ehCliente,
  idPessoaLogada,
  token,
  carregarProdutos,
}: ClienteProps) {
  if (!temAcessoCliente) return null;

  return (
    <ClienteLoja
      produtos={produtos}
      carrinho={carrinho}
      setCarrinho={setCarrinho}
      statusProdutos={statusProdutos}
      erroProdutos={erroProdutos}
      ehCliente={ehCliente}
      idPessoaLogada={idPessoaLogada}
      token={token}
      carregarProdutos={carregarProdutos}
    />
  );
}

type ClienteLojaProps = Readonly<{
  produtos: Produto[];
  carrinho: Record<number, number>;
  setCarrinho: Dispatch<SetStateAction<Record<number, number>>>;
  statusProdutos: StatusProdutos;
  erroProdutos: string;
  ehCliente: boolean;
  idPessoaLogada: number | null;
  token: string;
  carregarProdutos: () => Promise<void>;
}>;

function ClienteLoja({
  produtos,
  carrinho,
  setCarrinho,
  statusProdutos,
  erroProdutos,
  ehCliente,
  idPessoaLogada,
  token,
  carregarProdutos,
}: ClienteLojaProps) {
  const [enviandoPedido, setEnviandoPedido] = useState(false);
  const [mensagemPedido, setMensagemPedido] = useState('');
  const [erroPedido, setErroPedido] = useState(false);
  const itens = produtos.filter((produto) => carrinho[produto.id]);
  const disponiveis = produtos.filter(
    (produto) => Number(produto.quantidade) > 0,
  );
  const quantidadeTotal = itens.reduce(
    (total, produto) => total + carrinho[produto.id],
    0,
  );
  const valorTotal = itens.reduce(
    (total, produto) => total + Number(produto.preco) * carrinho[produto.id],
    0,
  );

  function adicionar(produto: Produto) {
    setCarrinho((atual) => {
      const quantidadeAtual = atual[produto.id] || 0;
      if (quantidadeAtual >= Number(produto.quantidade)) return atual;
      return { ...atual, [produto.id]: quantidadeAtual + 1 };
    });
  }

  function alterarQuantidade(produto: Produto, delta: number) {
    setCarrinho((atual) => {
      const novaQuantidade = (atual[produto.id] || 0) + delta;
      if (novaQuantidade <= 0) {
        const restante = { ...atual };
        delete restante[produto.id];
        return restante;
      }
      if (novaQuantidade > Number(produto.quantidade)) return atual;
      return { ...atual, [produto.id]: novaQuantidade };
    });
  }

  async function finalizarPedido() {
    if (
      !ehCliente ||
      !idPessoaLogada ||
      !token ||
      itens.length === 0 ||
      statusProdutos !== 'success'
    )
      return;

    setEnviandoPedido(true);
    setMensagemPedido('');
    setErroPedido(false);
    try {
      const res = await fetch(`${BASE}/pedidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          pessoa_id: idPessoaLogada,
          itens: itens.map((produto) => ({
            produto_id: produto.id,
            quantidade: carrinho[produto.id],
          })),
        }),
      });
      const data = (await res.json()) as PedidoResponse;
      if (!res.ok) {
        setErroPedido(true);
        setMensagemPedido(data.erro || 'Não foi possível registrar o pedido.');
        if (res.status === 409) await carregarProdutos();
        return;
      }
      if (typeof data.id !== 'number' || data.valor_total == null) {
        throw new Error('O backend retornou uma confirmação de pedido inválida.');
      }

      setCarrinho({});
      setMensagemPedido(
        `Pedido #${data.id} confirmado. Total: ${moeda.format(Number(data.valor_total))}. O estoque foi atualizado.`,
      );
      await carregarProdutos();
    } catch (error) {
      setErroPedido(true);
      setMensagemPedido(
        error instanceof Error
          ? error.message
          : 'Erro ao conectar com o servidor.',
      );
    } finally {
      setEnviandoPedido(false);
    }
  }

  return (
    <main>
      <header style={{ textAlign: 'center', marginBottom: 24 }}>
        <h1 style={{ marginBottom: 8 }}>Nossa loja</h1>
        <p style={{ color: '#9ca3af', margin: 0 }}>
          Confira os produtos disponíveis e adicione seus favoritos ao carrinho.
        </p>
      </header>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 20,
          alignItems: 'start',
        }}
      >
        <section>
          <h2>Produtos à venda</h2>
          {statusProdutos === 'idle' || statusProdutos === 'loading' ? (
            <FeedbackMessage tone="info">
              Carregando produtos...
            </FeedbackMessage>
          ) : statusProdutos === 'error' ? (
            <div>
              <FeedbackMessage tone="error">
                {erroProdutos || 'Não foi possível carregar os produtos.'}
              </FeedbackMessage>
              <Botao
                type="button"
                onClick={() => void carregarProdutos()}
              >
                Tentar novamente
              </Botao>
            </div>
          ) : disponiveis.length === 0 ? (
            <p style={{ color: '#9ca3af' }}>
              No momento, não há produtos disponíveis.
            </p>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 12,
              }}
            >
              {disponiveis.map((produto) => {
                const quantidadeNoCarrinho = carrinho[produto.id] || 0;
                const semEstoque =
                  quantidadeNoCarrinho >= Number(produto.quantidade);

                return (
                  <article
                    key={produto.id}
                    style={{
                      background: '#1f2028',
                      padding: 16,
                      borderRadius: 12,
                    }}
                  >
                    {produto.imagem_url && (
                      <img
                        src={produto.imagem_url}
                        alt={produto.nome}
                        style={{
                          width: '100%',
                          height: 160,
                          objectFit: 'cover',
                          borderRadius: 8,
                        }}
                      />
                    )}
                    <h3>{produto.nome}</h3>
                    {produto.descricao && (
                      <p style={{ color: '#9ca3af' }}>{produto.descricao}</p>
                    )}
                    <p style={{ fontSize: 18, fontWeight: 700 }}>
                      {moeda.format(Number(produto.preco))}
                    </p>
                    <p style={{ color: '#9ca3af', fontSize: 13 }}>
                      {Math.max(
                        0,
                        Number(produto.quantidade) - quantidadeNoCarrinho,
                      )}{' '}
                      disponível(is)
                    </p>
                    <Botao
                      type="button"
                      onClick={() => adicionar(produto)}
                      disabled={semEstoque}
                      style={{
                        width: '100%',
                        background: semEstoque ? '#4b5563' : '#0ea5e9',
                        color: '#fff',
                        border: 'none',
                        padding: '10px 14px',
                        borderRadius: 8,
                        cursor: semEstoque ? 'not-allowed' : 'pointer',
                        fontWeight: 700,
                      }}
                    >
                      {semEstoque
                        ? 'Estoque no carrinho'
                        : 'Adicionar ao carrinho'}
                    </Botao>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <aside
          aria-label="Carrinho de compras"
          style={{
            background: '#1f2028',
            padding: 20,
            borderRadius: 12,
            position: 'sticky',
            top: 16,
          }}
        >
          <h2
            style={{ marginTop: 0 }}
            aria-live="polite"
            aria-atomic="true"
          >
            🛒 Carrinho ({quantidadeTotal})
          </h2>
          {itens.length === 0 ? (
            <p style={{ color: '#9ca3af' }}>Seu carrinho está vazio.</p>
          ) : (
            <>
              {itens.map((produto) => (
                <div
                  key={produto.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 0',
                    borderBottom: '1px solid #374151',
                  }}
                >
                  <div>
                    <strong>{produto.nome}</strong>
                    <div style={{ color: '#9ca3af', fontSize: 13 }}>
                      {moeda.format(Number(produto.preco))} cada
                    </div>
                    <div style={{ color: '#9ca3af', fontSize: 13 }}>
                      Subtotal:{' '}
                      {moeda.format(
                        Number(produto.preco) * carrinho[produto.id],
                      )}
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      flexShrink: 0,
                    }}
                  >
                    <Botao
                      type="button"
                      aria-label={`Remover uma unidade de ${produto.nome}`}
                      onClick={() => alterarQuantidade(produto, -1)}
                      disabled={enviandoPedido}
                    >
                      −
                    </Botao>
                    <span>{carrinho[produto.id]}</span>
                    <Botao
                      type="button"
                      aria-label={`Adicionar uma unidade de ${produto.nome}`}
                      onClick={() => alterarQuantidade(produto, 1)}
                      disabled={
                        enviandoPedido ||
                        carrinho[produto.id] >= Number(produto.quantidade)
                      }
                    >
                      +
                    </Botao>
                    <Botao
                      type="button"
                      aria-label={`Remover ${produto.nome} do carrinho`}
                      disabled={enviandoPedido}
                      onClick={() =>
                        setCarrinho((atual) => {
                          const restante = { ...atual };
                          delete restante[produto.id];
                          return restante;
                        })
                      }
                    >
                      Remover
                    </Botao>
                  </div>
                </div>
              ))}
              <p
                style={{ textAlign: 'right', fontSize: 18, fontWeight: 700 }}
                aria-live="polite"
                aria-atomic="true"
              >
                Total: {moeda.format(valorTotal)}
              </p>
              {ehCliente && idPessoaLogada ? (
                <Botao
                  type="button"
                  onClick={() => void finalizarPedido()}
                  disabled={enviandoPedido || statusProdutos !== 'success'}
                  style={{
                    width: '100%',
                    background: '#22c55e',
                    color: '#fff',
                    border: 'none',
                    padding: '12px 14px',
                    borderRadius: 8,
                    cursor: enviandoPedido ? 'wait' : 'pointer',
                    fontWeight: 700,
                    marginBottom: 8,
                  }}
                >
                  {enviandoPedido ? 'Confirmando...' : 'Finalizar pedido'}
                </Botao>
              ) : (
                <p style={{ color: '#9ca3af', fontSize: 13 }}>
                  Para finalizar, entre com uma conta do setor Cliente.
                </p>
              )}
              {mensagemPedido && (
                <FeedbackMessage tone={erroPedido ? 'error' : 'success'}>
                  {mensagemPedido}
                </FeedbackMessage>
              )}
              <Botao
                type="button"
                onClick={() => setCarrinho({})}
                disabled={enviandoPedido}
                style={{
                  width: '100%',
                  background: '#4b5563',
                  color: '#fff',
                  border: 'none',
                  padding: '10px 14px',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                Limpar carrinho
              </Botao>
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
