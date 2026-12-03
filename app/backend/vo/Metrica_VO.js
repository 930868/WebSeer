// Value Object de la tabla metrica.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class MetricaVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier MetricaVO
	constructor(row = {}) {
      const {id_metrica = null, id_servicio = null, fecha_calculo = null, estrellas = null} = row ?? {}
	  this.id_metrica = id_metrica;
	  this.id_servicio = id_servicio;
	  this.fecha_calculo = fecha_calculo;
	  this.estrellas = estrellas;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  return row ? new MetricaVO(row) : null;
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_metrica: this.id_metrica, id_servicio: this.id_servicio, fecha_calculo: this.fecha_calculo, estrellas: this.estrellas};
	}
  }
    
  module.exports = MetricaVO;
