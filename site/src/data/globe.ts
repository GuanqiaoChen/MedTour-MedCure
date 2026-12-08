export type City = { id: string; name: string; loc: [number, number]; label?: boolean };

export const CN_CITIES: City[] = [
  { id: 'beijing', name: 'Beijing', loc: [39.9042, 116.4074], label: true },
  { id: 'shanghai', name: 'Shanghai', loc: [31.2304, 121.4737], label: true },
  { id: 'guangzhou', name: 'Guangzhou', loc: [23.1291, 113.2644] },
  { id: 'shenzhen', name: 'Shenzhen', loc: [22.5431, 114.0579] },
  { id: 'chengdu', name: 'Chengdu', loc: [30.5728, 104.0668] },
  { id: 'guilin', name: 'Guilin', loc: [25.2736, 110.29] },
  { id: 'yangshuo', name: 'Yangshuo', loc: [24.7781, 110.4966] },
  { id: 'hangzhou', name: 'Hangzhou', loc: [30.2741, 120.1551] },
];

export const ORIGINS: City[] = [
  { id: 'nyc', name: 'New York', loc: [40.7128, -74.006] },
  { id: 'lax', name: 'Los Angeles', loc: [34.0522, -118.2437], label: true },
  { id: 'lon', name: 'London', loc: [51.5072, -0.1276], label: true },
  { id: 'mow', name: 'Moscow', loc: [55.7558, 37.6173] },
  { id: 'dxb', name: 'Dubai', loc: [25.2048, 55.2708] },
  { id: 'ruh', name: 'Riyadh', loc: [24.7136, 46.6753] },
  { id: 'sin', name: 'Singapore', loc: [1.3521, 103.8198], label: true },
  { id: 'syd', name: 'Sydney', loc: [-33.8688, 151.2093], label: true },
  { id: 'jkt', name: 'Jakarta', loc: [-6.2088, 106.8456] },
  { id: 'ala', name: 'Almaty', loc: [43.222, 76.8512] },
  { id: 'los', name: 'Lagos', loc: [6.5244, 3.3792] },
  { id: 'gru', name: 'São Paulo', loc: [-23.5505, -46.6333] },
  { id: 'yvr', name: 'Vancouver', loc: [49.2827, -123.1207] },
];

const at = (id: string) => [...CN_CITIES, ...ORIGINS].find((c) => c.id === id)!.loc;

export type Flight = { id: string; from: [number, number]; to: [number, number]; label?: string };
export const FLIGHTS: Flight[] = [
  { id: 'nyc-bj', from: at('nyc'), to: at('beijing'), label: 'NYC → Beijing' },
  { id: 'lon-bj', from: at('lon'), to: at('beijing') },
  { id: 'dxb-gz', from: at('dxb'), to: at('guangzhou'), label: 'Dubai → Guangzhou' },
  { id: 'syd-sh', from: at('syd'), to: at('shanghai') },
  { id: 'lax-sh', from: at('lax'), to: at('shanghai') },
  { id: 'sin-sz', from: at('sin'), to: at('shenzhen') },
  { id: 'mow-bj', from: at('mow'), to: at('beijing') },
  { id: 'ruh-sh', from: at('ruh'), to: at('shanghai') },
  { id: 'jkt-gz', from: at('jkt'), to: at('guangzhou') },
  { id: 'ala-cd', from: at('ala'), to: at('chengdu') },
  { id: 'los-gz', from: at('los'), to: at('guangzhou') },
  { id: 'gru-sh', from: at('gru'), to: at('shanghai') },
  { id: 'yvr-bj', from: at('yvr'), to: at('beijing') },
  { id: 'sin-gl', from: at('sin'), to: at('guilin') },
];

// dx / dy are fractions of the globe's size, measured from the city marker to the
// polaroid's top-left corner in the final view (China's meridian centred, COBE tilt).
// mdx / mdy are the same for phones, where the polaroids sit above and below the globe.
export const POLAROIDS = [
  { anchor: 'beijing', image: '/media/polaroids/beijing.jpg', caption: 'Beijing', rot: 5, dx: 0.083, dy: -0.221, mdx: -0.443, mdy: -0.627 },
  { anchor: 'shanghai', image: '/media/polaroids/shanghai.jpg', caption: 'Shanghai', rot: -4, dx: 0.161, dy: -0.031, mdx: 0.02, mdy: -0.721 },
  { anchor: 'guilin', image: '/media/polaroids/guilin.jpg', caption: 'Guilin', rot: -4, dx: -0.285, dy: -0.003, mdx: -0.435, mdy: 0.396 },
  { anchor: 'shenzhen', image: '/media/polaroids/shenzhen.jpg', caption: 'Shenzhen', rot: 3, dx: -0.09, dy: 0.218, mdx: 0, mdy: 0.438 },
];
