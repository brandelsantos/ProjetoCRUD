type LoginProps = {
  usuario: string;
  senha: string;
  setUsuario: (valor: string) => void;
  setSenha: (valor: string) => void;
  entrar: () => void;
};

export default function Login({
  usuario,
  senha,
  setUsuario,
  setSenha,
  entrar,
}: LoginProps) {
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
