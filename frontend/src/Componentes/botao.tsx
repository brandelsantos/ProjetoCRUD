import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Props = Readonly<
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
    children: ReactNode;
    tipo?:
      | 'primario'
      | 'secundario'
      | 'confirmar'
      | 'aviso'
      | 'excluir'
      | 'ocultos';
    carregando?: boolean;
    larguraTotal?: boolean;
  }
>;

export default function Botao({
  children,
  tipo = 'primario',
  carregando = false,
  larguraTotal = false,
  disabled,
  className,
  type = 'button',
  'aria-busy': ariaBusy,
  ...buttonProps
}: Props) {
  const classes = [
    'botao',
    `botao--${tipo}`,
    carregando && 'botao--carregando',
    larguraTotal && 'botao--largura-total',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...buttonProps}
      type={type}
      className={classes}
      disabled={disabled || carregando}
      aria-busy={carregando || ariaBusy}
    >
      {carregando ? 'Carregando...' : children}
    </button>
  );
}
