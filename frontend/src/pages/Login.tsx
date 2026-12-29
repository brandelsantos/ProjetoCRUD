import { useState, type FormEvent } from 'react';
import FeedbackMessage from '../Componentes/FeedbackMessage';
import Botao from '../Componentes/botao';

type LoginResponse = {
  id?: number;
  nome?: string;
  tipo: string;
  setores?: string[];
  token: string;
};

type LoginProps = Readonly<{
  onLogin: (usuario: string, data: LoginResponse) => void;
}>;

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Login({ onLogin }: LoginProps) {
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [modoCadastro, setModoCadastro] = useState(false);
  const [mensagemCadastro, setMensagemCadastro] = useState('');
  const [cadastroConcluido, setCadastroConcluido] = useState(false);
  const [mensagemLogin, setMensagemLogin] = useState('');
  const [carregandoLogin, setCarregandoLogin] = useState(false);
  const [carregandoCadastro, setCarregandoCadastro] = useState(false);

  async function entrar(): Promise<void> {
    setMensagemLogin('');
    if (!usuario.trim() || !senha) {
      setMensagemLogin('Informe usuário/e-mail e senha.');
      return;
    }

    setCarregandoLogin(true);
    try {
      const res = await fetch(`${BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario: usuario.trim(), senha }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMensagemLogin(data.erro || 'Usuário ou senha inválidos');
        return;
      }
      onLogin(usuario.trim(), data);
    } catch {
      setMensagemLogin(
        'Erro ao conectar no backend. Verifique se o servidor está ativo.',
      );
    } finally {
      setCarregandoLogin(false);
    }
  }

  async function cadastrar(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setMensagemCadastro('');
    setCadastroConcluido(false);

    if (!nome.trim()) {
      setMensagemCadastro('Informe seu nome.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setMensagemCadastro('Informe um e-mail válido.');
      return;
    }
    if (senha.length < 4) {
      setMensagemCadastro('A senha deve ter pelo menos 4 caracteres.');
      return;
    }

    setCarregandoCadastro(true);
    try {
      const res = await fetch(`${BASE}/cadastro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: nome.trim(), email: email.trim(), senha }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMensagemCadastro(
          data.erro || 'Não foi possível concluir o cadastro.',
        );
        return;
      }
      setUsuario(email.trim());
      setSenha('');
      setModoCadastro(false);
      setMensagemCadastro(
        'Cadastro realizado. Entre usando seu e-mail e senha.',
      );
      setCadastroConcluido(true);
    } catch {
      setMensagemCadastro('Erro ao conectar no backend. Tente novamente.');
    } finally {
      setCarregandoCadastro(false);
    }
  }

  function alternarModoCadastro(): void {
    setModoCadastro(!modoCadastro);
    setMensagemCadastro('');
    setCadastroConcluido(false);
    setMensagemLogin('');
    setSenha('');
  }

  return (
    <main className="login-layout">
      <aside className="login-visual">
        <img src="/desenho.webp" alt="Ilustração de cadastro de pessoas" />
        <p>GESTÃO DE PESSOAS</p>
        <span>Acesse sua conta para continuar.</span>
      </aside>
      <section className="login-panel" aria-labelledby="login-titulo">
        <div className="login-heading">
          <span className="login-eyebrow">
            {modoCadastro ? 'NOVO ACESSO' : 'ACESSO AO SISTEMA'}
          </span>
          <h1 id="login-titulo">Cadastro de Pessoas - CRUD</h1>
          <p>
            {modoCadastro
              ? 'Preencha seus dados para criar uma conta de cliente.'
              : 'Entre com seu usuário ou e-mail e senha.'}
          </p>
        </div>

        {modoCadastro ? (
          <form
            className="login-form"
            onSubmit={(event) => void cadastrar(event)}
          >
            <label htmlFor="cadastro-nome">Nome</label>
            <input
              id="cadastro-nome"
              className="login-input"
              type="text"
              autoComplete="name"
              maxLength={100}
              placeholder="Seu nome completo"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              disabled={carregandoCadastro}
              required
            />
            <label htmlFor="cadastro-email">E-mail</label>
            <input
              id="cadastro-email"
              className="login-input"
              type="email"
              autoComplete="email"
              maxLength={100}
              placeholder="nome@exemplo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={carregandoCadastro}
              required
            />
            <label htmlFor="cadastro-senha">Senha</label>
            <input
              id="cadastro-senha"
              className="login-input"
              type="password"
              autoComplete="new-password"
              minLength={4}
              maxLength={100}
              placeholder="Mínimo de 4 caracteres"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              disabled={carregandoCadastro}
              required
            />
            {mensagemCadastro && (
              <FeedbackMessage tone={cadastroConcluido ? 'success' : 'error'}>
                {mensagemCadastro}
              </FeedbackMessage>
            )}
            <Botao
              tipo="primario"
              className="login-submit"
              type="submit"
              disabled={carregandoCadastro}
            >
              {carregandoCadastro ? 'Cadastrando...' : 'Cadastrar'}
            </Botao>
            <p className="login-register-prompt">
              Já tem conta?{' '}
              <Botao
                tipo="fantasma"
                className="login-link"
                type="button"
                onClick={alternarModoCadastro}
                disabled={carregandoCadastro}
              >
                Entrar
              </Botao>
            </p>
          </form>
        ) : (
          <form
            className="login-form"
            onSubmit={(event) => {
              event.preventDefault();
              void entrar();
            }}
          >
            <label htmlFor="login-usuario">Usuário ou e-mail</label>
            <input
              id="login-usuario"
              className="login-input"
              type="text"
              autoComplete="username"
              placeholder="Digite seu usuário ou e-mail"
              value={usuario}
              onChange={(event) => setUsuario(event.target.value)}
              disabled={carregandoLogin}
              required
            />
            <label htmlFor="login-senha">Senha</label>
            <input
              id="login-senha"
              className="login-input"
              type="password"
              autoComplete="current-password"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              disabled={carregandoLogin}
              required
            />
            {mensagemLogin && (
              <FeedbackMessage tone="error">{mensagemLogin}</FeedbackMessage>
            )}
            <Botao
              tipo="primario"
              className="login-submit"
              type="submit"
              disabled={carregandoLogin}
            >
              {carregandoLogin ? 'Entrando...' : 'Entrar'}
            </Botao>
            {mensagemCadastro && (
              <FeedbackMessage tone={cadastroConcluido ? 'success' : 'error'}>
                {mensagemCadastro}
              </FeedbackMessage>
            )}
            <p className="login-register-prompt">
              Ainda não tem conta?{' '}
              <Botao
                tipo="fantasma"
                className="login-link"
                type="button"
                onClick={alternarModoCadastro}
                disabled={carregandoLogin}
              >
                Cadastrar
              </Botao>
            </p>
          </form>
        )}
      </section>
    </main>
  );
}
