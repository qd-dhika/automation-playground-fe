interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const base = 'min-w-9 rounded-xl border px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-40';
const idle = 'border-line bg-surface text-ink enabled:hover:border-primary';

export function Pagination({ currentPage, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;
  return (
    <div data-testid="pagination" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
      <button onClick={() => onPageChange(Math.min(currentPage - 1, totalPages))} disabled={currentPage === 1} data-testid="pagination-prev" className={`${base} ${idle}`}>
        Prev
      </button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          data-testid={`pagination-page-${page}`}
          aria-current={page === currentPage ? 'page' : undefined}
          className={`${base} ${page === currentPage ? 'border-primary bg-primary text-white' : idle}`}
        >
          {page}
        </button>
      ))}
      <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage >= totalPages} data-testid="pagination-next" className={`${base} ${idle}`}>
        Next
      </button>
      <span data-testid="page-info" className="ml-2 text-sm text-muted">Page {currentPage} of {totalPages}</span>
    </div>
  );
}
