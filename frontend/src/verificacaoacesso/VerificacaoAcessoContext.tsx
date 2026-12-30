import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { apiFetch } from '../services/api';

export type LoginResult = {
  id?: number;
  nome?: string;
  tipo: string;
  setores?: string[];
  token: string;
};

export type SessaoUsuario = Readonly<{
  usuario: string;
  tipoUsuario: string;
  setoresUsuario: string[];
  nomeLogado: string;
  idPessoaLogada: number | null;
  token: string;
}>;

type VerificacaoAcessoContextValue = Readonly<{
  sessao: SessaoUsuario | null;
  logado: boolean;
  temAcesso: (setor: string) => boolean;
  entrar: (usuario: string, data: LoginResult) => SessaoUsuario;
  sair: () => void;
}>;

const VerificacaoAcessoContext =
  createContext<VerificacaoAcessoContextValue | null>(null);

export function VerificacaoAcessoProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [sessao, setSessao] = useState<SessaoUsuario | null>(null);

  const entrar = useCallback(
    (usuario: string, data: LoginResult): SessaoUsuario => {
      const setoresUsuario =
        Array.isArray(data.setores) && data.setores.length > 0
          ? data.setores
          : [data.tipo];
      const novaSessao: SessaoUsuario = {
        usuario,
        tipoUsuario: data.tipo,
        setoresUsuario,
        nomeLogado: data.nome || usuario,
        idPessoaLogada: data.id ?? null,
        token: data.token,
      };
      setSessao(novaSessao);
      return novaSessao;
    },
    [],
  );

  const sair = useCallback(() => {
    if (sessao?.token) {
      void apiFetch('/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${sessao.token}` },
      }).catch((error: unknown) =>
        console.error('Erro ao encerrar sessão', error),
      );
    }
    setSessao(null);
  }, [sessao]);

  const temAcesso = useCallback(
    (setor: string) =>
      sessao !== null &&
      (sessao.tipoUsuario === 'admin' ||
        sessao.tipoUsuario === setor ||
        sessao.setoresUsuario.includes(setor)),
    [sessao],
  );

  const value = useMemo(
    () => ({
      sessao,
      logado: sessao !== null,
      temAcesso,
      entrar,
      sair,
    }),
    [entrar, sair, sessao, temAcesso],
  );

  return (
    <VerificacaoAcessoContext.Provider value={value}>
      {children}
    </VerificacaoAcessoContext.Provider>
  );
}

export function useVerificacaoAcesso(): VerificacaoAcessoContextValue {
  const context = useContext(VerificacaoAcessoContext);
  if (!context) {
    throw new Error(
      'useVerificacaoAcesso deve ser usado dentro de VerificacaoAcessoProvider.',
    );
  }
  return context;
}
