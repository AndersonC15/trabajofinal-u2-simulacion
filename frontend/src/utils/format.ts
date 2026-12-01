export const number = (value: number, digits = 1) =>
  new Intl.NumberFormat('es-EC', {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
export const exactNumber = (value: number) => String(value).replace('.', ',');
export const percent = (value: number) => {
  const scaled = value * 100;
  if (value > 0 && scaled < 0.0005) return '<0,001 %';
  if (value < 1 && scaled >= 99.9995) return '>99,999 %';
  return `${number(scaled, 3)} %`;
};
export const money = (value: number) =>
  new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);
export const phases = [
  { name: 'Preparación del terreno', keys: ['site_preparation'] },
  { name: 'Cimentación', keys: ['excavation', 'foundation'] },
  { name: 'Estructura', keys: ['columns', 'beams'] },
  { name: 'Cerramientos', keys: ['walls', 'roof'] },
  {
    name: 'Acabados',
    keys: [
      'electrical',
      'plumbing',
      'plastering',
      'flooring',
      'doors',
      'windows',
      'painting',
      'accessories',
    ],
  },
  { name: 'Entrega', keys: ['inspection', 'handover'] },
];
