import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

/** A test id named in the text. e2e/guide.spec.ts checks that each one exists in the app. */
const T = ({ children }: { children: string }) => (
  <code data-ref="testid" className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.85em] wrap-anywhere">{children}</code>
);

/** A page of the app, linked when its address is complete */
const R = ({ children }: { children: string }) => {
  const style = 'rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.85em] wrap-anywhere';
  return children.includes(':')
    ? <code data-ref="route" className={style}>{children}</code>
    : <Link to={children} data-ref="route" className={`${style} text-primary underline`}>{children}</Link>;
};

const C = ({ children }: { children: ReactNode }) => (
  <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.85em] wrap-anywhere">{children}</code>
);

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="card scroll-mt-44 space-y-3 p-4 sm:p-6 md:scroll-mt-24">
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full text-left text-sm">
        <thead className="table-head">
          <tr>{head.map((h) => <th key={h} className="px-2.5 py-2 sm:px-4">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row, i) => (
            <tr key={i} className="align-top">
              {row.map((cell, j) => <td key={j} className="px-2.5 py-2 wrap-anywhere sm:px-4">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Scenario({ title, steps, expected }: { title: string; steps: ReactNode[]; expected: ReactNode }) {
  return (
    <div className="rounded-xl border border-line p-3 sm:p-4">
      <h3 className="font-semibold">{title}</h3>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        {steps.map((step, i) => <li key={i}>{step}</li>)}
      </ol>
      <p className="mt-2"><strong>Expected result:</strong> {expected}</p>
    </div>
  );
}

const list = 'list-disc space-y-1.5 pl-5';

const CONTENTS = [
  ['about', 'What this is'],
  ['accounts', 'Demo accounts'],
  ['cards', 'Test cards'],
  ['basic', 'Basic practice'],
  ['intermediate', 'Intermediate practice'],
  ['advanced', 'Advanced practice'],
  ['api', 'API'],
  ['shop-features', 'Coupons, reviews, slow mode'],
  ['lab', 'Lab'],
  ['demo-admin', 'Demo admin'],
  ['limits', 'Reset & request limits'],
  ['old-scripts', 'If old scripts fail'],
];

export function Guide() {
  const { hash } = useLocation();
  // The router keeps the old scroll position, which from a footer link is far down the page
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash]);

  return (
    <div data-testid="panduan-page" lang="en" className="mx-auto max-w-4xl space-y-4 text-sm leading-6">
      <div>
        <h1 className="page-title">Practice guide</h1>
        <p className="mt-1 text-muted">For QA engineers who want to practise test automation, through the UI or the API.</p>
      </div>

      <nav aria-label="Contents" className="card flex flex-wrap gap-x-4 gap-y-1 p-4">
        {CONTENTS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="font-medium text-primary hover:underline">{label}</a>
        ))}
      </nav>

      <Section id="about" title="What this is">
        <p>
          ShopPlayground is a pretend shop for practising testing. Nothing is shipped, no money moves and no email is sent. Feel free to break
          things. Do not use real personal data, and above all no real card numbers.
        </p>
        <Table
          head={['Page', 'What is on it', 'Login needed?']}
          rows={[
            [<R>/</R>, 'Product list, search, filters, sorting', 'No'],
            [<R>/products/:id</R>, 'Product detail and add to cart', 'No (to add: yes)'],
            [<R>/register</R>, 'Create an account', 'No'],
            [<R>/login</R>, 'Sign in', 'No'],
            [<R>/cart</R>, 'Cart', 'Yes'],
            [<R>/checkout</R>, 'Step-by-step checkout', 'Yes'],
            [<R>/orders</R>, 'Order list', 'Yes'],
            [<R>/orders/:id</R>, 'Order detail and invoice download', 'Yes'],
            [<R>/profile</R>, 'Name, email, password, photo', 'Yes'],
            [<R>/terms</R>, 'Terms & conditions', 'No'],
            [<R>/admin</R>, 'Admin dashboard, products, users, orders', 'Admin account'],
          ]}
        />
        <p>
          Important elements carry a <C>data-testid</C> attribute, so in Playwright <C>page.getByTestId('login-submit-btn')</C> is enough. These
          appear on many pages: <T>loading</T> (still loading), <T>error-message</T> (failed to load), <T>empty-state</T> (no data),{' '}
          <T>toast</T> (a notice that disappears by itself after about 4 seconds) and <T>confirm-dialog</T> (asked before deleting, with{' '}
          <T>confirm-ok-btn</T> and <T>confirm-cancel-btn</T>).
        </p>
      </Section>

      <Section id="accounts" title="Demo accounts">
        <Table
          head={['Account', 'Email', 'Password']}
          rows={[
            ['Shopper', <C>user@example.com</C>, <C>User123!</C>],
            ['Demo admin', <C>demo-admin@example.com</C>, <C>Demo123!</C>],
          ]}
        />
        <ul className={list}>
          <li>
            Both accounts are <strong>shared by everyone</strong>. The cart, the order list and the name can change because someone else is
            practising at the same time.
          </li>
          <li>The password and email of a demo account cannot be changed (the server answers 403). The profile page says so (<T>demo-account-notice</T>).</li>
          <li>
            For stable tests, <strong>register your own account</strong> at <R>/register</R>: a name, a made-up email and a password of at least 8
            characters. After registering you are sent to the login page.
          </li>
        </ul>
      </Section>

      <Section id="cards" title="Test cards (fake payment)">
        <p>
          On the payment step choose <strong>Card</strong> (<T>payment-method-card</T>). The card form sits inside an <strong>iframe</strong>{' '}
          (<T>payment-frame</T>), so in Playwright use <C>page.frameLocator('[data-testid="payment-frame"]')</C>.
        </p>
        <Table
          head={['Card number', 'Result']}
          rows={[
            [<C>4111 1111 1111 1111</C>, 'Success: "Payment successful"'],
            [<C>4000 0000 0000 0002</C>, 'Declined: "Payment declined"'],
            [<C>4000 0000 0000 0044</C>, '"Processing payment..." first, success after 5 seconds'],
          ]}
        />
        <p>
          Expiry is <C>MM/YY</C> and must not be in the past (for example <C>12/39</C>), CVC is 3 digits. Numbers not in the table are declined.
          Fields inside the iframe: <T>pay-card-number</T>, <T>pay-expiry</T>, <T>pay-cvc</T>, <T>pay-btn</T>, with the result in{' '}
          <T>pay-status</T>.
        </p>
      </Section>

      <Section id="basic" title="Basic practice">
        <Scenario
          title="1. Successful and failed login"
          steps={[
            <>Open <R>/login</R>, fill <T>login-email-input</T> and <T>login-password-input</T> with the shopper account, click <T>login-submit-btn</T>.</>,
            <>Log out with <T>navbar-logout-btn</T>, then log in again with a wrong password.</>,
            <>Submit the form with an empty email.</>,
          ]}
          expected={<>A correct login goes to the home page and <T>navbar-profile</T> appears. A wrong password shows <T>login-error-message</T> "Invalid credentials". An empty email shows "Email is required".</>}
        />
        <Scenario
          title="2. Registration form validation"
          steps={[
            <>Open <R>/register</R> and click <T>register-submit-btn</T> without filling anything in.</>,
            <>Enter an email without "@" and a password shorter than 8 characters.</>,
            <>Register with <C>user@example.com</C>.</>,
          ]}
          expected={<><T>register-name-error</T>, <T>register-email-error</T> and <T>register-password-error</T> appear. An email that is already taken shows <T>register-error-message</T> "Email already in use".</>}
        />
        <Scenario
          title="3. Search for a product"
          steps={[
            <>Type "coffee" into <T>search-input</T> and click <T>search-btn</T>.</>,
            <>Search for a word that matches nothing, such as "zzzz".</>,
          ]}
          expected={<>A product card (<T>product-card</T>) "Coffee Maker" appears. A word that matches nothing shows <T>empty-state</T> "No products found.".</>}
        />
        <Scenario
          title="4. Add to cart"
          steps={[
            <>Without logging in, open a product through <T>product-card-link</T> and click <T>add-to-cart-btn</T>.</>,
            <>Log in, open the same product, set <T>quantity-input</T> to 2 and click again.</>,
          ]}
          expected={<>Without a login you are sent to <R>/login</R>. After logging in, <T>add-to-cart-message</T> and the <T>toast</T> "Added to cart" appear, and the number on <T>navbar-cart</T> goes up.</>}
        />
      </Section>

      <Section id="intermediate" title="Intermediate practice">
        <Scenario
          title="5. Combining filters and sorting"
          steps={[
            <>On <R>/</R>, tick two categories in <T>category-filter</T> (checkboxes <T>{'category-option-<id>'}</T>).</>,
            <>Set <T>price-min</T> to 20 and <T>price-max</T> to 40, click <T>price-apply</T>, then tick <T>in-stock-only</T>.</>,
            <>Choose "Price: Low to High" in <T>sort-select</T>.</>,
            <>Reload the page, then click <T>filters-reset</T>.</>,
          ]}
          expected={<>All prices are within the range and ascending. The filters are kept in the address (URL), so they survive a reload. Resetting the filters clears categories, price and stock, while the search term and the sort order stay.</>}
        />
        <Scenario
          title="6. Category menu and pages"
          steps={[
            <>Hover over (or click) <T>category-menu-btn</T> and pick a category in <T>category-menu</T>.</>,
            <>Go back to <R>/</R> and change page with <T>pagination-next</T>.</>,
          ]}
          expected={<>The menu leads to the products of that category. The front list shows 8 products per page and <T>page-info</T> changes with it.</>}
        />
        <Scenario
          title="7. Change quantities and remove from the cart"
          steps={[
            <>On <R>/cart</R>, click <T>cart-quantity-increase</T> and <T>cart-quantity-decrease</T> and check <T>cart-total</T>.</>,
            <>Click <T>cart-item-remove</T>, cancel first, then do it again and confirm.</>,
          ]}
          expected={<>The total follows, and the decrease button is disabled at quantity 1. Cancelling removes nothing. Confirming removes the item and shows the toast "Removed from cart".</>}
        />
        <Scenario
          title="8. Checkout from start to end"
          steps={[
            <>On <R>/cart</R> click <T>cart-checkout-btn</T>. Step 1 (<T>checkout-step-address</T>): fill <T>checkout-address-input</T> and click <T>checkout-next-btn</T>.</>,
            <>Step 2 (<T>checkout-step-shipping</T>): choose <T>shipping-option-express</T> and fill <T>delivery-date-input</T> if you like.</>,
            <>Step 3 (<T>checkout-step-payment</T>): choose <T>payment-method-cod</T>.</>,
            <>Step 4 (<T>checkout-step-review</T>): check the summary, tick <T>terms-checkbox</T>, click <T>checkout-submit-btn</T>.</>,
          ]}
          expected={<>Regular shipping is free, Express $5.00, Same day $12.00, and <T>checkout-total</T> follows. The order is created, you land on its detail page and the cart is empty.</>}
        />
        <Scenario
          title="9. Checkout validation"
          steps={[
            <>Enter an address shorter than 5 characters.</>,
            <>Choose Same day and enter tomorrow's date.</>,
            <>Choose Card and continue without paying.</>,
            <>Click Place Order without accepting the terms.</>,
          ]}
          expected={<>Each time you stay on that step and see <T>checkout-address-error</T>, <T>delivery-date-error</T>, <T>payment-error</T>, <T>terms-error</T>.</>}
        />
        <Scenario
          title="10. Order list and invoice"
          steps={[
            <>On <R>/orders</R>, try <T>order-status-filter</T> and <T>order-sort</T>.</>,
            <>Open an order with <T>order-view-btn</T> and click <T>order-invoice-btn</T>.</>,
          ]}
          expected={<>The table follows the filter and the sort order (when empty: <T>orders-empty</T>). A PDF named <C>invoice-xxxxxxxx.pdf</C> is downloaded; in Playwright catch it with <C>page.waitForEvent('download')</C>.</>}
        />
        <Scenario
          title="11. New tab and file upload"
          steps={[
            <>On <R>/register</R> click <T>terms-link</T>.</>,
            <>With your own account, upload a photo on <R>/profile</R> through <T>avatar-input</T>, then try a text file or an image over 2 MB.</>,
          ]}
          expected={<>The terms open in a new tab (catch it with <C>context.waitForEvent('page')</C>). A JPG, PNG or WebP up to 2 MB becomes the photo in <T>profile-avatar</T>; anything else shows <T>avatar-error</T>.</>}
        />
      </Section>

      <Section id="advanced" title="Advanced practice">
        <Scenario
          title="12. Three cards inside an iframe"
          steps={[
            <>Fill the card form with the declined card, then with the slow card.</>,
            <>Do not use a fixed wait. Wait for the text in <T>pay-status</T> with a timeout above 5 seconds (Playwright's default <C>expect</C> timeout is exactly 5 seconds, which is too tight).</>,
            <>After success, go back to the shipping step and change the method.</>,
          ]}
          expected={<>While processing, <T>pay-btn</T> is disabled. After the total changes, <T>payment-notice</T> appears and you have to pay again.</>}
        />
        <Scenario
          title="13. Delivery date and time zones"
          steps={[
            <>Run the browser in another time zone, for example <C>timezoneId: 'America/New_York'</C>.</>,
            <>Work out "today" in <C>Asia/Jakarta</C>, then test yesterday, today, 30 days ahead and 31 days ahead.</>,
          ]}
          expected={<>Accepted dates are today up to 30 days ahead, <strong>in Jakarta time</strong>. Same day accepts only today or an empty date.</>}
        />
        <Scenario
          title="14. Double click and two tabs"
          steps={[
            <>On the last step, <C>dblclick()</C> <T>checkout-submit-btn</T>, then check <R>/orders</R>.</>,
            <>Take a new checkout to the last step, change a quantity in the cart from another tab, then click Place Order.</>,
          ]}
          expected={<>A double click creates only one order. A changed cart shows <T>checkout-error</T> "Your cart changed..." and no order is created.</>}
        />
        <Scenario
          title="15. Data through the API, check through the UI"
          steps={[
            <>Register and log in through the API, fill the cart with <C>POST /api/cart</C>, create an order with <C>POST /api/orders</C>.</>,
            <>Put the token into <C>localStorage</C> (or use Playwright's <C>storageState</C>) so that no test has to log in through the form.</>,
            <>Open <R>/orders</R>.</>,
          ]}
          expected={<>The order created through the API shows up in the table (<T>order-row</T>).</>}
        />
        <Scenario
          title="16. Demo admin: your own products"
          steps={[
            <>Log in as the demo admin, open <R>/admin/products</R>, click <T>admin-products-add-btn</T> and create a product with a unique name (<T>product-modal-name</T> and friends, save with <T>product-modal-submit</T>).</>,
            <>Find it with <T>admin-products-search</T> and edit it with <T>admin-product-edit-btn</T>.</>,
            <>Delete <strong>only the product you just created</strong> with <T>admin-product-delete-btn</T> and confirm the dialog.</>,
          ]}
          expected={<>The new product shows in the shop; after deleting it is gone from the shop, while the admin table marks it "Deleted". The edit and delete buttons of built-in products cannot be clicked.</>}
        />
        <Scenario
          title="17. Demo admin: order status"
          steps={[
            <>Place an order with your own account and note the product's stock.</>,
            <>Log in as the demo admin and, on <R>/admin/orders</R>, change that order with <T>{'admin-order-status-select-<id>'}</T> to "shipped", then "cancelled".</>,
            <>Log in as the buyer again and check <R>/orders</R>.</>,
          ]}
          expected={<>The status changes on the buyer's side too. A cancelled order puts the stock back.</>}
        />
      </Section>

      <Section id="api" title="API practice">
        <ul className={list}>
          <li>
            Documentation: <a href="/api/docs/" target="_blank" rel="noreferrer" className="font-medium text-primary underline">/api/docs/</a>. The
            first visit can take up to 40 seconds, just wait.
          </li>
          <li>
            Postman collection: <a href="/api/postman.json" className="font-medium text-primary underline">/api/postman.json</a>. Import it into
            Postman and run the login request; the token is saved for the other requests.
          </li>
          <li>
            Outside Postman: <C>POST /api/auth/login</C>, then send the header <C>Authorization: Bearer &lt;accessToken&gt;</C>. An access token
            lasts 15 minutes; renew it with <C>POST /api/auth/refresh</C>.
          </li>
          <li>A successful answer looks like <C>{'{ "data": ... }'}</C>, a failed one like <C>{'{ "error": "..." }'}</C>.</li>
        </ul>
        <Table
          head={['Try this', 'Expected']}
          rows={[
            [<><C>GET /api/products?search=coffee&amp;sort=price_asc</C> without a token</>, '200, with data and meta (page, total)'],
            [<><C>GET /api/orders</C> without a token</>, '401'],
            [<><C>GET /api/admin/stats</C> with a shopper's token</>, '403'],
            [<><C>POST /api/cart</C> with more than the stock</>, '400 "Insufficient stock"'],
            [<><C>POST /api/orders</C> with an empty cart</>, '400 "Cart is empty"'],
            [<><C>GET /api/orders/{'{id}'}</C> of another user</>, '404'],
            [<><C>POST /api/auth/register</C> with an email that exists</>, '409'],
            [<><C>POST /api/orders</C> with <C>same_day</C> and tomorrow's date</>, '400'],
            [<><C>PUT /api/profile/password</C> with a demo account</>, '403'],
            ['A broken or unexpected request body', '400, not 500'],
          ]}
        />
      </Section>

      <Section id="shop-features" title="Coupons, reviews and slow mode">
        <h3 className="font-semibold">Coupons</h3>
        <p>
          On the review step of the checkout, type a code in <T>coupon-input</T> and click <T>coupon-apply-btn</T>. The result is in{' '}
          <T>coupon-message</T>, the applied code in <T>coupon-applied</T> (remove it with <T>coupon-remove-btn</T>) and the discount in{' '}
          <T>checkout-discount</T>. The discount applies to the items only, not to shipping.
        </p>
        <Table
          head={['Code', 'Rule', 'What it practises']}
          rows={[
            [<C>WELCOME10</C>, '10% off', 'Happy path'],
            [<C>SAVE5</C>, '$5 off, minimum order $30', 'Minimum order'],
            [<C>BIG20</C>, '20% off, minimum order $100', 'Minimum order, bigger carts'],
            [<C>ONCE50</C>, '50% off, can be used once', 'Used up (it comes back after the nightly reset)'],
            [<C>EXPIRED15</C>, 'Expired', 'Error message "Coupon has expired"'],
            [<C>OFFLINE25</C>, 'Switched off', 'Error message "Coupon is not active"'],
          ]}
        />
        <p>Codes are not case sensitive. The same rules are available as an API: <C>POST /api/coupons/validate</C> and <C>couponCode</C> in <C>POST /api/orders</C>.</p>

        <h3 className="font-semibold">Reviews and ratings</h3>
        <p>
          Product pages have a <T>reviews-section</T> with a summary (<T>review-average</T>, <T>review-count</T>), a list (<T>review-item</T>), sorting (
          <T>review-sort</T>) and pages. Logged-in users get a form (<T>review-form</T>): choose the stars (<T>{'review-rating-<n>'}</T>), write the text
          and click <T>review-submit-btn</T>. Each user can review a product once and can edit or delete their own review. Product cards show the
          average, and the filter panel has <T>rating-filter</T> and a "Rating" sort. The nightly reset brings back a few starter reviews.
        </p>

        <h3 className="font-semibold">Slow and failing requests</h3>
        <p>
          Add <C>?delay=2000</C> (milliseconds, up to 5000) or <C>?fail=503</C> (any status from 400 to 599, or <C>random</C>) to the address of any page, and every API
          request is slowed or refused. The setting stays for the whole browser tab, also after a reload, until you turn it off with <T>sim-off-btn</T> in the banner (<T>sim-banner</T>) or with <C>?simulate=off</C>. The payment page and the Lab are never simulated. A link with <C>?fail=401</C> therefore logs you out and refuses the next login in that tab until you turn it off.
          The same two parameters work on API calls (also as headers <C>X-Simulate-Delay</C> and <C>X-Simulate-Fail</C>); simulated answers carry the header{' '}
          <C>X-Simulated: true</C>. Health, version and the API docs are never simulated. Use it to practise loading states, error states, retries and timeouts.
        </p>
      </Section>

      <Section id="lab" title="The Lab">
        <p>
          <R>/lab</R> holds small exercises for the tricky parts of test automation. No login is needed, nothing is sent to the server, and
          every exercise says what to automate. Each card is <T>{'lab-<exercise>'}</T> and also opens by its address, for example{' '}
          <C>/lab#progress</C>. Test ids inside a card start with the card name.
        </p>
        <Table
          head={['Group', 'Practise']}
          rows={[
            ['Interactions', 'Drag and drop, slider, date picker, hover tooltip, alert / confirm / prompt, new window'],
            ['Page structure', 'Shadow DOM, nested iframes, ids that change on every load, file upload'],
            ['Timing', 'Elements that appear late, infinite scroll, a progress bar, text that keeps changing, a moving button'],
          ]}
        />
        <p>Wait for a condition (<C>expect(...).toBeVisible()</C>), never for a fixed time: the delays are fixed, but your machine and the network are not.</p>
      </Section>

      <Section id="demo-admin" title="What the demo admin may do">
        <p>
          After logging in, the demo admin lands on <R>/admin</R> and sees the <T>demo-admin-banner</T>. Buttons for forbidden actions are there
          but cannot be clicked (except the reset button, which is not shown at all); through the API the answer is 403{' '}
          <C>Read-only for the demo admin</C>.
        </p>
        <Table
          head={['Allowed', 'Not allowed']}
          rows={[
            ['View the dashboard, products, users, orders', 'Edit or delete built-in products'],
            ['Add products', 'Edit, deactivate or delete users'],
            ['Edit and delete added products', 'Upload images'],
            ['Change order status', 'Reset the data'],
          ]}
        />
        <ul className={list}>
          <li>User emails are masked (for example <C>r***@example.com</C>), and the user search matches names only.</li>
          <li>
            Since uploading is not possible, the image of a new product may be left empty or filled with an address in{' '}
            <T>product-modal-image</T>, such as <C>/products/football.jpg</C>. Images from other websites are refused (403).
          </li>
        </ul>
      </Section>

      <Section id="limits" title="Nightly reset and request limits">
        <p>Every night at <strong>03:00 WIB</strong> (Jakarta time, UTC+7) the data goes back to its starting state.</p>
        <Table
          head={['Deleted', 'Restored']}
          rows={[
            ['Orders and carts', 'Built-in products, their stock and prices'],
            ['Accounts people registered', 'Categories'],
            ['Added products', 'The two demo accounts'],
            ['All uploaded files', ''],
          ]}
        />
        <ul className={list}>
          <li>After a reset you have to log in again, and register your own account again.</li>
          <li>Do not hard-code order ids or ids of added products in scripts. Create that data inside the test.</li>
          <li>Stock can run out and products can appear because of other people, so do not rely on exact numbers.</li>
        </ul>
        <p>Request limits are counted per IP address, per minute. Over the limit the answer is 429.</p>
        <Table
          head={['What is limited', 'Per minute']}
          rows={[
            [<>Everything under <C>/api</C></>, '600'],
            [<><C>POST /api/auth/login</C></>, '60'],
            [<><C>POST /api/auth/register</C></>, '20'],
            ['File uploads', '20'],
          ]}
        />
        <p>When tests run in parallel, log in once and reuse the session instead of logging in in every test.</p>
      </Section>

      <Section id="old-scripts" title="If old scripts fail">
        <p>Existing <C>data-testid</C> names have not been renamed, but some flows changed:</p>
        <ul className={list}>
          <li>
            The search box (<T>search-form</T>, <T>search-input</T>, <T>search-btn</T>) moved to the header and is on every shop page. Do not look
            for it inside <T>home-page</T>, and do not use it to tell that the home page is open.
          </li>
          <li>
            <T>category-filter</T> is now a group of checkboxes and <T>{'category-option-<id>'}</T> is a checkbox. Replace <C>selectOption</C>{' '}
            with <C>check()</C>.
          </li>
          <li>Checkout has steps now; <T>checkout-submit-btn</T> only appears on the last one.</li>
          <li>The delivery date follows Jakarta time, and Same day accepts only today or an empty date.</li>
          <li>Deleting goes through a confirm dialog: click <T>confirm-ok-btn</T> after the delete button.</li>
        </ul>
      </Section>
    </div>
  );
}
