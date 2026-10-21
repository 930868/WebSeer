// Value Object de la tabla test. 
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class TestVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier TestVO
	constructor(row = {}) {
      const {id = null, name = null, email = null} = row ?? {}
	  this.id = id;
	  this.name = name;
	  this.email = email;
	}
   
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  if (new TestVO(row)) {
		return row;
	  } else {
		return null;
	  }
	}
   
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return { id: this.id, name: this.name, email: this.email };
	}
  }
   
  module.exports = TestVO;
