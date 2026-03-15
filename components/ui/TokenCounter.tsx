import { countTokens } from '@/lib/utils';

interface TokenCounterProps {
  count?: number;
  text?: string;
}

export default function TokenCounter({ count, text }: TokenCounterProps) {
  const tokens = count ?? (text ? countTokens(text) : 0);

  return (
    <span className="font-code text-xs text-text-muted">
      {tokens} tokens
    </span>
  );
}
