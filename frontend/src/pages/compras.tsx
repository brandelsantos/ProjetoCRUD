import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import FeedbackMessage from '../Componentes/FeedbackMessage';
import Botao from '../Componentes/botao';
import { apiFetch } from '../services/api';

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
  const [solicitacaoAberta, setSolicitacaoAberta] = useState<string | null>(null);
  const [quantidadeCompra, setQuantidadeCompra] = useState('');
  const [mensagemSolicitacao, setMensagemSolicitacao] = useState('');
  const [erroSolicitacao, setErroSolicitacao] = useState(false);
  const [enviandoSolicitacao, setEnviandoSolicitacao] = useState(false);
  const [carregandoCompras, setCarregandoCompras] = useState(false);
  const [erroCompras, setErroCompras] = useState('');
  const empresas = agruparFornecedoresPorEmpresa(fornecedoresCompras);

  const carregarCompras = useCallback(async (): Promise<void> => {
    setCarregandoCompras(true);
    setErroCompras('');
    try {
      const rResumo = await apiFetch(`/compras/resumo?tipo=${tipoUsuario}`);
      const resumoCompras = await rResumo.json();
      if (!rResumo.ok)
        throw new Error(resumoCompras.erro || 'Não foi possível carregar o resumo.');
      setResumo({
        faturamento_total: Number(resumoCompras.faturamento_total || 0),
        valor_investimento: Number(resumoCompras.valor_investimento || 0),
      });
      const res = await apiFetch(`/compras/produtos?tipo=${tipoUsuario}`);
      const produtosCompras = await res.json();
      if (!res.ok)
        throw new Error(produtosCompras.erro || 'Não foi possível carregar os produtos.');
      if (!Array.isArray(produtosCompras))
        throw new Error('O backend retornou uma lista de produtos inválida.');
      const mapa: Record<number, number> = {};
      for (const produto of produtosCompras)
        mapa[produto.id] = Number(produto.preco);
      setPrecoVendaPorProduto(mapa);
      const listasFornecedores = await Promise.all(
        produtosCompras.map(async (produto) => {
          const r = await apiFetch(
            `/produtos/${produto.id}/fornecedores?tipo=${tipoUsuario}&cidade=Manaus&estado=AM`,
          );
          const lista = await r.json();
          if (!r.ok)
            throw new Error(lista.erro || 'Não foi possível carregar fornecedores.');
          if (!Array.isArray(lista))
            throw new Error('O backend retornou uma lista de fornecedores inválida.');
          return lista.map((fornecedor) => {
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
          });
        }),
      );
      setFornecedoresCompras(listasFornecedores.flat());
    } catch (error) {
      setErroCompras(
        error instanceof Error
          ? error.message
          : 'Erro ao carregar as opções de compra.',
      );
    } finally {
      setCarregandoCompras(false);
    }
  }, [tipoUsuario]);

  function solicitarCompra(fornecedor: FornecedorCompras): void {
    const chave = `${fornecedor.fornecedor_id}-${fornecedor.produto_id}`;
    if (solicitacaoAberta === chave) {
      setSolicitacaoAberta(null);
      setMensagemSolicitacao('');
      return;
    }
    setSolicitacaoAberta(chave);
    setQuantidadeCompra(String(fornecedor.quantidade_minima));
    setMensagemSolicitacao('');
    setErroSolicitacao(false);
  }

  async function enviarSolicitacao(
    fornecedor: FornecedorCompras,
  ): Promise<void> {
    const quantidade = Number(quantidadeCompra);
    if (!Number.isSafeInteger(quantidade) || quantidade < fornecedor.quantidade_minima) {
      setErroSolicitacao(true);
      setMensagemSolicitacao(
        `Informe uma quantidade inteira de pelo menos ${fornecedor.quantidade_minima} unidades.`,
      );
      return;
    }
    setEnviandoSolicitacao(true);
    setMensagemSolicitacao('');
    setErroSolicitacao(false);
    try {
      const res = await apiFetch('/compras/solicitar', {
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
        throw new Error(data.erro || 'Não foi possível enviar a solicitação.');
      }
      const chave = `${fornecedor.fornecedor_id}-${fornecedor.produto_id}`;
      setPedidoEnviado(chave);
      setMensagemSolicitacao(
        `Solicitação enviada: ${quantidade} × ${fornecedor.produto_nome}, total R$ ${Number(data.valor_total).toFixed(2)}. Aguarde a aprovação do administrador.`,
      );
      setSolicitacaoAberta(null);
    } catch (error) {
      setErroSolicitacao(true);
      setMensagemSolicitacao(
        error instanceof Error ? error.message : 'Erro ao enviar a solicitação.',
      );
    } finally {
      setEnviandoSolicitacao(false);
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
      <h2 className="text-center">Compras - Atacado</h2>
      <p className="text-center text-[#9ca3af]">
        Manaus / AM - só empresas daqui
      </p>
      <div className="flex justify-end">
        <Botao
          tipo="primario"
          type="button"
          onClick={() => void carregarCompras()}
          disabled={carregandoCompras}
        >
          {carregandoCompras ? 'Atualizando...' : 'Atualizar opções'}
        </Botao>
      </div>
      {erroCompras && (
        <FeedbackMessage tone="error">
          {erroCompras}{' '}
          <Botao
            type="button"
            onClick={() => void carregarCompras()}
            disabled={carregandoCompras}
          >
            Tentar novamente
          </Botao>
        </FeedbackMessage>
      )}
      {mensagemSolicitacao && (
        <FeedbackMessage tone={erroSolicitacao ? 'error' : 'success'}>
          {mensagemSolicitacao}
        </FeedbackMessage>
      )}
      {carregandoCompras && (
        <p role="status" aria-live="polite">
          Carregando opções de compra...
        </p>
      )}
      <div className="flex gap-[12px] flex-wrap mb-[16px]">
        <div
          className="bg-[#1f2028] p-[16px] rounded-[12px] flex-1 min-w-[220px] text-center [border:1px_solid_#22c55e]"
        >
          <div className="text-[26px]">💰</div>
          <div className="text-[22px] font-extrabold">
            R$ {resumo.valor_investimento.toFixed(2)}
          </div>
          <div className="text-[14px] font-bold">Valor para investimento</div>
          <div className="text-[12px] text-[#9ca3af]">
            Lucro em cima de cada venda feita em Vendas
            <br />
            (Venda - Atacado) x Qtd vendida
          </div>
        </div>
        <div
          className="bg-[#1f2028] p-[16px] rounded-[12px] flex-1 min-w-[220px] text-center [border:1px_solid_#3b82f6]"
        >
          <div className="text-[26px]">📈</div>
          <div className="text-[22px] font-extrabold">
            R$ {resumo.faturamento_total.toFixed(2)}
          </div>
          <div className="text-[14px] font-bold">Faturamento total (lucro)</div>
          <div className="text-[12px] text-[#9ca3af]">
            Só a margem: (Venda - Atacado) x Qtd vendida
          </div>
        </div>
      </div>
      {!carregandoCompras && !erroCompras && Object.keys(empresas).length === 0 ? (
        <p className="text-center text-[#9ca3af]">
          Nenhuma empresa em Manaus/AM ainda.
        </p>
      ) : Object.keys(empresas).length > 0 ? (
        <div className="compras-fornecedores-grid">
          {Object.entries(empresas).map(([empresa, itens]) => (
            <div
              key={empresa}
              
              className="compras-fornecedor-card bg-[#1f2028] p-[16px] rounded-[12px] [border:1px_solid_#8b5cf6]"
            >
              <h3 className="mt-[0px]">{empresa}</h3>
              <p className="text-[#c4b5fd] text-[13px]">
                {itens[0].bairro} - {itens[0].cidade}/{itens[0].estado} - {itens[0].telefone}
              </p>
              {itens.map((fornecedor) => {
                const chave = `${fornecedor.fornecedor_id}-${fornecedor.produto_id}`;
                const formularioAberto = solicitacaoAberta === chave;
                const precoVenda = precoVendaPorProduto[fornecedor.produto_id] || 0;
                const economia = precoVenda - Number(fornecedor.preco_atacado);
                const produto = produtos.find((item) => item.id === fornecedor.produto_id);
                return (
                  <div
                    key={`${fornecedor.fornecedor_id}-${fornecedor.produto_id}`}
                    className="bg-[#2e303a] p-[12px] rounded-[10px] mb-[10px]"
                  >
                    {produto?.imagem_url ? (
                      <img
                        src={produto.imagem_url}
                        alt={fornecedor.produto_nome}
                        className="w-full h-[120px] object-cover rounded-[8px] mb-[6px]"
                      />
                    ) : null}
                    <b>{fornecedor.produto_nome}</b>
                    <p className="m-[6px_0] text-[13px]">
                      Venda: <b>R$ {precoVenda.toFixed(2)}</b> | Atacado:{' '}
                      <b>R$ {Number(fornecedor.preco_atacado).toFixed(2)}</b>
                      <br />
                      <span className="text-[#22c55e] font-bold">
                        Você economiza R$ {economia.toFixed(2)} por unidade
                      </span>
                      <br />
                      Mínimo: <b>{fornecedor.quantidade_minima} unid.</b> | Prazo:{' '}
                      {fornecedor.prazo_entrega_dias} dias
                    </p>
                    <p className="text-[16px] font-extrabold text-[#22c55e] m-[6px_0_2px_0]">
                      Total do lote mínimo: R$ {Number(fornecedor.valor_total).toFixed(2)}
                    </p>
                    <p className="text-[12px] text-[#9ca3af] m-[0_0_8px_0]">
                      {fornecedor.quantidade_minima} unid. x R$ {Number(fornecedor.preco_atacado).toFixed(2)}
                    </p>
                    <Botao
                      type="button"
                      onClick={() => solicitarCompra(fornecedor)}
                      disabled={enviandoSolicitacao}
                      larguraTotal
                    >
                      {formularioAberto
                        ? 'Cancelar'
                        : pedidoEnviado === chave
                        ? 'Pedido enviado ✓'
                        : 'Solicitar compra'}
                    </Botao>
                    {formularioAberto && (
                      <form
                        onSubmit={(event) => {
                          event.preventDefault();
                          void enviarSolicitacao(fornecedor);
                        }}
                        className="grid gap-[8px] mt-[10px]"
                      >
                        <label htmlFor={`quantidade-compra-${chave}`}>
                          Quantidade (mínimo {fornecedor.quantidade_minima})
                        </label>
                        <input
                          id={`quantidade-compra-${chave}`}
                          type="number"
                          min={fornecedor.quantidade_minima}
                          step={1}
                          required
                          value={quantidadeCompra}
                          onChange={(event) =>
                            setQuantidadeCompra(event.target.value)
                          }
                          disabled={enviandoSolicitacao}
                        />
                        <Botao
                          type="submit"
                          disabled={enviandoSolicitacao}
                        >
                          {enviandoSolicitacao
                            ? 'Enviando solicitação...'
                            : 'Enviar solicitação'}
                        </Botao>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
