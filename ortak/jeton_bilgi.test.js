// node --test ortak/jeton_bilgi.test.js : 5. sınıf oyunlarının jetonu kumbaraya doğru adla ve miktarla giriyor mu?
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const KOD = fs.readFileSync(path.join(__dirname, 'jeton_bilgi.js'), 'utf8'), JETON = fs.readFileSync(path.join(__dirname, '../oyunlar/matematik_dunyasi/jeton.js'), 'utf8');
const LISTE = 'Işık DENEME\nİpek Su ÖRNEK';

function kur(firebaseVar = true){
  const yazilan = [], dinle = {}, el = {style: {}, setAttribute(){}, remove(){}};
  class Reference {
    constructor(yol){ this.key = yol; this.parent = {key: null}; }
    once(){ return Promise.resolve({val: () => this.key === 'students_grade_5' ? LISTE : null}); }
    push(v){ yazilan.push([this.key, v]); return Object.assign(Promise.resolve(), {key: 'k'}); }
    transaction(){}
    toString(){ return 'https://db.test/' + this.key; }
  }
  const database = () => ({ref: y => new Reference(y)}); database.Reference = Reference;
  const firebase = firebaseVar ? {database, apps: [1]} : undefined, window = {firebase};
  const document = {currentScript: {src: 'https://x.test/ortak/jeton_bilgi.js', dataset: {sinif: '5'}}, getElementById: () => el, body: {appendChild(){}}};
  new Function('window', 'firebase', 'document', 'fetch', 'addEventListener', 'setTimeout', KOD)(window, firebase, document, async (u, s) => s ? yazilan.push([u, s]) : {text: async () => JETON}, (ad, fn) => { dinle[ad] = fn; }, () => {});
  return {window, yazilan, el, dinle};
}

test('puanın onda biri, öğrencinin 5. sınıf listesindeki yazımıyla kumbaraya girer', async () => {
  const {window, yazilan, el} = kur();
  await window.jetonYatir('  ışık  deneme ', 2000, 'geombala');
  await window.jetonYatir('İPEK SU ÖRNEK', 17129, 'arena', 100);
  assert.deepEqual(yazilan.map(([d, {ts, ...r}]) => [d, r]), [
    ['scores_4islem1kelime_kumbara', {name: 'Işık DENEME', islem: 'yatir', miktar: 200, oyun: 'geombala'}],
    ['scores_4islem1kelime_kumbara', {name: 'İpek Su ÖRNEK', islem: 'yatir', miktar: 171, oyun: 'arena'}]]);
  assert.match(el.innerHTML, /\+171 jeton/); assert.match(el.innerHTML, /4 İşlem 1 Kelime/);
});
test('sıfır, eksi ve bozuk puana, listede olmayan ada jeton yazılmaz', async () => {
  const {window, yazilan} = kur();
  for (const p of [0, -100, 4, NaN, undefined]) await window.jetonYatir('Işık DENEME', p, 'geombala');
  await window.jetonYatir('Başka BİRİ', 2000, 'geombala'); await window.jetonYatir('', 2000, 'geombala');
  assert.equal(yazilan.length, 0);
});
test('sayfa kapanırken biten oyunun jetonu keepalive isteğiyle gider', async () => {
  const {window, yazilan, dinle} = kur(); dinle.pagehide();
  await window.jetonYatir('Işık DENEME', 1000, 'zeka');
  const [[u, s]] = yazilan; assert.equal(yazilan.length, 1); assert.equal(u, 'https://db.test/scores_4islem1kelime_kumbara.json');
  assert.ok(s.keepalive); assert.equal(JSON.parse(s.body).miktar, 100);
});
test('Firebase yüklenmezse oyun sonu bozulmaz', async () => { await kur(false).window.jetonYatir('Işık DENEME', 2000, 'geombala'); });
test('puan kaydeden her eski 5. sınıf oyunu betiği yükler ve jetonYatir çağırır', () => {
  for (const f of ['5_okula_merhaba', 'geombala', 'geometri_kutuplar', 'cumhuriyet_ekspresi', 'yazili_arenasi', 'galaksi_kuryesi', 'zeka_arenasi']) {
    const s = fs.readFileSync(path.join(__dirname, `../oyunlar/${f}/${f}.html`), 'utf8');
    assert.equal(s.split('jeton_bilgi.js"').length, 2, f); assert.ok(s.includes('jetonYatir('), f);
  }
});
