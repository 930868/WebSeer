// Value Object de la tabla informe.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class InformeVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier InformeVO
	constructor(row = {}) {
      const {id_informe = null, id_empresa = null, fecha_hora = null, email = null, desde = null} = row ?? {}
	  this.id_informe = id_informe;
	  this.id_empresa = id_empresa;
	  this.fecha_hora = fecha_hora;
	  this.email = email;
	  this.desde = desde;
	}

	// Construye un Value Object a partir de una fila
	static fromRow(row) {
	  return row ? new InformeVO(row) : null;
	}

	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_informe: this.id_informe, id_empresa: this.id_empresa, fecha_hora: this.fecha_hora, email: this.email, desde: this.desde};
	}
  }

  module.exports = InformeVO;
