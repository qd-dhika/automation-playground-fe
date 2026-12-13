import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchCategories } from '../api/products';
import { categoryStyle } from '../lib/categoryStyle';

export function CategoryMenu() {
  const [open, setOpen] = useState(false);
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
    >
      <button
        type="button"
        data-testid="category-menu-btn"
        aria-expanded={open}
        // A keyboard "click" has no click count: it toggles. A mouse click follows a hover, so it only opens.
        onClick={(e) => setOpen(e.detail === 0 ? !open : true)}
        className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
      >
        Categories <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 w-56 pt-1 md:right-auto md:left-0">
          <ul data-testid="category-menu" className="card p-1.5">
            {categories?.map((cat) => (
              <li key={cat.id}>
                <Link
                  to={`/?category=${cat.id}`}
                  data-testid={`nav-category-${cat.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"
                >
                  <span aria-hidden="true" className="h-3 w-3 rounded-sm border" style={{ backgroundColor: categoryStyle(cat.name).backgroundColor, borderColor: categoryStyle(cat.name).color }} />
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
