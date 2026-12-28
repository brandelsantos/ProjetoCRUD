import { useEffect, useState } from 'react';
import FeedbackMessage from '../Componentes/FeedbackMessage';

type PerfilData = Readonly<{
  foto?: string | null;
  bio?: string | null;
  cargo?: string | null;
  instagram?: string | null;
  whatsapp?: string | null;
}>;

type PessoaData = Readonly<{
  nome: string;
  email: string;
  telefone?: string | null;
  usuario?: string | null;
}>;

type PerfilPageProps = Readonly<{
  aba: string;
  idPessoaLogada: number | null;
  pessoa: PessoaData | undefined;
  nomeLogado: string;
  usuario: string;
}>;

const coresSetor = {
  Compras: '#8b5cf6',
  Vendas: '#22c55e',
  Marketing: '#ec4899',
} as const;

export default function PerfilPage({
  aba,
  idPessoaLogada,
  pessoa,
  nomeLogado,
  usuario,
}: PerfilPageProps) {
  const [perfil, setPerfil] = useState<PerfilData | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const setor =
    aba === 'perfil-compras'
      ? 'Compras'
      : aba === 'perfil-vendas'
        ? 'Vendas'
        : aba === 'perfil-marketing'
          ? 'Marketing'
          : null;

  useEffect(() => {
    if (!idPessoaLogada || !setor) {
      setPerfil(null);
      setCarregando(false);
      setErro('');
      return;
    }

    let cancelado = false;
    async function carregarPerfil(): Promise<void> {
      setPerfil(null);
      setCarregando(true);
      setErro('');
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/perfil/${idPessoaLogada}`,
        );
        const data = await res.json();
        if (!res.ok)
          throw new Error(data.erro || 'Não foi possível carregar o perfil.');
        if (!cancelado && data) setPerfil(data);
      } catch (error) {
        if (!cancelado) {
          setErro(
            error instanceof Error
              ? error.message
              : 'Erro ao carregar o perfil.',
          );
        }
      } finally {
        if (!cancelado) setCarregando(false);
      }
    }

    void carregarPerfil();
    return () => {
      cancelado = true;
    };
  }, [aba, idPessoaLogada, setor]);

  if (!setor) return null;

  const corSetor = coresSetor[setor];
  const fotoPerfil =
    perfil?.foto && perfil.foto !== '/desenho.webp' ? perfil.foto : null;
  const bioPerfil = perfil?.bio || '';
  const cargoPerfil = perfil?.cargo || '';
  const instaPerfil = perfil?.instagram || '';
  const whatsPerfil = perfil?.whatsapp || '';

  return (
    <div>
      <h2 style={{ textAlign: 'center' }}>Perfil {setor}</h2>
      <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
        Aqui você só vê. Quem edita é só o admin.
      </p>
      {carregando && (
        <FeedbackMessage tone="info">Carregando perfil...</FeedbackMessage>
      )}
      {erro && <FeedbackMessage tone="error">{erro}</FeedbackMessage>}
      {!carregando && !erro && !perfil && (
        <FeedbackMessage tone="info">
          Este usuário ainda não possui um perfil adicional cadastrado.
        </FeedbackMessage>
      )}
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
          {fotoPerfil && (
            <img
              src={fotoPerfil}
              alt="Foto"
              style={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                objectFit: 'cover',
                border: `3px solid ${corSetor}`,
              }}
            />
          )}
          <h3>{nomeLogado}</h3>
          <p style={{ color: corSetor, fontWeight: 700 }}>
            {cargoPerfil || setor}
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
          <h3>Minhas informações - {setor}</h3>
          <p>
            <b>Nome:</b> {pessoa?.nome || nomeLogado}
          </p>
          <p>
            <b>Email:</b> {pessoa?.email || '-'}
          </p>
          <p>
            <b>Telefone:</b> {pessoa?.telefone || '-'}
          </p>
          <p>
            <b>Setor:</b> {setor}
          </p>
          <p>
            <b>Usuário:</b> @{pessoa?.usuario || usuario}
          </p>
        </div>
      </div>
    </div>
  );
}