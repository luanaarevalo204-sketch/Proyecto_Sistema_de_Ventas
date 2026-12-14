/* Configuración y datos de demo (reemplázalos por tu backend / API) */

// Usuarios de demo
// key: 'admin' → inicio de administrador · 'emp' → inicio de empleado
const USERS = {
  admin:     { pass: 'admin123', rol: 'Administrador', key: 'admin', nombre: 'Carlos', apellido: 'Hernández' },
  mgonzalez: { pass: 'emp123',   rol: 'Empleado',      key: 'emp',   nombre: 'María',  apellido: 'González' }
};

// Página de inicio según el rol
const HOME = { admin: 'admin.html', emp: 'empleado.html' };

// Datos de ejemplo del panel
const WEEK = [['Lun',0.5],['Mar',0.6],['Mié',0.5],['Jue',0.8],['Vie',0.9],['Sáb',1.2],['Dom',0.4]];
const TOP = [['Leche Entera Alquería',248],['Arroz Blanco Diana',187],['Manzana Roja Gala',164],['Plátano Hartón',142],['Tomate Chonto',118]];
const TOP_COLORS = ['#22b04b','#2fc24a','#3ed043','#4de43b','#6ef23a'];
