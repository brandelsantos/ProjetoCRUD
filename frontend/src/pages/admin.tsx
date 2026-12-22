import { useEffect, useState } from 'react';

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

type Lead = {
  id: number;
  nome: string;
  whatsapp: string;
  precisa: string;
};

type Solicitacao = {
  id: number;
  produto_nome: string;
  quantidade: number;
  empresa: string;
  valor_total: number;
  solicitado_por: string;
  status: string;
};

type PedidoItem = {
  produto_nome: string;
  quantidade: number;
  preco_unitario: number | string;
  subtotal: number | string;
};

type PedidoCliente = {
  id: number;
  cliente_nome: string;
  valor_total: number | string;
  status: string;
  criado_em: string;
  itens: PedidoItem[];
};

type AcessoPerfil = {
  id: number;
  quem_viu_nome: string;
  perfil_nome: string;
  criado_em?: string;
};

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const API = `${BASE}/pessoas`;
const TODOS_SETORES = [
  { valor: 'admin', nome: 'Admin' },
  { valor: 'compras', nome: 'Compras' },
  { valor: 'fornecimentos', nome: 'Fornecimentos' },
  { valor: 'vendas', nome: 'Vendas' },
  { valor: 'marketing', nome: 'Marketing' },
  { valor: 'coordenador', nome: 'Coordenador' },
  { valor: 'cliente', nome: 'Cliente' },
];

type AdminProps = Readonly<{
  token: string;
}>;

type CardDashboardProps = Readonly<{
  titulo: string;
  valor: number;
  cor: string;
  ativo: boolean;
  aoClicar: () => void;
}>;

function CardDashboard({
  titulo,
  valor,
  cor,
  ativo,
  aoClicar,
}: CardDashboardProps) {
  return (
    <button
      onClick={aoClicar}
      style={{
        background: ativo ? cor : '#1f2028',
        color: '#fff',
        border: `1px solid ${cor}`,
        borderRadius: 10,
        padding: 12,
        minWidth: 100,
        cursor: 'pointer',
      }}
    >
      {titulo}: {valor}
    </button>
  );
}

function formatarTelefone(valor: string) {
  const numeros = valor.replace(/\D/g, '').slice(0, 11);
  if (numeros.length <= 2) return numeros;
  if (numeros.length <= 6) return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
  if (numeros.length <= 10)
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 6)}-${numeros.slice(6)}`;
  return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`;
}

function validar(
  nome: string,
  email: string,
  telefone: string,
  idade: string,
  usuario: string,
  senha: string,
  senhaObrigatoria: boolean,
) {
  if (!nome.trim()) return 'Nome e obrigatorio';
  if (!/^[A-Za-zÀ-ÿ\s]+$/.test(nome.trim()))
    return 'Nome nao pode ter caracteres especiais';
  if (!/^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
    return 'Email invalido';
  if (telefone) {
    const numeros = telefone.replace(/\D/g, '');
    if (numeros.length < 10 || numeros.length > 11)
      return 'Telefone tem que ter 10 ou 11 digitos';
  }
  if (idade !== '' && (Number(idade) < 0 || Number(idade) > 120))
    return 'Idade tem que ser entre 0 e 120';
  if (!usuario.trim()) return 'Usuario e obrigatorio';
  if (usuario.trim().length < 3) return 'Usuario tem que ter no minimo 3 letras';
  if (senhaObrigatoria && !senha) return 'Senha e obrigatoria';
  if (senha && senha.length < 4)
    return 'Senha tem que ter no minimo 4 caracteres';
  return null;
}

export default function Admin({ token }: AdminProps) {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [pedidos, setPedidos] = useState<PedidoCliente[]>([]);
  const [erroPedidos, setErroPedidos] = useState('');
  const [acessos, setAcessos] = useState<AcessoPerfil[]>([]);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [idade, setIdade] = useState('');
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [setores, setSetores] = useState<string[]>([]);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [busca, setBusca] = useState('');
  const [filtroSetor, setFiltroSetor] = useState('todos');
  const [pagina, setPagina] = useState(1);
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [perfilId, setPerfilId] = useState<number | null>(null);
  const [foto, setFoto] = useState('');
  const [bio, setBio] = useState('');
  const [cargo, setCargo] = useState('');
  const [instagram, setInstagram] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  async function carregarPessoas() {
    setCarregando(true);
    try {
      const res = await fetch(API);
      setPessoas(await res.json());
    } finally {
      setCarregando(false);
    }
  }

  async function carregarLeads() {
    const res = await fetch(`${BASE}/leads`);
    setLeads(await res.json());
  }

  async function carregarSolicitacoes() {
    const res = await fetch(`${BASE}/compras/solicitacoes`);
    setSolicitacoes(await res.json());
  }

  async function carregarPedidos() {
    setErroPedidos('');
    try {
      const res = await fetch(`${BASE}/pedidos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as PedidoCliente[] | { erro?: string };
      if (!res.ok) {
        const erro = Array.isArray(data) ? undefined : data.erro;
        throw new Error(erro || 'Erro ao carregar pedidos');
      }
      if (!Array.isArray(data)) throw new Error('Resposta inválida de pedidos');
      setPedidos(data);
    } catch (error) {
      setErroPedidos(
        error instanceof Error ? error.message : 'Erro ao carregar pedidos',
      );
    }
  }

  async function carregarAcessos() {
    const res = await fetch(`${BASE}/acessos-perfil`);
    setAcessos(await res.json());
  }

  useEffect(() => {
    void carregarPessoas();
    void carregarLeads();
    void carregarSolicitacoes();
    void carregarPedidos();
    void carregarAcessos();
  }, []);

  function limparFormulario() {
    setEditandoId(null);
    setNome('');
    setEmail('');
    setTelefone('');
    setIdade('');
    setUsuario('');
    setSenha('');
    setSetores([]);
  }

  async function salvarPessoa() {
    const erro = validar(
      nome,
      email,
      telefone,
      idade,
      usuario,
      senha,
      !editandoId,
    );
    if (erro) {
      setMensagem(erro);
      return;
    }
    if (setores.length === 0) {
      setMensagem('Marca pelo menos 1 setor');
      return;
    }
    const corpo = {
      nome: nome.trim(),
      email: email.trim(),
      telefone: telefone.trim(),
      idade: idade === '' ? null : Number(idade),
      usuario: usuario.trim(),
      senha,
      setor: setores[0],
      setores,
    };
    const res = await fetch(editandoId ? `${API}/${editandoId}` : API, {
      method: editandoId ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(corpo),
    });
    if (!res.ok) {
      setMensagem((await res.json()).erro || 'Erro ao salvar pessoa');
      return;
    }
    setMensagem('Pessoa salva com sucesso');
    limparFormulario();
    await carregarPessoas();
  }

  async function deletarPessoa(pessoa: Pessoa) {
    if (!confirm(`Excluir ${pessoa.nome}?`)) return;
    await fetch(`${API}/${pessoa.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await carregarPessoas();
  }

  function comecarEdicao(pessoa: Pessoa) {
    setEditandoId(pessoa.id);
    setNome(pessoa.nome);
    setEmail(pessoa.email);
    setTelefone(pessoa.telefone || '');
    setIdade(pessoa.idade?.toString() || '');
    setUsuario(pessoa.usuario || '');
    setSenha('');
    setSetores(pessoa.setores || (pessoa.setor ? [pessoa.setor] : []));
  }

  async function carregarPerfil(pessoaId: number) {
    setPerfilId(pessoaId);
    try {
      const res = await fetch(`${BASE}/perfil/${pessoaId}`);
      const data = await res.json();
      setFoto(data?.foto === '/desenho.webp' ? '' : data?.foto || '');
      setBio(data?.bio || '');
      setCargo(data?.cargo || '');
      setInstagram(data?.instagram || '');
      setWhatsapp(data?.whatsapp || '');
    } catch {
      setFoto('');
      setBio('');
      setCargo('');
      setInstagram('');
      setWhatsapp('');
    }
  }

  async function salvarPerfil() {
    if (!perfilId) return;
    await fetch(`${BASE}/perfil`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pessoa_id: perfilId,
        foto,
        bio,
        cargo,
        instagram,
        whatsapp,
        tipo: 'admin',
      }),
    });
    setMensagem('Perfil salvo com sucesso');
  }

  async function aprovarSolicitacao(id: number) {
    await fetch(`${BASE}/compras/solicitacoes/${id}/aprovar`, { method: 'PUT' });
    await carregarSolicitacoes();
  }

  async function rejeitarSolicitacao(id: number) {
    await fetch(`${BASE}/compras/solicitacoes/${id}/rejeitar`, { method: 'PUT' });
    await carregarSolicitacoes();
  }

  async function apagarLead(lead: Lead) {
    await fetch(`${BASE}/leads/${lead.id}`, { method: 'DELETE' });
    await carregarLeads();
  }

  async function limparTudo() {
    if (!confirm('Limpar todas as pessoas?')) return;
    await fetch(`${API}/limpar-tudo`, { method: 'DELETE' });
    await carregarPessoas();
  }

  const pessoasFiltradas = pessoas.filter((p) => {
    const texto = `${p.nome} ${p.email} ${p.usuario || ''}`.toLowerCase();
    const setoresPessoa = p.setores || (p.setor ? [p.setor] : []);
    return (
      texto.includes(busca.toLowerCase()) &&
      (filtroSetor === 'todos' || setoresPessoa.includes(filtroSetor))
    );
  });
  const porPagina = 10;
  const totalPaginas = Math.max(1, Math.ceil(pessoasFiltradas.length / porPagina));
  const pessoasDaPagina = pessoasFiltradas.slice((pagina - 1) * porPagina, pagina * porPagina);

  return (
    <div>
      <h2 style={{ textAlign: 'center' }}>Dashboard Admin</h2>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {[
          {
            titulo: 'TOTAL',
            valor: pessoas.length,
            cor: '#3b82f6',
            filtro: 'todos',
          },
          {
            titulo: 'COMPRAS',
            valor: pessoas.filter((p) => (p.setores || []).includes('compras'))
              .length,
            cor: '#8b5cf6',
            filtro: 'compras',
          },
          {
            titulo: 'VENDAS',
            valor: pessoas.filter((p) => (p.setores || []).includes('vendas'))
              .length,
            cor: '#22c55e',
            filtro: 'vendas',
          },
          {
            titulo: 'MARKETING',
            valor: pessoas.filter((p) =>
              (p.setores || []).includes('marketing'),
            ).length,
            cor: '#ec4899',
            filtro: 'marketing',
          },
        ].map(({ titulo, valor, cor, filtro }) => (
          <CardDashboard
            key={titulo}
            titulo={titulo}
            valor={valor}
            cor={cor}
            ativo={filtroSetor === filtro}
            aoClicar={() =>
              setFiltroSetor(filtroSetor === filtro ? 'todos' : filtro)
            }
          />
        ))}
      </div>

      <div style={{ background: '#2e303a', padding: 16, borderRadius: 12, margin: '20px 0' }}>
        <h3 style={{ marginTop: 0 }}>Pedidos de clientes - {pedidos.length}</h3>
        {erroPedidos && <p role="alert">{erroPedidos}</p>}
        {!erroPedidos && pedidos.length === 0 ? (
          <p>Nenhum pedido de cliente ainda.</p>
        ) : (
          pedidos.map((pedido) => (
            <div key={pedido.id} style={{ background: '#1f2028', padding: 12, borderRadius: 10, marginBottom: 8 }}>
              <b>Pedido #{pedido.id} - {pedido.cliente_nome}</b>
              <div style={{ color: '#9ca3af', fontSize: 13 }}>
                {new Date(pedido.criado_em).toLocaleString('pt-BR')} · {pedido.status}
              </div>
              {pedido.itens.map((item, index) => (
                <div key={`${pedido.id}-${item.produto_nome}-${index}`}>
                  {item.quantidade} × {item.produto_nome} — R$ {Number(item.subtotal).toFixed(2)}
                </div>
              ))}
              <b>Total: R$ {Number(pedido.valor_total).toFixed(2)}</b>
            </div>
          ))
        )}
        <button onClick={() => void carregarPedidos()}>Atualizar pedidos</button>
      </div>

      <div style={{ background: '#2e303a', padding: 16, borderRadius: 12, margin: '20px 0' }}>
        <h3 style={{ marginTop: 0 }}>Solicitacoes de compra - {solicitacoes.filter((s) => s.status === 'pendente').length} pendentes</h3>
        {solicitacoes.length === 0 ? <p>Nenhuma solicitacao ainda.</p> : solicitacoes.map((s) => (
          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, background: '#1f2028', padding: 12, borderRadius: 10, marginBottom: 8 }}>
            <span><b>{s.produto_nome}</b> - {s.quantidade}x de {s.empresa}<br />R$ {Number(s.valor_total).toFixed(2)} - pedido por {s.solicitado_por}<br />{s.status}</span>
            {s.status === 'pendente' && (
              <span>
                <button onClick={() => void aprovarSolicitacao(s.id)}>Aprovar</button>
                <button onClick={() => void rejeitarSolicitacao(s.id)} style={{ marginLeft: 6 }}>Rejeitar</button>
              </span>
            )}
          </div>
        ))}
        <button onClick={() => void carregarSolicitacoes()}>Atualizar solicitacoes</button>
      </div>

      <div style={{ background: '#2e303a', padding: 16, borderRadius: 12, marginBottom: 20 }}>
        <h3 style={{ marginTop: 0 }}>Leads - {leads.length}</h3>
        {leads.map((lead) => (
          <div key={lead.id} style={{ display: 'flex', justifyContent: 'space-between', background: '#1f2028', padding: 10, borderRadius: 10, marginBottom: 8 }}>
            <span><b>{lead.nome}</b> - {lead.whatsapp}<br />{lead.precisa}</span>
            <button onClick={() => void apagarLead(lead)}>Ja atendi</button>
          </div>
        ))}
        <button onClick={() => void carregarLeads()}>Atualizar leads</button>
      </div>

      <div style={{ background: '#2e303a', padding: 16, borderRadius: 12, marginBottom: 20 }}>
        <h3 style={{ marginTop: 0 }}>Acessos de perfil - {acessos.length}</h3>
        {acessos.map((acesso) => (
          <div key={acesso.id} style={{ background: '#1f2028', padding: 10, borderRadius: 10, marginBottom: 8 }}>
            <b>{acesso.quem_viu_nome}</b> viu <b>{acesso.perfil_nome}</b>
          </div>
        ))}
        <button onClick={() => void carregarAcessos()}>Atualizar acessos</button>
      </div>

      {mensagem && <p style={{ textAlign: 'center' }}>{mensagem}</p>}
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <input placeholder="Nome" value={nome} onChange={(e) => setNome(e.target.value)} />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ marginLeft: 8 }} />
        <br /><br />
        <input placeholder="Telefone" value={telefone} onChange={(e) => setTelefone(formatarTelefone(e.target.value))} />
        <input placeholder="Idade" value={idade} onChange={(e) => setIdade(e.target.value.replace(/\D/g, '').slice(0, 3))} style={{ marginLeft: 8 }} />
        <br /><br />
        <input placeholder="Usuario" value={usuario} onChange={(e) => setUsuario(e.target.value)} />
        <input placeholder={editandoId ? 'Nova senha (em branco mantém a atual)' : 'Senha'} type={mostrarSenha ? 'text' : 'password'} value={senha} onChange={(e) => setSenha(e.target.value)} style={{ marginLeft: 8 }} />
        <button onClick={() => setMostrarSenha((valor) => !valor)} style={{ marginLeft: 8 }}>{mostrarSenha ? 'Ocultar' : 'Mostrar'}</button>
        <br /><br />
        <div style={{ display: 'inline-block', textAlign: 'left', background: '#1f2028', padding: 12, borderRadius: 10 }}>
          {TODOS_SETORES.map((setor) => (
            <label key={setor.valor} style={{ display: 'block', margin: '6px 0' }}>
              <input
                type="checkbox"
                checked={setores.includes(setor.valor)}
                onChange={() => setSetores((atuais) => atuais.includes(setor.valor) ? atuais.filter((valor) => valor !== setor.valor) : [...atuais, setor.valor])}
              /> {setor.nome}
            </label>
          ))}
        </div>
        <br /><br />
        <button onClick={() => void salvarPessoa()}>{editandoId ? 'Salvar Edicao' : 'Cadastrar'}</button>
        {editandoId && <button onClick={limparFormulario} style={{ marginLeft: 8 }}>Cancelar</button>}
      </div>

      <div style={{ background: '#1f2028', padding: 16, borderRadius: 12, marginBottom: 20 }}>
        <h3 style={{ textAlign: 'center', marginTop: 0 }}>Perfil de Usuario</h3>
        <div style={{ textAlign: 'center' }}>
          <select value={perfilId ?? ''} onChange={(e) => { const id = Number(e.target.value); if (id) void carregarPerfil(id); }}>
            <option value="">Escolha a pessoa...</option>
            {pessoas.map((pessoa) => <option key={pessoa.id} value={pessoa.id}>{pessoa.nome} - @{pessoa.usuario}</option>)}
          </select>
        </div>
        {perfilId && (
          <div style={{ textAlign: 'center', marginTop: 14 }}>
            {foto && foto !== '/desenho.webp' && <img src={foto} alt="Foto" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover' }} />}
            <br /><br />
            <input placeholder="Link da foto" value={foto} onChange={(e) => setFoto(e.target.value)} /><br />
            <input placeholder="Cargo" value={cargo} onChange={(e) => setCargo(e.target.value)} /><br />
            <input placeholder="Instagram" value={instagram} onChange={(e) => setInstagram(e.target.value)} /><br />
            <input placeholder="WhatsApp" value={whatsapp} onChange={(e) => setWhatsapp(formatarTelefone(e.target.value))} /><br />
            <textarea placeholder="Bio" value={bio} onChange={(e) => setBio(e.target.value)} /><br />
            <button onClick={() => void salvarPerfil()}>Salvar Perfil</button>
          </div>
        )}
      </div>

      <div style={{ textAlign: 'center' }}>
        <input placeholder="Buscar..." value={busca} onChange={(e) => { setBusca(e.target.value); setPagina(1); }} />
      </div>
      <p style={{ textAlign: 'center' }}>Mostrando {pessoasDaPagina.length} de {pessoasFiltradas.length}</p>
      {carregando ? <p style={{ textAlign: 'center' }}>Carregando...</p> : (
        <ul style={{ padding: 0 }}>
          {pessoasDaPagina.map((pessoa) => (
            <li key={pessoa.id} style={{ background: '#1f2028', padding: 12, borderRadius: 10, marginBottom: 8, listStyle: 'none', display: 'flex', justifyContent: 'space-between' }}>
              <span>{pessoa.nome} - {pessoa.email} - {(pessoa.setores || [pessoa.setor]).filter(Boolean).join(', ')}</span>
              <span>
                <button onClick={() => comecarEdicao(pessoa)}>Editar</button>
                <button onClick={() => void deletarPessoa(pessoa)} style={{ marginLeft: 6 }}>Deletar</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div style={{ textAlign: 'center' }}>
        <button onClick={() => setPagina((valor) => Math.max(1, valor - 1))} disabled={pagina === 1}>Anterior</button>
        <span> Pagina {pagina} de {totalPaginas} </span>
        <button onClick={() => setPagina((valor) => Math.min(totalPaginas, valor + 1))} disabled={pagina === totalPaginas}>Proxima</button>
      </div>
      <div style={{ textAlign: 'center', marginTop: 12 }}>
        <button onClick={() => void limparTudo()} style={{ background: '#ef4444', color: '#fff' }}>Limpar Tudo</button>
      </div>
    </div>
  );
}