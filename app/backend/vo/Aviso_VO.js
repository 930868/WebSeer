// Value Object de la tabla aviso.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class AvisoVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier AvisoVO
	constructor(row = {}) {
      const {id_aviso = null, id_servicio = null, id_reporte = null, fecha_hora = null, email = null, num_reportes = null} = row ?? {}
	  this.id_aviso = id_aviso;
	  this.id_servicio = id_servicio;
	  this.id_reporte = id_reporte;
	  this.fecha_hora = fecha_hora;
	  this.email = email;
	  this.num_reportes = num_reportes;
	}

	// Construye un Value Object a partir de una fila
	static fromRow(row) {
	  return row ? new AvisoVO(row) : null;
	}

	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_aviso: this.id_aviso, id_servicio: this.id_servicio, id_reporte: this.id_reporte, fecha_hora: this.fecha_hora, email: this.email, num_reportes: this.num_reportes};
	}
  }

  module.exports = AvisoVO;
