const test = require('node:test'), assert = require('node:assert');
const { secenekler, sonuc, diz, TESELLI, GUVENLI } = require('./grup_sans.js');
const puan = (...a) => sonuc(...a).puan;

test('şans kartları: puan kapma, yer değiştirme, öne geçme', () => {
  assert.deepStrictEqual(puan({ tur: 'puan', p: 40 }, [10, 20, 30], 0), [50, 20, 30]);
  assert.deepStrictEqual(puan({ tur: 'puan', p: -30 }, [10, 20, 30], 0), [0, 20, 30]);   // puan eksiye inmez
  assert.deepStrictEqual(puan({ tur: 'gec', p: 10 }, [10, 60, 90], 0), [70, 60, 90]);   // bir üsttekinin önüne, en öne değil
  assert.deepStrictEqual(puan({ tur: 'kanca', p: 30 }, [10, 20, 90], 0, 2), [40, 20, 60]);
  assert.deepStrictEqual(puan({ tur: 'kanca', p: 30 }, [10, 20, 90], 0, 1), [30, 0, 90]);   // rakipte ne varsa o kadar
  assert.deepStrictEqual(puan({ tur: 'degis' }, [10, 20, 90], 0, 2), [90, 20, 10]);
  assert.deepStrictEqual(puan({ tur: 'degis' }, [90, 20, 10], 0, 'kalsin'), [90, 20, 10]);
  assert.deepStrictEqual(puan({ tur: 'ters' }, [50, 90, 10], 0), [50, 10, 90]);
  assert.deepStrictEqual(puan({ tur: 'cig', p: 40 }, [90, 90, 10], 2), [50, 50, 10]);   // öndekiler eşitse ikisi de
  assert.deepStrictEqual(puan({ tur: 'cig', p: 40 }, [90, 20, 10], 0), [50, 20, 10]);   // açan öndeyse kendisi
  assert.deepStrictEqual(puan({ tur: 'herkes', p: 20 }, [50, 10, 40], 0), [50, 0, 20]);
});

test('riskli yol yarı yarıya kazandırır ya da kaybettirir, güvenli yol sabittir', () => {
  const k = { tur: 'risk', p: 80 };
  assert.deepStrictEqual([puan(k, [50, 0, 0], 0, 'riskli', .49)[0], puan(k, [50, 0, 0], 0, 'riskli', .5)[0], puan(k, [50, 0, 0], 0, 'guvenli', .9)[0]], [130, 10, 50 + GUVENLI]);
});

test('boşa çıkan kart açana teselli puanı verir', () => {
  for (const [k, p] of [[{ tur: 'gec', p: 10 }, [90, 20, 10]], [{ tur: 'kanca', p: 30 }, [40, 0, 0]], [{ tur: 'degis' }, [30, 30, 30]], [{ tur: 'ters' }, [30, 30, 30]], [{ tur: 'cig', p: 40 }, [0, 0, 0]], [{ tur: 'herkes', p: 20 }, [30, 0, 0]]]) {
    assert.deepStrictEqual(secenekler(k, p, 0), []);
    assert.deepStrictEqual(sonuc(k, p, 0), { puan: [p[0] + TESELLI, p[1], p[2]], teselli: true }, k.tur);
  }
  assert.strictEqual(sonuc({ tur: 'x2' }, [1, 2, 3], 0).teselli, false);
});

test('seçenekler: kendisi, puansız ve eşit rakip çıkmaz', () => {
  assert.deepStrictEqual(secenekler({ tur: 'kanca', p: 30 }, [50, 0, 20], 0), [2]);
  assert.deepStrictEqual(secenekler({ tur: 'degis' }, [50, 50, 20], 0), [2, 'kalsin']);
  assert.deepStrictEqual(secenekler({ tur: 'risk', p: 80 }, [0, 0, 0], 1), ['guvenli', 'riskli']);
});

test('açılış sırası: ilk 3 ve son 6 hamle soru, hiçbir şey kaybolmaz', () => {
  const s = Array.from({ length: 22 }, (_, i) => 's' + i), k = Array.from({ length: 8 }, (_, i) => 'k' + i);
  for (let i = 0; i < 300; i++) {
    const d = diz(s, k, 3, 6);
    assert.ok([...d.slice(0, 3), ...d.slice(-6)].every(x => x[0] === 's')); assert.deepStrictEqual([...d].sort(), [...s, ...k].sort());
  }
});
