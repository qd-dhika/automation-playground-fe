import { useState } from 'react';

const PRODUCTS = [
  { name: 'Coffee Maker', price: '49.90' },
  { name: 'Desk Lamp', price: '24.50' },
  { name: 'Backpack', price: '39.00' },
  { name: 'Water Bottle', price: '12.75' },
];

// crypto gives unpredictable suffixes, so a test cannot guess the next id
function suffix() {
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => (n % 36).toString(36)).join('');
}

const newIds = () => PRODUCTS.map(() => suffix());

export function RandomIds() {
  const [ids, setIds] = useState(newIds);
  const [added, setAdded] = useState('');

  return (
    <div className="space-y-3">
      <button type="button" className="btn-soft" data-testid="lab-random-ids-shuffle" onClick={() => setIds(newIds())}>Shuffle ids</button>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="table-head">
            <tr><th className="px-2 py-1.5">Product</th><th className="px-2 py-1.5">Price</th><th className="px-2 py-1.5"><span className="sr-only">Action</span></th></tr>
          </thead>
          <tbody>
            {PRODUCTS.map((p, i) => (
              <tr key={p.name} id={`row-${ids[i]}`} data-name={p.name} className="border-b border-line">
                <td className="px-2 py-1.5">{p.name}</td>
                <td className="px-2 py-1.5">${p.price}</td>
                <td className="px-2 py-1.5">
                  <button type="button" id={`btn-${ids[i]}`} className="btn-primary !px-3 !py-1.5" aria-label={`Add ${p.name}`} onClick={() => setAdded(p.name)}>Add</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p role="status" data-testid="lab-random-ids-result" className="min-h-5 font-medium">{added && `Added ${added}`}</p>
    </div>
  );
}
