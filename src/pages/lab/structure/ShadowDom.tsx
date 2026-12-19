const TAG = 'lab-greeter';
const INNER_TAG = 'lab-remember';

// Styles are repeated per root because shadow roots do not inherit the page's Tailwind classes
const STYLE = `
  :host { display: block; }
  .row { display: flex; gap: .5rem; flex-wrap: wrap; align-items: center; }
  input[type=text] { flex: 1 1 8rem; min-width: 0; border: 1px solid #cbd5e1; border-radius: .75rem; padding: .5rem .75rem; font: inherit; }
  button { border: 0; border-radius: .75rem; padding: .5rem 1rem; font: inherit; font-weight: 600; background: #4f46e5; color: #fff; cursor: pointer; }
  p { margin: .5rem 0 0; font-weight: 600; }
  label { display: inline-flex; align-items: center; gap: .5rem; margin-top: .5rem; }
`;

function define() {
  // The guard matters: define() throws if the tag exists, and StrictMode/HMR run this module code again
  if (customElements.get(INNER_TAG) || customElements.get(TAG)) return;

  customElements.define(INNER_TAG, class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>${STYLE}</style>
        <label><input type="checkbox" data-testid="lab-shadow-dom-checkbox" /> Remember me</label>`;
    }
  });

  customElements.define(TAG, class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>${STYLE}</style>
        <div class="row">
          <input type="text" aria-label="Your name" placeholder="Your name" data-testid="lab-shadow-dom-input" />
          <button type="button" data-testid="lab-shadow-dom-button">Greet</button>
        </div>
        <p role="status" data-testid="lab-shadow-dom-result"></p>
        <${INNER_TAG} data-testid="lab-shadow-dom-nested"></${INNER_TAG}>`;
      const input = root.querySelector('input')!;
      const result = root.querySelector('p')!;
      root.querySelector('button')!.addEventListener('click', () => {
        result.textContent = `Hello, ${input.value}`;
      });
    }
  });
}

define();

export function ShadowDom() {
  const Host = TAG as unknown as 'div';
  return <Host data-testid="lab-shadow-dom-host" />;
}
