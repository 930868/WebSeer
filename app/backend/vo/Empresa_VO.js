// Value Object de la tabla empresa.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class EmpresaVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier EmpresaVO
	constructor(row = {}) {
      const {id_empresa = null, nombre = null, telefono = null, email_contacto = null, id_representante = null, persona_contacto = null, email_avisos = null} = row ?? {}
	  this.id_empresa = id_empresa;
	  this.nombre = nombre;
	  this.telefono = telefono;
	  this.email_contacto = email_contacto;
	  this.id_representante = id_representante;
	  this.persona_contacto = persona_contacto;
	  this.email_avisos = email_avisos;
	}

	// Construye un Value Object a partir de una fila
	static fromRow(row) {
	  return row ? new EmpresaVO(row) : null;
	}

	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_empresa: this.id_empresa, nombre: this.nombre, telefono: this.telefono, email_contacto: this.email_contacto, id_representante: this.id_representante, persona_contacto: this.persona_contacto, email_avisos: this.email_avisos};
	}
  }

  module.exports = EmpresaVO;
