import { useCallback, useEffect, useState, Suspense, lazy } from 'react';
import './App.css';
import MenuAbas from './Componentes/MenuAbas';
import {
  VerificacaoAcessoProvider,
  useVerificacaoAcesso,
  type LoginResult,
} from './verificacaoacesso/VerificacaoAcessoContext';
import { apiFetch } from './services/api';

const LazyAdmin = lazy(() => import('./pages/admin'));
const LazyCompras = lazy(() => import('./pages/compras'));
const LazyCliente = lazy(() => import('./pages/cliente'));
const LazyCoordenador = lazy(() => import('./pages/coordenador'));
const LazyFornecimentos = lazy(() => import('./pages/fornecimentos'));
const LazyVendasPage = lazy(() => import('./pages/vendas'));
const LazyLogin = lazy(() => import('./pages/Login'));
const LazyAnuncio = lazy(() => import('./pages/anuncio'));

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
  return (
    <VerificacaoAcessoProvider>
      <AppContent />
    </VerificacaoAcessoProvider>
  );
}

function AppContent() {
  const {
    sessao,
    logado,
    temAcesso,
    entrar: iniciarSessao,
    sair: encerrarSessao,
  } = useVerificacaoAcesso();
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [aba, setAba] = useState('login');
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [statusProdutos, setStatusProdutos] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle');
  const [erroProdutos, setErroProdutos] = useState('');
  const [carrinho, setCarrinho] = useState<Record<number, number>>({});
  const usuario = sessao?.usuario ?? '';
  const tipoUsuario = sessao?.tipoUsuario ?? '';
  const setoresUsuario = sessao?.setoresUsuario ?? [];
  const nomeLogado = sessao?.nomeLogado ?? '';
  const idPessoaLogada = sessao?.idPessoaLogada ?? null;
  const token = sessao?.token ?? '';

  const carregarPessoas = useCallback(async (): Promise<void> => {
    try {
      const res = await apiFetch('/pessoas');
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
    setStatusProdutos('loading');
    setErroProdutos('');
    try {
      const tipoProdutos =
        tipoUsuario === 'admin'
          ? 'admin'
          : temAcesso('cliente')
            ? 'cliente'
            : tipoUsuario;
      const res = await apiFetch(`/produtos?tipo=${tipoProdutos}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.erro || 'Não foi possível carregar os produtos.');
      }
      if (!Array.isArray(data)) {
        throw new Error('O backend retornou uma lista de produtos inválida.');
      }
      setProdutos(data);
      setStatusProdutos('success');
    } catch (error: unknown) {
      setErroProdutos(
        error instanceof Error
          ? error.message
          : 'Erro ao carregar produtos.',
      );
      setStatusProdutos('error');
      console.error('Erro ao carregar produtos', error);
    }
  }, [temAcesso, tipoUsuario]);

  useEffect(() => {
    void carregarPessoas();
  }, [carregarPessoas]);

  useEffect(() => {
    if (temAcesso('vendas') || temAcesso('coordenador') || temAcesso('cliente'))
      void carregarProdutos();
  }, [carregarProdutos, temAcesso]);

  function entrar(usuarioLogado: string, data: LoginResult) {
    const novaSessao = iniciarSessao(usuarioLogado, data);
    setAba(
      abaInicialLogin(novaSessao.tipoUsuario, novaSessao.setoresUsuario),
    );
  }

  function sair() {
    encerrarSessao();
    setProdutos([]);
    setStatusProdutos('idle');
    setErroProdutos('');
    setCarrinho({});
    setAba('login');
  }

  const pessoaLogada = pessoas.find((pessoa) => pessoa.id === idPessoaLogada);

  return (
    <div
      className={`app-layout${logado ? ' app-layout-logado' : ''}${aba === 'login' ? ' app-layout-login' : ''}`}
    >
      {logado && (
        <aside className="app-sidebar">
          <section
            className="app-profile-card"
            aria-label="Dados do usuário conectado"
          >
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
        <Suspense
          fallback={
            <div role="status" aria-live="polite">
              Carregando página...
            </div>
          }
        >
          {aba !== 'login' && exibirCabecalho(aba) && (
            <div className="text-center mb-[20px]">
              <h1
                className="[line-height:1.2] mt-[16px] mb-[8px] text-[32px]"
              >
                Cadastro de Pessoas - CRUD
              </h1>
              <p className="text-[#e5e7eb] text-[16px] font-semibold">
                Total: {pessoas.length} pessoas
              </p>
            </div>
          )}

          {aba === 'login' && <LazyLogin onLogin={entrar} />}
          {aba === 'admin' && <LazyAdmin token={token} />}
          {(aba === 'compras' || aba === 'anuncio-compras') && (
            <LazyCompras
              aba={aba}
              tipoUsuario={tipoUsuario}
              nomeLogado={nomeLogado}
              usuario={usuario}
              produtos={produtos}
              carregarProdutos={carregarProdutos}
            />
          )}
          {aba === 'cliente' && (
            <LazyCliente
              produtos={produtos}
              carrinho={carrinho}
              setCarrinho={setCarrinho}
              statusProdutos={statusProdutos}
              erroProdutos={erroProdutos}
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
            <LazyCoordenador produtos={produtos} tipoUsuario={tipoUsuario} />
          )}
          {aba === 'fornecimentos' && (
            <LazyFornecimentos
              aba="fornecimentos"
              temAcesso={temAcesso('fornecimentos') || temAcesso('coordenador')}
              token={token}
            />
          )}
          {aba === 'vendas' && (
            <LazyVendasPage
              aba={aba}
              temAcesso={temAcesso}
              produtos={produtos}
              pessoas={pessoas}
              tipoUsuario={tipoUsuario}
              carregarProdutos={carregarProdutos}
            />
          )}
          {(aba === 'anuncio' || aba === 'anuncio-marketing') && (
            <LazyAnuncio produtos={produtos} />
          )}
        </Suspense>
      </div>
    </div>
  );
}
