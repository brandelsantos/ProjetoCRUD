import { useState, type FormEvent } from 'react';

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
  const [carregandoCadastro, setCarregandoCadastro] = useState(false);

  async function entrar(): Promise<void> {
    if (!usuario.trim() || !senha) {
      alert('Informe usuário/e-mail e senha.');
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
      onLogin(usuario.trim(), data);
    } catch {
      alert('Erro ao conectar no backend - vê se o Docker está ligado');
    }
  }

  async function cadastrar(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setMensagemCadastro('');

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
        setMensagemCadastro(data.erro || 'Não foi possível concluir o cadastro.');
        return;
      }
      setUsuario(email.trim());
      setSenha('');
      setModoCadastro(false);
      setMensagemCadastro('Cadastro realizado. Entre usando seu e-mail e senha.');
    } catch {
      setMensagemCadastro('Erro ao conectar no backend. Tente novamente.');
    } finally {
      setCarregandoCadastro(false);
    }
  }

  function alternarModoCadastro(): void {
    setModoCadastro(!modoCadastro);
    setMensagemCadastro('');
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
          <form className="login-form" onSubmit={(event) => void cadastrar(event)}>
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
              required
            />
            {mensagemCadastro && (
              <p className="login-message" role="status">
                {mensagemCadastro}
              </p>
            )}
            <button className="login-submit" type="submit" disabled={carregandoCadastro}>
              {carregandoCadastro ? 'Cadastrando...' : 'Cadastrar'}
            </button>
            <p className="login-register-prompt">
              Já tem conta?{' '}
              <button
                className="login-link"
                type="button"
                onClick={alternarModoCadastro}
              >
                Entrar
              </button>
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
              required
            />
            <button className="login-submit" type="submit">
              Entrar
            </button>
            {mensagemCadastro && (
              <p className="login-message" role="status">
                {mensagemCadastro}
              </p>
            )}
            <p className="login-register-prompt">
              Ainda não tem conta?{' '}
              <button
                className="login-link"
                type="button"
                onClick={alternarModoCadastro}
              >
                Cadastrar
              </button>
            </p>
          </form>
        )}
      </section>
    </main>
  );
}
