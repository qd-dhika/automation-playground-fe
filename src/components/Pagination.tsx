interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const base = 'min-w-10 rounded-xl px-3 py-2 text-sm font-medium ring-1 transition disabled:opacity-40';
const idle = 'bg-white text-slate-700 ring-slate-200 hover:ring-primary';

export function Pagination({ currentPage, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;
  return (
    <div data-testid="pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <button onClick={() => onPageChange(Math.min(currentPage - 1, totalPages))} disabled={currentPage === 1} data-testid="pagination-prev" className={`${base} ${idle}`}>
        Prev
      </button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          data-testid={`pagination-page-${page}`}
          className={`${base} ${page === currentPage ? 'bg-primary text-white ring-primary' : idle}`}
        >
          {page}
        </button>
      ))}
      <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage >= totalPages} data-testid="pagination-next" className={`${base} ${idle}`}>
        Next
      </button>
      <span data-testid="page-info" className="ml-2 text-sm text-slate-500">Page {currentPage} of {totalPages}</span>
    </div>
  );
}
