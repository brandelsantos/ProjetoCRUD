import { useState } from 'react';
import { formatarTelefone } from '../utils';
import FeedbackMessage from '../Componentes/FeedbackMessage';
import Botao from '../Componentes/botao';
import { apiFetch } from '../services/api';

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
      const res = await apiFetch('/leads', {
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
      <h2 className="text-center">Nossos produtos</h2>
      <p className="text-center text-[#9ca3af]">
        Escolhe um produto e fala com a gente!
      </p>
      {produtos.length === 0 ? (
        <p className="text-center text-[#9ca3af]">
          Nenhum produto ainda.
        </p>
      ) : (
        <div
          className="flex gap-[12px] flex-wrap justify-center items-start"
        >
          {produtos.map((produto) => (
            <div
              key={produto.id}
              className="bg-[#2e303a] p-[16px] rounded-[12px] w-[220px] h-[auto] self-start"
            >
              {produto.imagem_url && (
                <img
                  src={produto.imagem_url}
                  alt={produto.nome}
                  className="w-full h-[140px] object-cover rounded-[8px]"
                />
              )}
              <h3 className="m-[10px_0_4px_0]">{produto.nome}</h3>
              <p className="m-[4px_0] font-extrabold text-[16px]">
                R$ {produto.preco}
              </p>
              <p
                className="text-[13px] text-[#9ca3af] [word-break:break-word] whitespace-normal"
              >
                {produto.descricao || ''}
              </p>
              <a
                href={`https://wa.me/5592984883080?text=Quero%20${encodeURIComponent(produto.nome)}`}
                target="_blank"
                rel="noreferrer"
                className="block text-center bg-[#ec4899] text-[#fff] no-underline p-[10px_16px] rounded-[8px] font-bold mt-[8px]"
              >
                Quero esse
              </a>
            </div>
          ))}
        </div>
      )}

      <div
        className="bg-[#2e303a] p-[24px] rounded-[12px] text-center mt-[24px]"
      >
        <h2 className="mt-[0px]">Fale Conosco 📩</h2>
        <p className="text-[#9ca3af] text-[13px]">
          Preenche aqui que a gente te chama no WhatsApp!
        </p>
        {enviado ? (
          <div
            className="bg-[#22c55e] p-[16px] rounded-[10px] font-bold"
          >
            ✅ Recebido, {nome}! Já já te chamamos! <br />
            <Botao
              tipo="secundario"
              onClick={() => {
                setEnviado(false);
                setNome('');
                setWhatsapp('');
              }}
              className="mt-[8px]"
            >
              Enviar outro
            </Botao>
          </div>
        ) : (
          <form
            className="flex flex-col gap-[10px] max-w-[400px] m-[0_auto]"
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
              tipo="primario"
              type="submit"
              disabled={enviando}
            >
              {enviando ? 'Enviando...' : 'Enviar →'}
            </Botao>
          </form>
        )}
      </div>
    </div>
  );
}
