/**
 * ONE-TIME SEED. Writes the 12 demo cases to generation/manual-cases.xlsx (what a QA team
 * would share) and manual-cases.csv (same content, diffable). After that the spreadsheet is
 * the source of truth: edit it, or bring your own with npm run gen -- --file <path>.
 *
 * Run: npm run gen:seed            refuses if either file already exists
 *      npm run gen:seed -- --force overwrites both (your edits in them are lost)
 *
 * Quality labels and expectations are NOT here; they live in expected-generation.json
 * so they never reach the model.
 */
import fs from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';

const DIR = path.dirname(new URL(import.meta.url).pathname);
const XLSX = path.join(DIR, 'manual-cases.xlsx');
const CSV = path.join(DIR, 'manual-cases.csv');

const existing = [XLSX, CSV].filter((f) => fs.existsSync(f));
if (existing.length && !process.argv.includes('--force')) {
  console.error(
    `✖ Not overwriting ${existing.map((f) => path.relative(process.cwd(), f)).join(' and ')}.\n` +
      '  This is a one-time seed script; the spreadsheet is now the source of truth.\n' +
      '  Pass --force to overwrite it with the demo cases (your edits are lost).',
  );
  process.exit(1);
}

const COLUMNS = ['ID', 'Title', 'Preconditions', 'Steps', 'Expected result'] as const;
type Row = Record<(typeof COLUMNS)[number], string>;

const rows: Row[] = [
  {
    ID: 'TC-01',
    Title: 'Geçerli kullanıcı ile başarılı giriş',
    Preconditions: 'Kullanıcı giriş sayfasında. Kullanıcı hesabı aktif.',
    Steps: '1. Kullanıcı adı alanına geçerli kullanıcı adını gir\n2. Şifre alanına geçerli şifreyi gir\n3. "Login" butonuna tıkla',
    'Expected result':
      'Kullanıcı ürün listesi sayfasına (/inventory.html) yönlendirilir. Sayfa başlığında "Products" yazar ve listede 6 ürün görüntülenir.',
  },
  {
    ID: 'TC-02',
    Title: 'Ürünleri fiyata göre artan sıralama',
    Preconditions: 'Kullanıcı giriş yapmış ve ürün listesi sayfasında.',
    Steps: '1. Sağ üstteki sıralama menüsünü aç\n2. "Price (low to high)" seçeneğini seç',
    'Expected result':
      'Ürünler fiyata göre küçükten büyüğe sıralanır. İlk ürün "Sauce Labs Onesie" ($7.99), son ürün "Sauce Labs Fleece Jacket" ($49.99) olur. Her ürünün fiyatı bir öncekinden küçük olmaz.',
  },
  {
    ID: 'TC-03',
    Title: 'Checkout bilgi formunun doldurulması',
    Preconditions: 'Kullanıcı giriş yapmış. Sepette "Sauce Labs Backpack" ürünü var.',
    Steps:
      '1. Sepet ikonuna tıkla\n2. "Checkout" butonuna tıkla\n3. First Name: "Ayşe" gir\n4. Last Name: "Yılmaz" gir\n5. Postal Code: "34000" gir\n6. "Continue" butonuna tıkla',
    'Expected result':
      'Girilen değerler ilgili alanlarda görünür (Last Name alanında "Yılmaz"). Hata mesajı çıkmaz, kullanıcı "Checkout: Overview" sayfasına (/checkout-step-two.html) geçer ve "Sauce Labs Backpack" özet listesinde yer alır.',
  },
  {
    ID: 'TC-04',
    Title: 'Çıkış yapma ve oturum kontrolü',
    Preconditions: 'Kullanıcı giriş yapmış ve ürün listesi sayfasında.',
    Steps:
      '1. Sol üstteki menü (hamburger) ikonuna tıkla\n2. "Logout" seçeneğine tıkla\n3. Tarayıcıda doğrudan /inventory.html adresine git',
    'Expected result':
      'Adım 2 sonrası giriş sayfası açılır, "Login" butonu görünür. Adım 3 sonrası ürün listesi açılmaz; "Epic sadface: You can only access \'/inventory.html\' when you are logged in." hata mesajı görüntülenir.',
  },
  {
    ID: 'TC-05',
    Title: 'Birden fazla ürünü sepete ekleme',
    Preconditions: 'Kullanıcı giriş yapmış ve ürün listesi sayfasında. Sepet boş.',
    Steps:
      '1. "Sauce Labs Bolt T-Shirt" ürününün "Add to cart" butonuna tıkla\n2. "Sauce Labs Fleece Jacket" ürününün "Add to cart" butonuna tıkla\n3. Sepet ikonuna tıkla',
    'Expected result':
      'Adım 1 ve 2 sonrası tıklanan butonların yazısı "Remove" olur. Sepet ikonundaki rozet "2" gösterir. Sepet sayfasında "Sauce Labs Bolt T-Shirt" ve "Sauce Labs Fleece Jacket" listelenir.',
  },
  {
    ID: 'TC-06',
    Title: 'Sepete ürün ekleme',
    Preconditions: 'Login olunmuş olmalı.',
    Steps: 'Ürünler sepete eklenir, sepet kontrol edilir.',
    'Expected result': 'Sepet doğru görünür.',
  },
  {
    ID: 'TC-07',
    Title: 'Ürün detay sayfası',
    Preconditions: 'Login olunmuş olmalı.',
    Steps: 'Listeden bir ürünün adına tıklanır.',
    'Expected result': 'Ürünün detay sayfası açılır, bilgiler doğru gösterilir.',
  },
  {
    ID: 'TC-08',
    Title: 'Ürün görselleri',
    Preconditions: 'Ürün listesi açık.',
    Steps: 'Ürün listesindeki görseller kontrol edilir.',
    'Expected result': 'Görseller düzgün görünmeli.',
  },
  {
    ID: 'TC-09',
    Title: 'Sepetten ürün çıkarma',
    Preconditions: 'Sepette ürün olmalı.',
    Steps: 'Sepet sayfasına gidilir, ürün "Remove" ile kaldırılır.',
    'Expected result': 'Sepet güncellenir.',
  },
  {
    ID: 'TC-10',
    Title: 'Ürünleri isme göre Z-A sıralama',
    Preconditions: 'Kullanıcı giriş yapmış ve ürün listesi sayfasında.',
    Steps: '1. Sıralama menüsünü aç\n2. "Name (Z to A)" seçeneğini seç',
    'Expected result': '',
  },
  {
    ID: 'TC-11',
    Title: 'Checkout iptali',
    Preconditions: 'Kullanıcı giriş yapmış. Sepette en az bir ürün var.',
    Steps: '1. Sepet ikonuna tıkla\n2. "Checkout" butonuna tıkla\n3. Bilgi formunda "Cancel" butonuna tıkla',
    'Expected result': '',
  },
  {
    ID: 'TC-12',
    Title: 'Menüden "About" sayfasına gitme',
    Preconditions: 'Kullanıcı giriş yapmış ve ürün listesi sayfasında.',
    Steps: '1. Sol üstteki menü ikonuna tıkla\n2. "About" seçeneğine tıkla',
    'Expected result': '',
  },
];

const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
fs.writeFileSync(CSV, [COLUMNS.join(','), ...rows.map((r) => COLUMNS.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n');

const wb = new ExcelJS.Workbook();
wb.creator = 'QA';
const ws = wb.addWorksheet('Test Cases');
ws.columns = [
  { header: 'ID', key: 'ID', width: 8 },
  { header: 'Title', key: 'Title', width: 38 },
  { header: 'Preconditions', key: 'Preconditions', width: 40 },
  { header: 'Steps', key: 'Steps', width: 60 },
  { header: 'Expected result', key: 'Expected result', width: 70 },
];
rows.forEach((r) => ws.addRow(r));
ws.getRow(1).font = { bold: true };
ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9E1F2' } };
ws.views = [{ state: 'frozen', ySplit: 1 }];
ws.eachRow((row, i) => {
  if (i > 1) row.eachCell({ includeEmpty: true }, (c) => (c.alignment = { wrapText: true, vertical: 'top' }));
});
await wb.xlsx.writeFile(XLSX);
console.log(`${rows.length} cases → generation/manual-cases.xlsx + manual-cases.csv`);
