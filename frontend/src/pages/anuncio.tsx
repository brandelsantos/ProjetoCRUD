import { useState } from 'react';
import { formatarTelefone } from '../utils';
import FeedbackMessage from '../Componentes/FeedbackMessage';
import Botao from '../Componentes/botao';

type ProdutoAnuncio = {
  id: number;
  nome: string;
  preco: number | string;
  descricao?: string | null;
  imagem_url?: string | null;
};

type AnuncioProps = Readonly<{
  produtos: ProdutoAnuncio[];
  onLeadSent?: () => void;
}>;

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Anuncio({ produtos, onLeadSent }: AnuncioProps) {
  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState('');

  async function enviarLead() {
    if (!nome.trim()) {
      setMensagem('Informe seu nome.');
      return;
    }
    if (whatsapp.replace(/\D/g, '').length < 10) {
      setMensagem('Informe um WhatsApp com DDD e pelo menos 10 dígitos.');
      return;
    }

    setEnviando(true);
    setMensagem('');
    try {
      const res = await fetch(`${BASE}/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome.trim(),
          whatsapp,
          precisa: 'Fale Conosco',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMensagem(data.erro || 'Não foi possível enviar seus dados.');
        return;
      }
      setEnviado(true);
      onLeadSent?.();
    } catch (error) {
      setMensagem(
        error instanceof Error
          ? error.message
          : 'Erro ao conectar no servidor.',
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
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
          {produtos.map((produto) => (
            <div
              key={produto.id}
              style={{
                background: '#2e303a',
                padding: 16,
                borderRadius: 12,
                width: 220,
                height: 'auto',
                alignSelf: 'flex-start',
              }}
            >
              {produto.imagem_url && (
                <img
                  src={produto.imagem_url}
                  alt={produto.nome}
                  style={{
                    width: '100%',
                    height: 140,
                    objectFit: 'cover',
                    borderRadius: 8,
                  }}
                />
              )}
              <h3 style={{ margin: '10px 0 4px 0' }}>{produto.nome}</h3>
              <p style={{ margin: '4px 0', fontWeight: 800, fontSize: 16 }}>
                R$ {produto.preco}
              </p>
              <p
                style={{
                  fontSize: 13,
                  color: '#9ca3af',
                  wordBreak: 'break-word',
                  whiteSpace: 'normal',
                }}
              >
                {produto.descricao || ''}
              </p>
              <a
                href={`https://wa.me/5592984883080?text=Quero%20${encodeURIComponent(produto.nome)}`}
                target="_blank"
                rel="noreferrer"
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
        {enviado ? (
          <div
            style={{
              background: '#22c55e',
              padding: 16,
              borderRadius: 10,
              fontWeight: 700,
            }}
          >
            ✅ Recebido, {nome}! Já já te chamamos! <br />
            <Botao
              onClick={() => {
                setEnviado(false);
                setNome('');
                setWhatsapp('');
              }}
              style={{ marginTop: 8 }}
            >
              Enviar outro
            </Botao>
          </div>
        ) : (
          <form
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              maxWidth: 400,
              margin: '0 auto',
            }}
            onSubmit={(event) => {
              event.preventDefault();
              void enviarLead();
            }}
          >
            <input
              aria-label="Seu nome"
              placeholder="Seu nome"
              maxLength={100}
              required
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              disabled={enviando}
            />
            <input
              aria-label="Seu WhatsApp com DDD"
              placeholder="Seu WhatsApp"
              inputMode="tel"
              required
              value={whatsapp}
              onChange={(event) => setWhatsapp(formatarTelefone(event.target.value))}
              disabled={enviando}
            />
            {mensagem && (
              <FeedbackMessage tone="error">{mensagem}</FeedbackMessage>
            )}
            <Botao
              type="submit"
              disabled={enviando}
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
              {enviando ? 'Enviando...' : 'Enviar →'}
            </Botao>
          </form>
        )}
      </div>
    </div>
  );
}
