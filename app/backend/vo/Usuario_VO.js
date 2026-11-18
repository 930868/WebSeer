// Value Object de la tabla usuario.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class UsuarioVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier UsuarioVO
	constructor(row = {}) {
      const {id_usuario, email, contrasena, nombre, fecha_registro} = row ?? {}
	  this.id_usuario = id_usuario;
	  this.email = email;
	  this.contrasena = contrasena;
	  this.nombre = nombre;
	  this.fecha_registro = fecha_registro;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  if (new UsuarioVO(row)) {
		return row;
	  } else {
		return null;
	  }
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_usuario: this.id_usuario, email: this.email, contrasena: this.contrasena, nombre: this.nombre, fecha_registro: this.fecha_registro};
	}
  }
    
  module.exports = UsuarioVO;
