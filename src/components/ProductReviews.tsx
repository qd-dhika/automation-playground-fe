import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createReview, deleteReview, fetchReviews, updateReview, type Review, type ReviewSort } from '../api/reviews';
import { useAuthStore } from '../store/auth';
import { useToast } from '../store/toast';
import { apiError, date } from '../lib/format';
import { ConfirmDialog } from './ConfirmDialog';
import { Spinner } from './Spinner';
import { Stars } from './StarRating';

const STARS = [1, 2, 3, 4, 5] as const;
const starsLabel = (n: number) => `${n} star${n === 1 ? '' : 's'}`;

type Errors = Partial<Record<'rating' | 'title' | 'body' | 'form', string>>;

function ReviewForm({ productId, editing, onDone }: { productId: string; editing: Review | null; onDone: () => void }) {
  const queryClient = useQueryClient();
  const toast = useToast((s) => s.show);
  const [rating, setRating] = useState(editing?.rating ?? 0);
  const [title, setTitle] = useState(editing?.title ?? '');
  const [body, setBody] = useState(editing?.body ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const found: Errors = {};
    if (!rating) found.rating = 'Choose a rating from 1 to 5';
    if (!body.trim()) found.body = 'Write a review';
    else if (body.length > 1000) found.body = 'Review must be at most 1000 characters';
    if (title.length > 80) found.title = 'Title must be at most 80 characters';
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      const input = { rating, title: title.trim() || undefined, body };
      if (editing) await updateReview(editing.id, input);
      else await createReview(productId, input);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['reviews', productId] }),
        queryClient.invalidateQueries({ queryKey: ['product', productId] }),
        queryClient.invalidateQueries({ queryKey: ['products'] }),
      ]);
      toast(editing ? 'Review updated' : 'Thanks for your review');
      onDone();
    } catch (err) {
      const fields = (err as { response?: { data?: { fields?: Errors } } }).response?.data?.fields;
      setErrors(fields ? { ...fields } : { form: apiError(err, 'Could not save your review, please try again') });
      // The review was posted from another tab or the list was stale: show what is there now
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form data-testid="review-form" onSubmit={submit} noValidate className="card mb-6 flex flex-col gap-3 p-4">
      <h3 className="font-semibold">{editing ? 'Edit your review' : 'Write a review'}</h3>
      {errors.form && <p data-testid="review-error" role="alert" className="alert-error">{errors.form}</p>}

      <div role="radiogroup" aria-label="Rating" className="flex items-center gap-1">
        {STARS.map((n) => (
          <label key={n} className="relative flex h-10 w-10 cursor-pointer items-center justify-center text-3xl leading-none text-[#b7791f] has-focus-visible:outline-2 has-focus-visible:outline-primary">
            <input
              type="radio"
              name="rating"
              value={n}
              checked={rating === n}
              onChange={() => setRating(n)}
              data-testid={`review-rating-${n}`}
              aria-label={starsLabel(n)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
            <span aria-hidden="true">{n <= rating ? '★' : '☆'}</span>
          </label>
        ))}
      </div>
      {errors.rating && <p data-testid="review-rating-error" role="alert" className="text-sm text-[#8f2f2f]">{errors.rating}</p>}

      <div>
        <label htmlFor="review-title" className="mb-1 block text-sm font-medium text-slate-700">Title (optional)</label>
        <input id="review-title" data-testid="review-title-input" value={title} onChange={(e) => setTitle(e.target.value)} className="input" />
        {errors.title && <p data-testid="review-title-error" role="alert" className="mt-1 text-sm text-[#8f2f2f]">{errors.title}</p>}
      </div>
      <div>
        <label htmlFor="review-body" className="mb-1 block text-sm font-medium text-slate-700">Your review</label>
        <textarea id="review-body" data-testid="review-body-input" rows={4} value={body} onChange={(e) => setBody(e.target.value)} className="input" />
        {errors.body && <p data-testid="review-body-error" role="alert" className="mt-1 text-sm text-[#8f2f2f]">{errors.body}</p>}
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} data-testid="review-submit-btn" className="btn-primary">
          {busy ? 'Saving...' : editing ? 'Save changes' : 'Submit review'}
        </button>
        {editing && <button type="button" data-testid="review-cancel-btn" onClick={onDone} className="btn-soft">Cancel</button>}
      </div>
    </form>
  );
}

function ReviewBody({ review }: { review: Review }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span data-testid="review-item-rating"><Stars value={review.rating} /></span>
        {review.title && <h4 data-testid="review-item-title" className="font-semibold wrap-anywhere">{review.title}</h4>}
      </div>
      <p data-testid="review-item-body" className="mt-2 whitespace-pre-line text-slate-700 wrap-anywhere">{review.body}</p>
      <p className="mt-2 text-xs text-muted">
        <span data-testid="review-item-author">{review.author}</span>
        {' · '}
        <time data-testid="review-item-date" dateTime={review.createdAt}>{date(review.createdAt)}</time>
      </p>
    </>
  );
}

export function ProductReviews({ productId }: { productId: string }) {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const toast = useToast((s) => s.show);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<ReviewSort>('newest');
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['reviews', productId, page, sort, isAuthenticated],
    queryFn: () => fetchReviews(productId, { page, sort }),
    placeholderData: (previous) => previous,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteReview(id),
    onSuccess: async () => {
      setConfirming(false);
      setPage(1);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['reviews', productId] }),
        queryClient.invalidateQueries({ queryKey: ['product', productId] }),
        queryClient.invalidateQueries({ queryKey: ['products'] }),
      ]);
      toast('Review deleted');
    },
    onError: (err) => {
      setConfirming(false);
      toast(apiError(err, 'Could not delete the review'), 'error');
    },
  });

  if (isLoading) return <Spinner />;
  if (isError || !data) return <p data-testid="review-load-error" className="alert-error">Could not load the reviews.</p>;

  const { meta, mine } = data;
  const mineOnPage = data.data.some((r) => r.mine);

  const actions = (
    <div className="mt-3 flex gap-2">
      <button type="button" data-testid="review-edit-btn" onClick={() => setEditing(true)} className="btn-soft py-1.5!">Edit</button>
      <button type="button" data-testid="review-delete-btn" onClick={() => setConfirming(true)} className="btn-soft py-1.5!">Delete</button>
    </div>
  );

  return (
    <section data-testid="reviews-section" aria-labelledby="reviews-heading" className="mt-10">
      <h2 id="reviews-heading" className="page-title mb-4">Reviews</h2>

      <div data-testid="review-summary" className="card mb-6 grid gap-4 p-4 sm:grid-cols-[auto_1fr] sm:gap-8">
        <div className="flex flex-col items-start gap-1">
          <span data-testid="review-average" className="text-4xl font-bold">{meta.average === null ? '–' : meta.average.toFixed(1)}</span>
          {meta.average !== null && <Stars value={meta.average} size="lg" />}
          <span data-testid="review-count" className="text-sm text-muted">{meta.count} review{meta.count === 1 ? '' : 's'}</span>
        </div>
        <ul className="flex min-w-0 flex-col gap-1.5" aria-label="Ratings breakdown">
          {[5, 4, 3, 2, 1].map((n) => {
            const count = meta.distribution[n as 1 | 2 | 3 | 4 | 5] ?? 0;
            return (
              <li key={n} data-testid={`review-distribution-${n}`} className="flex items-center gap-2 text-sm">
                <span className="w-14 shrink-0">{starsLabel(n)}</span>
                <span aria-hidden="true" className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <span className="block h-full rounded-full bg-primary" style={{ width: `${meta.count ? (count / meta.count) * 100 : 0}%` }} />
                </span>
                <span className="w-8 shrink-0 text-right text-muted">{count}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {!isAuthenticated && (
        <p data-testid="review-login-prompt" className="card mb-6 p-4 text-sm">
          <Link to="/login" className="font-semibold text-primary hover:underline">Log in</Link> to write a review.
        </p>
      )}
      {isAuthenticated && (!mine || editing) && (
        <ReviewForm productId={productId} editing={editing ? mine : null} onDone={() => setEditing(false)} />
      )}
      {isAuthenticated && mine && !editing && !mineOnPage && (
        <div data-testid="review-mine" className="card mb-6 p-4">
          <p className="mb-2 text-sm font-semibold">Your review</p>
          <ReviewBody review={mine} />
          {actions}
        </div>
      )}

      {meta.count > 0 && (
        <div className="mb-3 flex items-center justify-end gap-2">
          <label htmlFor="review-sort" className="text-sm text-muted">Sort by</label>
          <select id="review-sort" data-testid="review-sort" value={sort} onChange={(e) => { setSort(e.target.value as ReviewSort); setPage(1); }} className="input w-auto! py-2!">
            <option value="newest">Newest</option>
            <option value="highest">Highest rating</option>
            <option value="lowest">Lowest rating</option>
          </select>
        </div>
      )}

      {meta.count === 0 ? (
        <p data-testid="review-empty" className="card p-6 text-center text-muted">No reviews yet</p>
      ) : (
        <ul data-testid="review-list" className="flex flex-col gap-3">
          {data.data.map((review) => (
            <li key={review.id} data-testid="review-item" className="card min-w-0 p-4">
              <ReviewBody review={review} />
              {review.mine && !editing && actions}
            </li>
          ))}
        </ul>
      )}

      {meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button type="button" data-testid="review-prev-btn" disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-soft">Previous</button>
          <span data-testid="review-page-info" className="text-sm text-muted">Page {meta.page} of {meta.totalPages}</span>
          <button type="button" data-testid="review-next-btn" disabled={page >= meta.totalPages} onClick={() => setPage(page + 1)} className="btn-soft">Next</button>
        </div>
      )}

      <ConfirmDialog
        open={confirming}
        title="Delete review"
        message="Do you want to delete your review? This cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => mine && remove.mutate(mine.id)}
        onCancel={() => setConfirming(false)}
      />
    </section>
  );
}
