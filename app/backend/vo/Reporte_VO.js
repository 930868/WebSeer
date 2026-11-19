// Value Object de la tabla reporte.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class ReporteVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier ReporteVO
	constructor(row = {}) {
      const {id_reporte = null, id_usuario = null, id_servicio = null, id_tipo = null, fecha_hora = null} = row ?? {}
	  this.id_reporte = id_reporte;
	  this.id_usuario = id_usuario;
	  this.id_servicio = id_servicio;
	  this.id_tipo = id_tipo;
	  this.fecha_hora = fecha_hora;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  return row ? new ReporteVO(row) : null;
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_reporte: this.id_reporte, id_usuario: this.id_usuario, id_servicio: this.id_servicio, id_tipo: this.id_tipo, fecha_hora: this.fecha_hora};
	}
  }
    
  module.exports = ReporteVO;
