import type { ContentItem } from "@/types/app";

export function TermsCard({ terms }: { terms: ContentItem[] }) {
  const parents = terms.filter((term) => !term.parent_id);
  const children = terms.filter((term) => term.parent_id);

  return (
    <section className="card section-card">
      <h2>Ketentuan Pengambilan</h2>
      <ol className="terms-list">
        {parents.map((term) => (
          <li key={term.id}>
            {term.content}
            {children.some((child) => child.parent_id === term.id) && (
              <ul>
                {children
                  .filter((child) => child.parent_id === term.id)
                  .map((child) => (
                    <li key={child.id}>{child.content}</li>
                  ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
