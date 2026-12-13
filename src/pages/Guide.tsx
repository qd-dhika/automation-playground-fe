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
      <p className="mt-2"><strong>Hasil yang diharapkan:</strong> {expected}</p>
    </div>
  );
}

const list = 'list-disc space-y-1.5 pl-5';

const CONTENTS = [
  ['tentang', 'Apa ini'],
  ['akun', 'Akun demo'],
  ['kartu', 'Kartu uji'],
  ['dasar', 'Latihan dasar'],
  ['menengah', 'Latihan menengah'],
  ['lanjutan', 'Latihan lanjutan'],
  ['api', 'API'],
  ['admin-demo', 'Admin demo'],
  ['batasan', 'Reset & batas request'],
  ['skrip', 'Kalau skrip lama gagal'],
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
    <div data-testid="panduan-page" lang="id" className="mx-auto max-w-4xl space-y-4 text-sm leading-6">
      <div>
        <h1 className="page-title">Panduan Latihan</h1>
        <p className="mt-1 text-muted">Buat QA yang mau latihan automation testing, baik lewat UI maupun API.</p>
      </div>

      <nav aria-label="Daftar isi" className="card flex flex-wrap gap-x-4 gap-y-1 p-4">
        {CONTENTS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="font-medium text-primary hover:underline">{label}</a>
        ))}
      </nav>

      <Section id="tentang" title="Apa ini">
        <p>
          ShopPlayground itu toko pura-pura untuk latihan testing. Tidak ada barang yang dikirim, tidak ada uang yang berpindah, dan tidak ada email
          yang dikirim. Silakan diacak-acak. Jangan pakai data pribadi asli, apalagi nomor kartu asli.
        </p>
        <Table
          head={['Halaman', 'Isinya', 'Perlu login?']}
          rows={[
            [<R>/</R>, 'Daftar barang, pencarian, filter, urutan', 'Tidak'],
            [<R>/products/:id</R>, 'Detail barang dan tambah ke keranjang', 'Tidak (menambah: ya)'],
            [<R>/register</R>, 'Daftar akun', 'Tidak'],
            [<R>/login</R>, 'Masuk', 'Tidak'],
            [<R>/cart</R>, 'Keranjang', 'Ya'],
            [<R>/checkout</R>, 'Checkout bertahap', 'Ya'],
            [<R>/orders</R>, 'Daftar order', 'Ya'],
            [<R>/orders/:id</R>, 'Detail order dan unduh invoice', 'Ya'],
            [<R>/profile</R>, 'Nama, email, password, foto', 'Ya'],
            [<R>/terms</R>, 'Syarat & ketentuan', 'Tidak'],
            [<R>/admin</R>, 'Dashboard admin, barang, user, order', 'Akun admin'],
          ]}
        />
        <p>
          Elemen penting punya atribut <C>data-testid</C>, jadi di Playwright cukup <C>page.getByTestId('login-submit-btn')</C>. Yang sering dipakai di
          banyak halaman: <T>loading</T> (masih memuat), <T>error-message</T> (gagal memuat), <T>empty-state</T> (data kosong), <T>toast</T>{' '}
          (notifikasi yang hilang sendiri setelah sekitar 4 detik), dan <T>confirm-dialog</T> (konfirmasi sebelum menghapus, dengan{' '}
          <T>confirm-ok-btn</T> dan <T>confirm-cancel-btn</T>).
        </p>
      </Section>

      <Section id="akun" title="Akun demo">
        <Table
          head={['Akun', 'Email', 'Password']}
          rows={[
            ['User biasa', <C>user@example.com</C>, <C>User123!</C>],
            ['Admin demo', <C>demo-admin@example.com</C>, <C>Demo123!</C>],
          ]}
        />
        <ul className={list}>
          <li>
            Dua akun ini <strong>dipakai bareng-bareng</strong>. Isi keranjang, daftar order, dan namanya bisa berubah gara-gara orang lain yang lagi
            latihan di waktu yang sama.
          </li>
          <li>Password dan email akun demo tidak bisa diubah (server menjawab 403). Di halaman profil ada keterangannya (<T>demo-account-notice</T>).</li>
          <li>
            Biar tes stabil, <strong>daftar akun sendiri</strong> di <R>/register</R>: nama, email karangan, password minimal 8 karakter. Setelah
            daftar kamu diarahkan ke halaman login.
          </li>
        </ul>
      </Section>

      <Section id="kartu" title="Kartu uji (pembayaran palsu)">
        <p>
          Di langkah pembayaran pilih <strong>Card</strong> (<T>payment-method-card</T>). Form kartunya ada di dalam <strong>iframe</strong>{' '}
          (<T>payment-frame</T>), jadi di Playwright pakai <C>page.frameLocator('[data-testid="payment-frame"]')</C>.
        </p>
        <Table
          head={['Nomor kartu', 'Hasil']}
          rows={[
            [<C>4111 1111 1111 1111</C>, 'Sukses: "Payment successful"'],
            [<C>4000 0000 0000 0002</C>, 'Ditolak: "Payment declined"'],
            [<C>4000 0000 0000 0044</C>, '"Processing payment..." dulu, sukses setelah 5 detik'],
          ]}
        />
        <p>
          Expiry format <C>MM/YY</C> dan belum lewat (misalnya <C>12/39</C>), CVC 3 angka. Nomor di luar tabel ditolak. Isian di dalam iframe:{' '}
          <T>pay-card-number</T>, <T>pay-expiry</T>, <T>pay-cvc</T>, <T>pay-btn</T>, dan hasilnya di <T>pay-status</T>.
        </p>
      </Section>

      <Section id="dasar" title="Latihan dasar">
        <Scenario
          title="1. Login berhasil dan gagal"
          steps={[
            <>Buka <R>/login</R>, isi <T>login-email-input</T> dan <T>login-password-input</T> dengan akun user, klik <T>login-submit-btn</T>.</>,
            <>Logout lewat <T>navbar-logout-btn</T>, lalu login lagi dengan password yang salah.</>,
            <>Coba kirim form dengan email kosong.</>,
          ]}
          expected={<>Login benar pindah ke halaman depan dan <T>navbar-profile</T> muncul. Password salah menampilkan <T>login-error-message</T> "Invalid credentials". Email kosong menampilkan "Email is required".</>}
        />
        <Scenario
          title="2. Validasi form daftar"
          steps={[
            <>Buka <R>/register</R>, klik <T>register-submit-btn</T> tanpa mengisi apa pun.</>,
            <>Isi email tanpa "@" dan password kurang dari 8 karakter.</>,
            <>Daftar pakai <C>user@example.com</C>.</>,
          ]}
          expected={<>Muncul <T>register-name-error</T>, <T>register-email-error</T>, <T>register-password-error</T>. Email yang sudah terpakai menampilkan <T>register-error-message</T> "Email already in use".</>}
        />
        <Scenario
          title="3. Cari barang"
          steps={[
            <>Isi <T>search-input</T> dengan "coffee", klik <T>search-btn</T>.</>,
            <>Cari kata yang tidak ada, misalnya "zzzz".</>,
          ]}
          expected={<>Muncul kartu barang (<T>product-card</T>) "Coffee Maker". Kata yang tidak ada menampilkan <T>empty-state</T> "No products found.".</>}
        />
        <Scenario
          title="4. Tambah ke keranjang"
          steps={[
            <>Tanpa login, buka satu barang lewat <T>product-card-link</T> lalu klik <T>add-to-cart-btn</T>.</>,
            <>Login, buka barang yang sama, isi <T>quantity-input</T> dengan 2, klik lagi.</>,
          ]}
          expected={<>Tanpa login diarahkan ke <R>/login</R>. Setelah login muncul <T>add-to-cart-message</T> dan <T>toast</T> "Added to cart", lalu angka di <T>navbar-cart</T> bertambah.</>}
        />
      </Section>

      <Section id="menengah" title="Latihan menengah">
        <Scenario
          title="5. Kombinasi filter dan urutan"
          steps={[
            <>Di <R>/</R>, centang dua kategori di <T>category-filter</T> (checkbox <T>{'category-option-<id>'}</T>).</>,
            <>Isi <T>price-min</T> 20 dan <T>price-max</T> 40, klik <T>price-apply</T>, lalu centang <T>in-stock-only</T>.</>,
            <>Pilih "Price: Low to High" di <T>sort-select</T>.</>,
            <>Muat ulang halaman, lalu klik <T>filters-reset</T>.</>,
          ]}
          expected={<>Semua harga di rentang itu dan urut naik. Filter tersimpan di alamat (URL), jadi tetap ada setelah dimuat ulang. Reset filter menghapus kategori, harga, dan stok, sedangkan kata pencarian dan urutan tetap.</>}
        />
        <Scenario
          title="6. Menu kategori dan halaman"
          steps={[
            <>Arahkan mouse ke (atau klik) <T>category-menu-btn</T>, pilih satu kategori di <T>category-menu</T>.</>,
            <>Kembali ke <R>/</R>, pindah halaman dengan <T>pagination-next</T>.</>,
          ]}
          expected={<>Menu membawa ke daftar barang kategori itu. Daftar depan menampilkan 8 barang per halaman dan <T>page-info</T> ikut berubah.</>}
        />
        <Scenario
          title="7. Ubah jumlah dan hapus dari keranjang"
          steps={[
            <>Di <R>/cart</R>, klik <T>cart-quantity-increase</T> dan <T>cart-quantity-decrease</T>, cocokkan <T>cart-total</T>.</>,
            <>Klik <T>cart-item-remove</T>, pilih batal dulu, lalu ulangi dan setujui.</>,
          ]}
          expected={<>Total ikut berubah, tombol kurang mati saat jumlah 1. Batal tidak menghapus apa pun. Setuju menghapus barang dan memunculkan toast "Removed from cart".</>}
        />
        <Scenario
          title="8. Checkout sampai selesai"
          steps={[
            <>Di <R>/cart</R> klik <T>cart-checkout-btn</T>. Langkah 1 (<T>checkout-step-address</T>): isi <T>checkout-address-input</T>, klik <T>checkout-next-btn</T>.</>,
            <>Langkah 2 (<T>checkout-step-shipping</T>): pilih <T>shipping-option-express</T>, isi <T>delivery-date-input</T> kalau mau.</>,
            <>Langkah 3 (<T>checkout-step-payment</T>): pilih <T>payment-method-cod</T>.</>,
            <>Langkah 4 (<T>checkout-step-review</T>): cek ringkasan, centang <T>terms-checkbox</T>, klik <T>checkout-submit-btn</T>.</>,
          ]}
          expected={<>Ongkir Regular gratis, Express $5.00, Same day $12.00, dan <T>checkout-total</T> ikut berubah. Order jadi, kamu pindah ke halaman detailnya, dan keranjang kosong.</>}
        />
        <Scenario
          title="9. Validasi checkout"
          steps={[
            <>Isi alamat kurang dari 5 karakter.</>,
            <>Pilih Same day lalu isi tanggal besok.</>,
            <>Pilih Card lalu lanjut tanpa membayar.</>,
            <>Klik Place Order tanpa mencentang syarat.</>,
          ]}
          expected={<>Tiap kali kamu tertahan di langkah itu dan muncul <T>checkout-address-error</T>, <T>delivery-date-error</T>, <T>payment-error</T>, <T>terms-error</T>.</>}
        />
        <Scenario
          title="10. Daftar order dan invoice"
          steps={[
            <>Di <R>/orders</R>, coba <T>order-status-filter</T> dan <T>order-sort</T>.</>,
            <>Buka satu order lewat <T>order-view-btn</T>, klik <T>order-invoice-btn</T>.</>,
          ]}
          expected={<>Tabel sesuai filter dan urutan (kalau kosong: <T>orders-empty</T>). Terunduh file PDF bernama <C>invoice-xxxxxxxx.pdf</C>; di Playwright tangkap dengan <C>page.waitForEvent('download')</C>.</>}
        />
        <Scenario
          title="11. Tab baru dan unggah file"
          steps={[
            <>Di <R>/register</R> klik <T>terms-link</T>.</>,
            <>Pakai akun buatanmu sendiri, di <R>/profile</R> unggah foto lewat <T>avatar-input</T>, lalu coba file teks atau gambar di atas 2 MB.</>,
          ]}
          expected={<>Syarat terbuka di tab baru (tangkap dengan <C>context.waitForEvent('page')</C>). JPG, PNG, atau WebP sampai 2 MB jadi foto di <T>profile-avatar</T>; selain itu muncul <T>avatar-error</T>.</>}
        />
      </Section>

      <Section id="lanjutan" title="Latihan lanjutan">
        <Scenario
          title="12. Tiga kartu di dalam iframe"
          steps={[
            <>Isi form kartu dengan kartu ditolak, lalu kartu lambat.</>,
            <>Jangan pakai jeda tetap. Tunggu teks di <T>pay-status</T> dengan timeout di atas 5 detik (default <C>expect</C> Playwright pas 5 detik, terlalu mepet).</>,
            <>Setelah sukses, kembali ke langkah pengiriman dan ganti metodenya.</>,
          ]}
          expected={<>Selama diproses <T>pay-btn</T> mati. Setelah total berubah muncul <T>payment-notice</T> dan kamu harus bayar lagi.</>}
        />
        <Scenario
          title="13. Tanggal kirim dan zona waktu"
          steps={[
            <>Jalankan browser dengan zona waktu lain, misalnya <C>timezoneId: 'America/New_York'</C>.</>,
            <>Hitung "hari ini" menurut <C>Asia/Jakarta</C>, lalu uji kemarin, hari ini, 30 hari lagi, dan 31 hari lagi.</>,
          ]}
          expected={<>Tanggal yang diterima: hari ini sampai 30 hari ke depan <strong>menurut waktu Jakarta</strong>. Same day hanya menerima hari ini atau dikosongkan.</>}
        />
        <Scenario
          title="14. Klik dobel dan dua tab"
          steps={[
            <>Di langkah terakhir, <C>dblclick()</C> pada <T>checkout-submit-btn</T>, lalu cek <R>/orders</R>.</>,
            <>Buat checkout baru sampai langkah terakhir, ubah jumlah di keranjang lewat tab lain, lalu klik Place Order.</>,
          ]}
          expected={<>Klik dobel hanya membuat satu order. Keranjang yang berubah menampilkan <T>checkout-error</T> "Your cart changed..." dan order tidak dibuat.</>}
        />
        <Scenario
          title="15. Data lewat API, cek lewat UI"
          steps={[
            <>Daftar dan login lewat API, isi keranjang dengan <C>POST /api/cart</C>, buat order dengan <C>POST /api/orders</C>.</>,
            <>Simpan token di <C>localStorage</C> (atau pakai <C>storageState</C> Playwright) supaya tidak perlu login lewat form di tiap tes.</>,
            <>Buka <R>/orders</R>.</>,
          ]}
          expected={<>Order yang dibuat lewat API muncul di tabel (<T>order-row</T>).</>}
        />
        <Scenario
          title="16. Admin demo: barang milik sendiri"
          steps={[
            <>Login sebagai admin demo, buka <R>/admin/products</R>, klik <T>admin-products-add-btn</T> dan buat barang baru dengan nama unik (<T>product-modal-name</T> dan kawan-kawan, simpan dengan <T>product-modal-submit</T>).</>,
            <>Cari barang itu lewat <T>admin-products-search</T>, ubah dengan <T>admin-product-edit-btn</T>.</>,
            <>Hapus <strong>hanya barang yang tadi kamu buat</strong> dengan <T>admin-product-delete-btn</T>, lalu setujui dialognya.</>,
          ]}
          expected={<>Barang baru tampil di toko; setelah dihapus hilang dari toko, sementara di tabel admin statusnya "Deleted". Tombol ubah dan hapus pada barang bawaan tidak bisa diklik.</>}
        />
        <Scenario
          title="17. Admin demo: status order"
          steps={[
            <>Buat order dengan akunmu sendiri, catat stok barangnya.</>,
            <>Login sebagai admin demo, di <R>/admin/orders</R> ubah status order itu lewat <T>{'admin-order-status-select-<id>'}</T> jadi "shipped", lalu "cancelled".</>,
            <>Login lagi sebagai pembeli dan cek <R>/orders</R>.</>,
          ]}
          expected={<>Status di sisi pembeli ikut berubah. Order yang dibatalkan mengembalikan stok barang.</>}
        />
      </Section>

      <Section id="api" title="Latihan API">
        <ul className={list}>
          <li>
            Dokumentasi: <a href="/api/docs/" target="_blank" rel="noreferrer" className="font-medium text-primary underline">/api/docs/</a>. Pertama kali
            dibuka bisa sampai 40 detik, tunggu saja.
          </li>
          <li>
            Koleksi Postman: <a href="/api/postman.json" className="font-medium text-primary underline">/api/postman.json</a>. Import ke Postman, jalankan
            request login, token tersimpan otomatis untuk request lain.
          </li>
          <li>
            Di luar Postman: <C>POST /api/auth/login</C>, lalu kirim header <C>Authorization: Bearer &lt;accessToken&gt;</C>. Token akses berlaku 15
            menit, perpanjang dengan <C>POST /api/auth/refresh</C>.
          </li>
          <li>Jawaban sukses berbentuk <C>{'{ "data": ... }'}</C>, gagal berbentuk <C>{'{ "error": "..." }'}</C>.</li>
        </ul>
        <Table
          head={['Coba ini', 'Harusnya']}
          rows={[
            [<><C>GET /api/products?search=coffee&amp;sort=price_asc</C> tanpa token</>, '200, ada data dan meta (halaman, total)'],
            [<><C>GET /api/orders</C> tanpa token</>, '401'],
            [<><C>GET /api/admin/stats</C> dengan token user biasa</>, '403'],
            [<><C>POST /api/cart</C> dengan jumlah melebihi stok</>, '400 "Insufficient stock"'],
            [<><C>POST /api/orders</C> saat keranjang kosong</>, '400 "Cart is empty"'],
            [<><C>GET /api/orders/{'{id}'}</C> milik user lain</>, '404'],
            [<><C>POST /api/auth/register</C> dengan email yang sudah ada</>, '409'],
            [<><C>POST /api/orders</C> dengan <C>same_day</C> dan tanggal besok</>, '400'],
            [<><C>PUT /api/profile/password</C> pakai akun demo</>, '403'],
            ['Body request yang rusak atau tidak sesuai', '400, bukan 500'],
          ]}
        />
      </Section>

      <Section id="admin-demo" title="Batasan admin demo">
        <p>
          Setelah login, admin demo langsung masuk ke <R>/admin</R> dan melihat penanda <T>demo-admin-banner</T>. Tombol aksi yang dilarang tetap ada
          tapi tidak bisa diklik (kecuali tombol reset, yang tidak ditampilkan sama sekali); lewat API dijawab 403 <C>Read-only for the demo admin</C>.
        </p>
        <Table
          head={['Boleh', 'Tidak boleh']}
          rows={[
            ['Melihat dashboard, barang, user, order', 'Mengubah atau menghapus barang bawaan'],
            ['Menambah barang', 'Mengubah, menonaktifkan, atau menghapus user'],
            ['Mengubah dan menghapus barang tambahan', 'Mengunggah gambar'],
            ['Mengubah status order', 'Mereset data'],
          ]}
        />
        <ul className={list}>
          <li>Email user tampil tersamar (misalnya <C>r***@example.com</C>), dan pencarian user hanya mencocokkan nama.</li>
          <li>
            Karena tidak bisa unggah, gambar barang baru boleh dikosongkan atau diisi alamat di <T>product-modal-image</T>, misalnya{' '}
            <C>/products/football.jpg</C>. Gambar dari website lain ditolak (403).
          </li>
        </ul>
      </Section>

      <Section id="batasan" title="Reset malam dan batas request">
        <p>Tiap malam <strong>pukul 03.00 WIB</strong> data dikembalikan ke awal.</p>
        <Table
          head={['Dihapus', 'Dikembalikan ke awal']}
          rows={[
            ['Order dan keranjang', 'Barang bawaan, stok, dan harganya'],
            ['Akun yang didaftarkan orang', 'Kategori'],
            ['Barang tambahan', 'Dua akun demo'],
            ['Semua file unggahan', ''],
          ]}
        />
        <ul className={list}>
          <li>Setelah reset kamu harus login lagi, dan akun buatanmu harus didaftarkan ulang.</li>
          <li>Jangan menulis id order atau id barang tambahan di skrip. Buat datanya di dalam tes itu sendiri.</li>
          <li>Stok bisa habis atau barang bisa bertambah karena orang lain, jadi jangan mengandalkan angka yang persis.</li>
        </ul>
        <p>Batas request dihitung per alamat IP, per menit. Kalau kelewat, jawabannya 429.</p>
        <Table
          head={['Yang dibatasi', 'Batas per menit']}
          rows={[
            [<>Semua <C>/api</C></>, '600'],
            [<><C>POST /api/auth/login</C></>, '60'],
            [<><C>POST /api/auth/register</C></>, '20'],
            ['Unggah file', '20'],
          ]}
        />
        <p>Kalau tes jalan paralel, login sekali lalu pakai ulang sesinya, jangan login di setiap tes.</p>
      </Section>

      <Section id="skrip" title="Kalau skrip lama gagal">
        <p>Nama <C>data-testid</C> yang sudah ada tidak diganti, tapi beberapa alur berubah:</p>
        <ul className={list}>
          <li>
            Kolom cari (<T>search-form</T>, <T>search-input</T>, <T>search-btn</T>) pindah ke header dan ada di semua halaman toko. Jangan mencarinya di
            dalam <T>home-page</T>, dan jangan jadikan penanda halaman depan sudah terbuka.
          </li>
          <li>
            <T>category-filter</T> sekarang grup checkbox dan <T>{'category-option-<id>'}</T> adalah checkbox. <C>selectOption</C> diganti{' '}
            <C>check()</C>.
          </li>
          <li>Checkout jadi bertahap, <T>checkout-submit-btn</T> baru muncul di langkah terakhir.</li>
          <li>Tanggal kirim dihitung menurut waktu Jakarta, dan Same day hanya menerima hari ini atau dikosongkan.</li>
          <li>Menghapus sekarang lewat dialog konfirmasi: klik <T>confirm-ok-btn</T> setelah tombol hapus.</li>
        </ul>
      </Section>
    </div>
  );
}
