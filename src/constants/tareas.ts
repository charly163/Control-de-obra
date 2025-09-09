export interface Tarea {
  id: string;
  codigo: string;
  nombre: string;
  rubroId: string;
}

export const TAREAS: Tarea[] = [
  // 1. TRABAJOS PREPARATORIOS
  { id: '1.1', codigo: '1.1', nombre: 'Limpieza de terreno y nivelación con aporte de tierra', rubroId: '1' },
  { id: '1.2', codigo: '1.2', nombre: 'Cartel de obra', rubroId: '1' },
  { id: '1.3', codigo: '1.3', nombre: 'Cerco de obra - Panel tipo biombo con cartel de precaución', rubroId: '1' },
  
  // 2. MOVIMIENTO DE SUELO
  { id: '2.1', codigo: '2.1', nombre: 'Relleno y nivelación con aporte de tierra negra', rubroId: '2' },
  { id: '2.2', codigo: '2.2', nombre: 'Relleno y nivelación con aporte de suelo seleccionado', rubroId: '2' },
  
  // 3. ESTRUCTURA RESISTENTE
  { id: '3.1', codigo: '3.1', nombre: 'Refuerzos verticales', rubroId: '3' },
  { id: '3.2', codigo: '3.2', nombre: 'Junta de dilatación losa-losa s/detalle', rubroId: '3' },
  { id: '3.3', codigo: '3.3', nombre: 'Ejecución de llaves para reparación grietas en muros Diam. 8mm', rubroId: '3' },
  { id: '3.4', codigo: '3.4', nombre: 'Vigas de Fundación', rubroId: '3' },
  
  // 4. ALBAÑILERIA
  // 4.1 MAMPOSTERIA DE ELEVACIÓN
  { id: '4.1.1', codigo: '4.1.1', nombre: 'Reparación de mamposteria de ladrillos', rubroId: '4' },
  { id: '4.1.2', codigo: '4.1.2', nombre: 'Demolición de mampostería', rubroId: '4' },
  { id: '4.1.3', codigo: '4.1.3', nombre: 'Muro de ladrillo cerámico 12x18x33', rubroId: '4' },
  
  // 4.2 TABIQUERÍA
  { id: '4.2.1', codigo: '4.2.1', nombre: 'Tabique Simple - Tipo Durlock placa de yeso de 12,5 mm', rubroId: '4' },
  { id: '4.2.2', codigo: '4.2.2', nombre: 'Tabique Simple - Tipo Durlock placa resist humedad (placa verde)', rubroId: '4' },
  { id: '4.2.3', codigo: '4.2.3', nombre: 'Tabique Simple - Tipo Durlock con aislación de lana de vidrio Acustiver R -70 mm', rubroId: '4' },
  { id: '4.2.4', codigo: '4.2.4', nombre: 'Retiro de Tabiques', rubroId: '4' },
  
  // 4.3 AISLACIONES
  { id: '4.3.1', codigo: '4.3.1', nombre: 'Capa aisladora vertical con hidrófugo incorporado', rubroId: '4' },
  { id: '4.3.2', codigo: '4.3.2', nombre: 'Reparación y conformación de cajón hidrófugo', rubroId: '4' },
  { id: '4.3.3', codigo: '4.3.3', nombre: 'Impermeabilización de cargas y sellado de filtraciones', rubroId: '4' },
  
  // 4.4 REVOQUES
  { id: '4.4.1', codigo: '4.4.1', nombre: 'Reparación de revoques exteriores e interiores grueso y fino', rubroId: '4.4' },
  { id: '4.4.2', codigo: '4.4.2', nombre: 'Revoque grueso reforzado bajo revestimiento cerámico', rubroId: '4.4' },
  { id: '4.4.3', codigo: '4.4.3', nombre: 'Azotado de concreto con Hidrófugo', rubroId: '4.4' },
  
  // 4.5 CONTRAPISOS
  { id: '4.5.1', codigo: '4.5.1', nombre: 'Reparación de Contrapiso espesor: 12 cm', rubroId: '4' },
  { id: '4.5.2', codigo: '4.5.2', nombre: 'Reparación de Carpeta de concreto de 3,00 cm', rubroId: '4' },
  { id: '4.5.3', codigo: '4.5.3', nombre: 'Junta de dilatación (contrapisos y pisos deportivos)', rubroId: '4' },
  { id: '4.5.4', codigo: '4.5.4', nombre: 'Contrapiso de H° con malla sima 6 mm', rubroId: '4' },
  
  // 5. REVESTIMIENTOS
  { id: '5.1', codigo: '5.1', nombre: 'Extracción limpieza, provisión y colocacion azulejos/ceramicos en baño/cocina', rubroId: '5' },
  
  // 6. PISOS, ZOCALOS, UMBRALES, SOLIAS Y ALFEIZARES
  // 6.1 INTERIORES
  { id: '6.1.1', codigo: '6.1.1', nombre: 'Pulido de piso granítico (a piedra fina)', rubroId: '6.1' },
  { id: '6.1.2', codigo: '6.1.2', nombre: 'Pulido de mosaico granitico (a piedra fina)', rubroId: '6.1' },
  { id: '6.1.3', codigo: '6.1.3', nombre: 'Pulido de pisos de madera', rubroId: '6.1' },
  { id: '6.1.4', codigo: '6.1.4', nombre: 'Extracción, reparación y provisión de piso granítico', rubroId: '6.1' },
  { id: '6.1.5', codigo: '6.1.5', nombre: 'Extracción, reparación y provisión de piso de madera', rubroId: '6.1' },
  { id: '6.1.6', codigo: '6.1.6', nombre: 'Extracción, reparación y provisión de piso de cerámico', rubroId: '6.1' },
  { id: '6.1.7', codigo: '6.1.7', nombre: 'Colocación de piso de goma', rubroId: '6.1' },
  { id: '6.1.8', codigo: '6.1.8', nombre: 'Extracción y colocación de tapete técnico vinílico para danza artística', rubroId: '6.1' },
  { id: '6.1.9', codigo: '6.1.9', nombre: 'Demolición de solado', rubroId: '6.1' },
  
  // 6.2 EXTERIORES
  { id: '6.2.1', codigo: '6.2.1', nombre: 'Extracción, reparación, provisión y colocación de baldosas exteriores 20 x 20', rubroId: '6' },
  { id: '6.2.2', codigo: '6.2.2', nombre: 'Extraccion, reparación, provisión y colocación de baldosas graniticas exteriores 40 x 40', rubroId: '6' },
  { id: '6.2.3', codigo: '6.2.3', nombre: 'Cemento alisado/rodillado (llaneado o rodillado mecanicamente)', rubroId: '6' },
  { id: '6.2.4', codigo: '6.2.4', nombre: 'Extracción, reparación, provisión y colocación de baldosas exteriores vereda reglamentaria', rubroId: '6' },
  { id: '6.2.5', codigo: '6.2.5', nombre: 'Revestimiento de escalones en granito reconstituido, incluye Canto vivo pulido y doble ranurado antideslizante en borde libre', rubroId: '6' },
  { id: '6.2.6', codigo: '6.2.6', nombre: 'Provisión y colocación de cintas adhesivas antideslizantes', rubroId: '6' },
  { id: '6.2.7', codigo: '6.2.7', nombre: 'Provisión y colocación de césped sintético', rubroId: '6' }
];

// Función para obtener tareas por rubro
export const getTareasByRubro = (rubroId: string): Tarea[] => {
  return TAREAS.filter(tarea => tarea.rubroId === rubroId);
};
