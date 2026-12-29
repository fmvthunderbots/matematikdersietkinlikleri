// node --test ortak/  — bahçe sohbeti: yalnız listedeki kelimeler söylenir, kayıt iki yönde aynı cümleyi verir, öneriler ve ekler doğru.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = vm.createContext({}); vm.runInContext(fs.readFileSync(path.join(__dirname, 'bahce_sohbet.js'), 'utf8'), ctx);
const {SOHBET_LISTE, SOHBET_BAS, SOHBET, SOHBET_KOD, sohbetYaz, sohbetUygun, sohbetKod, sohbetCoz, sohbetOner, sohbetEk, SOHBET_SONRA} = vm.runInContext('({SOHBET_LISTE, SOHBET_BAS, SOHBET, SOHBET_KOD, sohbetYaz, sohbetUygun, sohbetKod, sohbetCoz, sohbetOner, sohbetEk, SOHBET_SONRA})', ctx);
const kod = s => s.split('|').map(k => { assert.ok(SOHBET_KOD.has(k), 'listede yok: ' + k); return SOHBET_KOD.get(k); });
const oneri = (s, h, n) => [...sohbetOner(s ? kod(s) : [], h, n).l].map(k => SOHBET.get(k).k);

test('liste: tekrar yok, grup 100ü aşmaz, bütün öneriler listede', () => {
  assert.strictEqual(SOHBET.size, SOHBET_KOD.size, [...SOHBET.values()].map(w => w.k).filter((k, i, a) => a.indexOf(k) !== i).join(', '));
  assert.ok(SOHBET.size > 600);
  SOHBET_LISTE.forEach(([g, l, sonra]) => { assert.ok(l.split('|').length <= 100, g); kod(sonra); });
  kod(SOHBET_BAS.join('|')); Object.entries(SOHBET_SONRA).forEach(([k, l]) => { kod(k); kod(l); });
  SOHBET.forEach(w => assert.match(w.k, /^[A-ZÇĞİÖŞÜa-zçğıöşüâ’ ]+$/, w.k));
});
test('kırıcı, dışlayan ya da kişisel bilgi soran kelime listede yok', () => {
  const YASAK = 'aptal salak gerizekalı mal inek öküz ayı eşek köpek domuz maymun it top am sik göt bok çirkin şişman kötü pis yavaş deli manyak kız erkek küçük kocaman değil yok hiç git sus defol nefret vur döv öl öldür yalnız sensiz istemiyorum sevmiyorum sevgili aşk öp telefon numara numaran adres adresin ev evin evine şifre şifren gizli sır instagram tiktok whatsapp yaş yaşında soyadın noel yılbaşı'.split(' ');
  const tek = new Set([...SOHBET.values()].filter(w => !/^(sorun yok|önemli değil)$/.test(w.k)).flatMap(w => w.k.toLocaleLowerCase('tr').split(' ')));
  assert.deepStrictEqual(YASAK.filter(k => tek.has(k)), []);
});
test('cümle: büyük harf, virgül ve son işaret kendiliğinden', () => {
  const y = s => sohbetYaz(kod(s));
  assert.strictEqual(y('bugün|kar|çok|güzel|hadi|dışarı|koşalım'), 'Bugün kar çok güzel, hadi dışarı koşalım!');
  assert.strictEqual(y('merhaba|nasılsın'), 'Merhaba, nasılsın?');
  assert.strictEqual(y('evet|ama|yorgunum'), 'Evet, ama yorgunum.');
  assert.strictEqual(y('olur|mu'), 'Olur mu?');
  assert.strictEqual(y('ne|güzel'), 'Ne güzel!');
  assert.strictEqual(y('iki|jeton|aldım'), 'İki jeton aldım.');
  assert.strictEqual(y('ben|de|geliyorum'), 'Ben de geliyorum.');
  assert.strictEqual(sohbetYaz(kod('ben'), false), 'Ben');
});
test('kral, kraliçe, dost, kanka, gençler, Kore kalbi: yazınca çıkar, seslenince virgül gelir', () => {
  [['kral', 'kral'], ['kralic', 'kraliçe'], ['dost', 'dost'], ['kank', 'kanka'], ['gencl', 'gençler'], ['kore', 'Kore kalbi'], ['kalbi', 'Kore kalbi']].forEach(([h, k]) => assert.strictEqual(oneri('', h)[0], k));
  const y = s => sohbetYaz(kod(s));
  assert.strictEqual(y('kanka|naber'), 'Kanka, naber?');
  assert.strictEqual(y('gençler|kantine|gidelim|mi'), 'Gençler, kantine gidelim mi?');
  assert.strictEqual(y('gençler|de|geliyor'), 'Gençler de geliyor.');
  assert.strictEqual(y('hadi|Kore kalbi|yapalım'), 'Hadi Kore kalbi yapalım!');
});
test('ünlü uyumu', () => {
  [['oynayalım', 'mı', 'mı'], ['gidelim', 'mı', 'mi'], ['oynuyor', 'mısın', 'musun'], ['ister', 'mısın', 'misin'], ['görür', 'mü', 'mü'], ['ben', 'da', 'de'], ['o', 'de', 'da']].forEach(([k, e, b]) => assert.strictEqual(sohbetEk(e, k), b, k));
  assert.ok(oneri('gidelim', '').includes('mi')); assert.deepStrictEqual(oneri('oynuyor', 'mus', 2), ['musun', 'musunuz']); assert.ok(!oneri('', 'm').some(k => /^m[ıiuü]$/.test(k)));
});
test('kayıt gidip gelince aynı cümle; bozuk, yabancı ve yasak kayıt boş', () => {
  const l = kod('hadi|kantine|gidelim|mi'); assert.strictEqual(sohbetCoz(sohbetKod(l)), 'Hadi kantine gidelim mi?');
  [null, 5, '', 'merhaba', '9999', '0,9999', '0,', ',0', '0 1', '<b>', '0,0', sohbetKod(kod('seni|çok|seviyorum')), Array(11).fill(0).map((_, i) => i).join(',')].forEach(k => assert.strictEqual(sohbetCoz(k), '', String(k)));
  assert.ok(sohbetUygun(kod('futbol|oynamayı|çok|seviyorum')) && sohbetUygun(kod('seni|bekliyorum')));
});
test('öneri: harfle başlayan çıkar, Türkçe harfsiz ve yanlış yazan da bulur', () => {
  assert.ok(oneri('', 'bug').includes('bugün')); assert.strictEqual(oneri('', 'guzel')[0], 'güzel'); assert.strictEqual(oneri('', 'kar')[0], 'kar'); assert.ok(oneri('', 'adam').includes('kardan adam'));
  assert.strictEqual(sohbetOner([], 'geliyom').tam, false); assert.ok(oneri('', 'geliyom').includes('geliyorum'));
  assert.strictEqual(sohbetOner([], 'bug').tam, true); assert.strictEqual(oneri('', '')[0], 'merhaba');
  for (const h of 'abcçdefgğhıijklmnoöprsştuüvyzqwx') sohbetOner([], h).l.forEach(k => assert.ok(SOHBET.has(k)));
});
test('her kelimeden sonra en az 4 öneri çıkar ve hepsi söylenebilir', () => {
  SOHBET.forEach((w, k) => { if (w.g === 'ek' || /^ihtiyacı/.test(w.k)) return; const o = sohbetOner([k]); assert.ok(o.l.length >= 4, w.k + ' ' + o.l.length); o.l.forEach(x => assert.ok(sohbetUygun([k, x]))); });
});
