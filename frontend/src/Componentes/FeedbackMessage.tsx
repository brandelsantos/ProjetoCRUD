import type { ReactNode } from 'react';

type FeedbackTone = 'info' | 'success' | 'error';

type FeedbackMessageProps = Readonly<{
  tone: FeedbackTone;
  children: ReactNode;
}>;

export default function FeedbackMessage({
  tone,
  children,
}: FeedbackMessageProps) {
  const isError = tone === 'error';

  return (
    <div
      className={`feedback-message feedback-message-${tone}`}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      aria-atomic="true"
    >
      {children}
    </div>
  );
}
