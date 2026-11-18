// Value Object de la tabla administrador.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class AdministradorVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier AdministradorVO
	constructor(row = {}) {
      const {id_admin, email, contrasena, num_empresas_as, nombre, fecha_alta} = row ?? {}
	  this.id_admin = id_admin;
	  this.email = email;
	  this.contrasena = contrasena;
	  this.num_empresas_as = num_empresas_as;
	  this.nombre = nombre;
	  this.fecha_alta = fecha_alta;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  if (new AdministradorVO(row)) {
		return row;
	  } else {
		return null;
	  }
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_admin: this.id_admin, email: this.email, contrasena: this.contrasena, num_empresas_as: this.num_empresas_as, nombre: this.nombre, fecha_alta: this.fecha_alta};
	}
  }
    
  module.exports = AdministradorVO;
