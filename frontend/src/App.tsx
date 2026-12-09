import { useEffect, useState } from 'react';
import './App.css';

type Pessoa = {
  id: number;
  nome: string;
  email: string;
  telefone?: string | null;
  idade?: number | null;
  setor?: string | null;
  setores?: string[] | null;
  usuario?: string | null;
  senha?: string | null;
};
type Lead = {
  id: number;
  nome: string;
  whatsapp: string;
  precisa: string;
  criado_em?: string;
};
type Perfil = {
  id?: number;
  pessoa_id: number;
  foto: string;
  bio: string;
  cargo: string;
  instagram: string;
  whatsapp: string;
};
type FornecedorCompras = {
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
type ResumoCompras = { faturamento_total: number; valor_investimento: number };
type SolicitacaoCompra = {
  id: number;
  produto_id: number;
  produto_nome: string;
  fornecedor_id: number;
  empresa: string;
  preco_atacado: number;
  quantidade: number;
  valor_total: number;
  status: string;
  solicitado_por: string;
  criado_em?: string;
};

const API = `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/pessoas`;
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function validar(
  nome: string,
  email: string,
  telefone: string,
  idade: string,
  usuario: string,
  senha: string,
) {
  if (!nome.trim()) return 'Nome é obrigatório';
  if (!/^[A-Za-zÀ-ÿ\s]+$/.test(nome.trim()))
    return 'Nome não pode ter caracteres especiais, só letras e espaço';
  if (!/^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
    return 'Email inválido, tem que ser tipo nome@email.com';
  if (telefone) {
    const soNumeros = telefone.replace(/\D/g, '');
    if (soNumeros.length < 10 || soNumeros.length > 11)
      return 'Telefone tem que ter 10 ou 11 dígitos';
  }
  if (idade !== '') {
    const n = Number(idade);
    if (Number.isNaN(n) || n < 0 || n > 120)
      return 'Idade tem que ser entre 0 and 120';
  }
  if (!usuario.trim()) 
    return 'Usuário é obrigatório pra pessoa conseguir logar';
  if (usuario.trim().length < 3)
    return 'Usuário tem que ter no mínimo 3 letras';
  if (!/^[A-Za-z0-9._-]+$/.test(usuario.trim()))
    return 'Usuário só pode ter letras, números, ponto, underline e traço';
  if (!senha) return 'Senha é obrigatória pra pessoa conseguir logar';
  if (senha.length < 4) return 'Senha tem que ter no mínimo 4 caracteres';
  return null;
}
function formatarTelefone(valor: string) {
  const soNumeros = valor.replace(/\D/g, '').slice(0, 11);
  if (soNumeros.length <= 2) return soNumeros;
  if (soNumeros.length <= 6)
    return `(${soNumeros.slice(0, 2)}) ${soNumeros.slice(2)}`;
  if (soNumeros.length <= 10)
    return `(${soNumeros.slice(0, 2)}) ${soNumeros.slice(2, 6)}-${soNumeros.slice(6)}`;
  return `(${soNumeros.slice(0, 2)}) ${soNumeros.slice(2, 7)}-${soNumeros.slice(7)}`;
}
function corSetor(setor?: string | null) {
  if (setor === 'compras') return '#8b5cf6';
  if (setor === 'marketing') return '#ec4899';
  if (setor === 'vendas') return '#22c55e';
  if (setor === 'coordenador') return '#f59e0b';
  return '#3b82f6';
}
function abaInicialLogin(tipo: string, possuiPessoa: boolean) {
  if (tipo === 'marketing') return 'perfil-marketing';
  if (tipo === 'compras') return 'perfil-compras';
  if (tipo === 'vendas') return 'perfil-vendas';
  if (tipo === 'coordenador') return 'coordenador';
  return possuiPessoa ? 'perfil' : tipo;
}
function exibirCabecalho(aba: string) {
  const abasSemCabecalho = [
    'anuncio',
    'anuncio-marketing',
    'anuncio-compras',
    'anuncio-vendas',
    'perfil',
    'perfil-compras',
    'perfil-marketing',
    'perfil-vendas',
    'coordenador',
  ];
  return !abasSemCabecalho.includes(aba);
}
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
function corStatusSolicitacao(status: string) {
  return (
    ({ pendente: '#f59e0b', aprovada: '#22c55e' } as Record<string, string>)[
      status
    ] || '#ef4444'
  );
}
function espacamentoTopoAba(aba: string) {
  const abasComEspacamento = [
    'anuncio',
    'perfil',
    'perfil-compras',
    'perfil-vendas',
    'perfil-marketing',
  ];
  return abasComEspacamento.includes(aba) ? 16 : 0;
}
function corMensagem(mensagem: string) {
  return mensagem.includes('sucesso') ? '#22c55e' : '#ef4444';
}
type ConteudoCoordenadorProps = Readonly<{
  aba: string;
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
function ConteudoCoordenador({
  aba,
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
}: ConteudoCoordenadorProps) {
  if (aba !== 'coordenador') return null;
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
export default function App() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [nomeEdit, setNomeEdit] = useState('');
  const [emailEdit, setEmailEdit] = useState('');
  const [telefoneEdit, setTelefoneEdit] = useState('');
  const [idadeEdit, setIdadeEdit] = useState('');
  const [setorEdit, setSetorEdit] = useState('admin');
  const [usuarioEdit, setUsuarioEdit] = useState('');
  const [senhaEdit, setSenhaEdit] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [ordenarPorNome, setOrdenarPorNome] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [aba, setAba] = useState<string>('login');
  const [logadoNova, setLogadoNova] = useState(false);
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [tipoUsuario, setTipoUsuario] = useState('');
  const [setoresUsuario, setSetoresUsuario] = useState<string[]>([]);
  function temAcesso(setor: string) {
    if (tipoUsuario === 'admin') return true;
    if (tipoUsuario === setor) return true;
    return setoresUsuario.includes(setor);
  }
  const [nomeLogado, setNomeLogado] = useState('');
  const [filtroSetor, setFiltroSetor] = useState('todos');
  const [produtos, setProdutos] = useState<any[]>([]);
  const [metaVendas, setMetaVendas] = useState(10000);
  const [vendidoVendas, setVendidoVendas] = useState(0);
  const [novaMeta, setNovaMeta] = useState('');
  const [vendaProdutoId, setVendaProdutoId] = useState('');
  const [vendaQtd, setVendaQtd] = useState('1');
  const [ultimasVendas, setUltimasVendas] = useState<any[]>([]);
  const [vendaVendedorId, setVendaVendedorId] = useState('');
  const [novoProdutoNome, setNovoProdutoNome] = useState('');
  const [novoProdutoPreco, setNovoProdutoPreco] = useState('');
  const [novoProdutoQtd, setNovoProdutoQtd] = useState('');
  const [novoProdutoDescricao, setNovoProdutoDescricao] = useState('');
  const [novoProdutoFoto, setNovoProdutoFoto] = useState('');
  const [mostrarSobre, setMostrarSobre] = useState(false);
  const [nomeLead, setNomeLead] = useState('');
  const [whatsLead, setWhatsLead] = useState('');
  const [precisaLead, setPrecisaLead] = useState(
    'Quero mais clientes no insta',
  );
  const [enviadoLead, setEnviadoLead] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [enviandoLead, setEnviandoLead] = useState(false);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [fotoPerfil, setFotoPerfil] = useState('/desenho.webp');
  const [bioPerfil, setBioPerfil] = useState('');
  const [cargoPerfil, setCargoPerfil] = useState('');
  const [instaPerfil, setInstaPerfil] = useState('');
  const [whatsPerfil, setWhatsPerfil] = useState('');
  const [idPessoaLogada, setIdPessoaLogada] = useState<number | null>(null);
  const [acessosPerfil, setAcessosPerfil] = useState<any[]>([]);
  const [idPessoaPerfilAdmin, setIdPessoaPerfilAdmin] = useState<number | null>(
    null,
  );
  const [fotoAdmin, setFotoAdmin] = useState('/desenho.webp');
  const [bioAdmin, setBioAdmin] = useState('');
  const [cargoAdmin, setCargoAdmin] = useState('');
  const [instaAdmin, setInstaAdmin] = useState('');
  const [whatsAdmin, setWhatsAdmin] = useState('');
  const [fornecedoresCompras, setFornecedoresCompras] = useState<
    FornecedorCompras[]
  >([]);
  const [precoVendaPorProduto, setPrecoVendaPorProduto] = useState<
    Record<number, number>
  >({});
  const [resumoCompras, setResumoCompras] = useState<ResumoCompras>({
    faturamento_total: 0,
    valor_investimento: 0,
  });
  const [pedidoEnviado, setPedidoEnviado] = useState<string>('');
  const [solicitacoes, setSolicitacoes] = useState<SolicitacaoCompra[]>([]);
  const [fornecedores, setFornecedores] = useState<any[]>([]);
  const [novoFornNome, setNovoFornNome] = useState('');
  const [novoFornTelefone, setNovoFornTelefone] = useState('');
  const [novoFornBairro, setNovoFornBairro] = useState('');
  const [novoFornCidade, setNovoFornCidade] = useState('Manaus');
  const [novoFornEstado, setNovoFornEstado] = useState('AM');
  const [novoFornProdutos, setNovoFornProdutos] = useState<string[]>([]);
  function trocarProdutoFornecedor(id: string) {
    setNovoFornProdutos((antes) =>
      antes.includes(id) ? antes.filter((x) => x !== id) : [...antes, id],
    );
  }
  const [novoFornPreco, setNovoFornPreco] = useState('');
  const [precosPorProduto, setPrecosPorProduto] = useState<
    Record<string, string>
  >({});
  function setPrecoProduto(id: string, valor: string) {
    setPrecosPorProduto((antes) => ({ ...antes, [id]: valor }));
  }
  const [novoFornQtdMin, setNovoFornQtdMin] = useState('50');
  const [novoFornPrazo, setNovoFornPrazo] = useState('180');
  const [setoresSelecionados, setSetoresSelecionados] = useState<string[]>([
    'vendas',
  ]);
  const TODOS_SETORES = [
    { valor: 'admin', nome: 'Admin' },
    { valor: 'compras', nome: 'Compras' },
    { valor: 'vendas', nome: 'Vendas' },
    { valor: 'marketing', nome: 'Marketing' },
    { valor: 'coordenador', nome: 'Coordenador' },
  ];
  function trocarSetor(setor: string) {
    setSetoresSelecionados((antes) => {
      if (antes.includes(setor)) return antes.filter((s) => s !== setor);
      return [...antes, setor];
    });
  }
  async function carregarFornecedores(): Promise<void> {
    try {
      const r = await fetch(`${BASE}/fornecedores`);
      const d = await r.json();
      if (Array.isArray(d)) setFornecedores(d);
    } catch {
      /* ignora */
    }
  }
  async function cadastrarFornecedor(): Promise<void> {
    if (!novoFornNome.trim()) {
      alert('Coloca o nome do fornecedor!');
      return;
    }
    if (editandoFornId !== null) {
      await fetch(`${BASE}/fornecedores/${editandoFornId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: novoFornNome.trim(),
          telefone: novoFornTelefone,
          bairro: novoFornBairro,
          cidade: novoFornCidade,
          estado: novoFornEstado,
          tipo: tipoUsuario,
        }),
      });
      alert('Fornecedor editado!');
      setEditandoFornId(null);
      setNovoFornNome('');
      setNovoFornTelefone('');
      setNovoFornBairro('');
      void carregarFornecedores();
      return;
    }
    const res = await fetch(`${BASE}/fornecedores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: novoFornNome.trim(),
        telefone: novoFornTelefone,
        bairro: novoFornBairro,
        cidade: novoFornCidade,
        estado: novoFornEstado,
        produtos: novoFornProdutos.map((id) => ({
          produto_id: Number(id),
          preco_atacado: precosPorProduto[id]
            ? Number(precosPorProduto[id])
            : null,
        })),
        produto_id:
          novoFornProdutos.length > 0 ? Number(novoFornProdutos[0]) : null,
        quantidade_minima: Number(novoFornQtdMin),
        prazo_entrega_dias: Number(novoFornPrazo),
        tipo: tipoUsuario,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.erro || 'Erro ao cadastrar');
      return;
    }
    alert('Fornecedor cadastrado!');
    setNovoFornNome('');
    setNovoFornTelefone('');
    setNovoFornBairro('');
    setNovoFornPreco('');
    setNovoFornProdutos([]);
    setPrecosPorProduto({});
    void carregarFornecedores();
  }
  const [editandoFornId, setEditandoFornId] = useState<number | null>(null);
  function comecarEditarFornecedor(f: any) {
    setEditandoFornId(f.id);
    setNovoFornNome(f.nome);
    if (f.produtos_ids)
      setNovoFornProdutos(f.produtos_ids.map((x: any) => String(x)));
    if (f.produtos) {
      const mapa: Record<string, string> = {};
      const ids: string[] = [];
      for (const p of f.produtos) {
        mapa[String(p.produto_id)] = String(p.preco_atacado ?? '');
        ids.push(String(p.produto_id));
      }
      setPrecosPorProduto(mapa);
      if (ids.length > 0) setNovoFornProdutos(ids);
    }
    setNovoFornTelefone(f.telefone || '');
    setNovoFornBairro(f.bairro || '');
    setNovoFornCidade(f.cidade || 'Manaus');
    setNovoFornEstado(f.estado || 'AM');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  async function excluirFornecedor(id: number, nome: string): Promise<void> {
    if (!confirm(`Apagar ${nome}?`)) return;
    await fetch(`${BASE}/fornecedores/${id}?tipo=${tipoUsuario}`, {
      method: 'DELETE',
    });
    void carregarFornecedores();
  }
  async function carregar(): Promise<void> {
    try {
      setCarregando(true);
      const res = await fetch(API);
      const data = await res.json();
      if (Array.isArray(data)) setPessoas(data);
      else {
        setPessoas([]);
        setMensagem(data.erro || 'Backend respondeu, mas não veio lista');
      }
    } catch {
      setMensagem('Erro ao conectar no backend');
    } finally {
      setCarregando(false);
    }
  }
  async function carregarSolicitacoes(): Promise<void> {
    try {
      const res = await fetch(`${BASE}/compras/solicitacoes`);
      const data = await res.json();
      if (Array.isArray(data)) setSolicitacoes(data);
    } catch {
      /* ignora */
    }
  }
  async function solicitarCompra(f: FornecedorCompras): Promise<void> {
    const qtdTexto = prompt(
      `Quantas unidades de ${f.produto_nome} comprar de ${f.empresa}?\nMínimo: ${f.quantidade_minima} unid.`,
      String(f.quantidade_minima),
    );
    if (!qtdTexto) return;
    const qtd = Number(qtdTexto);
    if (isNaN(qtd) || qtd <= 0) {
      alert('Coloca uma quantidade válida!');
      return;
    }
    try {
      const res = await fetch(`${BASE}/compras/solicitar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          produto_id: f.produto_id,
          fornecedor_id: f.fornecedor_id,
          quantidade: qtd,
          solicitado_por: nomeLogado || usuario || 'compras',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.erro || 'Erro ao enviar solicitação');
        return;
      }
      setPedidoEnviado(`${f.empresa}-${f.produto_id}`);
      alert(
        `Solicitação enviada para o admin aprovar!\n${qtd}x ${f.produto_nome} - R$ ${Number(data.valor_total).toFixed(2)}`,
      );
      void carregarSolicitacoes();
    } catch {
      alert('Erro ao conectar no backend');
    }
  }
  async function aprovarSolicitacao(id: number): Promise<void> {
    if (!confirm('Aprovar essa compra? O estoque vai aumentar.')) return;
    const res = await fetch(`${BASE}/compras/solicitacoes/${id}/aprovar`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo: tipoUsuario }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.erro || 'Erro ao aprovar');
      return;
    }
    alert('Compra aprovada! Estoque atualizado.');
    void carregarSolicitacoes();
    void carregarProdutos();
  }
  async function rejeitarSolicitacao(id: number): Promise<void> {
    if (!confirm('Rejeitar essa compra?')) return;
    await fetch(`${BASE}/compras/solicitacoes/${id}/rejeitar`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo: tipoUsuario }),
    });
    void carregarSolicitacoes();
  }
  async function carregarCompras(): Promise<void> {
    try {
      const rResumo = await fetch(`${BASE}/compras/resumo?tipo=${tipoUsuario}`);
      const resumo = await rResumo.json();
      setResumoCompras({
        faturamento_total: Number(resumo.faturamento_total || 0),
        valor_investimento: Number(resumo.valor_investimento || 0),
      });
      const res = await fetch(`${BASE}/compras/produtos?tipo=${tipoUsuario}`);
      const produtosCompras = await res.json();
      if (!Array.isArray(produtosCompras)) return;
      const mapa: Record<number, number> = {};
      for (const p of produtosCompras) mapa[p.id] = Number(p.preco);
      setPrecoVendaPorProduto(mapa);
      const todas: FornecedorCompras[] = [];
      for (const p of produtosCompras) {
        const r = await fetch(
          `${BASE}/produtos/${p.id}/fornecedores?tipo=${tipoUsuario}&cidade=Manaus&estado=AM`,
        );
        const lista = await r.json();
        if (Array.isArray(lista)) {
          for (const f of lista) {
            const precoAtacado = Number(f.preco_atacado || 0);
            const qtdMinima = Number(f.quantidade_minima || 0);
            todas.push({
              ...f,
              empresa: f.empresa || f.nome || 'Sem nome',
              produto_id: p.id,
              produto_nome: p.nome,
              preco_atacado: precoAtacado,
              quantidade_minima: qtdMinima,
              valor_total: Number(f.valor_total ?? precoAtacado * qtdMinima),
              prazo_entrega_dias: Number(f.prazo_entrega_dias || 0),
            });
          }
        }
      }
      setFornecedoresCompras(todas);
    } catch {
      /* ignora */
    }
  }
  async function carregarProdutos(): Promise<void> {
    try {
      const res = await fetch(`${BASE}/produtos?tipo=${tipoUsuario}`);
      const dados = await res.json();
      if (Array.isArray(dados)) setProdutos(dados);
      else setProdutos([]);
    } catch {
      setProdutos([]);
    }
  }
  useEffect(() => {
    const acoesPorAba: Record<string, () => void> = {
      compras: () => {
        void carregarCompras();
      },
      admin: () => {
        void carregarSolicitacoes();
        void carregarLeads();
        void carregarAcessosPerfil();
      },
      coordenador: () => {
        void carregarFornecedores();
        void carregarProdutos();
      },
    };
    acoesPorAba[aba]?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aba]);
  useEffect(() => {
    void carregar();
  }, []);
  useEffect(() => {
    if (temAcesso('vendas') || temAcesso('coordenador'))
      void carregarProdutos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoUsuario, setoresUsuario]);
  useEffect(() => {
    void carregarMetaVendas();
  }, [aba]);
  async function cadastrar(): Promise<void> {
    const erro = validar(
      nomeEdit,
      emailEdit,
      telefoneEdit,
      idadeEdit,
      usuarioEdit,
      senhaEdit,
    );
    if (erro) {
      setMensagem(erro);
      return;
    }
    if (setoresSelecionados.length === 0) {
      setMensagem('Marca pelo menos 1 setor');
      return;
    }
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nomeEdit.trim(),
          email: emailEdit.trim(),
          telefone: telefoneEdit || null,
          idade: idadeEdit ? Number(idadeEdit) : null,
          setor: setoresSelecionados[0],
          setores: setoresSelecionados,
          usuario: usuarioEdit.trim(),
          senha: senhaEdit,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMensagem(data.erro || 'Erro ao cadastrar');
        return;
      }
      setMensagem(
        `Cadastrado com sucesso para ${setoresSelecionados.join(', ')}! Usuário: ${usuarioEdit}`,
      );
      setNomeEdit('');
      setEmailEdit('');
      setTelefoneEdit('');
      setIdadeEdit('');
      setSetorEdit('admin');
      setSetoresSelecionados(['vendas']);
      setUsuarioEdit('');
      setSenhaEdit('');
      void carregar();
    } catch {
      setMensagem('Erro ao conectar no backend');
    }
  }
  async function salvarEdicao(): Promise<void> {
    if (editandoId === null) return;
    const erro = validar(
      nomeEdit,
      emailEdit,
      telefoneEdit,
      idadeEdit,
      usuarioEdit,
      senhaEdit,
    );
    if (erro) {
      setMensagem(erro);
      return;
    }
    if (setoresSelecionados.length === 0) {
      setMensagem('Marca pelo menos 1 setor');
      return;
    }
    try {
      const res = await fetch(`${API}/${editandoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nomeEdit.trim(),
          email: emailEdit.trim(),
          telefone: telefoneEdit || null,
          idade: idadeEdit ? Number(idadeEdit) : null,
          setor: setoresSelecionados[0],
          setores: setoresSelecionados,
          usuario: usuarioEdit.trim(),
          senha: senhaEdit,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMensagem(data.erro || 'Erro ao editar');
        return;
      }
      setMensagem('Editado com sucesso!');
      setEditandoId(null);
      setNomeEdit('');
      setEmailEdit('');
      setTelefoneEdit('');
      setIdadeEdit('');
      setSetorEdit('admin');
      setSetoresSelecionados(['vendas']);
      setUsuarioEdit('');
      setSenhaEdit('');
      void carregar();
    } catch {
      setMensagem('Erro ao conectar no backend');
    }
  }
  async function deletar(id: number, nomePessoa: string): Promise<void> {
    if (!confirm(`Tem certeza que quer deletar ${nomePessoa}?`)) return;
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        setMensagem('Erro ao deletar');
        return;
      }
      setMensagem('Deletado com sucesso!');
      void carregar();
    } catch {
      setMensagem('Erro ao conectar no backend');
    }
  }
  async function limparTudo(): Promise<void> {
    if (pessoas.length === 0) return;
    if (
      !confirm(
        `Tem certeza que quer apagar TODAS as ${pessoas.length} pessoas?`,
      )
    )
      return;
    try {
      for (const p of pessoas) {
        await fetch(`${API}/${p.id}`, { method: 'DELETE' });
      }
      setMensagem('Tudo apagado com sucesso!');
      setPagina(1);
      void carregar();
    } catch {
      setMensagem('Erro ao limpar tudo');
    }
  }
  function comecarEditar(pessoa: Pessoa) {
    setEditandoId(pessoa.id);
    setNomeEdit(pessoa.nome);
    setEmailEdit(pessoa.email);
    setTelefoneEdit(pessoa.telefone || '');
    setIdadeEdit(pessoa.idade != null ? String(pessoa.idade) : '');
    setSetorEdit(pessoa.setor || 'admin');
    setSetoresSelecionados(
      pessoa.setores && pessoa.setores.length > 0
        ? pessoa.setores
        : [pessoa.setor || 'admin'],
    );
    setUsuarioEdit(pessoa.usuario || '');
    setSenhaEdit(pessoa.senha || '');
    setMensagem('');
    void carregarPerfilAdmin(pessoa.id);
  }
  function cancelarEdicao() {
    setEditandoId(null);
    setNomeEdit('');
    setEmailEdit('');
    setTelefoneEdit('');
    setIdadeEdit('');
    setSetorEdit('admin');
    setSetoresSelecionados(['vendas']);
    setUsuarioEdit('');
    setSenhaEdit('');
  }
  function sair() {
    setLogadoNova(false);
    setUsuario('');
    setSenha('');
    setTipoUsuario('');
    setSetoresUsuario([]);
    setNomeLogado('');
    setAba('login');
    setIdPessoaLogada(null);
    setPerfil(null);
    setFotoPerfil('/desenho.webp');
    setBioPerfil('');
    setCargoPerfil('');
    setInstaPerfil('');
    setWhatsPerfil('');
    setIdPessoaPerfilAdmin(null);
  }
  async function entrar(): Promise<void> {
    if (!usuario.trim() || !senha) {
      alert('Coloca usuário e senha!');
      return;
    }
    try {
      const res = await fetch(`${BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario: usuario.trim(), senha }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.erro || 'Usuário ou senha inválidos');
        return;
      }
      const tipo = data.tipo as string;
      const setoresDoUsuario =
        Array.isArray(data.setores) && data.setores.length > 0
          ? data.setores
          : [tipo];
      setTipoUsuario(tipo);
      setSetoresUsuario(setoresDoUsuario);
      setNomeLogado(data.nome || usuario.trim());
      setIdPessoaLogada(data.id ?? null);
      setLogadoNova(true);
      setAba(abaInicialLogin(tipo, Boolean(data.id)));
      if (data.id) void carregarPerfil(data.id);
    } catch {
      alert('Erro ao conectar no backend - vê se o Docker está ligado');
    }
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
  async function editarProduto(prod: any): Promise<void> {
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
  async function carregarLeads(): Promise<void> {
    try {
      const res = await fetch(`${BASE}/leads`);
      const data = await res.json();
      if (Array.isArray(data)) setLeads(data);
    } catch {
      /* ignora */
    }
  }
  async function apagarLead(id: number, nomeLeadApagar: string): Promise<void> {
    if (!confirm(`Já atendeu ${nomeLeadApagar}? Apagar da lista?`)) return;
    await fetch(`${BASE}/leads/${id}`, { method: 'DELETE' });
    void carregarLeads();
  }
  async function carregarPerfil(pessoaId: number): Promise<void> {
    try {
      const res = await fetch(`${BASE}/perfil/${pessoaId}`);
      const data = await res.json();
      if (data) {
        setPerfil(data);
        setFotoPerfil(data.foto || '/desenho.webp');
        setBioPerfil(data.bio || '');
        setCargoPerfil(data.cargo || '');
        setInstaPerfil(data.instagram || '');
        setWhatsPerfil(data.whatsapp || '');
      }
    } catch {
      /* ignora */
    }
  }
  async function carregarPerfilAdmin(pessoaId: number): Promise<void> {
    setIdPessoaPerfilAdmin(pessoaId);
    try {
      const res = await fetch(`${BASE}/perfil/${pessoaId}`);
      const data = await res.json();
      setFotoAdmin(data?.foto || '/desenho.webp');
      setBioAdmin(data?.bio || '');
      setCargoAdmin(data?.cargo || '');
      setInstaAdmin(data?.instagram || '');
      setWhatsAdmin(data?.whatsapp || '');
    } catch {
      setFotoAdmin('/desenho.webp');
      setBioAdmin('');
      setCargoAdmin('');
      setInstaAdmin('');
      setWhatsAdmin('');
    }
  }
  async function salvarPerfilAdmin(): Promise<void> {
    if (tipoUsuario !== 'admin') {
      alert('Só o admin pode editar perfil.');
      return;
    }
    if (!idPessoaPerfilAdmin) {
      alert('Escolhe a pessoa primeiro.');
      return;
    }
    const res = await fetch(`${BASE}/perfil`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pessoa_id: idPessoaPerfilAdmin,
        foto: fotoAdmin,
        bio: bioAdmin,
        cargo: cargoAdmin,
        instagram: instaAdmin,
        whatsapp: whatsAdmin,
        tipo: 'admin',
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.erro || 'Erro ao salvar perfil');
      return;
    }
    alert('Perfil salvo pelo admin!');
    if (idPessoaLogada === idPessoaPerfilAdmin)
      void carregarPerfil(idPessoaPerfilAdmin);
  }
  async function carregarAcessosPerfil(): Promise<void> {
    try {
      const res = await fetch(`${BASE}/acessos-perfil`);
      const data = await res.json();
      if (Array.isArray(data)) setAcessosPerfil(data);
    } catch {
      /* ignora */
    }
  }
  async function carregarMetaVendas(): Promise<void> {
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
  }
  const totalCompras = pessoas.filter(
    (p) =>
      (p.setor || 'admin') === 'compras' ||
      (p.setores || []).includes('compras'),
  ).length;
  const totalVendas = pessoas.filter(
    (p) =>
      (p.setor || 'admin') === 'vendas' || (p.setores || []).includes('vendas'),
  ).length;
  const totalMarketing = pessoas.filter(
    (p) =>
      (p.setor || 'admin') === 'marketing' ||
      (p.setores || []).includes('marketing'),
  ).length;
  const pessoasFiltradas = pessoas
    .filter((p) => {
      const bateBusca =
        p.nome.toLowerCase().includes(busca.toLowerCase()) ||
        p.email.toLowerCase().includes(busca.toLowerCase()) ||
        (p.usuario || '').toLowerCase().includes(busca.toLowerCase());
      const bateSetor =
        filtroSetor === 'todos' ||
        (p.setor || 'admin') === filtroSetor ||
        (p.setores || []).includes(filtroSetor);
      return bateBusca && bateSetor;
    })
    .sort((a, b) => {
      if (!ordenarPorNome) return 0;
      return a.nome.toLowerCase().localeCompare(b.nome.toLowerCase());
    });
  const porPagina = 5;
  const totalPaginas = Math.max(
    1,
    Math.ceil(pessoasFiltradas.length / porPagina),
  );
  const inicio = (pagina - 1) * porPagina;
  const pessoasDaPagina = pessoasFiltradas.slice(inicio, inicio + porPagina);
  const pessoaLogada = pessoas.find((p) => p.id === idPessoaLogada);
  const empresasCompras = agruparFornecedoresPorEmpresa(fornecedoresCompras);
  function ListaSetor({ lista, titulo }: { lista: Pessoa[]; titulo: string }) {
    return (
      <div style={{ textAlign: 'center', marginTop: 8 }}>
        <h2>{titulo}</h2>
        <p style={{ color: '#e5e7eb' }}>
          Olá, {nomeLogado}! Total nesse setor: {lista.length}
        </p>
        {lista.length === 0 ? (
          <p style={{ color: '#9ca3af' }}>
            Nenhuma pessoa cadastrada para esse setor ainda.
          </p>
        ) : (
          <ul style={{ padding: 0, textAlign: 'left' }}>
            {lista.map((p) => (
              <li
                key={p.id}
                style={{
                  background: '#2e303a',
                  padding: '12px 16px',
                  borderRadius: 10,
                  marginBottom: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  listStyle: 'none',
                }}
              >
                <span>
                  {p.nome} - {p.email}
                  {p.telefone && <span> - {p.telefone}</span>}
                  {p.idade != null && <span> - {p.idade} anos</span>}
                  {p.usuario && <span> - @{p.usuario}</span>}
                </span>
                <span
                  style={{
                    background: corSetor(p.setor),
                    color: '#fff',
                    padding: '4px 10px',
                    borderRadius: 20,
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                  }}
                >
                  {(p.setores && p.setores.length > 0
                    ? p.setores.join(', ')
                    : p.setor) || 'admin'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }
  function CardDashboard({
    titulo,
    valor,
    cor,
    ativo,
    aoClicar,
    emoji,
  }: {
    readonly titulo: string;
    readonly valor: number;
    readonly cor: string;
    readonly ativo: boolean;
    readonly aoClicar: () => void;
    readonly emoji: string;
  }) {
    return (
      <button
        onClick={() => {
          aoClicar();
          setPagina(1);
        }}
        style={{
          background: ativo ? cor : '#2e303a',
          color: '#fff',
          border: ativo ? `2px solid ${cor}` : '1px solid #4b5563',
          padding: '16px 12px',
          borderRadius: 12,
          cursor: 'pointer',
          flex: 1,
          minWidth: 120,
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 26 }}>{emoji}</div>
        <div style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.1 }}>
          {valor}
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>
          {titulo}
        </div>
        <div style={{ fontSize: 11, opacity: 0.8, marginTop: 2 }}>
          {ativo ? 'Filtrando • Clique pra limpar' : 'Clique pra filtrar'}
        </div>
      </button>
    );
  }
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: 20 }}>
      {exibirCabecalho(aba) && (
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <img
            src="/desenho.webp"
            alt="Meu desenho"
            className="foto-desenho"
            style={{ margin: '0 auto' }}
          />
          <h1
            style={{
              lineHeight: 1.2,
              marginTop: 16,
              marginBottom: 8,
              fontSize: 32,
            }}
          >
            Cadastro de Pessoas - CRUD
          </h1>
          <p style={{ color: '#e5e7eb', fontSize: 16, fontWeight: 600 }}>
            Total: {pessoas.length} pessoas
          </p>
          {logadoNova && (
            <p style={{ color: '#22c55e', fontWeight: 700 }}>
              Logado como: {nomeLogado} ({tipoUsuario}) - acessos:{' '}
              {setoresUsuario.join(', ') || tipoUsuario}
            </p>
          )}
        </div>
      )}
      {logadoNova && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            justifyContent: 'center',
            marginBottom: 16,
            paddingTop: espacamentoTopoAba(aba),
          }}
        >
          {[
            {
              aba: 'perfil',
              label: '👤 Meu Perfil',
              visible:
                Boolean(idPessoaLogada) &&
                !temAcesso('marketing') &&
                !temAcesso('compras') &&
                !temAcesso('vendas'),
              cor: '#14b8a6',
              ativa: '#0f766e',
              perfil: true,
            },
            {
              aba: 'perfil-compras',
              label: 'Perfil Compras',
              visible: temAcesso('compras'),
              cor: '#8b5cf6',
              ativa: '#6d28d9',
              perfil: true,
            },
            {
              aba: 'compras',
              label: 'Compras',
              visible: temAcesso('compras'),
              cor: '#8b5cf6',
              ativa: '#6d28d9',
            },
            {
              aba: 'anuncio-compras',
              label: '📣 Anúncio Compras',
              visible: temAcesso('compras'),
              cor: '#8b5cf6',
              ativa: '#6d28d9',
            },
            {
              aba: 'coordenador',
              label: '🧑💼 Coordenador',
              visible: temAcesso('coordenador'),
              cor: '#f59e0b',
              ativa: '#92400e',
            },
            {
              aba: 'perfil-vendas',
              label: 'Perfil Vendas',
              visible: temAcesso('vendas'),
              cor: '#22c55e',
              ativa: '#15803d',
              perfil: true,
            },
            {
              aba: 'vendas',
              label: 'Vendas',
              visible: temAcesso('vendas'),
              cor: '#22c55e',
              ativa: '#15803d',
            },
            {
              aba: 'anuncio-vendas',
              label: '📣 Anúncio Vendas',
              visible: temAcesso('vendas'),
              cor: '#22c55e',
              ativa: '#15803d',
            },
            {
              aba: 'perfil-marketing',
              label: 'Perfil Marketing',
              visible: temAcesso('marketing'),
              cor: '#ec4899',
              ativa: '#be185d',
              perfil: true,
            },
            {
              aba: 'anuncio-marketing',
              label: '📣 Anúncio Marketing',
              visible: temAcesso('marketing'),
              cor: '#ec4899',
              ativa: '#be185d',
            },
            {
              aba: 'admin',
              label: 'Admin',
              visible: temAcesso('admin'),
              cor: '#3b82f6',
              ativa: '#1d4ed8',
            },
          ]
            .filter((item) => item.visible)
            .map((item) => (
              <button
                key={item.aba}
                onClick={() => {
                  if ((item as any).perfil && idPessoaLogada)
                    void carregarPerfil(idPessoaLogada);
                  setAba(item.aba);
                }}
                style={{
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                  background: aba === item.aba ? item.ativa : item.cor,
                  color: '#fff',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                {item.label}
              </button>
            ))}
          <button
            onClick={sair}
            style={{
              background: '#6b7280',
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: 8,
              cursor: 'pointer',
            }}
          >
            Sair
          </button>
        </div>
      )}
      <ConteudoCoordenador
        aba={aba}
        nome={novoFornNome}
        telefone={novoFornTelefone}
        bairro={novoFornBairro}
        cidade={novoFornCidade}
        estado={novoFornEstado}
        produtoIds={novoFornProdutos}
        preco={novoFornPreco}
        quantidadeMinima={novoFornQtdMin}
        prazo={novoFornPrazo}
        produtos={produtos}
        fornecedores={fornecedores}
        setNome={setNovoFornNome}
        setTelefone={setNovoFornTelefone}
        setBairro={setNovoFornBairro}
        setCidade={setNovoFornCidade}
        setEstado={setNovoFornEstado}
        trocarProduto={trocarProdutoFornecedor}
        setPreco={setNovoFornPreco}
        setQuantidadeMinima={setNovoFornQtdMin}
        setPrazo={setNovoFornPrazo}
        cadastrarFornecedor={cadastrarFornecedor}
        excluirFornecedor={excluirFornecedor}
        comecarEditarFornecedor={comecarEditarFornecedor}
        precosPorProduto={precosPorProduto}
        setPrecoProduto={setPrecoProduto}
      />

      {aba === 'login' && (
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <h2>Login</h2>
          <p style={{ color: '#9ca3af', fontSize: 13 }}>
            Entre com o usuário do setor ou com o usuário da pessoa cadastrada
            <br />
          </p>
          <input
            placeholder="Usuário"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
          />
          <br />
          <br />
          <input
            placeholder="Senha"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void entrar();
            }}
          />
          <br />
          <br />
          <button onClick={() => void entrar()}>Entrar</button>
        </div>
      )}
      {aba === 'perfil' && (
        <div>
          <h2 style={{ textAlign: 'center' }}>👤 Meu Perfil</h2>
          <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
            Aqui você só vê. Quem edita é só o admin.
          </p>
          <div
            style={{
              display: 'flex',
              gap: 16,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                background: '#1f2028',
                padding: 24,
                borderRadius: 12,
                width: 320,
                textAlign: 'center',
              }}
            >
              <img
                src={perfil?.foto || fotoPerfil || '/desenho.webp'}
                alt="Foto"
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '3px solid #14b8a6',
                }}
              />
              <h3>{nomeLogado}</h3>
              <p style={{ color: '#5eead4', fontWeight: 700 }}>
                {cargoPerfil || tipoUsuario}
              </p>
              {bioPerfil && <p>{bioPerfil}</p>}
              {instaPerfil && <p>📸 {instaPerfil}</p>}
              {whatsPerfil && <p>📱 {whatsPerfil}</p>}
            </div>
            <div
              style={{
                background: '#2e303a',
                padding: 20,
                borderRadius: 12,
                flex: 1,
                minWidth: 280,
              }}
            >
              <h3>Minhas informações</h3>
              <p>
                <b>Nome:</b> {pessoaLogada?.nome || nomeLogado}
              </p>
              <p>
                <b>Email:</b> {pessoaLogada?.email || '-'}
              </p>
              <p>
                <b>Telefone:</b> {pessoaLogada?.telefone || '-'}
              </p>
              <p>
                <b>Setor:</b>{' '}
                {(pessoaLogada?.setores && pessoaLogada.setores.join(', ')) ||
                  pessoaLogada?.setor ||
                  tipoUsuario}
              </p>
              <p>
                <b>Usuário:</b> @{pessoaLogada?.usuario || usuario}
              </p>
            </div>
          </div>
        </div>
      )}
      {aba === 'admin' && (
        <div>
          <h2 style={{ textAlign: 'center' }}>📊 Dashboard</h2>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <CardDashboard
              titulo="TOTAL"
              valor={pessoas.length}
              cor="#3b82f6"
              ativo={filtroSetor === 'todos'}
              aoClicar={() => setFiltroSetor('todos')}
              emoji="👥"
            />
            <CardDashboard
              titulo="COMPRAS"
              valor={totalCompras}
              cor="#8b5cf6"
              ativo={filtroSetor === 'compras'}
              aoClicar={() =>
                setFiltroSetor(filtroSetor === 'compras' ? 'todos' : 'compras')
              }
              emoji="🛒"
            />
            <CardDashboard
              titulo="VENDAS"
              valor={totalVendas}
              cor="#22c55e"
              ativo={filtroSetor === 'vendas'}
              aoClicar={() =>
                setFiltroSetor(filtroSetor === 'vendas' ? 'todos' : 'vendas')
              }
              emoji="💰"
            />
            <CardDashboard
              titulo="MARKETING"
              valor={totalMarketing}
              cor="#ec4899"
              ativo={filtroSetor === 'marketing'}
              aoClicar={() =>
                setFiltroSetor(
                  filtroSetor === 'marketing' ? 'todos' : 'marketing',
                )
              }
              emoji="📣"
            />
          </div>
          <div
            style={{
              background: '#2e303a',
              padding: 16,
              borderRadius: 12,
              margin: '20px 0',
              border: '1px solid #8b5cf6',
            }}
          >
            <h2 style={{ textAlign: 'center', marginTop: 0 }}>
              🛒 Solicitações de Compra -{' '}
              {solicitacoes.filter((s) => s.status === 'pendente').length}{' '}
              pendentes
            </h2>
            {solicitacoes.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#9ca3af' }}>
                Nenhuma solicitação ainda.
              </p>
            ) : (
              <ul style={{ padding: 0 }}>
                {solicitacoes.map((s) => (
                  <li
                    key={s.id}
                    style={{
                      background: '#1f2028',
                      padding: 12,
                      borderRadius: 10,
                      marginBottom: 10,
                      listStyle: 'none',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <span>
                      <b>{s.produto_nome}</b> - {s.quantidade}x de{' '}
                      <b>{s.empresa}</b>
                      <br />
                      <span style={{ color: '#c4b5fd' }}>
                        R$ {Number(s.valor_total).toFixed(2)} - pedido por{' '}
                        {s.solicitado_por}
                      </span>
                      <br />
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: corStatusSolicitacao(s.status),
                        }}
                      >
                        {s.status.toUpperCase()}
                      </span>
                    </span>
                    {s.status === 'pendente' && (
                      <span>
                        <button
                          onClick={() => void aprovarSolicitacao(s.id)}
                          style={{
                            background: '#22c55e',
                            color: '#fff',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: 6,
                            cursor: 'pointer',
                            marginRight: 6,
                          }}
                        >
                          Aprovar
                        </button>
                        <button
                          onClick={() => void rejeitarSolicitacao(s.id)}
                          style={{
                            background: '#ef4444',
                            color: '#fff',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: 6,
                            cursor: 'pointer',
                          }}
                        >
                          Rejeitar
                        </button>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <p style={{ textAlign: 'center' }}>
              <button
                onClick={() => void carregarSolicitacoes()}
                style={{
                  background: '#8b5cf6',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                Atualizar solicitações
              </button>
            </p>
          </div>
          <div
            style={{
              background: '#2e303a',
              padding: 16,
              borderRadius: 12,
              margin: '20px 0',
            }}
          >
            <h2 style={{ textAlign: 'center', marginTop: 0 }}>
              📣 Leads - {leads.length}
            </h2>
            {leads.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#9ca3af' }}>
                Nenhum lead ainda.
              </p>
            ) : (
              <ul style={{ padding: 0 }}>
                {leads.map((l) => (
                  <li
                    key={l.id}
                    style={{
                      background: '#1f2028',
                      padding: 12,
                      borderRadius: 10,
                      marginBottom: 10,
                      listStyle: 'none',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>
                      <b>{l.nome}</b> - {l.whatsapp}
                      <br />
                      <span style={{ color: '#f9a8d4' }}>{l.precisa}</span>
                    </span>
                    <button
                      onClick={() => void apagarLead(l.id, l.nome)}
                      style={{
                        background: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        padding: '6px 10px',
                        borderRadius: 6,
                        cursor: 'pointer',
                      }}
                    >
                      Já atendi
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p style={{ textAlign: 'center' }}>
              <button
                onClick={() => void carregarLeads()}
                style={{
                  background: '#ec4899',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                Atualizar leads
              </button>
            </p>
          </div>
          <div
            style={{
              background: '#2e303a',
              padding: 16,
              borderRadius: 12,
              marginBottom: 20,
            }}
          >
            <h2 style={{ textAlign: 'center', marginTop: 0 }}>
              👀 Acessos de Perfil - {acessosPerfil.length}
            </h2>
            {acessosPerfil.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#9ca3af' }}>
                Ninguém viu nenhum perfil ainda.
              </p>
            ) : (
              <ul style={{ padding: 0 }}>
                {acessosPerfil.map((a) => (
                  <li
                    key={a.id}
                    style={{
                      background: '#1f2028',
                      padding: 10,
                      borderRadius: 10,
                      marginBottom: 8,
                      listStyle: 'none',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>
                      <b>{a.quem_viu_nome}</b> viu <b>{a.perfil_nome}</b>
                    </span>
                    <span style={{ color: '#9ca3af', fontSize: 12 }}>
                      {a.criado_em
                        ? new Date(a.criado_em).toLocaleString('pt-BR')
                        : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p style={{ textAlign: 'center' }}>
              <button
                onClick={() => void carregarAcessosPerfil()}
                style={{
                  background: '#3b82f6',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                Atualizar acessos
              </button>
            </p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <input
              placeholder="Nome"
              value={nomeEdit}
              onChange={(e) => setNomeEdit(e.target.value)}
            />
            <input
              placeholder="Email"
              value={emailEdit}
              onChange={(e) => setEmailEdit(e.target.value)}
              style={{ marginLeft: 8 }}
            />
            <br />
            <br />
            <input
              placeholder="Telefone"
              value={telefoneEdit}
              onChange={(e) =>
                setTelefoneEdit(formatarTelefone(e.target.value))
              }
            />
            <input
              placeholder="Idade"
              value={idadeEdit}
              onChange={(e) =>
                setIdadeEdit(e.target.value.replace(/\D/g, '').slice(0, 3))
              }
              style={{ marginLeft: 8 }}
            />
            <br />
            <br />
            <input
              placeholder="Usuário"
              value={usuarioEdit}
              onChange={(e) => setUsuarioEdit(e.target.value)}
            />
            <input
              placeholder="Senha"
              type={mostrarSenha ? 'text' : 'password'}
              value={senhaEdit}
              onChange={(e) => setSenhaEdit(e.target.value)}
              style={{ marginLeft: 8 }}
            />
            <button
              onClick={() => setMostrarSenha(!mostrarSenha)}
              style={{ marginLeft: 8 }}
            >
              {mostrarSenha ? '🙈' : '👁'}
            </button>
            <br />
            <br />
            <div
              style={{
                textAlign: 'left',
                display: 'inline-block',
                background: '#1f2028',
                padding: 12,
                borderRadius: 10,
                marginBottom: 12,
              }}
            >
              <label style={{ fontWeight: 700 }}>
                Setores que essa pessoa terá acesso:
              </label>
              {TODOS_SETORES.map((s) => (
                <label
                  key={s.valor}
                  style={{
                    display: 'block',
                    margin: '6px 0',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={setoresSelecionados.includes(s.valor)}
                    onChange={() => trocarSetor(s.valor)}
                  />{' '}
                  {s.nome}
                </label>
              ))}
              {setoresSelecionados.length === 0 && (
                <p style={{ color: '#ef4444', margin: 0 }}>
                  Marca pelo menos 1 setor
                </p>
              )}
            </div>
            <br />
            <br />
            {editandoId === null ? (
              <button
                onClick={() => void cadastrar()}
                style={{
                  background: '#22c55e',
                  color: '#fff',
                  padding: '10px 14px',
                  borderRadius: 8,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Cadastrar
              </button>
            ) : (
              <>
                <button
                  onClick={() => void salvarEdicao()}
                  style={{
                    background: '#22c55e',
                    color: '#fff',
                    padding: '10px 14px',
                    borderRadius: 8,
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Salvar Edição
                </button>
                <button onClick={cancelarEdicao} style={{ marginLeft: 8 }}>
                  Cancelar
                </button>
              </>
            )}
          </div>
          <div
            style={{
              background: '#1f2028',
              padding: 16,
              borderRadius: 12,
              marginTop: 20,
            }}
          >
            <h2 style={{ textAlign: 'center', marginTop: 0 }}>
              👤 Perfil de Usuário
            </h2>
            <div style={{ textAlign: 'center' }}>
              <label>Editar perfil de: </label>
              <select
                value={idPessoaPerfilAdmin ?? ''}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (v) void carregarPerfilAdmin(v);
                }}
              >
                <option value="">Escolhe a pessoa...</option>
                {pessoas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome} - @{p.usuario}
                  </option>
                ))}
              </select>
            </div>
            {idPessoaPerfilAdmin ? (
              <div style={{ textAlign: 'center', marginTop: 14 }}>
                <img
                  src={fotoAdmin}
                  alt="Foto"
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    objectFit: 'cover',
                  }}
                />
                <br />
                <br />
                <input
                  placeholder="Link da foto"
                  value={fotoAdmin}
                  onChange={(e) => setFotoAdmin(e.target.value)}
                />
                <br />
                <input
                  placeholder="Cargo"
                  value={cargoAdmin}
                  onChange={(e) => setCargoAdmin(e.target.value)}
                />
                <br />
                <input
                  placeholder="Insta"
                  value={instaAdmin}
                  onChange={(e) => setInstaAdmin(e.target.value)}
                />
                <br />
                <input
                  placeholder="WhatsApp"
                  value={whatsAdmin}
                  onChange={(e) =>
                    setWhatsAdmin(formatarTelefone(e.target.value))
                  }
                />
                <br />
                <textarea
                  placeholder="Bio"
                  value={bioAdmin}
                  onChange={(e) => setBioAdmin(e.target.value)}
                />
                <br />
                <button
                  onClick={() => void salvarPerfilAdmin()}
                  style={{
                    background: '#ec4899',
                    color: '#fff',
                    padding: '10px 20px',
                    borderRadius: 8,
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Salvar Perfil
                </button>
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: '#9ca3af' }}>
                Escolhe a pessoa aqui em cima.
              </p>
            )}
          </div>
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <input
              placeholder="Buscar..."
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                setPagina(1);
              }}
            />
            {busca && (
              <button
                onClick={() => {
                  setBusca('');
                  setPagina(1);
                }}
              >
                X
              </button>
            )}
          </div>
          {mensagem && (
            <p
              style={{
                textAlign: 'center',
                background: corMensagem(mensagem),
                padding: 10,
                borderRadius: 8,
              }}
            >
              {mensagem}
            </p>
          )}
          <p style={{ textAlign: 'center' }}>
            Mostrando {pessoasDaPagina.length} de {pessoasFiltradas.length}
          </p>
          <div style={{ textAlign: 'center' }}>
            <button onClick={() => setOrdenarPorNome(!ordenarPorNome)}>
              {ordenarPorNome ? 'Ordenado A-Z' : 'Ordenar A-Z'}
            </button>
            <button
              onClick={() => void limparTudo()}
              style={{
                marginLeft: 8,
                background: '#ef4444',
                color: '#fff',
                border: 'none',
                padding: '8px 14px',
                borderRadius: 8,
                cursor: 'pointer',
              }}
            >
              Limpar Tudo
            </button>
          </div>
          {carregando ? (
            <p style={{ textAlign: 'center' }}>Carregando...</p>
          ) : (
            <ul style={{ padding: 0 }}>
              {pessoasDaPagina.map((p) => (
                <li
                  key={p.id}
                  style={{
                    background: '#2e303a',
                    padding: 12,
                    borderRadius: 10,
                    marginBottom: 10,
                    display: 'flex',
                    justifyContent: 'space-between',
                    listStyle: 'none',
                  }}
                >
                  <span>
                    {p.nome} - {p.email}{' '}
                    {p.usuario && <span> - @{p.usuario}</span>}{' '}
                    <span
                      style={{
                        background: corSetor(p.setor),
                        padding: '2px 8px',
                        borderRadius: 20,
                        fontSize: 11,
                      }}
                    >
                      {(p.setores && p.setores.length > 0
                        ? p.setores.join(', ')
                        : p.setor) || 'admin'}
                    </span>
                  </span>
                  <span>
                    <button
                      onClick={() => comecarEditar(p)}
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
                      onClick={() => void deletar(p.id, p.nome)}
                      style={{
                        background: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        padding: '6px 10px',
                        borderRadius: 6,
                        cursor: 'pointer',
                      }}
                    >
                      Deletar
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div style={{ textAlign: 'center' }}>
            <button
              onClick={() => setPagina(pagina - 1)}
              disabled={pagina === 1}
            >
              Anterior
            </button>
            <span>
              {' '}
              Pagina {pagina} de {totalPaginas}{' '}
            </span>
            <button
              onClick={() => setPagina(pagina + 1)}
              disabled={pagina === totalPaginas}
            >
              Proxima
            </button>
          </div>
        </div>
      )}
      {aba === 'perfil-vendas' && (
        <div>
          <h2 style={{ textAlign: 'center' }}>Perfil Vendas</h2>
          <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
            Aqui você só vê. Quem edita é só o admin.
          </p>
          <div
            style={{
              display: 'flex',
              gap: 16,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                background: '#1f2028',
                padding: 24,
                borderRadius: 12,
                width: 320,
                textAlign: 'center',
              }}
            >
              <img
                src={perfil?.foto || fotoPerfil || '/desenho.webp'}
                alt="Foto"
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '3px solid #22c55e',
                }}
              />
              <h3>{nomeLogado}</h3>
              <p style={{ color: '#86efac', fontWeight: 700 }}>
                {cargoPerfil || 'Vendas'}
              </p>
              {bioPerfil && <p>{bioPerfil}</p>}
              {instaPerfil && <p>📸 {instaPerfil}</p>}
              {whatsPerfil && <p>📱 {whatsPerfil}</p>}
            </div>
            <div
              style={{
                background: '#2e303a',
                padding: 20,
                borderRadius: 12,
                flex: 1,
                minWidth: 280,
              }}
            >
              <h3>Minhas informações - Vendas</h3>
              <p>
                <b>Nome:</b> {pessoaLogada?.nome || nomeLogado}
              </p>
              <p>
                <b>Email:</b> {pessoaLogada?.email || '-'}
              </p>
              <p>
                <b>Telefone:</b> {pessoaLogada?.telefone || '-'}
              </p>
              <p>
                <b>Setor:</b> Vendas
              </p>
              <p>
                <b>Usuário:</b> @{pessoaLogada?.usuario || usuario}
              </p>
            </div>
          </div>
        </div>
      )}
      {aba === 'perfil-compras' && (
        <div>
          <h2 style={{ textAlign: 'center' }}>Perfil Compras</h2>
          <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
            Aqui voce so ve. Quem edita e so o admin.
          </p>
          <div
            style={{
              display: 'flex',
              gap: 16,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                background: '#1f2028',
                padding: 24,
                borderRadius: 12,
                width: 320,
                textAlign: 'center',
              }}
            >
              <img
                src={perfil?.foto || fotoPerfil || '/desenho.webp'}
                alt="Foto"
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '3px solid #8b5cf6',
                }}
              />
              <h3>{nomeLogado}</h3>
              <p style={{ color: '#c4b5fd', fontWeight: 700 }}>
                {cargoPerfil || 'Compras'}
              </p>
              {bioPerfil && <p>{bioPerfil}</p>}
              {instaPerfil && <p>{instaPerfil}</p>}
              {whatsPerfil && <p>{whatsPerfil}</p>}
            </div>
            <div
              style={{
                background: '#2e303a',
                padding: 20,
                borderRadius: 12,
                flex: 1,
                minWidth: 280,
              }}
            >
              <h3>Minhas informacoes - Compras</h3>
              <p>
                <b>Nome:</b> {pessoaLogada?.nome || nomeLogado}
              </p>
              <p>
                <b>Email:</b> {pessoaLogada?.email || '-'}
              </p>
              <p>
                <b>Telefone:</b> {pessoaLogada?.telefone || '-'}
              </p>
              <p>
                <b>Setor:</b> Compras
              </p>
              <p>
                <b>Usuario:</b> @{pessoaLogada?.usuario || usuario}
              </p>
            </div>
          </div>
        </div>
      )}
      {aba === 'compras' && (
        <div>
          <h2 style={{ textAlign: 'center' }}>Compras - Atacado</h2>
          <p style={{ textAlign: 'center', color: '#9ca3af' }}>
            Manaus / AM - só empresas daqui
          </p>
          <div
            style={{
              display: 'flex',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 16,
            }}
          >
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
                R$ {resumoCompras.valor_investimento.toFixed(2)}
              </div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>
                Valor para investimento
              </div>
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
                R$ {resumoCompras.faturamento_total.toFixed(2)}
              </div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>
                Faturamento total (lucro)
              </div>
              <div style={{ fontSize: 12, color: '#9ca3af' }}>
                Só a margem: (Venda - Atacado) x Qtd vendida
              </div>
            </div>
          </div>
          {Object.keys(empresasCompras).length === 0 ? (
            <p style={{ textAlign: 'center', color: '#9ca3af' }}>
              Nenhuma empresa em Manaus/AM ainda.
            </p>
          ) : (
            <div
              style={{
                display: 'flex',
                gap: 12,
                flexWrap: 'wrap',
                justifyContent: 'center',
                alignItems: 'flex-start',
              }}
            >
              {Object.entries(empresasCompras).map(([empresa, itens]) => (
                <div
                  key={empresa}
                  style={{
                    background: '#1f2028',
                    padding: 16,
                    borderRadius: 12,
                    width: 320,
                    border: '1px solid #8b5cf6',
                    height: 'auto',
                    alignSelf: 'flex-start',
                  }}
                >
                  <h3 style={{ marginTop: 0 }}>{empresa}</h3>
                  <p style={{ color: '#c4b5fd', fontSize: 13 }}>
                    {itens[0].bairro} - {itens[0].cidade}/{itens[0].estado} -{' '}
                    {itens[0].telefone}
                  </p>
                  {itens.map((f) => {
                    const precoVenda = precoVendaPorProduto[f.produto_id] || 0;
                    const economia = precoVenda - Number(f.preco_atacado);
                    return (
                      <div
                        key={`${f.fornecedor_id}-${f.produto_id}`}
                        style={{
                          background: '#2e303a',
                          padding: 12,
                          borderRadius: 10,
                          marginBottom: 10,
                        }}
                      >
                        {(() => {
                          const prod = produtos.find(
                            (pp: any) => pp.id === f.produto_id,
                          );
                          return prod?.imagem_url ? (
                            <img
                              src={prod.imagem_url}
                              alt={f.produto_nome}
                              style={{
                                width: '100%',
                                height: 120,
                                objectFit: 'cover',
                                borderRadius: 8,
                                marginBottom: 6,
                              }}
                            />
                          ) : null;
                        })()}
                        <b>{f.produto_nome}</b>
                        <p style={{ margin: '6px 0', fontSize: 13 }}>
                          Venda: <b>R$ {precoVenda.toFixed(2)}</b> | Atacado:{' '}
                          <b>R$ {Number(f.preco_atacado).toFixed(2)}</b>
                          <br />
                          <span style={{ color: '#22c55e', fontWeight: 700 }}>
                            Você economiza R$ {economia.toFixed(2)} por unidade
                          </span>
                          <br />
                          Mínimo: <b>{f.quantidade_minima} unid.</b> | Prazo:{' '}
                          {f.prazo_entrega_dias} dias
                        </p>
                        <p
                          style={{
                            fontSize: 16,
                            fontWeight: 800,
                            color: '#22c55e',
                            margin: '6px 0 2px 0',
                          }}
                        >
                          Total do lote mínimo: R${' '}
                          {Number(f.valor_total).toFixed(2)}
                        </p>
                        <p
                          style={{
                            fontSize: 12,
                            color: '#9ca3af',
                            margin: '0 0 8px 0',
                          }}
                        >
                          {f.quantidade_minima} unid. x R${' '}
                          {Number(f.preco_atacado).toFixed(2)}
                        </p>
                        <button
                          onClick={() => void solicitarCompra(f)}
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
                          {pedidoEnviado === `${empresa}-${f.produto_id}`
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
      )}
      {aba === 'anuncio-compras' && (
        <p style={{ textAlign: 'center', color: '#9ca3af' }}>
          Anúncio Compras removido
        </p>
      )}
      {temAcesso('vendas') && aba === 'vendas' && (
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
                          onClick={async () => {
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
                          }}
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
                          onClick={async () => {
                            if (!vendaVendedorId) {
                              alert('Escolhe quem vendeu!');
                              return;
                            }
                            if (!vendaProdutoId) {
                              alert('Escolhe o produto!');
                              return;
                            }
                            const vendedor = pessoas.find(
                              (p) => p.id === Number(vendaVendedorId),
                            );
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
                          }}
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
      )}
      {(aba === 'anuncio' || aba === 'anuncio-marketing') && (
        <div>
          <h2 style={{ textAlign: 'center' }}>Nossos produtos</h2>
          <p style={{ textAlign: 'center', color: '#9ca3af' }}>
            Escolhe um produto e fala com a gente!
          </p>

          {produtos.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#9ca3af' }}>
              Nenhum produto ainda.
            </p>
          ) : (
            <div
              style={{
                display: 'flex',
                gap: 12,
                flexWrap: 'wrap',
                justifyContent: 'center',
                alignItems: 'flex-start',
              }}
            >
              {produtos.map((p: any) => (
                <div
                  key={p.id}
                  style={{
                    background: '#2e303a',
                    padding: 16,
                    borderRadius: 12,
                    width: 220,
                    height: 'auto',
                    alignSelf: 'flex-start',
                  }}
                >
                  <img
                    src={p.imagem_url || '/desenho.webp'}
                    alt={p.nome}
                    style={{
                      width: '100%',
                      height: 140,
                      objectFit: 'cover',
                      borderRadius: 8,
                    }}
                  />
                  <h3 style={{ margin: '10px 0 4px 0' }}>{p.nome}</h3>
                  <p style={{ margin: '4px 0', fontWeight: 800, fontSize: 16 }}>
                    R$ {p.preco}
                  </p>
                  <p
                    style={{
                      fontSize: 13,
                      color: '#9ca3af',
                      wordBreak: 'break-word',
                      whiteSpace: 'normal',
                    }}
                  >
                    {p.descricao || ''}
                  </p>
                  <a
                    href={`https://wa.me/5592984883080?text=Quero%20${encodeURIComponent(p.nome)}`}
                    target="_blank"
                    style={{
                      display: 'block',
                      textAlign: 'center',
                      background: '#ec4899',
                      color: '#fff',
                      textDecoration: 'none',
                      padding: '10px 16px',
                      borderRadius: 8,
                      fontWeight: 700,
                      marginTop: 8,
                    }}
                  >
                    Quero esse
                  </a>
                </div>
              ))}
            </div>
          )}

          <div
            style={{
              background: '#2e303a',
              padding: 24,
              borderRadius: 12,
              textAlign: 'center',
              marginTop: 24,
            }}
          >
            <h2 style={{ marginTop: 0 }}>Fale Conosco 📩</h2>
            <p style={{ color: '#9ca3af', fontSize: 13 }}>
              Preenche aqui que a gente te chama no WhatsApp!
            </p>
            {enviadoLead ? (
              <div
                style={{
                  background: '#22c55e',
                  padding: 16,
                  borderRadius: 10,
                  fontWeight: 700,
                }}
              >
                ✅ Recebido, {nomeLead}! Já já te chamamos! <br />
                <button
                  onClick={() => {
                    setEnviadoLead(false);
                    setNomeLead('');
                    setWhatsLead('');
                  }}
                  style={{ marginTop: 8 }}
                >
                  Enviar outro
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  maxWidth: 400,
                  margin: '0 auto',
                }}
              >
                <input
                  placeholder="Seu nome"
                  value={nomeLead}
                  onChange={(e) => setNomeLead(e.target.value)}
                />
                <input
                  placeholder="Seu WhatsApp"
                  value={whatsLead}
                  onChange={(e) =>
                    setWhatsLead(formatarTelefone(e.target.value))
                  }
                />
                <button
                  disabled={enviandoLead}
                  onClick={async () => {
                    if (!nomeLead.trim()) {
                      alert('Coloca seu nome!');
                      return;
                    }
                    if (whatsLead.replace(/\D/g, '').length < 10) {
                      alert('Coloca seu WhatsApp com DDD!');
                      return;
                    }
                    setEnviandoLead(true);
                    try {
                      const res = await fetch(`${BASE}/leads`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          nome: nomeLead.trim(),
                          whatsapp: whatsLead,
                          precisa: 'Fale Conosco',
                        }),
                      });
                      const data = await res.json();
                      if (!res.ok) {
                        alert(data.erro || 'Erro ao enviar');
                        return;
                      }
                      setEnviadoLead(true);
                      void carregarLeads();
                    } catch {
                      alert('Erro ao conectar no backend');
                    } finally {
                      setEnviandoLead(false);
                    }
                  }}
                  style={{
                    background: '#22c55e',
                    color: '#fff',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: 8,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {enviandoLead ? 'Enviando...' : 'Enviar →'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
