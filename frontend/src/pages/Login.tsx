import { useState } from 'react';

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
      onLogin(usuario.trim(), data);
    } catch {
      alert('Erro ao conectar no backend - vê se o Docker está ligado');
    }
  }

  return (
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
  );
}
