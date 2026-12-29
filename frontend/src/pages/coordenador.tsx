import { useCallback, useEffect, useState } from 'react';
import { formatarTelefone } from '../utils';
import FeedbackMessage from '../Componentes/FeedbackMessage';
import Botao from '../Componentes/botao';

type Produto = {
  id: number;
  nome: string;
  preco: number | string;
};

type Fornecedor = {
  id: number;
  nome: string;
  telefone?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  estado?: string | null;
  produtos_ids?: number[];
  produtos?: Array<{
    produto_id: number;
    preco_atacado?: number | string | null;
  }>;
};

type CoordenadorProps = Readonly<{
  produtos: Produto[];
  tipoUsuario: string;
}>;

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Coordenador({ produtos, tipoUsuario }: CoordenadorProps) {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('Manaus');
  const [estado, setEstado] = useState('AM');
  const [produtoIds, setProdutoIds] = useState<string[]>([]);
  const [quantidadeMinima, setQuantidadeMinima] = useState('50');
  const [prazo, setPrazo] = useState('180');
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [precosPorProduto, setPrecosPorProduto] = useState<
    Record<string, string>
  >({});
  const [editandoFornId, setEditandoFornId] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState('');
  const [mensagemErro, setMensagemErro] = useState(false);
  const [salvandoFornecedor, setSalvandoFornecedor] = useState(false);
  const [excluindoFornecedorId, setExcluindoFornecedorId] = useState<number | null>(
    null,
  );
  const [carregandoFornecedores, setCarregandoFornecedores] = useState(false);

  const trocarProduto = (id: string) => {
    setProdutoIds((antes) =>
      antes.includes(id) ? antes.filter((produtoId) => produtoId !== id) : [...antes, id],
    );
  };

  const setPrecoProduto = (id: string, valor: string) => {
    setPrecosPorProduto((antes) => ({ ...antes, [id]: valor }));
  };

  const carregarFornecedores = useCallback(async (): Promise<void> => {
    setCarregandoFornecedores(true);
    try {
      const res = await fetch(`${BASE}/fornecedores`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'Erro ao carregar fornecedores.');
      if (!Array.isArray(data))
        throw new Error('O backend retornou uma lista de fornecedores inválida.');
      setFornecedores(data);
    } catch (error) {
      setMensagem(
        error instanceof Error ? error.message : 'Erro ao carregar fornecedores.',
      );
      setMensagemErro(true);
    } finally {
      setCarregandoFornecedores(false);
    }
  }, []);

  useEffect(() => {
    void carregarFornecedores();
  }, [carregarFornecedores]);

  async function cadastrarFornecedor(): Promise<void> {
    if (!nome.trim()) {
      setMensagem('Informe o nome do fornecedor.');
      setMensagemErro(true);
      return;
    }
    const quantidadeMinimaNumero = Number(quantidadeMinima);
    const prazoNumero = Number(prazo);
    if (
      !Number.isSafeInteger(quantidadeMinimaNumero) ||
      quantidadeMinimaNumero <= 0
    ) {
      setMensagem('A quantidade mínima deve ser um inteiro maior que zero.');
      setMensagemErro(true);
      return;
    }
    if (!Number.isSafeInteger(prazoNumero) || prazoNumero <= 0) {
      setMensagem('O prazo deve ser um inteiro maior que zero.');
      setMensagemErro(true);
      return;
    }
    if (
      telefone &&
      ![10, 11].includes(telefone.replace(/\D/g, '').length)
    ) {
      setMensagem('Informe um telefone com DDD e 10 ou 11 dígitos.');
      setMensagemErro(true);
      return;
    }
    const precoInvalido = produtoIds.some((id) => {
      const preco = precosPorProduto[id];
      return (
        !preco?.trim() ||
        !Number.isFinite(Number(preco)) ||
        Number(preco) < 0
      );
    });
    if (precoInvalido) {
      setMensagem('Informe um preço de atacado válido para cada produto marcado.');
      setMensagemErro(true);
      return;
    }
    setSalvandoFornecedor(true);
    setMensagem('');
    setMensagemErro(false);
    try {
      const editando = editandoFornId !== null;
      const res = await fetch(
        editando
          ? `${BASE}/fornecedores/${editandoFornId}`
          : `${BASE}/fornecedores`,
        {
          method: editando ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nome: nome.trim(),
            telefone,
            bairro,
            cidade,
            estado,
            produtos: produtoIds.map((id) => ({
              produto_id: Number(id),
              preco_atacado: precosPorProduto[id]
                ? Number(precosPorProduto[id])
                : null,
            })),
            produto_id: produtoIds.length > 0 ? Number(produtoIds[0]) : null,
            quantidade_minima: Number(quantidadeMinima),
            prazo_entrega_dias: Number(prazo),
            tipo: tipoUsuario,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok)
        throw new Error(
          data.erro ||
            (editando
              ? 'Erro ao editar fornecedor.'
              : 'Erro ao cadastrar fornecedor.'),
        );
      setMensagem(
        editando
          ? 'Fornecedor atualizado com sucesso.'
          : 'Fornecedor cadastrado com sucesso.',
      );
      setEditandoFornId(null);
      setNome('');
      setTelefone('');
      setBairro('');
      setProdutoIds([]);
      setPrecosPorProduto({});
      await carregarFornecedores();
    } catch (error) {
      setMensagem(
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar o fornecedor.',
      );
      setMensagemErro(true);
    } finally {
      setSalvandoFornecedor(false);
    }
  }

  function comecarEditarFornecedor(fornecedor: Fornecedor) {
    setEditandoFornId(fornecedor.id);
    setNome(fornecedor.nome);
    if (fornecedor.produtos_ids)
      setProdutoIds(fornecedor.produtos_ids.map((id) => String(id)));
    if (fornecedor.produtos) {
      const mapa: Record<string, string> = {};
      const ids: string[] = [];
      for (const produto of fornecedor.produtos) {
        mapa[String(produto.produto_id)] = String(
          produto.preco_atacado ?? '',
        );
        ids.push(String(produto.produto_id));
      }
      setPrecosPorProduto(mapa);
      if (ids.length > 0) setProdutoIds(ids);
    }
    setTelefone(fornecedor.telefone || '');
    setBairro(fornecedor.bairro || '');
    setCidade(fornecedor.cidade || 'Manaus');
    setEstado(fornecedor.estado || 'AM');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function excluirFornecedor(id: number, fornecedorNome: string) {
    if (
      !confirm(
        `Excluir o fornecedor ${fornecedorNome}? Esta ação não pode ser desfeita.`,
      )
    )
      return;
    setExcluindoFornecedorId(id);
    setMensagem('');
    setMensagemErro(false);
    try {
      const res = await fetch(`${BASE}/fornecedores/${id}?tipo=${tipoUsuario}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || 'Erro ao excluir fornecedor.');
      setMensagem(`${fornecedorNome} foi excluído.`);
      await carregarFornecedores();
    } catch (error) {
      setMensagem(
        error instanceof Error ? error.message : 'Erro ao excluir fornecedor.',
      );
      setMensagemErro(true);
    } finally {
      setExcluindoFornecedorId(null);
    }
  }

  return (
    <div>
      <h2 style={{ textAlign: 'center' }}>
        🧑💼 Coordenador - Cadastrar Fornecedor
      </h2>
      <p style={{ textAlign: 'center', color: '#9ca3af' }}>
        Envio de cadastro de fornecedores
      </p>
      {mensagem && (
        <FeedbackMessage tone={mensagemErro ? 'error' : 'success'}>
          {mensagem}
        </FeedbackMessage>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void cadastrarFornecedor();
        }}
        style={{
          background: '#1f2028',
          padding: 16,
          borderRadius: 12,
          marginBottom: 16,
        }}
      >
        <h3 style={{ textAlign: 'center', marginTop: 0 }}>Novo Fornecedor</h3>
        <div
          style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <input
            aria-label="Nome da empresa"
            placeholder="Nome da empresa *"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            disabled={salvandoFornecedor}
          />
          <input
            aria-label="Telefone do fornecedor"
            placeholder="Telefone"
            inputMode="tel"
            value={telefone}
            onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
            disabled={salvandoFornecedor}
          />
          <input
            aria-label="Bairro do fornecedor"
            placeholder="Bairro"
            value={bairro}
            onChange={(e) => setBairro(e.target.value)}
            disabled={salvandoFornecedor}
          />
          <input
            aria-label="Cidade do fornecedor"
            placeholder="Cidade"
            value={cidade}
            onChange={(e) => setCidade(e.target.value)}
            disabled={salvandoFornecedor}
            style={{ width: 120 }}
          />
          <input
            aria-label="Estado do fornecedor"
            placeholder="UF"
            value={estado}
            onChange={(e) =>
              setEstado(e.target.value.toUpperCase().slice(0, 2))
            }
            disabled={salvandoFornecedor}
            style={{ width: 60 }}
          />
        </div>
        <div
          style={{
            background: '#16171d',
            padding: 12,
            borderRadius: 10,
            marginTop: 10,
          }}
        >
          <p
            style={{
              margin: '0 0 8px',
              textAlign: 'center',
              color: '#e5e7eb',
              fontWeight: 700,
            }}
          >
            Quais produtos ele vende? (marca 1 ou mais)
          </p>
          {produtos.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#9ca3af', margin: 0 }}>
              Nenhum produto cadastrado ainda.
            </p>
          ) : (
            <div
              style={{
                display: 'flex',
                gap: 8,
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              {produtos.map((prod) => (
                <label
                  key={prod.id}
                  style={{
                    display: 'flex',
                    gap: 6,
                    alignItems: 'center',
                    background: produtoIds.includes(String(prod.id))
                      ? '#f59e0b'
                      : '#2e303a',
                    color: '#fff',
                    padding: '8px 12px',
                    borderRadius: 20,
                    cursor: 'pointer',
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={produtoIds.includes(String(prod.id))}
                    onChange={() => trocarProduto(String(prod.id))}
                    disabled={salvandoFornecedor}
                    style={{
                      width: 16,
                      height: 16,
                      accentColor: '#f59e0b',
                      cursor: 'pointer',
                    }}
                  />
                  {prod.nome} - Venda R$ {prod.preco}
                </label>
              ))}
            </div>
          )}
          <p
            style={{
              textAlign: 'center',
              color: '#9ca3af',
              margin: '8px 0 0',
              fontSize: 13,
            }}
          >
            {produtoIds.length === 0
              ? 'Nenhum produto marcado - vai cadastrar só o fornecedor, sem produto.'
              : `${produtoIds.length} produto(s) marcado(s) - o preço atacado, qtd mínima e prazo abaixo valem pra todos eles.`}
          </p>
        </div>
        <div
          style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            justifyContent: 'center',
            marginTop: 10,
          }}
        >
          {produtoIds.length === 0 ? (
            <p style={{ color: '#9ca3af', fontSize: 13, margin: 0 }}>
              Marca um produto pra colocar o preço dele.
            </p>
          ) : (
            produtoIds.map((id) => {
              const prod = produtos.find((p) => String(p.id) === id);
              return (
                <div
                  key={id}
                  style={{
                    display: 'flex',
                    gap: 6,
                    alignItems: 'center',
                    background: '#16171d',
                    padding: 8,
                    borderRadius: 8,
                    marginBottom: 6,
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    {prod?.nome || `Produto ${id}`}
                  </span>
                  <input
                    aria-label={`Preço de atacado para ${prod?.nome || `produto ${id}`}`}
                    placeholder="Preço atacado R$"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={precosPorProduto[id] || ''}
                    onChange={(e) => setPrecoProduto(id, e.target.value)}
                    disabled={salvandoFornecedor}
                    style={{ width: 110 }}
                  />
                </div>
              );
            })
          )}
          <input
            aria-label="Quantidade mínima"
            placeholder="Qtd mínima"
            type="number"
            min="1"
            step="1"
            required
            value={quantidadeMinima}
            onChange={(e) => setQuantidadeMinima(e.target.value)}
            disabled={salvandoFornecedor}
            style={{ width: 90 }}
          />
          <input
            aria-label="Prazo de entrega em dias"
            placeholder="Prazo dias"
            type="number"
            min="1"
            step="1"
            required
            value={prazo}
            onChange={(e) => setPrazo(e.target.value)}
            disabled={salvandoFornecedor}
            style={{ width: 90 }}
          />
          <Botao
            type="submit"
            disabled={salvandoFornecedor}
            style={{
              background: '#f59e0b',
              color: '#fff',
              border: 'none',
              padding: '10px 18px',
              borderRadius: 8,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {salvandoFornecedor
              ? 'Salvando fornecedor...'
              : editandoFornId !== null
                ? 'Salvar alterações'
                : 'Cadastrar fornecedor'}
          </Botao>
          {editandoFornId !== null && (
            <Botao
              type="button"
              disabled={salvandoFornecedor}
              onClick={() => {
                setEditandoFornId(null);
                setNome('');
                setTelefone('');
                setBairro('');
                setCidade('Manaus');
                setEstado('AM');
                setProdutoIds([]);
                setPrecosPorProduto({});
                setQuantidadeMinima('50');
                setPrazo('180');
                setMensagem('');
              }}
            >
              Cancelar edição
            </Botao>
          )}
        </div>
      </form>
      <h3>Fornecedores cadastrados - {fornecedores.length}</h3>
      {carregandoFornecedores ? (
        <p role="status" aria-live="polite">
          Carregando fornecedores...
        </p>
      ) : fornecedores.length === 0 ? (
        <p style={{ color: '#9ca3af' }}>Nenhum fornecedor ainda.</p>
      ) : (
        <ul style={{ padding: 0 }}>
          {fornecedores.map((f) => (
            <li
              key={f.id}
              style={{
                background: '#2e303a',
                padding: 12,
                borderRadius: 10,
                marginBottom: 8,
                listStyle: 'none',
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <span>
                <b>{f.nome}</b> - {f.bairro} - {f.cidade}/{f.estado} -{' '}
                {f.telefone}
              </span>
              <span>
                <Botao
                  type="button"
                  onClick={() => comecarEditarFornecedor(f)}
                  disabled={salvandoFornecedor || excluindoFornecedorId !== null}
                  style={{
                    background: '#f59e0b',
                    color: '#fff',
                    border: 'none',
                    padding: '6px 10px',
                    borderRadius: 6,
                    cursor: 'pointer',
                    marginRight: 6,
                  }}
                >
                  Editar
                </Botao>
                <Botao
                  type="button"
                  onClick={() => excluirFornecedor(f.id, f.nome)}
                  disabled={
                    salvandoFornecedor ||
                    excluindoFornecedorId !== null
                  }
                  style={{
                    background: '#ef4444',
                    color: '#fff',
                    border: 'none',
                    padding: '6px 10px',
                    borderRadius: 6,
                    cursor: 'pointer',
                  }}
                >
                  {excluindoFornecedorId === f.id ? 'Excluindo...' : 'Apagar'}
                </Botao>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
