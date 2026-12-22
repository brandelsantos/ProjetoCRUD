import { useCallback, useEffect, useState } from 'react';
import { formatarTelefone } from '../utils';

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

  const trocarProduto = (id: string) => {
    setProdutoIds((antes) =>
      antes.includes(id) ? antes.filter((produtoId) => produtoId !== id) : [...antes, id],
    );
  };

  const setPrecoProduto = (id: string, valor: string) => {
    setPrecosPorProduto((antes) => ({ ...antes, [id]: valor }));
  };

  const carregarFornecedores = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch(`${BASE}/fornecedores`);
      const data = await res.json();
      if (Array.isArray(data)) setFornecedores(data);
    } catch {
      /* ignora */
    }
  }, []);

  useEffect(() => {
    void carregarFornecedores();
  }, [carregarFornecedores]);

  async function cadastrarFornecedor(): Promise<void> {
    if (!nome.trim()) {
      alert('Coloca o nome do fornecedor!');
      return;
    }
    if (editandoFornId !== null) {
      await fetch(`${BASE}/fornecedores/${editandoFornId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome.trim(),
          telefone,
          bairro,
          cidade,
          estado,
          tipo: tipoUsuario,
        }),
      });
      alert('Fornecedor editado!');
      setEditandoFornId(null);
      setNome('');
      setTelefone('');
      setBairro('');
      void carregarFornecedores();
      return;
    }
    const res = await fetch(`${BASE}/fornecedores`, {
      method: 'POST',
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
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.erro || 'Erro ao cadastrar');
      return;
    }
    alert('Fornecedor cadastrado!');
    setNome('');
    setTelefone('');
    setBairro('');
    setProdutoIds([]);
    setPrecosPorProduto({});
    void carregarFornecedores();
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
    if (!confirm(`Apagar ${fornecedorNome}?`)) return;
    await fetch(`${BASE}/fornecedores/${id}?tipo=${tipoUsuario}`, {
      method: 'DELETE',
    });
    void carregarFornecedores();
  }

  return (
    <div>
      <h2 style={{ textAlign: 'center' }}>
        🧑💼 Coordenador - Cadastrar Fornecedor
      </h2>
      <p style={{ textAlign: 'center', color: '#9ca3af' }}>
        Envio de cadastro de fornecedores
      </p>
      <div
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
            placeholder="Nome da empresa *"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
          <input
            placeholder="Telefone"
            value={telefone}
            onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
          />
          <input
            placeholder="Bairro"
            value={bairro}
            onChange={(e) => setBairro(e.target.value)}
          />
          <input
            placeholder="Cidade"
            value={cidade}
            onChange={(e) => setCidade(e.target.value)}
            style={{ width: 120 }}
          />
          <input
            placeholder="UF"
            value={estado}
            onChange={(e) =>
              setEstado(e.target.value.toUpperCase().slice(0, 2))
            }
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
              const prod = produtos.find((p: any) => String(p.id) === id);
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
                    placeholder="Preço atacado R$"
                    value={precosPorProduto[id] || ''}
                    onChange={(e) => setPrecoProduto(id, e.target.value)}
                    style={{ width: 110 }}
                  />
                </div>
              );
            })
          )}
          <input
            placeholder="Qtd mínima"
            value={quantidadeMinima}
            onChange={(e) => setQuantidadeMinima(e.target.value)}
            style={{ width: 90 }}
          />
          <input
            placeholder="Prazo dias"
            value={prazo}
            onChange={(e) => setPrazo(e.target.value)}
            style={{ width: 90 }}
          />
          <button
            onClick={cadastrarFornecedor}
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
            Cadastrar fornecedor
          </button>
        </div>
      </div>
      <h3>Fornecedores cadastrados - {fornecedores.length}</h3>
      {fornecedores.length === 0 ? (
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
                <button
                  onClick={() => comecarEditarFornecedor(f)}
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
                </button>
                <button
                  onClick={() => excluirFornecedor(f.id, f.nome)}
                  style={{
                    background: '#ef4444',
                    color: '#fff',
                    border: 'none',
                    padding: '6px 10px',
                    borderRadius: 6,
                    cursor: 'pointer',
                  }}
                >
                  Apagar
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
