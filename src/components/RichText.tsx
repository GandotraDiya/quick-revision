function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function patternFor(keyword: string) {
  const escaped = escapeRegExp(keyword);
  if (/^[\w-]+$/.test(keyword) && keyword.length > 2) return `\\b${escaped}\\b`;
  return escaped;
}

export function RichText({ text, keywords }: { text: string; keywords: string[] }) {
  const usable = keywords.filter((keyword) => keyword.trim().length > 1);
  if (!usable.length) return <>{text}</>;
  const pattern = new RegExp(`(${usable.map(patternFor).join("|")})`, "gi");
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, index) =>
        usable.some((keyword) => keyword.toLowerCase() === part.toLowerCase()) ? (
          <mark key={`${part}-${index}`}>{part}</mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        ),
      )}
    </>
  );
}
