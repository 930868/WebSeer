// Value Object de la tabla usuario_comun.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class UsuarioComunVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier UsuarioComunVO
	constructor(row = {}) {
      const {id_usuario = null, telefono = null} = row ?? {}
	  this.id_usuario = id_usuario;
	  this.telefono = telefono;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  return row ? new UsuarioComunVO(row) : null;
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_usuario: this.id_usuario, telefono: this.telefono};
	}
  }
    
  module.exports = UsuarioComunVO;
