// Autos que se pueden recorrer en 3D. Cada uno se carga solo al entrar a su viaje.
export const MODELOS_3D = { 'hyundai-grand-i10': () => import('./autos/grand-i10-3d.js'), 'hyundai-accent-verna': () => import('./autos/accent-rb-3d.js'), 'chevrolet-sail': () => import('./autos/sail-3d.js') };
