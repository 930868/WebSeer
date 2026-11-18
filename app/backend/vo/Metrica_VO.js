// Value Object de la tabla metrica.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class MetricaVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier MetricaVO
	constructor(row = {}) {
      const {id_metrica, id_servicio, fecha_calculo, estrellas, descripcion_estado = null, num_reportes} = row ?? {}
	  this.id_metrica = id_metrica;
	  this.id_servicio = id_servicio;
	  this.fecha_calculo = fecha_calculo;
	  this.estrellas = estrellas;
	  this.descripcion_estado = descripcion_estado;
	  this.num_reportes = num_reportes;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  if (new MetricaVO(row)) {
		return row;
	  } else {
		return null;
	  }
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_metrica: this.id_metrica, id_servicio: this.id_servicio, fecha_calculo: this.fecha_calculo, estrellas: this.estrellas, descripcion_estado: this.descripcion_estado, num_reportes: this.num_reportes};
	}
  }
    
  module.exports = MetricaVO;
