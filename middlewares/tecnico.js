const crypto = require('crypto');

const DURACION = 10 * 60 * 1000;

function firmar(expira) {
  return crypto.createHmac('sha256', process.env.TECNICO_PIN || '').update(String(expira)).digest('hex');
}

function iguales(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

function leerCookie(req) {
  const par = (req.headers.cookie || '').split(';').map(c => c.trim()).find(c => c.startsWith('tecnico='));
  return par ? decodeURIComponent(par.slice('tecnico='.length)) : null;
}

function pinConfigurado() {
  return Boolean(process.env.TECNICO_PIN);
}

function pinCorrecto(pin) {
  return pinConfigurado() && iguales(pin, process.env.TECNICO_PIN);
}

function abrirSesion(res) {
  const expira = Date.now() + DURACION;
  res.cookie('tecnico', `${expira}.${firmar(expira)}`, { httpOnly: true, sameSite: 'lax', maxAge: DURACION });
}

function cerrarSesion(res) {
  res.clearCookie('tecnico');
}

function requiereTecnico(req, res, next) {
  const valor = leerCookie(req);
  if (valor && pinConfigurado()) {
    const [expira, firma] = valor.split('.');
    if (Number(expira) > Date.now() && firma && iguales(firma, firmar(expira))) return next();
  }
  res.redirect('/tecnico/acceso');
}

module.exports = { requiereTecnico, pinCorrecto, pinConfigurado, abrirSesion, cerrarSesion };
