import { useCallback, useEffect, useState } from 'react';
import FeedbackMessage from '../Componentes/FeedbackMessage';
import Botao from '../Componentes/botao';
import { apiFetch } from '../services/api';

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
  const [editandoProdutoId, setEditandoProdutoId] = useState<number | null>(
    null,
  );
  const [edicaoProduto, setEdicaoProduto] = useState({
    nome: '',
    preco: '',
    quantidade: '',
    descricao: '',
  });
  const [mensagem, setMensagem] = useState('');
  const [mensagemErro, setMensagemErro] = useState(false);
  const [acaoEmAndamento, setAcaoEmAndamento] = useState<string | null>(null);

  function notificar(texto: string, erro = false) {
    setMensagem(texto);
    setMensagemErro(erro);
  }

  const carregarMetaVendas = useCallback(async (): Promise<void> => {
    try {
      const res = await apiFetch('/meta-vendas');
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'Erro ao carregar a meta.');
      setMetaVendas(Number(data.meta || 10000));
      setVendidoVendas(Number(data.vendido || 0));
      const resV = await apiFetch('/vendas');
      const dadosVendas = await resV.json();
      if (!resV.ok)
        throw new Error(dadosVendas.erro || 'Erro ao carregar as vendas.');
      if (Array.isArray(dadosVendas)) setUltimasVendas(dadosVendas);
      else throw new Error('O backend retornou uma lista de vendas inválida.');
    } catch (error) {
      notificar(
        error instanceof Error ? error.message : 'Erro ao carregar o painel.',
        true,
      );
    }
  }, []);

  async function salvarMetaVendas(): Promise<void> {
    const valor = Number(novaMeta);
    if (!novaMeta.trim() || !Number.isFinite(valor) || valor <= 0) {
      notificar('Informe uma meta maior que zero.', true);
      return;
    }
    setAcaoEmAndamento('salvar-meta');
    try {
      const res = await apiFetch('/meta-vendas', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ valor, tipo: tipoUsuario }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'Não foi possível salvar a meta.');
      setNovaMeta('');
      notificar('Meta de vendas atualizada.');
      await carregarMetaVendas();
    } catch (error) {
      notificar(
        error instanceof Error ? error.message : 'Erro ao salvar a meta.',
        true,
      );
    } finally {
      setAcaoEmAndamento(null);
    }
  }

  async function registrarVenda(): Promise<void> {
    if (!vendaVendedorId) {
      notificar('Selecione quem realizou a venda.', true);
      return;
    }
    if (!vendaProdutoId) {
      notificar('Selecione o produto vendido.', true);
      return;
    }
    const quantidade = Number(vendaQtd);
    const produtoSelecionado = produtos.find(
      (produto) => produto.id === Number(vendaProdutoId),
    );
    if (!Number.isSafeInteger(quantidade) || quantidade <= 0) {
      notificar('Informe uma quantidade inteira maior que zero.', true);
      return;
    }
    if (
      produtoSelecionado &&
      quantidade > Number(produtoSelecionado.quantidade)
    ) {
      notificar('A quantidade informada excede o estoque disponível.', true);
      return;
    }
    const vendedor = pessoas.find((p) => p.id === Number(vendaVendedorId));
    setAcaoEmAndamento('registrar-venda');
    try {
      const res = await apiFetch('/vendas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          produto_id: Number(vendaProdutoId),
          quantidade,
          vendedor_id: Number(vendaVendedorId),
          vendedor_nome: vendedor?.nome || '',
          tipo: tipoUsuario,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'Não foi possível registrar a venda.');
      notificar(
        `Venda registrada: ${vendedor?.nome || 'vendedor'} vendeu ${quantidade} unidade(s), total de R$ ${Number(data.valorTotal).toFixed(2)}.`,
      );
      setVendaVendedorId('');
      setVendaProdutoId('');
      setVendaQtd('1');
      await carregarMetaVendas();
      await carregarProdutos();
    } catch (error) {
      notificar(
        error instanceof Error ? error.message : 'Erro ao registrar a venda.',
        true,
      );
    } finally {
      setAcaoEmAndamento(null);
    }
  }

  async function cadastrarProduto(): Promise<void> {
    if (!novoProdutoNome.trim()) {
      notificar('Informe o nome do produto.', true);
      return;
    }
    const preco = Number(novoProdutoPreco);
    const quantidade = Number(novoProdutoQtd);
    if (!novoProdutoPreco.trim() || !Number.isFinite(preco) || preco < 0) {
      notificar('Informe um preço válido, igual ou maior que zero.', true);
      return;
    }
    if (
      !novoProdutoQtd.trim() ||
      !Number.isSafeInteger(quantidade) ||
      quantidade < 0
    ) {
      notificar('Informe uma quantidade inteira igual ou maior que zero.', true);
      return;
    }
    setAcaoEmAndamento('cadastrar-produto');
    try {
      const res = await apiFetch('/produtos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: novoProdutoNome.trim(),
          preco,
          quantidade,
          descricao: novoProdutoDescricao.trim(),
          imagem_url: novoProdutoFoto.trim() || null,
          setor: 'vendas',
          tipo: tipoUsuario,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.erro || 'Erro ao cadastrar produto.');
      }
      notificar('Produto cadastrado com sucesso.');
      setNovoProdutoNome('');
      setNovoProdutoPreco('');
      setNovoProdutoQtd('');
      setNovoProdutoDescricao('');
      setNovoProdutoFoto('');
      await carregarProdutos();
    } catch (error) {
      notificar(
        error instanceof Error ? error.message : 'Erro ao cadastrar produto.',
        true,
      );
    } finally {
      setAcaoEmAndamento(null);
    }
  }

  async function excluirProduto(id: number): Promise<void> {
    if (tipoUsuario !== 'admin') {
      notificar('Somente o administrador pode excluir produtos.', true);
      return;
    }
    if (!confirm('Excluir este produto? Esta ação não pode ser desfeita.')) return;
    setAcaoEmAndamento(`excluir-produto-${id}`);
    try {
      const res = await apiFetch(`/produtos/${id}?tipo=${tipoUsuario}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'Erro ao excluir produto.');
      notificar('Produto excluído.');
      await carregarProdutos();
    } catch (error) {
      notificar(
        error instanceof Error ? error.message : 'Erro ao excluir produto.',
        true,
      );
    } finally {
      setAcaoEmAndamento(null);
    }
  }

  function iniciarEdicaoProduto(prod: Produto): void {
    if (tipoUsuario !== 'admin') {
      notificar('Somente o administrador pode editar produtos.', true);
      return;
    }
    setEditandoProdutoId(prod.id);
    setEdicaoProduto({
      nome: prod.nome,
      preco: String(prod.preco),
      quantidade: String(prod.quantidade),
      descricao: prod.descricao || '',
    });
    setMensagem('');
  }

  async function salvarEdicaoProduto(produtoId: number): Promise<void> {
    const preco = Number(edicaoProduto.preco);
    const quantidade = Number(edicaoProduto.quantidade);
    if (!edicaoProduto.nome.trim()) {
      notificar('Informe o nome do produto.', true);
      return;
    }
    if (!edicaoProduto.preco.trim() || !Number.isFinite(preco) || preco < 0) {
      notificar('Informe um preço válido, igual ou maior que zero.', true);
      return;
    }
    if (
      !edicaoProduto.quantidade.trim() ||
      !Number.isSafeInteger(quantidade) ||
      quantidade < 0
    ) {
      notificar('Informe uma quantidade inteira igual ou maior que zero.', true);
      return;
    }
    setAcaoEmAndamento(`editar-produto-${produtoId}`);
    try {
      const res = await apiFetch(
        `/produtos/${produtoId}?tipo=${tipoUsuario}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nome: edicaoProduto.nome.trim(),
            preco,
            quantidade,
            descricao: edicaoProduto.descricao.trim(),
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'Erro ao atualizar produto.');
      setEditandoProdutoId(null);
      notificar('Produto atualizado com sucesso.');
      await carregarProdutos();
    } catch (error) {
      notificar(
        error instanceof Error ? error.message : 'Erro ao atualizar produto.',
        true,
      );
    } finally {
      setAcaoEmAndamento(null);
    }
  }

  useEffect(() => {
    if (aba === 'vendas') void carregarMetaVendas();
  }, [aba, carregarMetaVendas]);

  if (aba !== 'vendas' || !temAcesso('vendas')) return null;

  return (

        <div>
          <h2 className="text-center">💰 Dashboard Vendas</h2>
          <p className="text-center text-[#9ca3af] text-[13px]">
            Aqui você vê quanto tem pra vender, se bateu a meta e o que está
            acabando!
          </p>
          {mensagem && (
            <FeedbackMessage tone={mensagemErro ? 'error' : 'success'}>
              {mensagem}
            </FeedbackMessage>
          )}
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
                  className="flex gap-[10px] flex-wrap mb-[12px]"
                >
                  <div
                    className="bg-[#1f2028] p-[16px] rounded-[12px] flex-1 min-w-[160px] text-center [border:1px_solid_#22c55e]"
                  >
                    <div className="text-[26px]">💰</div>
                    <div className="text-[22px] font-extrabold">
                      R$ {totalEstoque.toFixed(2)}
                    </div>
                    <div className="text-[12px] text-[#9ca3af]">
                      Faturamento se vender tudo
                    </div>
                  </div>
                  <div
                    className="bg-[#1f2028] p-[16px] rounded-[12px] flex-1 min-w-[160px] text-center [border:1px_solid_#3b82f6]"
                  >
                    <div className="text-[26px]">📦</div>
                    <div className="text-[22px] font-extrabold">
                      {produtos.length} produtos / {totalQtd} unid.
                    </div>
                    <div className="text-[12px] text-[#9ca3af]">
                      Total em estoque
                    </div>
                  </div>
                  <div
                    className="bg-[#1f2028] p-[16px] rounded-[12px] flex-1 min-w-[160px] text-center [border:1px_solid_#f59e0b]"
                  >
                    <div className="text-[26px]">🏆</div>
                    <div className="text-[16px] font-extrabold">
                      {maisCaro
                        ? `${maisCaro.nome} - R$ ${maisCaro.preco}`
                        : '-'}
                    </div>
                    <div className="text-[12px] text-[#9ca3af]">
                      Produto mais caro
                    </div>
                  </div>
                  <div
                    className="bg-[#1f2028] p-[16px] rounded-[12px] flex-1 min-w-[160px] text-center [border:1px_solid_#ec4899]"
                  >
                    <div className="text-[26px]">🔥</div>
                    <div className="text-[16px] font-extrabold">
                      {maisBarato
                        ? `${maisBarato.nome} - R$ ${maisBarato.preco}`
                        : '-'}
                    </div>
                    <div className="text-[12px] text-[#9ca3af]">
                      Produto mais barato
                    </div>
                  </div>
                </div>
                <div
                  className="bg-[#1f2028] p-[16px] rounded-[12px] mb-[12px] [border:1px_solid_#22c55e]"
                >
                  <h3 className="m-[0_0_8px_0] text-center">
                    🎯 Meta do mês
                  </h3>
                  {temAcesso('admin') && (
                    <div
                      className="bg-[#2e303a] p-[12px] rounded-[10px] mb-[12px]"
                    >
                      <div
                        className="flex gap-[8px] justify-center flex-wrap mb-[10px]"
                      >
                        <label className="text-[#e5e7eb] text-[13px]">
                          Nova meta R${' '}
                          <input
                            aria-label="Nova meta de vendas"
                            type="number"
                            min="1"
                            step="0.01"
                            value={novaMeta}
                            onChange={(e) => setNovaMeta(e.target.value)}
                            disabled={acaoEmAndamento !== null}
                            placeholder={String(metaVendas)}
                            className="w-[100px] p-[6px] rounded-[6px] bg-[#1f2028] text-[#fff] [border:1px_solid_#4b5563] ml-[4px]"
                          />
                        </label>
                        <Botao
                          tipo="primario"
                          type="button"
                          disabled={acaoEmAndamento !== null}
                          onClick={() => void salvarMetaVendas()}
                          className="p-[6px_12px] rounded-[6px] cursor-pointer"
                        >
                          {acaoEmAndamento === 'salvar-meta'
                            ? 'Salvando...'
                            : 'Salvar meta'}
                        </Botao>
                      </div>
                      <div
                        className="flex gap-[8px] justify-center flex-wrap"
                      >
                        <select
                          aria-label="Vendedor responsável"
                          value={vendaVendedorId}
                          onChange={(e) => setVendaVendedorId(e.target.value)}
                          disabled={acaoEmAndamento !== null}
                          className="p-[10px] rounded-[8px] bg-[#2e303a] text-[#fff] font-semibold"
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
                          aria-label="Produto vendido"
                          value={vendaProdutoId}
                          onChange={(e) => setVendaProdutoId(e.target.value)}
                          disabled={acaoEmAndamento !== null}
                          className="p-[6px] rounded-[6px] bg-[#1f2028] text-[#fff]"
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
                          aria-label="Quantidade vendida"
                          type="number"
                          value={vendaQtd}
                          onChange={(e) => setVendaQtd(e.target.value)}
                          disabled={acaoEmAndamento !== null}
                          min="1"
                          step="1"
                          className="w-[60px] p-[6px] rounded-[6px] bg-[#1f2028] text-[#fff] [border:1px_solid_#4b5563]"
                        />
                        <Botao
                          tipo="confirmar"
                          type="button"
                          disabled={acaoEmAndamento !== null}
                          onClick={() => void registrarVenda()}
                          className="p-[6px_12px] rounded-[6px] cursor-pointer font-bold"
                        >
                          {acaoEmAndamento === 'registrar-venda'
                            ? 'Registrando...'
                            : 'Registrar venda'}
                        </Botao>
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
                          className="text-center text-[#e5e7eb] text-[14px]"
                        >
                          Meta: <b>R$ {metaVendas.toFixed(2)}</b> | Já vendido:{' '}
                          <b className="text-[#22c55e]">
                            R$ {vendidoVendas.toFixed(2)}
                          </b>
                        </p>
                        <div
                          className="bg-[#2e303a] h-[22px] rounded-[20px] overflow-hidden"
                        >
                          <div
                            className="h-full text-center text-[#fff] font-bold text-[13px] [line-height:22px]" style={{ width: `${pctMeta}%`, background:
                                pctMeta >= 100 ? '#22c55e' : '#f59e0b' }}
                          >
                            {pctMeta}%
                          </div>
                        </div>
                        <p
                          className="text-center m-[8px_0_0_0] text-[#e5e7eb] text-[13px]"
                        >
                          {pctMeta >= 100
                            ? '🎉 Meta batida! Parabéns!'
                            : `Falta R$ ${faltaMeta.toFixed(2)} pra bater a meta!`}
                          {tipoUsuario === 'vendas' && (
                            <>
                              <br />
                              <span className="text-[#9ca3af] text-[12px]">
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
                    <div className="mt-[12px]">
                      <h4 className="text-center">🧾 Últimas vendas</h4>
                      <ul className="p-[0px]">
                        {ultimasVendas.slice(0, 5).map((v) => (
                          <li
                            key={v.id}
                            className="bg-[#2e303a] p-[8px] rounded-[8px] mb-[6px] list-none flex justify-between text-[13px]"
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
                    className="bg-[#7f1d1d] p-[14px] rounded-[12px] mb-[12px] text-center"
                  >
                    <b>
                      ⚠ Atenção! {quaseAcabando.length} produto(s) quase
                      acabando:
                    </b>
                    <br />
                    <span className="text-[13px]">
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
              className="bg-[#1f2028] p-[16px] rounded-[12px] mb-[12px] [border:1px_solid_#3b82f6]"
            >
              <h3 className="m-[0_0_10px_0] text-center">
                Cadastrar Produto Novo
              </h3>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void cadastrarProduto();
                }}
                className="flex gap-[8px] justify-center flex-wrap"
              >
                <input
                  aria-label="Nome do produto"
                  placeholder="Nome do produto"
                  required
                  value={novoProdutoNome}
                  onChange={(e) => setNovoProdutoNome(e.target.value)}
                  disabled={acaoEmAndamento !== null}
                  className="p-[10px] rounded-[8px] bg-[#2e303a] text-[#fff] [border:1px_solid_#4b5563] min-w-[200px]"
                />
                <input
                  aria-label="Preço do produto"
                  placeholder="Preço"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={novoProdutoPreco}
                  onChange={(e) => setNovoProdutoPreco(e.target.value)}
                  disabled={acaoEmAndamento !== null}
                  className="w-[110px] p-[10px] rounded-[8px] bg-[#2e303a] text-[#fff] [border:1px_solid_#4b5563]"
                />
                <input
                  aria-label="Quantidade inicial do produto"
                  placeholder="Qtd"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={novoProdutoQtd}
                  onChange={(e) => setNovoProdutoQtd(e.target.value)}
                  disabled={acaoEmAndamento !== null}
                  className="w-[70px] p-[10px] rounded-[8px] bg-[#2e303a] text-[#fff] [border:1px_solid_#4b5563]"
                />
                <input
                  aria-label="Descrição do produto"
                  placeholder="Descrição"
                  value={novoProdutoDescricao}
                  onChange={(e) => setNovoProdutoDescricao(e.target.value)}
                  disabled={acaoEmAndamento !== null}
                  className="p-[10px] rounded-[8px] bg-[#2e303a] text-[#fff] [border:1px_solid_#4b5563] min-w-[100px]"
                />
                <input
                  aria-label="URL da imagem do produto"
                  placeholder="Link da foto do produto"
                  value={novoProdutoFoto}
                  onChange={(e) => setNovoProdutoFoto(e.target.value)}
                  disabled={acaoEmAndamento !== null}
                  className="p-[10px] rounded-[8px] bg-[#2e303a] text-[#fff] [border:1px_solid_#4b5563] min-w-[200px]"
                />
                <Botao
                  tipo="primario"
                  type="submit"
                  disabled={acaoEmAndamento !== null}
                  className="p-[10px_18px] rounded-[8px] font-bold cursor-pointer"
                >
                  {acaoEmAndamento === 'cadastrar-produto'
                    ? 'Salvando produto...'
                    : 'Cadastrar produto'}
                </Botao>
              </form>
            </div>
          )}
          <h3>Controle de Produtos - Time de Vendas</h3>
          {produtos.length === 0 ? (
            <p className="text-[#9ca3af]">Nenhum produto ainda.</p>
          ) : (
            <table
              aria-label="Produtos e estoque"
              className="w-full border-collapse bg-[#030303]"
            >
              <thead>
                <tr
                  className="bg-[#1bbe18] text-[#030303] text-left"
                >
                  <th className="p-[8px] [border:1px_solid_#030303]">
                    ID
                  </th>
                  <th className="p-[8px] [border:1px_solid_#030303]">
                    Nome
                  </th>
                  <th className="p-[8px] [border:1px_solid_#030303]">
                    Preço
                  </th>
                  <th className="p-[8px] [border:1px_solid_#030303]">
                    Qtd
                  </th>
                  <th className="p-[8px] [border:1px_solid_#030303]">
                    Descrição
                  </th>
                  <th className="p-[8px] [border:1px_solid_#030303]">
                    Total
                  </th>
                  <th className="p-[8px] [border:1px_solid_#030303]">
                    Status
                  </th>
                  {temAcesso('admin') && (
                    <th className="p-[8px] [border:1px_solid_#030303]">
                      Ações
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {produtos.map((p) => {
                  const estaEditando = editandoProdutoId === p.id;
                  let status;
                  if (Number(p.quantidade) === 0)
                    status = (
                      <span
                        className="bg-[#ef4444] p-[4px_8px] rounded-[20px] text-[11px] font-bold"
                      >
                        ESGOTADO
                      </span>
                    );
                  else if (Number(p.quantidade) < 5)
                    status = (
                      <span
                        className="bg-[#f59e0b] p-[4px_8px] rounded-[20px] text-[11px] font-bold"
                      >
                        QUASE ACABANDO
                      </span>
                    );
                  else
                    status = (
                      <span
                        className="bg-[#22c55e] p-[4px_8px] rounded-[20px] text-[11px] font-bold"
                      >
                        EM ESTOQUE
                      </span>
                    );
                  return (
                    <tr key={p.id}>
                      <td className="p-[8px] [border:1px_solid_#030303]">
                        {p.id}
                      </td>
                      <td className="p-[8px] [border:1px_solid_#030303]">
                        {estaEditando ? (
                          <input
                            aria-label={`Nome do produto ${p.nome}`}
                            value={edicaoProduto.nome}
                            disabled={acaoEmAndamento !== null}
                            onChange={(event) =>
                              setEdicaoProduto((atual) => ({
                                ...atual,
                                nome: event.target.value,
                              }))
                            }
                          />
                        ) : (
                          <b>{p.nome}</b>
                        )}
                      </td>
                      <td className="p-[8px] [border:1px_solid_#030303]">
                        {estaEditando ? (
                          <input
                            aria-label={`Preço de ${p.nome}`}
                            type="number"
                            min="0"
                            step="0.01"
                            value={edicaoProduto.preco}
                            disabled={acaoEmAndamento !== null}
                            onChange={(event) =>
                              setEdicaoProduto((atual) => ({
                                ...atual,
                                preco: event.target.value,
                              }))
                            }
                          />
                        ) : (
                          <>R$ {p.preco}</>
                        )}
                      </td>
                      <td className="p-[8px] [border:1px_solid_#030303]">
                        {estaEditando ? (
                          <input
                            aria-label={`Estoque de ${p.nome}`}
                            type="number"
                            min="0"
                            step="1"
                            value={edicaoProduto.quantidade}
                            disabled={acaoEmAndamento !== null}
                            onChange={(event) =>
                              setEdicaoProduto((atual) => ({
                                ...atual,
                                quantidade: event.target.value,
                              }))
                            }
                          />
                        ) : (
                          p.quantidade
                        )}
                      </td>
                      <td className="p-[8px] [border:1px_solid_#030303]">
                        {estaEditando ? (
                          <input
                            aria-label={`Descrição de ${p.nome}`}
                            value={edicaoProduto.descricao}
                            disabled={acaoEmAndamento !== null}
                            onChange={(event) =>
                              setEdicaoProduto((atual) => ({
                                ...atual,
                                descricao: event.target.value,
                              }))
                            }
                          />
                        ) : (
                          p.descricao
                        )}
                      </td>
                      <td className="p-[8px] [border:1px_solid_#030303]">
                        R${' '}
                        {(
                          Number(estaEditando ? edicaoProduto.preco : p.preco) *
                          Number(
                            estaEditando
                              ? edicaoProduto.quantidade
                              : p.quantidade,
                          )
                        ).toFixed(2)}
                      </td>
                      <td className="p-[8px] [border:1px_solid_#030303]">
                        {status}
                      </td>
                      {temAcesso('admin') && (
                        <td className="p-[8px] [border:1px_solid_#030303]">
                          {estaEditando ? (
                            <>
                              <Botao
                                tipo="confirmar"
                                type="button"
                                disabled={acaoEmAndamento !== null}
                                onClick={() =>
                                  void salvarEdicaoProduto(p.id)
                                }
                              >
                                {acaoEmAndamento === `editar-produto-${p.id}`
                                  ? 'Salvando...'
                                  : 'Salvar'}
                              </Botao>
                              <Botao
                                tipo="secundario"
                                type="button"
                                disabled={acaoEmAndamento !== null}
                                onClick={() => setEditandoProdutoId(null)}
                                className="ml-[6px]"
                              >
                                Cancelar
                              </Botao>
                            </>
                          ) : (
                            <>
                              <Botao
                                tipo="aviso"
                                type="button"
                                disabled={acaoEmAndamento !== null}
                                onClick={() => iniciarEdicaoProduto(p)}
                                className="p-[6px_10px] rounded-[6px] mr-[6px] cursor-pointer"
                              >
                                Editar
                              </Botao>
                              <Botao
                                tipo="excluir"
                                type="button"
                                disabled={
                                  acaoEmAndamento !== null ||
                                  editandoProdutoId !== null
                                }
                                onClick={() => void excluirProduto(p.id)}
                                className="p-[6px_10px] rounded-[6px] cursor-pointer"
                              >
                                {acaoEmAndamento === `excluir-produto-${p.id}`
                                  ? 'Excluindo...'
                                  : 'Excluir'}
                              </Botao>
                            </>
                          )}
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
