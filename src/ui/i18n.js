// Language. English is the source; Russian is an overlay. Pick with ?lang=ru|en, the switch in the
// footer (remembered), or the browser's language on a first visit.
const param = new URLSearchParams(location.search).get('lang');
const onRuPage = /\/ru\/(index\.html)?$/.test(location.pathname);
let stored = null;
try { stored = localStorage.getItem('lang'); } catch { /* private mode */ }
// The /ru/ page is always Russian. On the main page: ?lang=, then the remembered choice, then the browser.
const pick = param || (onRuPage ? 'ru' : stored || ((navigator.language || '').toLowerCase().startsWith('ru') ? 'ru' : 'en'));
export const LANG = pick === 'ru' ? 'ru' : 'en';
export const LOCALE = LANG === 'ru' ? 'ru-RU' : 'en-US';
export function setLang(l) {
  try { localStorage.setItem('lang', l); } catch { /* ignore */ }
  const root = location.pathname.replace(/ru\/(index\.html)?$/, '').replace(/index\.html$/, '');
  location.href = location.origin + root + (l === 'ru' ? 'ru/' : '');
}

/** Interface strings and place names, keyed by the English text. */
const RU = {
  Venus: 'Венера',
  'A study of Jacque Fresco’s design': 'Исследование проекта Жака Фреско',
  'An interactive model': 'Интерактивная модель',
  'Jacque Fresco designed a city the way an engineer designs a machine: one sector, worked out completely, repeated eight times. Build it and look inside.':
    'Жак Фреско проектировал город так, как инженер проектирует машину: один сектор, продуманный до конца и повторённый восемь раз. Постройте его и загляните внутрь.',
  'Build the city': 'Построить город',
  'Unofficial tribute. Not affiliated with The Venus Project.': 'Неофициальный проект. Не связан с The Venus Project («Проект Венера»).',
  'Unofficial tribute · not affiliated with The Venus Project': 'Неофициальный проект · не связан с The Venus Project',
  'Generating the city…': 'Создаём город…',
  'Venus — an interactive model of Jacque Fresco’s design': 'Венера — интерактивная модель города Жака Фреско',
  People: 'Жители', Power: 'Энергия', Storage: 'Запас', Water: 'Вода', Food: 'Еда',
  'Residents housed by the modelled homes and towers. Our assumption: 3 per house, 2.3 per apartment.': 'Жители домов и башен модели. Наше допущение: 3 человека на дом, 2,3 на квартиру.',
  'Modelled clean supply against demand right now, in megawatts.': 'Расчётная выработка чистой энергии и спрос в эту минуту, в мегаваттах.',
  'State of the city’s energy store.': 'Заряд городского накопителя энергии.',
  'Share of household water recovered through the circular waterway (model assumption).': 'Доля бытовой воды, которую возвращает кольцевой канал (допущение модели).',
  'Food grown inside the city against what its residents eat in a year (model).': 'Еда, выращенная в городе, в сравнении с тем, что его жители съедают за год (модель).',
  'Pause time': 'Остановить время', 'Run time': 'Запустить время', 'Time of day': 'Время суток', Lenses: 'Слои',
  Close: 'Закрыть', About: 'О модели',
  'In Fresco’s words': 'Словами Фреско', 'Why it is here': 'Почему это здесь', 'In this model': 'В этой модели',
  'Jacque Fresco · ': 'Жак Фреско · ', ' · our translation': ' · перевод наш',
  'Take the tour': 'Начать экскурсию', 'stops · 5 min': 'остановок · 5 мин',
  'Walk the city': 'Пройтись по городу', 'street level': 'с высоты роста',
  'Previous stop': 'Предыдущая остановка', 'Next →': 'Дальше →', Finish: 'Завершить', 'Explore freely': 'Смотреть самому', Stop: 'Остановка',
  'Central dome': 'Центральный купол', Homes: 'Дома', Towers: 'Башни', Waterway: 'Канал', Airport: 'Аэропорт', 'Sea city': 'Город в море',
  'move · drag to look ·': 'идти · тяните, чтобы осмотреться ·', 'run · click a building to read about it': 'бег · щёлкните по зданию, чтобы прочитать о нём',
  'Back to the air': 'Вернуться в воздух',
  'City in the Sea': 'Город в море', 'on the ring deck': 'на кольцевой палубе',
  'on the apron and runways': 'на перроне и полосах', 'on the airfield': 'на лётном поле',
  'Open land': 'Открытая местность', 'km from the dome': 'км от купола',
  sector: 'сектор', of: 'из', 'm from the centre': 'м от центра',
  'About &amp; sources': 'О модели и источниках', 'Sources quoted': 'Цитируемые источники', Controls: 'Управление',
  'Drag to orbit · scroll to zoom · right-drag to pan · click anything to read about it ·': 'Тяните, чтобы вращать · колесо приближает · правая кнопка сдвигает · щёлкните по чему угодно, чтобы прочитать ·',
  'lenses ·': 'слои ·', 'pause time ·': 'пауза ·', 'tour ·': 'экскурсия ·', 'walk at street level': 'прогулка по улицам',
  Maglev: 'Маглев',
  'Source code on GitHub': 'Исходный код на GitHub', stars: 'звёзд',
  MW: 'МВт', '% reused': '% повторно', '% of need': '% потребности',
  'Sun (fields + buildings)': 'Солнце (поля и здания)', Wind: 'Ветер', 'Heat concentrators': 'Концентраторы тепла', Geothermal: 'Геотермальная', 'City demand': 'Спрос города',
  'Household use': 'Бытовое потребление', 'Recovered by the waterway': 'Возвращает канал', Irrigation: 'Орошение',
  'Glass vaults': 'Стеклянные своды', 'Open fields': 'Открытые поля', Harvest: 'Урожай',
  'Transveyor cabins': 'Кабины трансвейера', Loops: 'Кольца', 'Farthest ride to the dome': 'Самый дальний путь до купола', 'Runways at the airport': 'Полосы аэропорта',
  'Belts monitored': 'Поясов под наблюдением', 'Supply minus demand': 'Выработка минус спрос', 'Energy store': 'Накопитель',
  'm³/day': 'м³/сут', ha: 'га', 't/day': 'т/сут', km: 'км',
  'Model estimates. Fresco published no figures for the city.': 'Оценки модели. Фреско не публиковал цифр для города.',
  // belts and buildings
  'Central Dome': 'Центральный купол', 'Access Centers': 'Центры доступа', 'Research Rings': 'Исследовательские кольца',
  'Culture & Dining Band': 'Пояс культуры и питания', 'Residential Districts': 'Жилые районы', 'Apartment Towers': 'Жилые башни',
  'Indoor Agriculture': 'Крытое земледелие', 'Outdoor Agriculture': 'Открытое земледелие', 'Circular Waterway': 'Кольцевой канал',
  'Recreation Belt': 'Пояс отдыха', 'Clean Energy Perimeter': 'Периметр чистой энергии',
  'Access Center': 'Центр доступа', 'Science Center': 'Научный центр', 'Art & Music Center': 'Центр искусства и музыки',
  'Conference Center': 'Конференц-центр', 'Exhibition Center': 'Выставочный центр', 'Research Center': 'Исследовательский центр',
  Library: 'Библиотека', 'Entertainment Center': 'Центр развлечений',
  'Wind Generators': 'Ветрогенераторы', 'Photovoltaic Field': 'Фотоэлектрическое поле', 'Heat Concentrator': 'Концентратор тепла', 'Geothermal Station': 'Геотермальная станция',
};
export const T = (s) => (LANG === 'ru' && RU[s]) || s;
