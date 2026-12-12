import { Link } from 'react-router-dom';
import { ProductImage } from './ProductImage';
import { money } from '../lib/format';

interface Props {
  id: string;
  name: string;
  price: string;
  stock: number;
  imageUrl: string | null;
  category: string;
}

export function ProductCard({ id, name, price, stock, imageUrl, category }: Props) {
  return (
    <div data-testid="product-card" className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/products/${id}`} tabIndex={-1} aria-hidden="true" className="block aspect-square overflow-hidden bg-slate-100">
        <ProductImage src={imageUrl} alt={name} className="h-full w-full transition duration-500 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <span data-testid={`product-card-${id}-category`} className="text-xs font-semibold uppercase tracking-wider text-primary">{category}</span>
        <h3 data-testid={`product-card-${id}-name`} className="mt-1 truncate font-semibold" title={name}>{name}</h3>
        <div className="mt-2 flex items-center justify-between">
          <span data-testid={`product-card-${id}-price`} className="text-xl font-bold">{money(price)}</span>
          <span data-testid={`product-card-${id}-stock`} className={`text-xs font-medium ${stock > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {stock > 0 ? `${stock} in stock` : 'Out of stock'}
          </span>
        </div>
        <Link to={`/products/${id}`} data-testid="product-card-link" className="btn-primary mt-4">View Details</Link>
      </div>
    </div>
  );
}
