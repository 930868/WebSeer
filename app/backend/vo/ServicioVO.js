class ServicioVO {
  constructor(id_servicio, dominio_url, nombre_servicio, fecha_alta, id_empresa) {
    this.id_servicio = id_servicio;
    this.dominio_url = dominio_url;
    this.nombre_servicio = nombre_servicio;
    this.fecha_alta = fecha_alta;
    this.id_empresa = id_empresa;
  }

  static fromRow(row) {
    if (!row) return null;

    return new ServicioVO(
      row.id_servicio,
      row.dominio_url,
      row.nombre_servicio,
      row.fecha_alta,
      row.id_empresa
    );
  }
}

module.exports = ServicioVO;