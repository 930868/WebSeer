// Value Object de la tabla visita_diaria.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class Visita_diariaVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier Visita_diariaVO
	constructor(row = {}) {
      const {fecha = null, num_visitas = 0} = row ?? {}
	  this.fecha = fecha;
	  this.num_visitas = num_visitas;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  return row ? new Visita_diariaVO(row) : null;
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {fecha: this.fecha, num_visitas: this.num_visitas};
	}
  }
    
  module.exports = Visita_diariaVO;
