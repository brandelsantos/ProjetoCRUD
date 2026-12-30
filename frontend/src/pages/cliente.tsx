import { useState, type Dispatch, type SetStateAction } from 'react';
import FeedbackMessage from '../Componentes/FeedbackMessage';
import Botao from '../Componentes/botao';
import { apiFetch } from '../services/api';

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
      const res = await apiFetch('/pedidos', {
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
      <header className="text-center mb-[24px]">
        <h1 className="mb-[8px]">Nossa loja</h1>
        <p className="text-[#9ca3af] m-[0px]">
          Confira os produtos disponíveis e adicione seus favoritos ao carrinho.
        </p>
      </header>

      <div
        className="grid [grid-template-columns:repeat(auto-fit,_minmax(280px,_1fr))] gap-[20px] [align-items:start]"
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
                tipo="primario"
                type="button"
                onClick={() => void carregarProdutos()}
              >
                Tentar novamente
              </Botao>
            </div>
          ) : disponiveis.length === 0 ? (
            <p className="text-[#9ca3af]">
              No momento, não há produtos disponíveis.
            </p>
          ) : (
            <div
              className="grid [grid-template-columns:repeat(auto-fit,_minmax(220px,_1fr))] gap-[12px]"
            >
              {disponiveis.map((produto) => {
                const quantidadeNoCarrinho = carrinho[produto.id] || 0;
                const semEstoque =
                  quantidadeNoCarrinho >= Number(produto.quantidade);

                return (
                  <article
                    key={produto.id}
                    className="bg-[#1f2028] p-[16px] rounded-[12px]"
                  >
                    {produto.imagem_url && (
                      <img
                        src={produto.imagem_url}
                        alt={produto.nome}
                        className="w-full h-[160px] object-cover rounded-[8px]"
                      />
                    )}
                    <h3>{produto.nome}</h3>
                    {produto.descricao && (
                      <p className="text-[#9ca3af]">{produto.descricao}</p>
                    )}
                    <p className="text-[18px] font-bold">
                      {moeda.format(Number(produto.preco))}
                    </p>
                    <p className="text-[#9ca3af] text-[13px]">
                      {Math.max(
                        0,
                        Number(produto.quantidade) - quantidadeNoCarrinho,
                      )}{' '}
                      disponível(is)
                    </p>
                    <Botao
                      tipo={semEstoque ? 'secundario' : 'primario'}
                      type="button"
                      onClick={() => adicionar(produto)}
                      disabled={semEstoque}
                      className="w-full" style={{ cursor: semEstoque ? 'not-allowed' : 'pointer' }}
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
          className="bg-[#1f2028] p-[20px] rounded-[12px] sticky top-[16px]"
        >
          <h2
            className="mt-[0px]"
            aria-live="polite"
            aria-atomic="true"
          >
            🛒 Carrinho ({quantidadeTotal})
          </h2>
          {itens.length === 0 ? (
            <p className="text-[#9ca3af]">Seu carrinho está vazio.</p>
          ) : (
            <>
              {itens.map((produto) => (
                <div
                  key={produto.id}
                  className="flex justify-between items-center gap-[12px] p-[12px_0] [border-bottom:1px_solid_#374151]"
                >
                  <div>
                    <strong>{produto.nome}</strong>
                    <div className="text-[#9ca3af] text-[13px]">
                      {moeda.format(Number(produto.preco))} cada
                    </div>
                    <div className="text-[#9ca3af] text-[13px]">
                      Subtotal:{' '}
                      {moeda.format(
                        Number(produto.preco) * carrinho[produto.id],
                      )}
                    </div>
                  </div>
                  <div
                    className="flex items-center gap-[8px] shrink-0"
                  >
                    <Botao
                      tipo="secundario"
                      type="button"
                      aria-label={`Remover uma unidade de ${produto.nome}`}
                      onClick={() => alterarQuantidade(produto, -1)}
                      disabled={enviandoPedido}
                    >
                      −
                    </Botao>
                    <span>{carrinho[produto.id]}</span>
                    <Botao
                      tipo="secundario"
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
                      tipo="excluir"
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
                className="text-right text-[18px] font-bold"
                aria-live="polite"
                aria-atomic="true"
              >
                Total: {moeda.format(valorTotal)}
              </p>
              {ehCliente && idPessoaLogada ? (
                <Botao
                  tipo="primario"
                  type="button"
                  onClick={() => void finalizarPedido()}
                  disabled={enviandoPedido || statusProdutos !== 'success'}
                  className="w-full p-[12px_14px] mb-[8px]" style={{ cursor: enviandoPedido ? 'wait' : 'pointer' }}
                >
                  {enviandoPedido ? 'Confirmando...' : 'Finalizar pedido'}
                </Botao>
              ) : (
                <p className="text-[#9ca3af] text-[13px]">
                  Para finalizar, entre com uma conta do setor Cliente.
                </p>
              )}
              {mensagemPedido && (
                <FeedbackMessage tone={erroPedido ? 'error' : 'success'}>
                  {mensagemPedido}
                </FeedbackMessage>
              )}
              <Botao
                tipo="secundario"
                type="button"
                onClick={() => setCarrinho({})}
                disabled={enviandoPedido}
                className="w-full p-[10px_14px] cursor-pointer"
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
