import type { Faq } from '../../lib/seo'

/** Frequently asked questions, always visible so readers, search engines and AI engines see every answer. */
export function FaqSection({ items, headingClassName, id = 'faq' }: { items: Faq[]; headingClassName: string; id?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="faq" style={{ scrollMarginTop: 40 }}>
      <h2 id={`${id}-title`} className={headingClassName} style={{ marginBottom: 40, textAlign: 'center' }}>
        Frequently asked questions
      </h2>
      <div className="faq-list">
        {items.map(({ question, answer }) => (
          <div key={question} className="faq-item">
            <h3 className="faq-q">{question}</h3>
            <p className="faq-a">{answer}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
