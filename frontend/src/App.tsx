import { useCallback, useEffect, useState } from 'react';
import './App.css';
import MenuAbas from './Componentes/MenuAbas';
import Admin from './pages/admin';
import Anuncio from './pages/anuncio';
import Cliente from './pages/cliente';
import Compras from './pages/compras';
import Coordenador from './pages/coordenador';
import Login from './pages/Login';
import PerfilPage from './pages/perfil';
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

function abaInicialLogin(tipo: string, possuiPessoa: boolean) {
  if (tipo === 'cliente') return 'cliente';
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
    'cliente',
  ];
  return !abasSemCabecalho.includes(aba);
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
    setAba(abaInicialLogin(data.tipo, Boolean(data.id)));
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
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: 20 }}>
      {exibirCabecalho(aba) && (
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <img
            src="/desenho.webp"
            style={{ textAlign: 'center' }}
            alt="Meu desenho"
            className="foto-desenho"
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
          {logado && (
            <p style={{ color: '#22c55e', fontWeight: 700 }}>
              Logado como: {nomeLogado} ({tipoUsuario}) - acessos:{' '}
              {setoresUsuario.join(', ') || tipoUsuario}
            </p>
          )}
        </div>
      )}

      {logado && (
        <MenuAbas
          aba={aba}
          temPessoaLogada={Boolean(idPessoaLogada)}
          temAcesso={temAcesso}
          paddingTop={espacamentoTopoAba(aba)}
          onSelecionar={setAba}
          onSair={sair}
        />
      )}

      {aba === 'login' && <Login onLogin={entrar} />}
      {aba === 'admin' && <Admin token={token} />}
      <PerfilPage
        aba={aba}
        idPessoaLogada={idPessoaLogada}
        pessoa={pessoaLogada}
        nomeLogado={nomeLogado}
        usuario={usuario}
      />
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
  );
}
