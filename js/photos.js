// Duka · Product photos. A photo taken or picked on the phone is made small (about 640 px, under 100 KB) before it
// is sent, then stored at <shop_id>/<random>.jpg in the "product-photos" storage. The owner, or staff allowed to add
// and edit stock, can add, change or remove photos (the database enforces this, duka_25).
// Plain browser script: loaded in order by index.html and shares the page's global scope.
const PHOTO_BUCKET = 'product-photos';
const photoUrl = (p) => (p && p.photo ? `${SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/${p.photo}` : '');
const canPhoto = () => S.role == 'owner' || can('stock');
// Shrink a picture on the phone: longest side 640 px, JPEG, lower quality until it is under 120 KB.
async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('This file is not a picture')); i.src = url; });
    const k = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    for (const q of [0.78, 0.65, 0.5, 0.38]) { const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', q)); if (b && (b.size <= 120000 || q == 0.38)) return b; }
  } finally { URL.revokeObjectURL(url); }
}
function pickPhoto(id) {
  if (S.demo) return alert('Photos work in your own shop. Create your free shop to add them.');
  if (S.offline || !navigator.onLine) return alert('You need internet to add a photo.');
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.setAttribute('capture', 'environment');
  i.onchange = () => { if (i.files && i.files[0]) savePhoto(id, i.files[0]); }; i.click();
}
async function savePhoto(id, file) {
  const p = S.products.find((x) => x.id == id); if (!p) return;
  toast('Saving photo…');
  try {
    const blob = await shrinkPhoto(file), path = `${S.shop.id}/${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}.jpg`;
    const up = await sb.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false });
    if (up.error) throw up.error;
    const { error } = await sb.from('products').update({ photo: path }).eq('id', id);
    if (error) { await sb.storage.from(PHOTO_BUCKET).remove([path]); throw error; }
    const old = p.photo; p.photo = path; if (old) sb.storage.from(PHOTO_BUCKET).remove([old]).catch(() => {});
    saveCache(); refreshPhotoViews(id); toast('✓ Photo saved');
  } catch (e) { alert(e.message || String(e)); }
}
async function removePhoto(id) {
  const p = S.products.find((x) => x.id == id); if (!p || !p.photo || !confirm('Remove this photo?')) return;
  const { error } = await sb.from('products').update({ photo: null }).eq('id', id); if (error) return alert(error.message);
  sb.storage.from(PHOTO_BUCKET).remove([p.photo]).catch(() => {}); p.photo = null; saveCache(); refreshPhotoViews(id);
}
function refreshPhotoViews(id) { const open = document.querySelector('.modal #en'); closeEdit(); render(); if (open) editProduct(id); }
// The edit sheet's photo row.
function photoRow(p) {
  if (!canPhoto()) return p.photo ? `<img class="pphb" src="${esc(photoUrl(p))}" alt="">` : '';
  return `<div class="phrow">${p.photo ? `<img class="pphb" src="${esc(photoUrl(p))}" alt="">` : `<i class="pe">${pEmo(p)}</i>`}
  <div><button class="s" onclick="pickPhoto('${p.id}')">📷 ${p.photo ? 'Change photo' : 'Add photo'}</button>${p.photo ? ` <button class="s" onclick="removePhoto('${p.id}')">Remove</button>` : ''}</div></div>`;
}
