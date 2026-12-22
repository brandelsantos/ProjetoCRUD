import { useCallback, useEffect, useState } from 'react';
import './App.css';
import MenuAbas from './Componentes/MenuAbas';
import Admin from './pages/admin';
import Anuncio from './pages/anuncio';
import Cliente from './pages/cliente';
import Compras from './pages/compras';
import Coordenador from './pages/coordenador';
import Fornecimentos from './pages/fornecimentos';
import Login from './pages/Login';
import VendasPage from './pages/vendas';

type Pessoa = {
  id: number;
  nome: string;
  email: string;
  telefone?: string | null;
  idade?: number | null;
  setor?: string | null;
  setores?: string[] | null;
  usuario?: string | null;
};

type Produto = {
  id: number;
  nome: string;
  preco: number | string;
  quantidade: number | string;
  descricao?: string | null;
  imagem_url?: string | null;
};

type LoginResult = {
  id?: number;
  nome?: string;
  tipo: string;
  setores?: string[];
  token: string;
};

const API = `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/pessoas`;
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function abaInicialLogin(tipo: string, setores: string[]) {
  const abasPorSetor: Record<string, string> = {
    cliente: 'cliente',
    compras: 'compras',
    fornecimentos: 'fornecimentos',
    marketing: 'anuncio-marketing',
    vendas: 'vendas',
    coordenador: 'coordenador',
    admin: 'admin',
  };
  if (abasPorSetor[tipo]) return abasPorSetor[tipo];
  for (const setor of setores) {
    if (abasPorSetor[setor]) return abasPorSetor[setor];
  }
  return 'perfil';
}

function exibirCabecalho(aba: string) {
  const abasSemCabecalho = [
    'anuncio',
    'anuncio-marketing',
    'anuncio-compras',
    'anuncio-vendas',
    'coordenador',
    'cliente',
  ];
  return !abasSemCabecalho.includes(aba);
}

export default function App() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [aba, setAba] = useState('login');
  const [logado, setLogado] = useState(false);
  const [usuario, setUsuario] = useState('');
  const [tipoUsuario, setTipoUsuario] = useState('');
  const [setoresUsuario, setSetoresUsuario] = useState<string[]>([]);
  const [nomeLogado, setNomeLogado] = useState('');
  const [idPessoaLogada, setIdPessoaLogada] = useState<number | null>(null);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [token, setToken] = useState('');

  const temAcesso = useCallback(
    (setor: string) =>
      tipoUsuario === 'admin' ||
      tipoUsuario === setor ||
      setoresUsuario.includes(setor),
    [setoresUsuario, tipoUsuario],
  );

  const carregarPessoas = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch(API);
      const data = await res.json();
      if (Array.isArray(data)) {
        setPessoas(data);
      } else {
        setPessoas([]);
        console.error(data.erro || 'Backend não retornou uma lista de pessoas');
      }
    } catch (error) {
      setPessoas([]);
      console.error('Erro ao carregar pessoas', error);
    }
  }, []);

  const carregarProdutos = useCallback(async (): Promise<void> => {
    try {
      const tipoProdutos =
        tipoUsuario === 'admin'
          ? 'admin'
          : temAcesso('cliente')
            ? 'cliente'
            : tipoUsuario;
      const res = await fetch(`${BASE}/produtos?tipo=${tipoProdutos}`);
      const data = await res.json();
      if (Array.isArray(data)) setProdutos(data);
      else setProdutos([]);
    } catch (error) {
      setProdutos([]);
      console.error('Erro ao carregar produtos', error);
    }
  }, [temAcesso, tipoUsuario]);

  useEffect(() => {
    void carregarPessoas();
  }, [carregarPessoas]);

  useEffect(() => {
    if (
      temAcesso('vendas') ||
      temAcesso('coordenador') ||
      temAcesso('cliente')
    )
      void carregarProdutos();
  }, [carregarProdutos, temAcesso]);

  function entrar(usuarioLogado: string, data: LoginResult) {
    const setoresDoUsuario =
      Array.isArray(data.setores) && data.setores.length > 0
        ? data.setores
        : [data.tipo];
    setUsuario(usuarioLogado);
    setTipoUsuario(data.tipo);
    setSetoresUsuario(setoresDoUsuario);
    setNomeLogado(data.nome || usuarioLogado);
    setIdPessoaLogada(data.id ?? null);
    setToken(data.token);
    setLogado(true);
    setAba(abaInicialLogin(data.tipo, setoresDoUsuario));
  }

  function sair() {
    if (token) {
      void fetch(`${BASE}/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch((error: unknown) =>
        console.error('Erro ao encerrar sessão', error),
      );
    }
    setLogado(false);
    setUsuario('');
    setTipoUsuario('');
    setSetoresUsuario([]);
    setNomeLogado('');
    setIdPessoaLogada(null);
    setToken('');
    setAba('login');
  }

  const pessoaLogada = pessoas.find((pessoa) => pessoa.id === idPessoaLogada);

  return (
    <div className={`app-layout${logado ? ' app-layout-logado' : ''}`}>
      {logado && (
        <aside className="app-sidebar">
          <section className="app-profile-card" aria-label="Dados do usuário conectado">
            <p className="app-profile-label">USUÁRIO CONECTADO</p>
            <h2>{nomeLogado || usuario}</h2>
            <p className="app-profile-username">
              @{pessoaLogada?.usuario || usuario}
            </p>
            {pessoaLogada?.email && (
              <p>
                <span>E-mail</span>
                {pessoaLogada.email}
              </p>
            )}
            {pessoaLogada?.telefone && (
              <p>
                <span>Telefone</span>
                {pessoaLogada.telefone}
              </p>
            )}
            <p>
              <span>Acessos</span>
              {setoresUsuario.join(', ') || tipoUsuario}
            </p>
          </section>
          <MenuAbas
            aba={aba}
            temAcesso={temAcesso}
            onSelecionar={setAba}
            onSair={sair}
          />
        </aside>
      )}

      <div className="app-content">
        {aba !== 'login' && exibirCabecalho(aba) && (
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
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
          </div>
        )}

        {aba === 'login' && <Login onLogin={entrar} />}
        {aba === 'admin' && <Admin token={token} />}
        {(aba === 'compras' || aba === 'anuncio-compras') && (
          <Compras
            aba={aba}
            tipoUsuario={tipoUsuario}
            nomeLogado={nomeLogado}
            usuario={usuario}
            produtos={produtos}
            carregarProdutos={carregarProdutos}
          />
        )}
        {aba === 'cliente' && (
          <Cliente
            produtos={produtos}
            temAcessoCliente={temAcesso('cliente')}
            ehCliente={
              tipoUsuario === 'cliente' || setoresUsuario.includes('cliente')
            }
            idPessoaLogada={idPessoaLogada}
            token={token}
            carregarProdutos={carregarProdutos}
          />
        )}
        {aba === 'coordenador' && (
          <Coordenador produtos={produtos} tipoUsuario={tipoUsuario} />
        )}
        {aba === 'fornecimentos' && (
          <Fornecimentos
            aba="fornecimentos"
            temAcesso={
              temAcesso('fornecimentos') || temAcesso('coordenador')
            }
            token={token}
          />
        )}
        <VendasPage
          aba={aba}
          temAcesso={temAcesso}
          produtos={produtos}
          pessoas={pessoas}
          tipoUsuario={tipoUsuario}
          carregarProdutos={carregarProdutos}
        />
        {(aba === 'anuncio' || aba === 'anuncio-marketing') && (
          <Anuncio produtos={produtos} />
        )}
      </div>
    </div>
  );
}
