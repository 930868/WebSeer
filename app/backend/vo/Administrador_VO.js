// Value Object de la tabla administrador.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class AdministradorVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier AdministradorVO
	constructor(row = {}) {
      const {id_admin = null, num_empresas_as = 0} = row ?? {}
	  this.id_admin = id_admin;
	  this.num_empresas_as = num_empresas_as;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  return row ? new AdministradorVO(row) : null;
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_admin: this.id_admin, num_empresas_as: this.num_empresas_as};
	}
  }
    
  module.exports = AdministradorVO;
