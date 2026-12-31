// 3B okul bahçesinin yerleşimi, metre. Ortaokulun ön bahçesi: x doğuya, z güneye; okulun cephesi z = 0'da, kapısı x = -8'de.
// Gerçek bahçe ~41 x 24 m (fotoğraflardan ve uydudan); 2B bahçedeki bütün etkinlikler sığsın diye 64 x 40 m'ye büyütüldü, sıralama aynı:
// batıda dış merdiven, bayrak direkleri ve güvenlik kapısı, doğuda yemekhane kanadının önünde kırmızı zeminde potalar, güneyde manolyalı iki ada ve yol.
export const X0 = -32, GEN = 64, DER = 40;
export const EN = 1.15, B_PX = 38, PX = B_PX / EN;   // karakter eni: 1,15 m = 38 birim (bahce.js'in b'si en çok 38)
export const ALAN = {   // [x0, z0, x1, z1]
  basket: [18.5, 4.8, 31, 18.6], voleybol: [19.5, 21.2, 31, 28.8], gezi: [19, 30.8, 31.5, 38.8],
  futbol: [-23.5, 20.6, -6.5, 31.6], paten: [4.5, 20.8, 17.5, 31.2], kartopu: [-23.5, 8.2, -11.8, 17.6],
  kardan: [6, 8.8, 16, 17.6], kizak: [-31.7, 21, -25.4, 35.8]};
export const PARK = {sal: {x: [21, 23], z: 32.9, ust: 2.45, ip: 1.9}, kay: {dip: [25.7, 32.4], tepe: [26.5, 32.4], son: [30.6, 32.4], yuk: 1.75}, tah: {x: 27.2, z: 36.8, kol: 1.75, orta: .62}};
export const BOLGE = {salincak: [19.6, 31.2, 24.6, 35.2], kaydirak: [25, 31, 31.4, 34], tahterevalli: [24.9, 35.5, 29.6, 38.4], okul: [-10, .8, -6, 2.5], banka: [15.3, 2.2, 18.3, 5.6]};
export const GEZI_YOL = [[-15, 1.3, 9, 3.4], [-5, 19.6, 3.4, 33.4], [-10.6, 8.5, -5.6, 19], [2.8, 10, 5.4, 19], [-24, 18.2, -5, 19.9], [3.4, 18.4, 30, 20.2], [-23, 32.8, 17, 34.2]];
export const KANTIN = [10.4, 3.2, 14.6, 5.8], KANTIN_KAPI = [12.5, 7];
export const BANKA = [16.8, 3.7];   // Jeton Bankası bankamatiği: kantinin doğusunda, yüzü güneye
export const SINIR = [-31.4, .9, 31.2, 39.2];
export const KARDAN_YER = [[8.4, 11.6], [13.4, 11.2], [11, 15.4]];
export const KIZAK = {dip: [-26.9, 34.2], yan: [-27.1, 24.6], tepe: [-29.3, 24.8], alt: [-29.3, 35.6]};
export const CAM = [-2, 16.5], DOGUS = [-2, 27.5], OKUL_KAPI = [-8, 1.1], KEMER = [-8, 7.4];
// Haftalık yapılar: [x, z, çarpma yarıçapı]
export const YAPI = {kale: [-18, 4.4, 1.9], iglo: [3, 7, 1.9], gozlemevi: [14.6, 36, 1.8], degirmen: [-13.6, 36.2, 1.6], balon: [.8, 36.8, 1.3], saat: [-28.4, 17.4, 1.5], dolap: [-28.4, 10.6, 1.8], roket: [-20.6, 36.4, 1.5]};
export const HAZINE = [[-24.6, 19.6], [-5, 33], [3.4, 33.2], [18.2, 29.8], [17.2, 19.6], [-10.9, 19.4], [4.6, 9.4], [-20.8, 7]];
export const ADA = [[-9.6, 35.2, -2.6, 39.4], [4.2, 35.2, 11.2, 39.4]];
// Kızak tepesinin yüksekliği
const yum = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const TEPE_YUK = 3.1;
export const tepeY = (x, z) => TEPE_YUK * yum(21, 23.6, z) * (1 - yum(25, 34.6, z)) * yum(-32.6, -30.6, x) * (1 - yum(-27.2, -25.1, x));
