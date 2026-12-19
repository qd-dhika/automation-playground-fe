import { Link } from 'react-router-dom';
import { ProductImage } from './ProductImage';
import { categoryStyle } from '../lib/categoryStyle';
import { money } from '../lib/format';
import { StarRating } from './StarRating';

interface Props {
  id: string;
  name: string;
  price: string;
  stock: number;
  imageUrl: string | null;
  category: string;
  ratingAverage?: number | null;
  reviewCount?: number;
}

export function ProductCard({ id, name, price, stock, imageUrl, category, ratingAverage = null, reviewCount = 0 }: Props) {
  const style = categoryStyle(category);
  return (
    <div data-testid="product-card" className="card flex min-w-0 flex-col overflow-hidden transition-colors hover:border-slate-400">
      {/* The padding lets the category colour frame the photo */}
      <Link to={`/products/${id}`} tabIndex={-1} aria-hidden="true" className="block aspect-square p-2 sm:p-3" style={{ backgroundColor: style.backgroundColor }}>
        <ProductImage src={imageUrl} alt={name} className="h-full w-full rounded-xl" />
      </Link>
      <div className="flex flex-1 flex-col items-start p-3">
        <span data-testid={`product-card-${id}-category`} className="badge max-w-full truncate" style={style}>{category}</span>
        <h3 data-testid={`product-card-${id}-name`} className="mt-2 line-clamp-2 min-h-10 w-full text-sm font-semibold leading-5 [overflow-wrap:anywhere]" title={name}>{name}</h3>
        <div className="mt-1"><StarRating testId={`product-card-${id}-rating`} value={ratingAverage} count={reviewCount} /></div>
        <div className="mt-2 flex w-full flex-wrap items-baseline justify-between gap-x-2">
          <span data-testid={`product-card-${id}-price`} className="text-lg font-bold">{money(price)}</span>
          <span data-testid={`product-card-${id}-stock`} className={`text-xs font-medium ${stock > 0 ? 'text-[#3f5f32]' : 'text-[#8f2f2f]'}`}>
            {stock > 0 ? `${stock} in stock` : 'Out of stock'}
          </span>
        </div>
        <Link to={`/products/${id}`} data-testid="product-card-link" className="btn-primary mt-3 w-full">View Details</Link>
      </div>
    </div>
  );
}
