// node test.js — quick self-check of the core
const C = require('./calc-core.js');
let bad = 0;
const eq = (name, got, want) => { const ok = String(got) === String(want); if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : '   got: ' + got + '   want: ' + want)); };

eq('линейное', C.solve('2x+3=11').answer, 'x = 4');
eq('квадратное', C.solve('x^2-5x+6=0').answer, 'x₁ = 2;  x₂ = 3');
eq('кубическое', C.solve('x^3-6x^2+11x-6=0').answer, 'x₁ = 1;  x₂ = 2;  x₃ = 3');
eq('показательное', C.solve('2^x=256').answer, 'x = 8');
eq('синус (градусы)', C.solve('sin(x)=0.5').answer, 'x₁ = -330;  x₂ = -210;  x₃ = 30;  x₄ = 150');
eq('неравенство', C.solve('x^2-4>0').answer, 'x < -2 или x > 2');
eq('система', C.solve('x+y=5; x-y=1', { unknown: ['x', 'y'] }).answer, 'x = 3;  y = 2');
eq('неизвестная не x', C.solve('2a+1=7', { unknown: ['a'] }).answer, 'a = 3');
eq('калькулятор', C.evaluate('2+3*4').answer, '14');
eq('калькулятор с буквами', C.evaluate('a*b', { values: { a: 6, b: 7 } }).answer, '42');
eq('верно/неверно', C.evaluate('2+2=5').answer, 'Неверно: 4 < 5');
eq('ошибка', C.solve('2x+').ok, false);
eq('НОД', C.gcdLcm(12, 18).gcd, '6');
eq('НОК', C.gcdLcm(12, 18).lcm, '36');
eq('простое', C.isPrime('1000000007'), 'true');
eq('разложение', C.factorize(360).factors.map(f => f.prime + '^' + f.exponent).join(' '), '2^3 3^2 5^1');

eq('число: простое', C.numberInfo(97).facts.find(f => f.label === 'Простое').value, 'да');
eq('число: дробь', C.numberInfo('0,1(6)').facts.find(f => f.label === 'Обыкновенная дробь').value, '1/6');
eq('число: ошибка', C.numberInfo('abc').ok, false);
eq('формула: круг', C.formulas.solve('S = pi*r^2', { r: 3 }).answer, 'S = 28.274333882308137');
eq('формула: скорость', C.formulas.solve('v = s:t', { v: 60, t: 2 }).answer, 's = 120');
eq('множество', JSON.stringify(C.sets.elements('x | x > 0', { from: 1, to: 3 }).elements), '[[1],[2],[3]]');
eq('множество: принадлежит', C.sets.contains('x | x > 0', '5').member, true);
eq('величины', C.units.convert('length', 'km', 'm', '1.5').result, '1500');
eq('температура', C.units.convert('temperature', 'c', 'f', '100').result, '212');
eq('система счисления', C.units.convert('numsys', 'r10', 'r2', '10').result, '1010');

const S = C.space;
const pts = [['A', 0, 0], ['B', 4, 0], ['C', 4, 3], ['D', 0, 3]].map(([n, x, y], i) => ({ id: i + 1, nm: S.parseName(n), x: S.parseCoord(String(x)), y: S.parseCoord(String(y)) }));
const M = S.compute({ points: pts, circles: [], foundNames: {}, linePick: {} }, { deterministic: true });
eq('геометрия: отрезок AC', S.lengthText(M.segs.find(s => s.key === 'AC').len2), '5');
eq('геометрия: фигура', M.figs.filter(f => f.named && f.k === 4).map(f => f.kind).join(), 'Четырёхугольник: прямоугольник');
console.log(bad ? bad + ' failed' : 'all ok');
process.exit(bad ? 1 : 0);
