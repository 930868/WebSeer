// Value Object de la tabla usuario.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class UsuarioVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier UsuarioVO
	constructor(row = {}) {
      const {id_usuario = null, email = null, contrasena = null, nombre = null, fecha_registro = null, activo = null, rol = null} = row ?? {}
	  this.id_usuario = id_usuario;
	  this.email = email;
	  this.contrasena = contrasena;
	  this.nombre = nombre;
	  this.fecha_registro = fecha_registro;
	  this.activo = activo;
	  this.rol = rol;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  return row ? new UsuarioVO(row) : null;
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_usuario: this.id_usuario, email: this.email, contrasena: this.contrasena, nombre: this.nombre, fecha_registro: this.fecha_registro, activo: this.activo, rol: this.rol};
	}
  }
    
  module.exports = UsuarioVO;
