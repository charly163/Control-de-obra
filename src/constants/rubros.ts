interface Rubro {
  id: string;
  codigo: string;
  nombre: string;
}

export const RUBROS: Rubro[] = [
  { id: '1', codigo: '1', nombre: 'TRABAJOS PREPARATORIOS (todas las demoliciones, extracciones y picados contemplan el retiro de la obra)' },
  { id: '2', codigo: '2', nombre: 'MOVIMIENTO DE SUELO (todas las excavaciones contemplan carga contenedor y/o desparramo en mismo terreno)' },
  { id: '3', codigo: '3', nombre: 'ESTRUCTURA RESISTENTE' },
  { id: '3.1', codigo: '3.1', nombre: 'ESTRUCTURA H° A°' },
  { id: '4', codigo: '4', nombre: 'ALBAÑILERIA' },
  { id: '4.4', codigo: '4.4', nombre: 'REVOQUES' },
  { id: '6', codigo: '6', nombre: 'PISOS, ZOCALOS, UMBRALES, SOLIAS Y ALFEIZARES' },
  { id: '6.1', codigo: '6.1', nombre: 'INTERIORES' },
  { id: '7.2', codigo: '7.2', nombre: 'ZINGUERIA (En el caso que requiera se contempla la extracción)' },
  { id: '8', codigo: '8', nombre: 'CIELORRASOS' },
  { id: '9.1', codigo: '9.1', nombre: 'HERRERIA' },
  { id: '9.6', codigo: '9.6', nombre: 'MOBILIARIO' },
  { id: '10.3', codigo: '10.3', nombre: 'MUY BAJA TENSION' },
  { id: '11.2', codigo: '11.2', nombre: 'AGUA FRIA Y CALIENTE' },
  { id: '13', codigo: '13', nombre: 'INSTALACION DE SEGURIDAD' },
  { id: '13.2', codigo: '13.2', nombre: 'Alarmas Técnicas' },
  { id: '14', codigo: '14', nombre: 'CRISTALES, ESPEJOS Y VIDRIOS' },
];

export const getRubroByCodigo = (codigo: string): Rubro | undefined => {
  return RUBROS.find(rubro => rubro.codigo === codigo);
};
