/*correo.js — Envío de correos reales con EmailJS (https://www.emailjs.com)*/
/*La librería la sirve el backend en /js/vendor/email.min.js (dependencia de npm @emailjs/browser).*/
/*Se usa UNA sola plantilla de EmailJS para todos los correos, con estas variables:*/
/*  To Email: {{to_email}}   Subject: {{subject}}   Reply To: {{reply_to}}   Contenido: {{{message}}}*/
/*(las tres llaves de {{{message}}} hacen que EmailJS respete el HTML del cuerpo)*/

/*Datos de la cuenta de EmailJS del grupo (panel de EmailJS):*/
/*  publicKey  -> Account > General > Public Key*/
/*  serviceId  -> Email Services > (servicio conectado) > Service ID*/
/*  templateId -> Email Templates > (plantilla) > Template ID*/
/*  contacto   -> buzón del grupo al que llegan los mensajes del formulario de contacto*/
const CORREO_CONFIG = {
  publicKey: 'Hb0RRejYt3sRjRFZ6',
  serviceId: 'service_87rywoi',
  templateId: 'template_utb0i33',
  contacto: '928365@unizar.es',
};

/*¿Están puestos los datos de EmailJS y cargada la librería?*/
function correoConfigurado() {
  const c = CORREO_CONFIG;
  return typeof emailjs !== 'undefined'
    && ![c.publicKey, c.serviceId, c.templateId].some((v) => !v || v.startsWith('PON_AQUI'));
}

/*Envía un correo. html es el cuerpo ya preparado (se escapan los datos antes de llamar aquí).*/
/*Lanza un Error con un texto entendible si no se puede enviar.*/
async function enviarCorreo({ para, asunto, html, responderA = '' }) {
  if (!correoConfigurado()) {
    throw new Error('El envío de correos no está configurado (revisa los datos de EmailJS en js/correo.js).');
  }
  try {
    await emailjs.send(CORREO_CONFIG.serviceId, CORREO_CONFIG.templateId, {
      to_email: para,
      subject: asunto,
      message: html,
      reply_to: responderA || para,
    }, { publicKey: CORREO_CONFIG.publicKey });
  } catch (err) {
    /*EmailJS devuelve { status, text } cuando falla*/
    console.error('EmailJS:', err);
    const detalle = err && err.text ? ` (${err.text})` : '';
    throw new Error(`No se ha podido enviar el correo${detalle}. Comprueba la conexión a internet.`);
  }
}

/*Plantilla HTML común de los correos de WebSeer: cabecera con la marca, contenido y pie*/
function htmlCorreo(titulo, contenido) {
  return `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#2b1215;background:#ffffff">
  <div style="background:#b81d33;color:#ffffff;padding:18px 24px;border-radius:10px 10px 0 0">
    <div style="font-size:20px;font-weight:bold">WebSeer</div>
    <div style="font-size:13px;opacity:.9">El estado de la web según sus usuarios</div>
  </div>
  <div style="border:1px solid #e6dcdc;border-top:0;padding:22px 24px;border-radius:0 0 10px 10px">
    <h1 style="font-size:19px;margin:0 0 14px">${titulo}</h1>
    ${contenido}
    <p style="font-size:12px;color:#6e6062;margin:24px 0 0;border-top:1px solid #e6dcdc;padding-top:12px">
      Este correo lo ha enviado WebSeer automáticamente.</p>
  </div>
</div>`;
}

/*Texto escrito por una persona -> HTML seguro (escapado y con saltos de línea)*/
const textoAHtml = (t) => esc(t).replace(/\n/g, '<br>');
