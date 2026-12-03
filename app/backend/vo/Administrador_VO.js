// Value Object de la tabla administrador.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class AdministradorVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier AdministradorVO
	constructor(row = {}) {
      const {id_admin = null} = row ?? {}
	  this.id_admin = id_admin;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  return row ? new AdministradorVO(row) : null;
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_admin: this.id_admin};
	}
  }
    
  module.exports = AdministradorVO;
