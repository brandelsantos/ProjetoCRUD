import { formatarTelefone } from '../utils';

type CoordenadorProps = Readonly<{
  nome: string;
  telefone: string;
  bairro: string;
  cidade: string;
  estado: string;
  produtoIds: string[];
  preco: string;
  quantidadeMinima: string;
  prazo: string;
  produtos: any[];
  fornecedores: any[];
  setNome: (valor: string) => void;
  setTelefone: (valor: string) => void;
  setBairro: (valor: string) => void;
  setCidade: (valor: string) => void;
  setEstado: (valor: string) => void;
  trocarProduto: (id: string) => void;
  setPreco: (valor: string) => void;
  setQuantidadeMinima: (valor: string) => void;
  setPrazo: (valor: string) => void;
  cadastrarFornecedor: () => void;
  excluirFornecedor: (id: number, nome: string) => void;
  comecarEditarFornecedor: (f: any) => void;
  precosPorProduto: Record<string, string>;
  setPrecoProduto: (id: string, valor: string) => void;
}>;

export default function Coordenador({
  nome,
  telefone,
  bairro,
  cidade,
  estado,
  produtoIds,
  preco,
  quantidadeMinima,
  prazo,
  produtos,
  fornecedores,
  setNome,
  setTelefone,
  setBairro,
  setCidade,
  setEstado,
  trocarProduto,
  setPreco,
  setQuantidadeMinima,
  setPrazo,
  cadastrarFornecedor,
  excluirFornecedor,
  comecarEditarFornecedor,
  precosPorProduto,
  setPrecoProduto,
}: CoordenadorProps) {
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
