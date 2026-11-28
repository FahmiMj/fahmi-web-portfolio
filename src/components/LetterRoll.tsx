export function LetterRoll({ text }: { text: string }) {
  return (
    <span aria-label={text}>
      {[...text].map((c, i) => (
        <span key={i} className="roll-c" aria-hidden="true">
          <span style={{ transitionDelay: `${i * 18}ms` }}>{c === ' ' ? '\u00a0' : c}</span>
          <span style={{ transitionDelay: `${i * 18}ms` }}>{c === ' ' ? '\u00a0' : c}</span>
        </span>
      ))}
    </span>
  )
}
