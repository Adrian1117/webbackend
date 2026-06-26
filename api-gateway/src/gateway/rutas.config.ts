// Mapa central de enrutamiento del API Gateway.
// Cada entrada define: el prefijo publico, la URL del microservicio destino,
// y si requiere autenticacion JWT (todo lo que NO sea login/register es protegido).

export interface RutaServicio {
  prefijo: string;
  target: string;
  publico?: boolean; // si es true, el gateway no exige JWT antes de hacer el proxy
}

export const RUTAS_SERVICIOS: RutaServicio[] = [
  {
    prefijo: '/api/auth/login',
    target: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
    publico: true,
  },
  {
    prefijo: '/api/auth/register',
    target: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
    publico: true,
  },
  {
    prefijo: '/api/auth',
    target: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
  },
  {
    prefijo: '/api/pacientes',
    target: process.env.PACIENTES_SERVICE_URL || 'http://localhost:3002',
  },
  {
    prefijo: '/api/citas',
    target: process.env.CITAS_SERVICE_URL || 'http://localhost:3003',
  },
  {
    prefijo: '/api/historial',
    target: process.env.HISTORIAL_SERVICE_URL || 'http://localhost:3004',
  },
  {
    prefijo: '/api/notificaciones',
    target: process.env.NOTIFICACIONES_SERVICE_URL || 'http://localhost:3005',
  },
  {
    prefijo: '/api/dashboard',
    target: process.env.DASHBOARD_SERVICE_URL || 'http://localhost:3006',
  },
  {
    prefijo: '/api/chatbot',
    target: process.env.CHATBOT_SERVICE_URL || 'http://localhost:3007',
  },
];
