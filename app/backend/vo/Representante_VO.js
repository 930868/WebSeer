// Value Object de la tabla representante.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class RepresentanteVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier RepresentanteVO
	constructor(row = {}) {
      const {id_rep, representante, correo, telefono = null, id_empresa} = row ?? {}
	  this.id_rep = id_rep;
	  this.representante = representante;
	  this.correo = correo;
	  this.telefono = telefono;
	  this.id_empresa = id_empresa;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  if (new RepresentanteVO(row)) {
		return row;
	  } else {
		return null;
	  }
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_rep: this.id_rep, representante: this.representante, correo: this.correo, telefono: this.telefono, id_empresa: this.id_empresa};
	}
  }
    
  module.exports = RepresentanteVO;
