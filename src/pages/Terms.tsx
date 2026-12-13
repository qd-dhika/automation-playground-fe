const SECTIONS = [
  ['A practice store', 'ShopPlayground exists for automation testing practice. Nothing sold here is real and nothing will be delivered.'],
  ['Payments', 'The payment form is fake. Use only the test cards. Never enter a real card number.'],
  ['Your data', 'Use a made-up name and email when you register. Anything you enter may be visible to the people who run this site and may be erased at any time.'],
  ['Fair use', 'Do not attack the site, flood it with requests, or upload anything you are not allowed to share.'],
];

export function Terms() {
  return (
    <div data-testid="terms-page" className="card mx-auto max-w-3xl p-6 md:p-8">
      <h1 className="page-title">Terms &amp; Conditions</h1>
      {SECTIONS.map(([title, body]) => (
        <section key={title} className="mt-5">
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-1 text-slate-600">{body}</p>
        </section>
      ))}
    </div>
  );
}
