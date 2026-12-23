# Base de conocimiento — Taller Eléctrico

Generado por `verificar.mjs`; no editar a mano. Solo conocimiento general y normas públicas: nada copiado de manuales de fábrica.
Los datos marcados ⚠️ *verificar* son reglas prácticas que conviene confirmar.

## Bornes DIN 72552

| Borne | Nombre | Descripción |
|---|---|---|
| 15 | Positivo con contacto | Positivo que llega solo con la llave o el botón en contacto (ignición). |
| 30 | Positivo directo de batería | Positivo permanente, desde la batería, con o sin contacto. En un relé es la entrada de corriente que se conmuta. |
| 31 | Masa | Retorno a negativo de batería (masa, chasis). |
| 31b | Masa conmutada | Masa que pasa por un interruptor o módulo antes de llegar a masa. |
| 49 | Entrada del destellador | Alimentación del relé de intermitentes. |
| 49a | Salida del destellador | Salida intermitente hacia el interruptor de señalizadores. |
| 50 | Mando de partida | Señal de arranque hacia el solenoide (automático) del motor de partida. |
| 53 | Motor limpiaparabrisas | Alimentación del motor del limpiaparabrisas (53a, 53b… son variantes de velocidad y retorno; 53e es el freno del motor, no las luces de freno). |
| 54 | Luces de freno | Luces de freno (también en enchufes de remolque; 54g es antiniebla). |
| 56 | Focos principales | Alimentación de los focos delanteros. |
| 56a | Luz alta | Luz alta (larga) y su testigo. |
| 56b | Luz baja | Luz baja (corta). |
| 58 | Luces de posición | Luces de posición, traseras, de patente e iluminación de tablero. |
| 61 | Testigo de carga | Señal del alternador hacia la luz testigo de carga. |
| 75 | Accesorios | Positivo en posición de accesorios (radio, encendedor). |
| 85 | Bobina de relé (salida) | Extremo de la bobina del relé, normalmente hacia masa. En algunos circuitos 85 y 86 están al revés; en relés con diodo importa la polaridad. |
| 86 | Bobina de relé (entrada) | Extremo de la bobina del relé, normalmente hacia positivo. En algunos circuitos 85 y 86 están al revés; en relés con diodo importa la polaridad. |
| 87 | Salida del relé (normalmente abierta) | Se conecta con 30 cuando la bobina está energizada. |
| 87a | Salida del relé (normalmente cerrada) | Conectada con 30 cuando la bobina NO está energizada. |
| B+ | Salida del alternador | Salida de carga del alternador hacia el positivo de batería. |
| D+ | Excitación / testigo del alternador | Positivo de excitación del alternador, ligado a la luz testigo de carga. |
| DF | Campo del alternador | Conexión del campo (rotor) hacia el regulador. |
| L | Intermitente izquierdo | Salida a los señalizadores izquierdos. Ojo: en alternadores de marcas asiáticas, "L" es la luz testigo de carga, no el intermitente. |
| R | Intermitente derecho | Salida a los señalizadores derechos. |

## Colores de cable

| Color | IEC | Alemán | Japonés |
|---|---|---|---|
| negro | BK | SW | B |
| blanco | WH | WS | W |
| rojo | RD | RT | R |
| verde | GN | GN | G |
| azul | BU | BL | L |
| amarillo | YE | GE | Y |
| café | BN | BR | BR |
| gris | GY | GR | GR |
| naranjo | OG | OR | O |
| violeta | VT | VI | V |
| rosado | PK | RS | P |
| verde claro | — | — | LG |
| celeste | — | — | SB |

Ojo con la "L": en la nomenclatura japonesa es AZUL (porque B ya es negro). En la nomenclatura alemana "BL" es azul y en la IEC "BU" es azul. Un cable "G-Y" o "GN/YE" es verde con franja amarilla: el primer color es la base, el segundo la franja.

## Fusibles de cuchilla

| Amperes | Color |
|---|---|
| 1 A | negro |
| 2 A | gris |
| 3 A | violeta |
| 4 A | rosado |
| 5 A | beige |
| 7,5 A | café |
| 10 A | rojo |
| 15 A | azul |
| 20 A | amarillo |
| 25 A | transparente o blanco |
| 30 A | verde |
| 35 A | verde azulado |
| 40 A | naranjo |

## Tipos de fusible

- **Fusible de cuchilla estándar (ATO/ATC)**: El más común en cajas de fusibles antiguas y de motor.
- **Fusible mini**: Más pequeño que el estándar; mismo código de colores.
- **Fusible micro2 / micro3**: Muy pequeños, usados en vehículos recientes; micro3 tiene tres patas y protege dos circuitos. Ambos son de 32 V; micro2 va de 3 a 30 A y micro3 de 3 a 15 A (hoja técnica Littelfuse).
- **Fusible maxi**: Cuchilla grande para corrientes altas (20 a 120 A aprox.), en la caja del motor.
- **Fusible de cartucho (tipo J)**: Caja cuadrada con terminales hembra, para circuitos de alta corriente.
- **Eslabón fusible (fusible link)**: Tramo de cable más delgado que se funde ante una sobrecarga fuerte; protege circuitos principales.
- **Megafusible / fusible de banda**: Platina atornillada, para la salida principal de batería o del alternador.

## Calibres

| AWG | mm² |
|---|---|
| 22 | 0,33 |
| 20 | 0,52 |
| 18 | 0,82 |
| 16 | 1,31 |
| 14 | 2,08 |
| 12 | 3,31 |
| 10 | 5,26 |
| 8 | 8,37 |
| 6 | 13,3 |
| 4 | 21,2 |
| 2 | 33,6 |
| 1/0 | 53,5 |

Secciones habituales de cable automotriz en mm². Al reparar, usar la misma sección o una mayor, nunca menor.

## Conector OBD-II

| Pin | Función |
|---|---|
| 2 | Bus SAE J1850 positivo (Ford PWM / GM VPW) |
| 4 | Masa de chasis |
| 5 | Masa de señal |
| 6 | CAN alto (ISO 15765-4) |
| 7 | Línea K (ISO 9141-2 / ISO 14230-4) |
| 10 | Bus SAE J1850 negativo (solo Ford PWM) |
| 14 | CAN bajo (ISO 15765-4) |
| 15 | Línea L (ISO 9141-2 / ISO 14230-4) |
| 16 | Positivo de batería permanente |

Los pines 1, 3, 8, 9, 11, 12 y 13 quedan a criterio del fabricante. Que un pin esté presente no significa que el auto use ese protocolo: la mayoría de los autos usan solo algunos.

## Componentes

### Batería

Guarda energía y alimenta todo con el motor apagado; entrega la corriente alta del arranque.

**Cómo probar:**
- Voltaje en reposo (motor apagado, sin consumos, idealmente tras varias horas): ver tabla de carga de batería.
- Prueba de carga o de arranque: el voltaje no debe caer demasiado al dar partida.
- Revisar bornes sulfatados o sueltos: una mala conexión se comporta como batería baja.

**Fallas típicas:** Batería descargada o con celda muerta; Bornes sulfatados o flojos; Consumo parásito que la descarga con el auto detenido.

### Fusible

Se corta cuando pasa más corriente de la que soporta, para proteger el cableado.

**Cómo probar:**
- Con el circuito energizado: medir voltaje en ambos lados del fusible respecto a masa; deben ser iguales.
- Fuera del circuito: continuidad casi cero ohms entre sus patas.
- La mirada no basta: un fusible puede verse sano y estar cortado en la soldadura de la pata.

**Fallas típicas:** Quemado por cortocircuito o consumo excesivo; Pata con falso contacto en la caja; Corrosión en el portafusible.

### Relé

Interruptor accionado por un electroimán: una corriente pequeña en la bobina (85-86) conecta una corriente grande (30-87).

**Cómo probar:**
- Bobina (85-86): resistencia de unas decenas de ohms; abierta (infinito) = bobina cortada.
- Aplicar 12 V a la bobina: debe hacer clic y quedar continuidad entre 30 y 87.
- Mejor prueba: con el relé en su base, medir voltaje en 87 cuando se activa; un contacto quemado puede dar continuidad pero no soportar la corriente.

**Fallas típicas:** Bobina cortada; Contactos quemados o pegados; Terminales sueltos en la base.

*Nota:* Algunos relés traen diodo o resistencia en la bobina: ahí importa la polaridad de 85 y 86. Hay relés de 4 patas (sin 87a).

### Interruptor

Abre o cierra un circuito a mano o por un mecanismo (pedal, puerta, palanca).

**Cómo probar:**
- Voltaje de entrada con respecto a masa.
- Accionarlo y medir voltaje de salida; caída entre entrada y salida casi nula con el circuito trabajando.
- Fuera del circuito: continuidad en una posición y circuito abierto en la otra.

**Fallas típicas:** Contactos gastados o sulfatados; Mal ajustado (ej. interruptor de freno); Conector con falso contacto.

### Conmutador

Interruptor de dos posiciones: une el borne común (C) con la salida 1 o con la salida 2. Así funcionan el botón de alzavidrios, el cambio de luces bajas y altas y la palanca de intermitentes.

**Cómo probar:**
- Fuera del circuito: continuidad entre C y la salida que corresponde a cada posición, y circuito abierto con la otra.
- En el circuito: accionarlo y medir voltaje en la salida que debería quedar energizada.
- Algunos tienen una posición central en que C no queda unido a ninguna salida (palanca de intermitentes).

**Fallas típicas:** Contactos gastados o sulfatados; Funciona en una posición y en la otra no; Conector con falso contacto.

### Ampolleta

Filamento que se calienta y da luz. Las de doble filamento (posición y freno) tienen tres contactos.

**Cómo probar:**
- Continuidad del filamento (baja resistencia en frío).
- En el portalámparas: voltaje entre positivo y masa con el circuito activado.

**Fallas típicas:** Filamento cortado; Portalámparas sulfatado; Masa deficiente (luz débil o que prende otra luz).

### Luz LED

Diodo que emite luz; tiene polaridad y muchas veces trae su propio circuito interno.

**Cómo probar:**
- Verificar alimentación y masa en el conector.
- No se prueba como una ampolleta: el multímetro en continuidad no siempre la enciende.

**Fallas típicas:** Módulo LED interno dañado; Polaridad invertida; Alerta de ampolleta quemada si se reemplaza una ampolleta por LED.

### Motor eléctrico

Convierte electricidad en giro: ventiladores, limpiaparabrisas, alzavidrios, bomba de combustible.

**Cómo probar:**
- Alimentación y masa en el conector con el circuito activado.
- Si hay voltaje y masa pero no gira: motor dañado o trabado.
- Consumo con pinza amperimétrica: un motor gastado consume más de lo normal.

**Fallas típicas:** Carbones gastados; Bobinado cortado; Trabado mecánicamente (consume mucho y quema fusibles).

### Solenoide

Bobina que mueve un núcleo: automático de partida, inyectores, válvulas, seguros eléctricos.

**Cómo probar:**
- Resistencia de la bobina (según especificación del fabricante).
- Voltaje en el conector al activarlo.

**Fallas típicas:** Bobina cortada; Núcleo trabado.

### Motor de partida

Motor de alta corriente que gira el motor para arrancar. Su automático (solenoide) recibe la señal 50 y conecta el positivo 30 al motor.

**Cómo probar:**
- Voltaje en el borne 50 al dar partida.
- Voltaje en el borne 30 al dar partida (no debe caer mucho respecto a la batería).
- Caída de voltaje en el cable positivo y en la masa mientras se da partida.

**Fallas típicas:** Automático con contactos gastados (hace clic y no gira); Carbones o bujes gastados; Mala masa del motor o caja.

### Alternador

Genera electricidad con el motor en marcha para cargar la batería y alimentar los consumos. El regulador controla el voltaje.

**Cómo probar:**
- Voltaje de batería con el motor en marcha (ver valores de carga).
- Repetir con consumos encendidos (luces, ventilador, desempañador).
- Caída de voltaje entre B+ del alternador y el positivo de batería con carga.

**Fallas típicas:** Regulador dañado (carga de más o de menos); Diodos dañados (consumo o ruido); Carbones gastados; Correa floja.

*Nota:* En muchos autos recientes el computador controla la carga y el voltaje varía a propósito (carga inteligente): no confundir con una falla.

### Bocina

Membrana que vibra con un electroimán.

**Cómo probar:**
- Voltaje y masa en el conector al presionar el botón.
- Probarla directo a batería con cables con fusible.

**Fallas típicas:** Bocina dañada o con agua; Contacto de la bocina en el volante (cinta del airbag); Relé.

### Sensor de temperatura (NTC)

Resistencia que baja a medida que sube la temperatura (NTC). El computador le manda una referencia y lee el voltaje.

**Cómo probar:**
- Resistencia en frío y en caliente: debe bajar al calentarse.
- Comparar con la tabla de resistencia del fabricante.
- Con el conector puesto: voltaje de señal que cambia con la temperatura.

**Fallas típicas:** Sensor cortado (lectura de temperatura muy baja); Sensor en corto (lectura muy alta); Conector sulfatado.

### Módulo electrónico (ECU, BCM…)

Computador que lee sensores e interruptores y controla actuadores. Puede comunicarse con otros módulos por red (CAN, LIN).

**Cómo probar:**
- Antes de culparlo: revisar todas sus alimentaciones, masas y la red.
- Leer códigos de falla y datos en vivo con el escáner.
- Comprobar si la orden de salida llega (o el módulo ve la entrada) con el escáner o midiendo.

**Fallas típicas:** Falta de alimentación o masa del módulo; Agua o corrosión; Falla interna (menos frecuente de lo que se cree).

### Computador del motor (con pines separados)

Computador que recibe positivo permanente y de contacto, da masa a los actuadores (S1 a S4) y alimenta con 5 V a los sensores.

**Cómo probar:**
- Medir todas sus alimentaciones y masas antes de culparlo.
- Con el escáner, comprobar si da la orden y si ve la señal del sensor.
- Comprobar que entregue 5 V a los sensores.

**Fallas típicas:** Falta de alimentación o masa; Un sensor en corto que baja los 5 V; Agua o corrosión en el conector.

### Bobina de encendido

Transformador que eleva los 12 V a miles de volts para la chispa.

**Cómo probar:**
- Alimentación: 12 V en el positivo con contacto.
- Cambiarla con la de otro cilindro: si la falla se mueve, es la bobina.
- No acercar las manos ni el tester a la salida de alta tensión.

**Fallas típicas:** Bobinado cortado o en corto; Fuga de chispa por la goma; Conector suelto.

### Resistencia calefactora

Convierte la corriente en calor, como en la luneta trasera.

**Cómo probar:**
- Medir 12 V en su positivo y masa buena en el otro extremo, funcionando.

**Fallas típicas:** Línea o terminal cortado.

### Resistencia de terminación CAN

Resistencia de 120 ohms en cada punta de la red CAN. Suele venir dentro de un módulo.

**Cómo probar:**
- Con la batería desconectada, medir entre CAN alto y CAN bajo: cerca de 60 ohms con las dos puntas.

**Fallas típicas:** Módulo de la punta desconectado.

### Motor del limpiaparabrisas

Motor de dos velocidades con un cable para cada una.

**Cómo probar:**
- Medir 12 V en el cable de cada velocidad con la palanca en esa posición.
- Si hay 12 V y masa buena y no gira, revisar el varillaje antes de cambiarlo.

**Fallas típicas:** Escobillas gastadas; Varillaje trabado; Masa deficiente.

### Toma de 12 V

Contacto central positivo y costado metálico a masa.

**Cómo probar:**
- 12 V entre el centro y el costado.

**Fallas típicas:** Moneda o clip adentro; Contacto central hundido.

### Sensor de oxígeno con calefactor

Mide el oxígeno del escape. Lleva un calefactor para trabajar luego de partir.

**Cómo probar:**
- Calefactor: unos pocos ohms entre sus dos cables.
- Señal: ver el dato en vivo con motor caliente.

**Fallas típicas:** Calefactor quemado; Cable rozado con el escape; Sensor contaminado.

### Sensor de tres cables

Recibe 5 V y masa del computador y devuelve una señal variable.

**Cómo probar:**
- Medir 5 V y masa en el conector.
- Mover lo que mide y ver que la señal cambie pareja.

**Fallas típicas:** Conector sulfatado; Pista gastada; Cable de señal cortado.

### Sensor de presión del múltiple con temperatura

Mide el vacío del múltiple y la temperatura del aire en una sola pieza.

**Cómo probar:**
- 5 V y masa en el conector.
- La señal de presión baja en ralentí y sube al acelerar.

**Fallas típicas:** Conector sulfatado; Manguera o sello con fuga; Sensor sucio con aceite.

### Cuerpo de aceleración electrónico

Un motor abre la mariposa y dos sensores informan cuánto abrió.

**Cómo probar:**
- 5 V y masa en el conector.
- Las dos señales cambian sin saltos y al revés una de la otra.
- Motor: pocos ohms entre sus dos pines.

**Fallas típicas:** Carbón en la mariposa; Pista gastada; Falta de adaptación después de limpiar.

### Pedal del acelerador electrónico

Dos sensores separados informan cuánto se pisa.

**Cómo probar:**
- 5 V y masa en los dos sensores.
- Las dos señales suben parejo al pisar.

**Fallas típicas:** Pista gastada; Conector flojo.

### Sensor de posición de efecto Hall

Entrega una señal que sube y baja con cada diente.

**Cómo probar:**
- Alimentación y masa en el conector.
- La señal cambia con el motor girando.

**Fallas típicas:** Aceite en el conector; Falla en caliente; Cable de señal cortado.

### Sensor magnético de dos cables

Genera voltaje alterno cuando pasan los dientes. No recibe alimentación.

**Cómo probar:**
- Resistencia entre sus dos pines, en frío y en caliente.
- Voltaje alterno con la rueda girando.

**Fallas típicas:** Bobina cortada en caliente; Limadura en la punta; Distancia incorrecta.

### Sensor de detonación

Un cristal que genera una señal pequeña con cada golpe del motor.

**Cómo probar:**
- No debe haber continuidad entre sus dos pines.
- Aparece señal al golpear suave el block.

**Fallas típicas:** Apriete incorrecto; Malla del cable cortada.

### Bobina de encendido de dos salidas

Dos bobinas en una pieza. Cada una da chispa a dos cilindros a la vez.

**Cómo probar:**
- 12 V en su positivo con contacto.
- Las dos mitades marcan la misma resistencia.
- Pulso en cada mando con el motor girando.

**Fallas típicas:** Una mitad cortada; Carcasa trizada; Cables de bujía viejos.

### Sensor de velocidad de rueda

Lee el giro de la rueda en una pista magnética o corona dentada.

**Cómo probar:**
- Comparar las cuatro ruedas en el dato en vivo.
- Revisar el cable donde se dobla y la limpieza de la pista.

**Fallas típicas:** Cable cortado; Pista sucia o golpeada; Rodamiento con juego.

### Módulo del ABS

Unidad hidráulica con su módulo: maneja bomba, válvulas y lee los sensores de rueda.

**Cómo probar:**
- Medir sus tres alimentaciones y la masa.
- Leer códigos y datos en vivo.

**Fallas típicas:** Fusible de bomba cortado; Masa sulfatada; Falla interna de la bomba.

### Módulo en la red CAN

Módulo que conversa con los demás por la red CAN.

**Cómo probar:**
- Medir su alimentación y su masa.
- Ver si el escáner puede entrar a ese módulo.

**Fallas típicas:** Sin alimentación o masa; Conector con agua.

### Conector de diagnóstico OBD2

Conector del escáner: 16 positivo, 4 y 5 masa, 6 CAN alto, 14 CAN bajo.

**Cómo probar:**
- 12 V entre 16 y 4.
- Con la batería desconectada, cerca de 60 ohms entre 6 y 14.

**Fallas típicas:** Fusible cortado; Pines hundidos.

### Diodo

Deja pasar la corriente en un solo sentido. Se usa para aislar circuitos o absorber el pico de una bobina.

**Cómo probar:**
- Multímetro en prueba de diodo: conduce en un sentido (unos 0,5 a 0,7 V) y no en el otro.

**Fallas típicas:** En corto (conduce en ambos sentidos); Abierto (no conduce).

### Punto de masa

Unión de cables o terminal atornillado a la carrocería o al motor, que cierra el circuito hacia el negativo.

**Cómo probar:**
- Caída de voltaje entre el punto de masa y el negativo de batería con el circuito trabajando.
- Revisar tornillo, óxido y pintura bajo el terminal.

**Fallas típicas:** Óxido o pintura bajo el terminal; Tornillo suelto; Masa compartida que afecta a varios circuitos a la vez.

### Empalme

Unión de varios cables dentro del arnés. Si falla, afecta a todos los cables que pasan por él.

**Cómo probar:**
- Caída de voltaje o continuidad entre los cables que entran y salen.

**Fallas típicas:** Corrosión por humedad; Soldadura o engarce suelto.

### Conector

Une partes del arnés o un componente con el arnés. Cada cavidad lleva un número.

**Cómo probar:**
- Revisar que el terminal hembra apriete el macho (prueba de tensión de terminal).
- Buscar pines empujados hacia atrás, corrosión y sellos dañados.
- Medir por detrás del conector sin dañar los sellos.

**Fallas típicas:** Terminal abierto o flojo; Corrosión; Pin retraído (no hace contacto aunque el conector esté puesto).

## Pruebas de medición

### Voltaje (respecto a masa)

- **Cómo:** Multímetro en V de corriente continua. Punta negra en masa buena (o negativo de batería), punta roja en el punto a medir, con el circuito ACTIVADO.
- **Para qué:** Saber si la alimentación llega hasta un punto.
- **Cuidado:** Medir sin carga (componente desconectado) puede mostrar 12 V aunque haya una mala conexión: el voltaje "aparece" pero no soporta corriente. Por eso se complementa con caída de voltaje.

### Caída de voltaje

- **Cómo:** Multímetro en V, una punta en cada extremo del tramo a revisar (por ejemplo, del borne positivo de batería al borne 30 del motor de partida), con el circuito TRABAJANDO.
- **Para qué:** Encontrar resistencias indeseadas (conexiones sulfatadas, cables dañados, masas malas) que una prueba de continuidad no detecta.
- **Cuidado:** Solo vale con corriente circulando: con el circuito apagado siempre marca cero.

### Continuidad / resistencia

- **Cómo:** Multímetro en ohms o continuidad, con el circuito SIN alimentación y el tramo desconectado en un extremo.
- **Para qué:** Seguir un cable de un punto a otro, o comprobar una bobina, un fusible o un filamento.
- **Cuidado:** Nunca medir ohms en un circuito energizado. Un solo hilo de cobre sano da continuidad aunque el cable esté casi cortado: no prueba que soporte corriente.

### Corriente (amperes)

- **Cómo:** Pinza amperimétrica alrededor del cable (sin cortarlo), o multímetro en serie solo para corrientes bajas y respetando el fusible del instrumento.
- **Para qué:** Ver si un componente consume lo normal y medir consumos parásitos con el auto detenido.
- **Cuidado:** No poner el multímetro en serie en circuitos de alta corriente (partida, ventiladores): se quema su fusible o el instrumento.

### Consumo parásito (batería que se descarga)

- **Cómo:** Pinza amperimétrica (o amperímetro en serie en el negativo) con todo apagado, puertas cerradas (o el sensor engañado) y esperando que los módulos "se duerman". Luego sacar fusibles uno a uno hasta ver qué circuito baja el consumo.
- **Para qué:** Encontrar qué circuito descarga la batería con el auto estacionado.
- **Cuidado:** Los módulos pueden tardar desde minutos hasta bastante más en dormirse según el auto, y abrir una puerta o desconectar la batería los despierta. El consumo aceptable depende del vehículo: usar el dato del fabricante si existe.

## Carga de batería en reposo

| Voltaje | Carga |
|---|---|
| 12,6 o más V | Aprox. 100 % |
| 12,4 V | Aprox. 75 % |
| 12,2 V | Aprox. 50 % |
| 12,0 V | Aprox. 25 % |
| 11,9 o menos V | Descargada |

Las baterías AGM y EFB tienen valores algo más altos. Medir justo después de cargar o de manejar da un valor engañosamente alto: esperar o encender las luces un minuto para quitar la "carga superficial".

## Valores de referencia

- **Voltaje de carga con el motor en marcha:** Aprox. 13,5 a 14,8 V (en ralentí, sin consumos: cerca de 13,8 a 14,2 V). Más alto con frío y más bajo con calor. Sobre 15 V indica sobrecarga (regulador). Con carga inteligente (controlada por el computador) el voltaje varía a propósito: revisar el sistema del auto antes de diagnosticar. Manda siempre el valor del fabricante del vehículo.
- **Voltaje mínimo de batería durante la partida:** No debería bajar de 9,6 V (a unos 21 °C); en frío el mínimo baja (unos 8,5 V a −18 °C). Es el mismo umbral de la prueba de carga (la mitad de los CCA por 15 segundos). Solo vale con la batería cargada (12,4 V o más en reposo). Muchas guías consideran sano quedar sobre 10 V. Un valor menor indica batería débil, mala conexión o un motor de partida que consume de más.
- **Caída de voltaje en una conexión o interruptor:** Idealmente 0,1 V o menos; más de 0,2 V se repara. Medida con el circuito funcionando (con corriente pasando). Los fabricantes pueden dar sus propios límites por punto.
- **Caída de voltaje en los cables de partida (dando partida):** Lado positivo completo: 0,5 V como meta (las fuentes aceptan hasta 0,6 a 0,8 V). Lado de masa: 0,2 V o menos. Las fuentes no coinciden en un único total: se muestra el rango. Si el fabricante del vehículo da su valor, usar ese.
- **Resistencia entre CAN alto y CAN bajo (pines 6 y 14 del OBD-II):** Aprox. 60 Ω. Medida con la batería desconectada. Son dos resistencias de 120 Ω en paralelo en los extremos de la red; unos 120 Ω indica que falta una, y casi 0 Ω indica cables en corto. Solo aplica a la red CAN de alta velocidad que llega al conector.
- **Resistencia de la bobina de un relé de 12 V común:** Del orden de 85 a 120 Ω (hay modelos fuera de ese rango). Hojas técnicas: Hella mini 90 Ω, TE 85 y 119 Ω; algunos llegan a 250 Ω. Lo exacto está en la hoja del relé. Infinito = bobina cortada; cerca de 0 = bobina en corto.
- **Voltaje de referencia de los sensores (cable de alimentación del sensor):** Muy cerca de 5 V, con contacto puesto. Lo entrega el computador a sensores como el del acelerador (TPS/APP) o el de presión (MAP). Si falta, revisar el cable y el computador: un sensor en corto puede botar la referencia de varios sensores a la vez.
- **Señal del sensor de posición de mariposa (TPS), tipo analógico:** Desde aprox. 1 V o menos con mariposa cerrada, subiendo parejo hasta cerca de 5 V a fondo. Lo importante es que suba sin saltos: mover lento entre 0 y 20 % y ver que no caiga de golpe. Los pedales electrónicos usan dos señales y algunos sensores son digitales: ahí mandan los valores del fabricante.
- **Señal del sensor de presión del múltiple (MAP), tipo analógico:** Aprox. 1 a 2 V en ralentí (mucho vacío) y 4,5 a 5 V acelerando a fondo. Con contacto y motor apagado marca la presión atmosférica (voltaje alto). Algunos Ford usan MAP digital: se mide en Hz (unos 100 Hz o menos en ralentí, 150 Hz o más a fondo).
- **Señal de la sonda lambda de zirconio (banda angosta):** Oscila entre aprox. 0,1 V (pobre) y 0,9 V (rica), cruzando 0,45 V varias veces por segundo. Solo con motor caliente y la sonda a temperatura (lazo cerrado). Una señal lenta o plana indica sonda, calefactor o cableado. Las sondas de banda ancha (A/F) funcionan distinto: no aplicar este rango.
- **Resistencia de la bobina de un inyector de gasolina:** Alta impedancia: 12 a 16 Ω. Baja impedancia: 1 a 4 Ω. Medir desconectado. Comparar entre inyectores del mismo motor: uno muy distinto a los demás es sospechoso. Los inyectores diésel y de inyección directa tienen valores propios.
- **Batería en reposo (varias horas sin uso, todo apagado):** 12,4 a 12,7 V (12,6 V o más = cargada; 12,2 V ≈ media carga; menos de 12,0 V = descargada). Las AGM/EFB marcan algo más. Recién cargada o recién manejado el auto da un valor engañosamente alto: esperar o encender las luces un minuto.
- **Consumo parásito con el auto cerrado y los módulos dormidos:** Menos de 50 mA en la mayoría de los autos (algunos con mucha electrónica aceptan hasta unos 85 mA). Medir con pinza o amperímetro en el negativo, después de que los módulos se duerman (de minutos a más de media hora). Abrir una puerta los despierta.
- **Caída de voltaje en una masa (con el circuito trabajando):** Menos de 0,2 V en masas de motores y consumos; menos de 0,1 V en masas de sensores y computadores. Una punta en la carcasa o pin de masa del componente y la otra en el negativo de la batería, con el componente funcionando.
- **Voltaje en el conector de una ampolleta, motor o actuador funcionando:** Voltaje de batería menos 0,5 V como máximo (con 12,6 V en batería: 12,1 V o más). Medir con el componente conectado y trabajando (pinchando por atrás del conector). Si cae más, buscar la mala conexión con caída de voltaje por tramos: fusible, relé, interruptor, conector.
- **Resistencia del primario de una bobina de encendido (2 cables de baja):** Aprox. 0,4 a 2 Ω (secundario, si tiene borne de alta: aprox. 6 a 15 kΩ) ⚠️ *verificar*. Las bobinas con módulo integrado (3 o 4 cables) no se miden así: revisar alimentación 12 V, masa y la señal del computador.
- **Sensor de temperatura NTC (refrigerante ECT, aire IAT, evaporador, aceite de caja):** Aprox. 2 a 3 kΩ a 20 °C y 200 a 400 Ω con motor caliente (80-90 °C). Señal: aprox. 2,5 a 3 V en frío y 0,5 a 1 V caliente ⚠️ *verificar*. Baja la resistencia al calentarse. Comparar con el escáner: la temperatura que lee debe parecerse a la real.
- **Sensor CKP/CMP o de velocidad inductivo (2 cables):** Aprox. 200 a 1.000 Ω; abierto o 0 Ω = malo. Al dar partida genera voltaje alterno (más de 0,2 V AC) ⚠️ *verificar*. Los de efecto Hall o magnetorresistivos (3 cables) no se miden en ohms: revisar alimentación 5 o 12 V, masa y que la señal conmute.
- **Sensor de rueda del ABS:** Pasivo (inductivo, 2 cables): aprox. 0,8 a 2 kΩ. Activo: no se mide en ohms; con contacto, aprox. 12 V de alimentación desde el módulo ⚠️ *verificar*. En el activo la señal es una corriente que sube y baja (aprox. 7 y 14 mA) al girar la rueda: se ve mejor con el escáner.
- **Voltaje de CAN alto y CAN bajo respecto a masa (contacto puesto):** Ambos cerca de 2,5 V. Con el multímetro: CAN alto aprox. 2,6 a 3,0 V y CAN bajo aprox. 2,0 a 2,4 V; sumados dan cerca de 5 V. Un cable en 0 V o en 12 V indica corto a masa o a positivo.
- **Circuito de airbag o pretensor:** NO medir con multímetro (puede activarse). Con el escáner: resistencia del circuito aprox. 2 a 3 Ω por detonador. Desconectar batería y esperar lo que indique el fabricante antes de desconectar un airbag. Usar simulador de carga para diagnosticar.
- **Resistencia de un parlante:** Aprox. 4 Ω (algunos 2 u 8 Ω); abierto = bobina cortada. undefined
- **Resistencia de un solenoide de caja automática:** De cambio (on/off): aprox. 10 a 30 Ω. De presión lineal (VFS/PWM): aprox. 2 a 8 Ω ⚠️ *verificar*. Medir en el conector de la caja con el contacto cortado. Varía por marca: compara entre solenoides iguales.
- **Bobina del embrague del compresor de A/C:** Aprox. 2 a 5 Ω; con el A/C pedido debe llegarle voltaje de batería menos 0,5 V ⚠️ *verificar*. Separación (luz) del embrague: aprox. 0,3 a 0,6 mm.

## Circuitos tipo (referencia general, no de un modelo)

### Luces de freno

Al pisar el freno, el interruptor del pedal cierra el circuito y se encienden las luces de freno.

**Componentes:** Batería, Fusible de luces de freno, Interruptor del pedal de freno, Luz de freno izquierda, Luz de freno derecha, Tercera luz de freno, Masa trasera.

**Diagnóstico:**
1. ¿Fallan todas las luces de freno o solo una? Esperado: Si falla una sola, ir directo a su ampolleta, portalámparas y masa (último paso).
2. Revisar el fusible de luces de freno. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto según el auto). Esperado: 12 V en ambos lados. Si no: Fusible cortado: reemplazar por el MISMO amperaje y buscar el corto si se vuelve a quemar.
3. Entrada del interruptor del pedal. Medir *voltaje (respecto a masa)* en cable de entrada del interruptor (pedal suelto). Esperado: 12 V. Si no: Corte entre el fusible y el interruptor.
4. Salida del interruptor del pedal. Medir *voltaje (respecto a masa)* en cable de salida del interruptor (pedal pisado). Esperado: 12 V con el pedal pisado y 0 V con el pedal suelto. Si no: Interruptor dañado o mal ajustado.
5. Alimentación en el portalámparas. Medir *voltaje (respecto a masa)* en positivo del portalámparas (pedal pisado). Esperado: 12 V. Si no: Corte en el cable entre el interruptor y la luz.
6. Masa del portalámparas y ampolleta. Medir *caída de voltaje* en masa del portalámparas a negativo de batería (pedal pisado). Esperado: 0,1 V o menos; más de 0,2 V se repara. Si no: Masa deficiente; si la masa está bien, revisar la ampolleta y el portalámparas.

**Variantes:**
- En muchos autos recientes el interruptor del pedal le avisa a un módulo (BCM) y es el módulo el que enciende las luces; el interruptor también informa al computador del motor y al control de crucero.
- Con luces LED, una falla puede estar dentro del grupo óptico y no en la "ampolleta".
- Si al pisar el freno se encienden luces que no corresponden (o se apaga la de posición), suele ser una masa compartida deficiente.

### Sistema de partida

La llave (o el botón) en posición de partida activa el relé de partida; este manda 12 V al borne 50 del automático, que conecta el positivo grueso (30) al motor de partida.

**Componentes:** Batería, Fusible del relé de partida, Contacto (posición de partida), Interruptor de neutro / embrague, Relé de partida, Motor de partida, Masa motor / caja.

**Diagnóstico:**
1. Estado de la batería. Medir *voltaje (respecto a masa)* en bornes de la batería (motor apagado, en reposo). Esperado: 12,4 V o más (12,6 V = cargada; 12,2 V = media carga). Si no: Cargar o probar la batería antes de seguir.
2. ¿Qué hace al dar partida: nada, un clic, o gira lento? Esperado: Nada → revisar mando (pasos siguientes). Clic sin giro → borne 30, cables y automático. Gira lento → batería, cables y masas.
3. Señal en el borne 50. Medir *voltaje (respecto a masa)* en borne 50 del motor de partida (dando partida). Esperado: Cercano al voltaje de batería. Si no: Falla en el mando: revisar relé, fusible, contacto e interruptor de neutro/embrague.
4. Voltaje en el borne 30 al dar partida. Medir *voltaje (respecto a masa)* en borne 30 del motor de partida (dando partida). Esperado: Igual o casi igual al de la batería en ese momento. Si no: Pérdida en el cable positivo o sus terminales.
5. Caída de voltaje en el lado positivo. Medir *caída de voltaje* en borne + de batería a borne 30 (dando partida). Esperado: 0,5 V o menos (límite: 0,6 a 0,8 V). Si no: Cable o terminales positivos con resistencia: limpiar o reemplazar.
6. Caída de voltaje en la masa. Medir *caída de voltaje* en carcasa del motor de partida a borne − de batería (dando partida). Esperado: 0,2 V o menos. Si no: Masa de motor o caja deficiente.
7. Si llegan 50 y 30 buenos y las masas están bien pero no gira. Esperado: —. Si no: Motor de partida o su automático dañado.

**Variantes:**
- Autos antiguos: sin relé, la llave alimenta directo el borne 50.
- Autos con botón de encendido o inmovilizador: el computador decide si activa el relé; si no hay señal, revisar llave/inmovilizador con escáner.
- Cajas automáticas: el interruptor es de posición P/N; manuales: de embrague pisado (no todos los autos lo tienen).

### Sistema de carga (alternador)

Con el motor en marcha el alternador entrega corriente por B+ a la batería. La luz testigo se apaga cuando el alternador carga.

**Componentes:** Batería, Fusible principal / eslabón fusible, Alternador, Contacto (15), Testigo de carga, Masa motor.

**Diagnóstico:**
1. Batería en reposo. Medir *voltaje (respecto a masa)* en bornes de la batería (motor apagado). Esperado: 12,4 V o más. Si no: Cargar la batería y probarla: una batería mala hace parecer que el alternador no carga.
2. Testigo de carga. Esperado: Encendido con contacto y motor apagado; se apaga al arrancar. Si no: Si no enciende con contacto: ampolleta, circuito del testigo o alternador sin excitación.
3. Voltaje de carga. Medir *voltaje (respecto a masa)* en bornes de la batería (motor en marcha). Esperado: 13,5 a 14,8 V; sobre 15 V hay sobrecarga. Si no: Bajo: correa, conexiones o alternador. Alto: regulador.
4. Carga con consumos. Medir *voltaje (respecto a masa)* en bornes de la batería (motor en marcha con luces, ventilador y desempañador encendidos). Esperado: Que se mantenga entre 13,5 y 14,8 V (puede bajar un poco). Si no: Alternador que no da la corriente necesaria.
5. Pérdida en el cable de carga. Medir *caída de voltaje* en B+ del alternador a borne + de batería (motor en marcha con consumos). Esperado: Pocas décimas de volt como máximo. Si no: Fusible principal, cable o terminal con resistencia.

**Variantes:**
- Muchos autos japoneses rotulan los bornes del alternador como B, L (testigo), S (sensado) e IG.
- En autos recientes el computador controla el alternador (carga inteligente) y puede tener sensor de batería en el borne negativo: el voltaje varía a propósito.

### Electroventilador del radiador

Cuando el motor se calienta, un termocontacto o el computador del motor manda a masa la bobina del relé, y el relé alimenta el ventilador.

**Componentes:** Batería, Fusible del ventilador (potencia), Fusible de mando (contacto), Relé del ventilador, Electroventilador, Computador del motor o termocontacto, Masa.

**Diagnóstico:**
1. Probar el ventilador directo. Esperado: Gira alimentándolo con cables con fusible desde la batería. Si no: Ventilador dañado o trabado.
2. Potencia en el relé. Medir *voltaje (respecto a masa)* en borne 30 del relé (en la base) (cualquiera). Esperado: 12 V. Si no: Fusible de potencia o cable.
3. Mando del relé (positivo). Medir *voltaje (respecto a masa)* en borne 86 del relé (en la base) (contacto encendido). Esperado: 12 V. Si no: Fusible de mando o cable.
4. Orden de encendido. Medir *voltaje (respecto a masa)* en borne 85 del relé (motor caliente, o activación con escáner). Esperado: Baja a casi 0 V cuando se ordena encender. Si no: El mando no ordena: revisar sensor de temperatura, termocontacto o computador (con escáner).
5. Relé. Medir *voltaje (respecto a masa)* en borne 87 del relé (orden de encendido activa). Esperado: 12 V. Si no: Relé dañado.
6. Masa del ventilador. Medir *caída de voltaje* en negativo del ventilador a borne − de batería (ventilador funcionando). Esperado: Casi 0 V. Si no: Masa deficiente.

**Variantes:**
- Muchos autos tienen dos velocidades (dos relés o una resistencia) o dos ventiladores.
- Los autos recientes pueden usar un módulo de control por PWM en vez de relés: el ventilador cambia de velocidad gradualmente.
- El aire acondicionado también suele pedir el ventilador.

### Bocina

Al presionar el botón, se cierra la masa de la bobina del relé de bocina y el relé alimenta la bocina.

**Componentes:** Batería, Fusible de bocina, Relé de bocina, Bocina, Botón de bocina (en el volante), Masa.

**Diagnóstico:**
1. Probar la bocina directo. Esperado: Suena alimentándola con cables con fusible desde la batería. Si no: Bocina dañada.
2. Fusible de bocina. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado.
3. Botón y su cable. Medir *voltaje (respecto a masa)* en borne 85 del relé (presionando el botón). Esperado: Baja a casi 0 V al presionar. Si no: Botón, cinta del airbag (espiral) o cable. ¡Ojo con el airbag: seguir el procedimiento seguro del fabricante antes de desarmar el volante!
4. Relé. Medir *voltaje (respecto a masa)* en borne 87 del relé (presionando el botón). Esperado: 12 V. Si no: Relé dañado.
5. Alimentación y masa en la bocina. Medir *voltaje (respecto a masa)* en conector de la bocina (presionando el botón). Esperado: 12 V. Si no: Cable entre relé y bocina, o masa de la bocina.

**Variantes:**
- En algunos autos el botón conmuta el positivo y no la masa.
- En autos recientes el botón le avisa a un módulo (BCM), que activa la bocina; la alarma también puede usarla.

### Luces bajas y altas

El interruptor de luces alimenta la palanca de cambio de luces, que activa el relé de luces bajas (posición 1) o el de altas (posición 2). Cada relé alimenta los dos faros desde su propio fusible.

**Componentes:** Batería, Fusible del interruptor de luces, Interruptor de luces, Palanca bajas / altas, Relé de luces bajas, Relé de luces altas, Fusible de luces bajas, Fusible de luces altas, Luz baja izquierda, Luz baja derecha, Luz alta izquierda, Luz alta derecha, Masa delantera.

**Diagnóstico:**
1. ¿Falla un solo faro, las dos bajas, las dos altas o todo? Esperado: Si falla un solo faro, ir a su ampolleta, portalámparas y masa (último paso). Si fallan las dos de un tipo, el problema es común: fusible, relé o palanca.
2. Fusible de la luz que falla. Medir *voltaje (respecto a masa)* en ambos lados del fusible (luces encendidas). Esperado: 12 V en ambos lados. Si no: Fusible cortado: reemplazar por el mismo amperaje y buscar el corto si se vuelve a quemar.
3. Mando del relé (bobina). Medir *voltaje (respecto a masa)* en borne 86 del relé (luces encendidas, palanca en la posición que falla). Esperado: 12 V. Si no: No llega mando: revisar el fusible del interruptor, el interruptor de luces y la palanca.
4. Salida del relé. Medir *voltaje (respecto a masa)* en borne 87 del relé (luces encendidas). Esperado: 12 V. Si no: Con mando en 86, masa en 85 y 12 V en 30, el relé está dañado.
5. Alimentación en el faro. Medir *voltaje (respecto a masa)* en positivo del conector del faro (luces encendidas). Esperado: 12 V. Si no: Corte en el cable entre el relé y el faro.
6. Masa del faro y ampolleta. Medir *caída de voltaje* en masa del conector del faro a negativo de batería (luces encendidas). Esperado: Casi 0 V. Si no: Masa deficiente; si está bien, revisar la ampolleta y el portalámparas.

**Variantes:**
- Muchos autos no usan relés: la palanca lleva la corriente de los faros directamente.
- Las ampolletas H4 tienen la baja y la alta en la misma ampolleta (tres patas, una de masa común).
- Algunos autos tienen un fusible por lado; otros conmutan la masa en vez del positivo.
- En autos recientes la palanca le avisa a un módulo (BCM) que enciende las luces; con faros LED la falla puede estar dentro del faro.

### Alzavidrios eléctrico

El motor gira hacia un lado o hacia el otro según qué borne recibe 12 V. En reposo, los dos botones unen los bornes del motor a masa (posición 1); al apretar uno, ese borne pasa a 12 V (posición 2) y el otro queda a masa.

**Componentes:** Batería, Fusible del alzavidrios, Botón subir, Botón bajar, Motor del alzavidrios, Masa de la puerta.

**Diagnóstico:**
1. ¿No funciona hacia ningún lado o solo hacia uno? Esperado: Si funciona hacia un lado y no hacia el otro, el motor y el fusible están bien: revisar el botón de ese lado (paso 3).
2. Fusible del alzavidrios. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto según el auto). Esperado: 12 V en ambos lados. Si no: Fusible cortado: un motor trabado o un vidrio duro también lo cortan.
3. Bornes del motor al apretar el botón. Medir *voltaje (respecto a masa)* en entre los dos bornes del conector del motor (apretando subir y luego bajar). Esperado: 12 V con un signo al subir y con el signo contrario al bajar. Si no: No llega al motor: botón (contactos sulfatados), cables que pasan por la bisagra de la puerta o masa del botón.
4. Motor directo. Esperado: Gira hacia ambos lados al alimentarlo directo con cables con fusible desde la batería, invirtiendo la polaridad. Si no: Motor dañado, o el mecanismo (regulador) trabado: si el motor zumba y no gira, revisar el mecanismo.
5. Masa de los botones. Medir *caída de voltaje* en masa del botón a negativo de batería (apretando el botón). Esperado: Casi 0 V. Si no: Masa deficiente del botón: el motor gira lento o no gira.

**Variantes:**
- En la puerta del acompañante, la masa de reposo suele pasar por el botón del conductor: si el botón del conductor falla, el del acompañante tampoco funciona.
- Muchos autos alimentan el fusible desde el contacto o un relé, y los recientes usan módulos de puerta conectados por red (LIN o CAN) con subida de un toque.
- Los cables que pasan por la bisagra de la puerta se cortan con el uso: es una falla muy común.

### Bomba de combustible

Al dar contacto, el computador del motor activa el relé de la bomba por unos segundos para dar presión; con el motor en marcha lo mantiene activado.

**Componentes:** Batería, Fusible de la bomba, Fusible de mando (contacto), Relé de la bomba, Bomba de combustible, Computador del motor, Masa.

**Diagnóstico:**
1. Escuchar la bomba al dar contacto. Esperado: Se escucha funcionar unos segundos al dar contacto (cerca del estanque o bajo el asiento trasero). Si no: Seguir con los pasos siguientes.
2. Fusible de la bomba. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: una bomba gastada que consume de más puede cortarlo.
3. Mando del relé. Medir *voltaje (respecto a masa)* en borne 85 del relé (los primeros segundos después de dar contacto). Esperado: Baja a casi 0 V mientras el computador activa el relé. Si no: El computador no activa el relé: revisar su alimentación y masa, el inmovilizador y los códigos de falla.
4. Salida del relé. Medir *voltaje (respecto a masa)* en borne 87 del relé (los primeros segundos después de dar contacto). Esperado: 12 V. Si no: Relé dañado.
5. Alimentación y masa en la bomba. Medir *caída de voltaje* en del borne 87 al positivo del conector de la bomba, y de la masa de la bomba al negativo de batería (bomba funcionando (relé puenteado con un cable con fusible)). Esperado: Casi 0 V en ambos tramos. Si no: Cable o conector deficiente (es común que el conector de la bomba se queme).
6. Consumo de la bomba. Medir *corriente (amperes)* en en serie con la bomba (bomba funcionando). Esperado: Parecido al valor del fabricante y estable. Si no: Consumo alto o que salta: bomba gastada o filtro tapado.

**Variantes:**
- Algunos autos tienen un interruptor de inercia que corta la bomba en un choque y hay que rearmarlo.
- Los autos recientes pueden usar un módulo de control de bomba que regula su velocidad, en vez de un relé.
- Si el inmovilizador no reconoce la llave, el computador no activa la bomba aunque todo el circuito esté bien.

### Luces de dirección (intermitentes)

El destellador corta y da corriente a ritmo; la palanca la envía a las luces del lado izquierdo (posición 1) o del derecho (posición 2).

**Componentes:** Batería, Fusible de luces de dirección, Destellador, Palanca de dirección, Izquierda delantera, Izquierda trasera, Derecha delantera, Derecha trasera, Masa.

**Diagnóstico:**
1. ¿Destella más rápido de un lado? Esperado: Con los destelladores que miden la carga, destellar rápido de un lado indica una ampolleta quemada o una masa mala de ese lado.
2. ¿Fallan los dos lados o uno solo? Esperado: Si fallan los dos lados, revisar el fusible y el destellador; si falla uno solo, la palanca o las luces de ese lado.
3. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado.
4. Salida del destellador. Medir *voltaje (respecto a masa)* en salida del destellador (palanca accionada). Esperado: Pulsos de 12 V. Si no: Si tiene alimentación y masa, el destellador está dañado.
5. Palanca. Medir *voltaje (respecto a masa)* en salida de la palanca hacia el lado que falla (palanca accionada a ese lado). Esperado: Los mismos pulsos de 12 V. Si no: Palanca dañada.
6. Ampolleta y masa. Medir *caída de voltaje* en masa del portalámparas a negativo de batería (destellando). Esperado: Casi 0 V. Si no: Masa deficiente; si está bien, revisar ampolleta y portalámparas.

**Variantes:**
- El botón de balizas (emergencia) alimenta los dos lados a la vez, normalmente desde un fusible directo de batería.
- En autos recientes el destellador está dentro de un módulo (BCM).
- Al poner luces LED, el destellador puede destellar rápido porque mide menos consumo: se usa un destellador para LED o resistencias.

### Embrague del compresor del aire acondicionado

El botón A/C le pide al computador del motor que active el compresor, pasando por el presostato, que corta si la presión del gas no es la correcta. El computador activa el relé y este alimenta el embrague magnético del compresor.

**Componentes:** Batería, Fusible del compresor, Fusible de mando (contacto), Botón A/C, Presostato, Computador del motor, Relé del compresor, Embrague del compresor, Masa.

**Diagnóstico:**
1. Ver si el embrague se pega. Esperado: Con el motor en marcha y el A/C encendido, el centro de la polea del compresor gira junto con ella. Si no: Seguir con los pasos siguientes.
2. Embrague directo. Esperado: Se pega con un clic al alimentarlo directo con un cable con fusible desde la batería. Si no: Bobina del embrague cortada, o entrehierro (separación) demasiado grande.
3. Salida del relé. Medir *voltaje (respecto a masa)* en borne 87 del relé (motor en marcha, A/C encendido). Esperado: 12 V. Si no: Si el borne 85 baja a casi 0 V, el relé está dañado; si no baja, el computador no da la orden (pasos siguientes).
4. Presostato. Medir *voltaje (respecto a masa)* en salida del presostato (A/C encendido). Esperado: 12 V. Si no: Presostato abierto: puede faltar gas o estar dañado. Medir las presiones con manómetros antes de cambiar nada, y no puentearlo con el sistema sin gas, porque se daña el compresor.
5. Botón A/C. Medir *voltaje (respecto a masa)* en salida del botón A/C (A/C encendido). Esperado: 12 V. Si no: Botón o panel de control dañado.

**Variantes:**
- En muchos autos el panel del climatizador le avisa al computador por la red (CAN), sin un cable directo del botón.
- El presostato de tres niveles también pide el electroventilador cuando la presión es alta.
- Algunos compresores no tienen embrague: regulan su cilindrada con una válvula de control eléctrica.
- El computador puede no activar el compresor con el motor muy caliente, al acelerar a fondo o con la temperatura exterior muy baja.

### Luces de retroceso

Con el contacto dado, el interruptor de la caja de cambios se cierra al poner la marcha atrás y enciende las luces de retroceso.

**Componentes:** Batería, Contacto (15), Fusible de luces de retroceso, Interruptor de retroceso (en la caja), Luz de retroceso izquierda, Luz de retroceso derecha, Masa trasera.

**Diagnóstico:**
1. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado (suele compartirse con otros consumos del contacto).
2. Entrada del interruptor de la caja. Medir *voltaje (respecto a masa)* en conector del interruptor de retroceso (contacto dado). Esperado: 12 V en uno de sus cables. Si no: Corte entre el fusible y el interruptor.
3. Salida del interruptor. Medir *voltaje (respecto a masa)* en el otro cable del interruptor (contacto dado y marcha atrás puesta). Esperado: 12 V. Si no: Interruptor dañado o sucio (está expuesto bajo el auto).
4. Luces y masa. Medir *caída de voltaje* en masa del portalámparas a negativo de batería (marcha atrás puesta). Esperado: Casi 0 V. Si no: Masa deficiente; si está bien, revisar ampolleta y portalámparas.

**Variantes:**
- En cajas automáticas la señal viene del interruptor de rango (inhibidor), que también permite la partida solo en P o N.
- La cámara de retroceso y los sensores de estacionamiento suelen tomar la señal de este circuito.

### Inyectores (alimentación y mando)

El relé principal da 12 V a los inyectores; el computador del motor abre cada inyector uniendo su otro borne a masa por instantes (pulsos).

**Componentes:** Batería, Contacto (15), Fusible del relé principal, Fusible de inyectores, Relé principal, Inyector 1, Inyector 2, Inyector 3, Inyector 4, Computador del motor, Masa del motor.

**Diagnóstico:**
1. Alimentación de los inyectores. Medir *voltaje (respecto a masa)* en positivo del conector del inyector (contacto dado). Esperado: 12 V. Si no: Revisar el fusible de inyectores y el relé principal (12 V en 87 con contacto).
2. Bobina del inyector. Medir *continuidad / resistencia* en entre los dos bornes del inyector (conector desconectado). Esperado: Una resistencia parecida en todos los inyectores del motor (el valor exacto lo da el fabricante). Si no: El inyector con un valor muy distinto (o infinito) está dañado.
3. Pulsos del computador. Esperado: Con una lámpara de prueba de inyectores (tipo noid) en el conector, parpadea al dar partida. Si no: Si hay 12 V y no hay pulsos, revisar la alimentación y masa del computador, el sensor de giro del motor y el inmovilizador.
4. Masa del computador. Medir *caída de voltaje* en masa del computador a negativo de batería (dando partida). Esperado: Casi 0 V. Si no: Masa deficiente del motor o del computador.

**Variantes:**
- Aplica a inyección en el múltiple. La inyección directa a gasolina y el diésel common rail mandan los inyectores con voltajes altos: no se prueban así.
- En muchos autos el computador activa el relé principal en vez del contacto, y lo mantiene unos segundos después de apagar.
- Dibujado para cuatro cilindros. Cada inyector tiene su propio cable hacia el computador.

### Luces de posición

El interruptor de luces alimenta juntas las luces de posición delanteras, las traseras, la patente y la iluminación del tablero.

**Componentes:** Batería, Fusible de luces de posición, Interruptor de luces, Delantera izquierda, Delantera derecha, Trasera izquierda, Trasera derecha, Luz de patente, Masa.

**Diagnóstico:**
1. ¿Fallan todas o solo una? Esperado: Si falla una sola, ir directo a su ampolleta, portalámparas y masa. Si no: Si fallan todas o las de un lado, seguir con el fusible.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (luces de posición encendidas). Esperado: 12 V en ambos lados. Si no: Fusible cortado: busca el corto antes de poner otro, sobre todo en el portalámparas de la patente y en el arnés del portalón.
3. Salida del interruptor. Medir *voltaje (respecto a masa)* en cable de salida del interruptor (luces de posición encendidas). Esperado: 12 V. Si no: Interruptor dañado o conector recalentado.
4. Masa de la luz. Medir *caída de voltaje* en masa del portalámparas a negativo de batería (luces encendidas). Esperado: 0,1 V o menos. Si no: Masa sulfatada: al pisar el freno pueden encenderse luces que no corresponden.

**Variantes:**
- Muchos autos usan un fusible por lado, izquierdo y derecho.
- En los autos con módulo de carrocería, el módulo alimenta cada luz y corta la salida si detecta un corto.

### Luces neblineras

El interruptor activa el relé, y el relé alimenta los dos neblineros desde su propio fusible.

**Componentes:** Batería, Fusible de mando, Interruptor de neblineros, Fusible de neblineros, Relé de neblineros, Neblinero izquierdo, Neblinero derecho, Masa.

**Diagnóstico:**
1. ¿Falla uno o los dos? Esperado: Si falla uno solo, ir a su ampolleta, conector y masa. Si no: Si fallan los dos, seguir con el fusible y el relé.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: busca agua o un corto en los focos.
3. Mando del relé. Medir *voltaje (respecto a masa)* en borne 86 del relé (neblineros encendidos). Esperado: 12 V. Si no: Interruptor, su fusible o el cable de mando.
4. Salida del relé. Medir *voltaje (respecto a masa)* en borne 87 del relé (neblineros encendidos). Esperado: 12 V. Si no: Relé dañado o sin masa en 85.
5. Conector del neblinero. Medir *voltaje (respecto a masa)* en positivo del conector (neblineros encendidos). Esperado: 12 V. Si no: Cable cortado o conector sulfatado: están expuestos al agua.

**Variantes:**
- Suelen funcionar solo con las luces de posición o bajas encendidas.
- La luz antiniebla trasera tiene su propio fusible.

### Limpiaparabrisas y lavador

La palanca alimenta el motor en velocidad baja o alta, y por separado la bomba que lanza el agua.

**Componentes:** Batería, Fusible del limpiaparabrisas, Palanca: baja / alta, Palanca: lavador, Motor del limpiaparabrisas, Bomba del lavador, Masa.

**Diagnóstico:**
1. ¿No funciona nada o solo una velocidad? Esperado: Si funciona en una velocidad, el fusible y la masa están bien: revisar la palanca y el cable de la otra. Si no: Si no funciona en ninguna, seguir con el fusible.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado: revisa que el varillaje no esté trabado y que las plumillas no estén pegadas.
3. Alimentación en el motor. Medir *voltaje (respecto a masa)* en conector del motor, cable de velocidad baja (palanca en baja). Esperado: 12 V. Si no: Palanca, relé o cable.
4. Masa del motor. Medir *caída de voltaje* en masa del motor a negativo de batería (palanca en baja). Esperado: Casi 0 V. Si no: Masa deficiente: el motor gira lento o se detiene.
5. Bomba del lavador. Medir *voltaje (respecto a masa)* en conector de la bomba (accionando el lavador). Esperado: 12 V. Si no: Palanca o cable. Si hay 12 V y no lanza agua: bomba, manguera o boquillas tapadas.

**Variantes:**
- El motor tiene además un contacto de estacionamiento que lo sigue alimentando hasta dejar las plumillas abajo.
- En muchos autos un relé o el módulo de carrocería maneja la velocidad y la intermitencia.

### Desempañador trasero

El botón activa el relé, y el relé alimenta la resistencia de la luneta. Suele apagarse solo después de unos minutos.

**Componentes:** Batería, Fusible de mando (contacto), Botón del desempañador, Fusible del desempañador, Relé del desempañador, Resistencia de la luneta, Masa.

**Diagnóstico:**
1. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado o base recalentada: es un consumo alto.
2. Mando del relé. Medir *voltaje (respecto a masa)* en borne 86 del relé (contacto dado y botón apretado). Esperado: 12 V. Si no: Botón, fusible de mando o módulo que lo controla.
3. Salida del relé. Medir *voltaje (respecto a masa)* en borne 87 del relé (desempañador encendido). Esperado: 12 V. Si no: Relé dañado o sin masa en 85.
4. Luneta. Medir *voltaje (respecto a masa)* en terminal positivo de la luneta (desempañador encendido). Esperado: 12 V. Si no: Cable cortado, muchas veces en el fuelle del portalón, o terminal despegado del vidrio.
5. Líneas de la luneta. Esperado: Recorriendo una línea con el tester, el voltaje baja de a poco desde 12 V hasta 0 V. Si no: Donde salta de golpe, la línea está cortada: se repara con pintura conductora.

**Variantes:**
- Suele alimentar también los espejos calefaccionados.
- Puede funcionar solo con el motor en marcha.

### Cierre centralizado

El mando invierte la polaridad de los actuadores: en un sentido cierran y en el otro abren.

**Componentes:** Batería, Fusible del cierre centralizado, Relé o salida de cerrar, Relé o salida de abrir, Actuador del conductor, Actuador del acompañante, Actuadores traseros, Masa.

**Diagnóstico:**
1. ¿Falla una puerta o todas? Esperado: Si falla una sola, ir a su actuador y al cable que pasa por el fuelle de esa puerta. Si no: Si fallan todas, seguir con el fusible y el mando.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: actuador trabado o cable pelado en un fuelle.
3. Pulso al cerrar. Medir *voltaje (respecto a masa)* en entre los dos cables del actuador (al cerrar). Esperado: Pulso de 12 V. Si no: Mando, relé o módulo.
4. Pulso al abrir. Medir *voltaje (respecto a masa)* en entre los dos cables del actuador (al abrir). Esperado: Pulso de 12 V con el signo contrario. Si no: Mando, relé o módulo.

**Variantes:**
- Los pulsos duran menos de un segundo: con una ampolleta de prueba se ven mejor que con el tester.
- En los autos recientes el módulo de carrocería o el de cada puerta da los pulsos.

### Toma de 12 V y encendedor

La toma recibe positivo por su fusible, en muchos autos solo con el contacto en accesorios, y masa por su carcasa.

**Componentes:** Batería, Fusible de la toma, Toma de 12 V, Masa.

**Diagnóstico:**
1. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto en accesorios). Esperado: 12 V en ambos lados. Si no: Fusible cortado: es lo más común. Busca una moneda o un clip dentro de la toma antes de reponerlo.
2. Centro de la toma. Medir *voltaje (respecto a masa)* en contacto central de la toma (contacto en accesorios). Esperado: 12 V. Si no: Cable o terminal suelto detrás de la toma.
3. Masa de la toma. Medir *caída de voltaje* en costado metálico de la toma a negativo de batería (con un consumo conectado). Esperado: Casi 0 V. Si no: Masa suelta detrás de la toma.

**Variantes:**
- Algunas tomas tienen un relé que las apaga al sacar la llave.

### Alimentación del computador del motor

El computador tiene un positivo permanente y otro de contacto. Al recibir contacto activa el relé principal, y el relé lo alimenta a él y a los sensores y actuadores.

**Componentes:** Batería, Fusible del computador, Contacto (15), Fusible de contacto del computador, Relé principal, Computador del motor, Masa.

**Diagnóstico:**
1. Fusibles del computador. Medir *voltaje (respecto a masa)* en ambos lados de cada fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado: busca un sensor o cable en corto antes de reponerlo.
2. Señal de contacto. Medir *voltaje (respecto a masa)* en pin de contacto del computador (contacto dado). Esperado: 12 V. Si no: Chapa de contacto, su fusible o el cable.
3. Orden del relé principal. Medir *voltaje (respecto a masa)* en borne 85 del relé principal (contacto dado). Esperado: Baja a casi 0 V. Si no: El computador no ordena: revisar su positivo permanente, contacto y masas antes de culparlo.
4. Salida del relé principal. Medir *voltaje (respecto a masa)* en borne 87 del relé principal (contacto dado). Esperado: 12 V. Si no: Relé principal con el contacto quemado.
5. Masas del computador. Medir *caída de voltaje* en masa del computador a negativo de batería (contacto dado). Esperado: 0,1 V o menos. Si no: Masa sulfatada o suelta: causa códigos falsos en muchos sensores.

**Variantes:**
- En algunos autos el relé principal lo activa directo la llave.
- El computador puede tener varios positivos y varias masas: hay que medirlos todos.

### Bobinas de encendido

Cada bobina recibe 12 V por el fusible. El computador conecta y corta su masa, y al cortar salta la chispa en la bujía.

**Componentes:** Batería, Contacto (15) o relé principal, Fusible de bobinas, Bobina cilindro 1, Bobina cilindro 2, Bobina cilindro 3, Bobina cilindro 4, Computador del motor, Masa.

**Diagnóstico:**
1. ¿Falla un cilindro o todos? Esperado: Si falla uno, cambia su bobina con la de otro cilindro: si el código se mueve, es la bobina. Si no: Si fallan todos, seguir con el fusible y la alimentación.
2. Fusible de bobinas. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado: una bobina en corto. Desconéctalas de a una.
3. Alimentación de la bobina. Medir *voltaje (respecto a masa)* en positivo del conector de la bobina (contacto dado). Esperado: 12 V. Si no: Cable o conector entre el fusible y la bobina.
4. Mando de la bobina. Esperado: Con lámpara de prueba o osciloscopio, se ven pulsos al dar partida. Si no: Sin pulsos en ninguna: revisar el sensor de cigüeñal y el computador. Sin pulsos en una: su cable de mando.
5. Bujía. Esperado: Electrodo parejo y separación según el fabricante. Si no: Bujía gastada, engrasada o rota: cámbiala antes que la bobina.

**Variantes:**
- Dibujado para cuatro cilindros con una bobina por cilindro. Hay autos con bobina doble, que atiende dos cilindros.
- Las bobinas de tres o cuatro cables traen el transistor adentro: el computador les manda un pulso de 5 V y tienen masa propia.

### Sensor de oxígeno

El calefactor recibe 12 V por el fusible y el computador le da masa. Ya caliente, el sensor entrega una señal que cambia con la mezcla.

**Componentes:** Batería, Fusible del calefactor, Sensor de oxígeno, Computador del motor, Masa.

**Diagnóstico:**
1. Fusible del calefactor. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado: revisa el cable rozado cerca del escape.
2. Alimentación en el conector. Medir *voltaje (respecto a masa)* en positivo del calefactor en el conector (contacto dado o motor en marcha). Esperado: 12 V. Si no: Cable cortado o relé.
3. Resistencia del calefactor. Medir *continuidad / resistencia* en entre los dos cables del calefactor, normalmente del mismo color (sensor frío y desconectado). Esperado: Unos pocos ohms. Si no: Infinito: calefactor quemado, se cambia el sensor.
4. Señal. Medir *voltaje (respecto a masa)* en cable de señal (motor caliente en ralentí). Esperado: El delantero cambia seguido entre 0,1 y 0,9 V; el trasero se mantiene casi quieto. Si no: Pegado abajo: aire falso o fuga de escape. Pegado arriba: mezcla rica. Descarta esas causas antes de cambiar el sensor.

**Variantes:**
- Los sensores de banda ancha (A/F) tienen más cables y no se miden como estos: usa los datos del escáner.

### Sensor de tres cables (5 V)

El computador entrega 5 V y masa al sensor, y recibe por el tercer cable una señal que cambia con lo que mide. Así trabajan los de acelerador, mariposa, presión del múltiple y nivel.

**Componentes:** Batería, Fusible del computador, Computador del motor, Sensor, Masa.

**Diagnóstico:**
1. Referencia de 5 V. Medir *voltaje (respecto a masa)* en cable de 5 V, con el conector desconectado (contacto dado). Esperado: 5 V. Si no: Si falta en varios sensores a la vez, uno está en corto: desconéctalos de a uno hasta que vuelva.
2. Masa del sensor. Medir *caída de voltaje* en cable de masa del sensor a negativo de batería (contacto dado y sensor conectado). Esperado: Casi 0 V. Si no: Cable de masa cortado: la señal se va hacia arriba.
3. Señal. Medir *voltaje (respecto a masa)* en cable de señal, con el sensor conectado (contacto dado, moviendo lo que mide el sensor). Esperado: Cambia de forma pareja, sin saltos, entre 0,5 y 4,5 V aproximadamente. Si no: Con 5 V y masa buenos y señal mala: sensor. Si la señal es buena en el sensor y el escáner no la ve: cable de señal.

**Variantes:**
- El acelerador y la mariposa electrónica llevan dos sensores en la misma pieza, para comparar.
- Los sensores de cigüeñal y de levas de tres cables pueden usar 5 V o 12 V, y su señal es de pulsos: se ve con osciloscopio.

### Sensor de temperatura

El computador envía 5 V a través de una resistencia interna. El sensor baja ese voltaje a medida que se calienta. Así trabajan los de refrigerante y de aire.

**Componentes:** Batería, Fusible del computador, Computador del motor, Sensor de temperatura, Masa.

**Diagnóstico:**
1. Conector del sensor. Esperado: Pines limpios y firmes. Si no: Es la falla más común: límpialo o cámbialo.
2. Voltaje que envía el computador. Medir *voltaje (respecto a masa)* en cable de señal, con el conector desconectado (contacto dado). Esperado: 5 V. Si no: Cable cortado o en corto a masa.
3. Señal con el sensor conectado. Medir *voltaje (respecto a masa)* en cable de señal (motor frío y luego caliente). Esperado: Alto en frío y baja de a poco al calentar. Si no: Quieto en 5 V: sensor o masa cortados. Quieto en 0 V: cable en corto a masa.
4. Prueba rápida con el escáner. Esperado: Desconectado marca muy frío; al unir los dos cables marca muy caliente. Si no: Si el escáner responde a las dos pruebas, el cableado está bien: cambia el sensor.

**Variantes:**
- El sensor del tablero puede ser otro distinto al del computador.

### Red CAN y conector de diagnóstico

Los módulos conversan por dos cables trenzados, CAN alto y CAN bajo, con una resistencia de 120 ohms en cada punta. El conector OBD2 está unido a la misma red.

**Componentes:** Batería, Fusible del conector OBD2, Computador del motor, Terminación 120 Ω (en un módulo), Conector OBD2, Otro módulo (ABS, tablero…), Terminación 120 Ω (en otro módulo), Masa.

**Diagnóstico:**
1. Alimentación del conector. Medir *voltaje (respecto a masa)* en pin 16 del conector OBD2 (cualquiera). Esperado: 12 V. Si no: Fusible del conector, muchas veces compartido con la toma de 12 V. Sin él el escáner ni enciende.
2. Masa del conector. Medir *caída de voltaje* en pines 4 y 5 a negativo de batería (escáner conectado). Esperado: Casi 0 V. Si no: Masa cortada.
3. Resistencia de la red. Medir *continuidad / resistencia* en entre los pines 6 y 14 (contacto cortado y batería desconectada). Esperado: Cerca de 60 ohms. Si no: 120 ohms: falta una punta de la red o hay un cable cortado. Casi 0: los dos cables se tocan.
4. Voltaje de la red. Medir *voltaje (respecto a masa)* en pin 6 y luego pin 14, contra masa (contacto dado). Esperado: Cerca de 2,5 V en ambos: el 6 un poco más alto y el 14 un poco más bajo. Si no: Con 0 V o 12 V hay un corto a masa o a positivo: desconecta módulos de a uno hasta que vuelva.
5. Módulo que no responde. Medir *voltaje (respecto a masa)* en alimentación y masa de ese módulo (contacto dado). Esperado: 12 V y masa buena. Si no: Un módulo sin alimentación da códigos U en todos los demás.

**Variantes:**
- Puede haber más de una red, y un módulo de enlace (gateway) entre el conector y las demás: en ese caso la medición en 6 y 14 cambia.

### Frenos ABS

El módulo del ABS tiene un fusible para la bomba, otro para las válvulas y un positivo de contacto. Recibe la velocidad de un sensor en cada rueda.

**Componentes:** Batería, Fusible de la bomba del ABS, Fusible de las válvulas del ABS, Fusible del módulo (contacto), Módulo del ABS, Sensor de rueda (hay uno por rueda), Testigo ABS, Masa.

**Diagnóstico:**
1. Leer qué rueda acusa el escáner. Esperado: El dato en vivo de las cuatro ruedas sube parejo al avanzar. Si no: La que marca 0 o salta es la que hay que revisar.
2. Fusibles del ABS. Medir *voltaje (respecto a masa)* en ambos lados de cada fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado o base recalentada. Los de la bomba son de alto amperaje.
3. Masa del módulo. Medir *caída de voltaje* en masa del módulo a negativo de batería (contacto dado). Esperado: Casi 0 V. Si no: Masa sulfatada, normalmente cerca del módulo.
4. Conector del sensor. Medir *voltaje (respecto a masa)* en conector del sensor de rueda desconectado (contacto dado). Esperado: Con sensor activo (los más usados hoy), entre 5 y 12 V. Si no: Cable cortado entre el módulo y la rueda, típico donde se dobla con la dirección.
5. Pista y rodamiento. Esperado: Pista magnética o corona limpia y sin golpes, sin juego en el rodamiento. Si no: Limpieza, corona partida o rodamiento montado al revés: la pista magnética queda del otro lado.

**Variantes:**
- El módulo del ABS suele manejar también el control de estabilidad y el de tracción.
- Los sensores inductivos antiguos no llevan alimentación: se miden por resistencia y por el voltaje alterno que generan al girar la rueda.

### Airbag: alimentación y testigo

El módulo del airbag recibe positivo de contacto por su fusible. Al dar contacto enciende el testigo unos segundos y lo apaga si no encuentra fallas.

**Componentes:** Batería, Contacto (15), Fusible del airbag, Módulo del airbag, Testigo del airbag, Masa.

**Diagnóstico:**
1. Leer códigos con el escáner. Esperado: Indica qué circuito falla. Si no: Nunca midas con el tester los conectores de las bolsas ni de los pretensores: se pueden activar.
2. Testigo al dar contacto. Esperado: Enciende unos segundos y se apaga. Si no: Si nunca enciende: fusible, tablero o testigo. Si queda encendido: hay una falla guardada.
3. Fusible del airbag. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado. Antes de tocar el sistema corta el contacto, desconecta la batería y espera lo que indique el fabricante.
4. Conectores bajo los asientos. Esperado: Firmes y limpios. Si no: Causa muy común del testigo encendido: se sueltan al mover el asiento. Reconéctalos con la batería desconectada.

**Variantes:**
- Aquí se dibuja solo la alimentación y el testigo. Los circuitos de las bolsas no se miden con tester.

### Bujías de precalentamiento (diésel)

Con el motor frío, el computador activa el relé y las bujías se ponen al rojo unos segundos para que el diésel encienda.

**Componentes:** Batería, Fusible de mando (contacto), Fusible de las bujías (potencia), Relé de precalentamiento, Computador del motor, Bujía cilindro 1, Bujía cilindro 2, Bujía cilindro 3, Bujía cilindro 4, Masa.

**Diagnóstico:**
1. ¿Cuesta que parta solo en frío? Esperado: Si en caliente parte bien y en frío cuesta y humea blanco, seguir con este circuito. Si no: Si cuesta también en caliente, revisar combustible, compresión y partida.
2. Fusible de potencia. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: una bujía en corto. Desconéctalas antes de poner otro.
3. Voltaje en las bujías. Medir *voltaje (respecto a masa)* en terminal de la bujía o su barra (motor frío, al dar contacto). Esperado: 12 V durante unos segundos. Si no: Sin voltaje: relé, su mando o el cable.
4. Mando del relé. Medir *voltaje (respecto a masa)* en borne 86 del relé (contacto dado). Esperado: 12 V. Si no: Fusible de mando o cable.
5. Orden del computador. Medir *voltaje (respecto a masa)* en borne 85 del relé (motor frío, al dar contacto). Esperado: Baja a casi 0 V. Si no: El computador no ordena: revisa el sensor de temperatura y los códigos.
6. Resistencia de cada bujía. Medir *continuidad / resistencia* en entre el terminal de la bujía y la masa del motor, con el cable suelto (contacto cortado). Esperado: Muy baja, y parecida en las cuatro. Si no: La que marca infinito está quemada.

**Variantes:**
- Dibujado para cuatro cilindros. En muchos autos recientes un módulo reemplaza al relé y alimenta cada bujía por separado.
- Hay bujías que trabajan con menos de 12 V: no las conectes directo a la batería sin confirmar el voltaje marcado en su cuerpo.
- Algunos motores usan un calentador de aire en la admisión en vez de bujías.

### Ventilador interior (calefacción)

El relé alimenta el motor del ventilador y el selector le da masa. En velocidad baja la corriente pasa por una resistencia; en la alta va directo.

**Componentes:** Batería, Fusible de mando (contacto), Fusible del ventilador interior, Relé del ventilador interior, Motor del ventilador interior, Resistencia de velocidades, Selector de velocidad, Masa.

**Diagnóstico:**
1. ¿Funciona en alguna velocidad? Esperado: Si solo funciona en la más alta, la falla está en la resistencia de velocidades. Si no: Si no funciona en ninguna, seguir con el fusible.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado: motor trabado con hojas o gastado. Es un consumo alto.
3. Alimentación del motor. Medir *voltaje (respecto a masa)* en positivo del conector del motor (contacto dado y selector en alta). Esperado: 12 V. Si no: Relé, su mando o el cable.
4. Masa por el selector. Medir *voltaje (respecto a masa)* en negativo del conector del motor (selector en alta). Esperado: Casi 0 V. Si no: Con 12 V en los dos cables del motor falta la masa: selector, resistencia o conector.
5. Conector de la resistencia. Esperado: Firme y sin plástico derretido. Si no: Conector recalentado: cámbialo junto con la resistencia y revisa si el motor gira pesado.

**Variantes:**
- Los autos con climatizador usan un módulo electrónico en vez de la resistencia: recibe 12 V, masa y una señal del panel.
- Dibujado con dos velocidades; lo común son cuatro, con varias resistencias en la misma pieza.
- En muchos autos el relé alimenta el motor por el lado del positivo y en otros por el de la masa.

### Dirección eléctrica (EPS)

El módulo de la dirección recibe un positivo directo de alto amperaje y otro de contacto. Con el motor en marcha alimenta el motor que ayuda a girar.

**Componentes:** Batería, Fusible de potencia de la dirección, Fusible de contacto de la dirección, Módulo de la dirección, Motor de asistencia, Masa.

**Diagnóstico:**
1. Voltaje de la batería. Medir *voltaje (respecto a masa)* en bornes de la batería (motor en marcha). Esperado: 13,5 a 14,7 V aproximadamente. Si no: Con batería o carga baja la dirección se apaga sola para protegerse. Repara eso primero.
2. Leer códigos con el escáner. Esperado: Indica si falla la alimentación, el sensor de torque o el motor. Si no: Muchos escáneres básicos no leen este módulo: usa uno que entre en dirección o chasis.
3. Fusible de potencia. Medir *voltaje (respecto a masa)* en cable grueso en el módulo (cualquiera). Esperado: 12 V. Si no: Fusible de alto amperaje cortado o su base recalentada.
4. Señal de contacto. Medir *voltaje (respecto a masa)* en pin de contacto del módulo (contacto dado). Esperado: 12 V. Si no: Fusible de contacto o cable.
5. Masa del módulo. Medir *caída de voltaje* en masa del módulo a negativo de batería (motor en marcha, girando el volante). Esperado: 0,1 V o menos. Si no: Masa sulfatada o suelta: deja la dirección dura a ratos.

**Variantes:**
- El motor y el módulo suelen venir en una sola pieza, en la columna o en la cremallera: la unión entre ambos no se mide desde afuera.
- El sensor de torque va conectado al módulo y necesita calibración después de cambiarlo.
- En los autos con bomba electrohidráulica el módulo mueve la bomba, y la alimentación se revisa igual.

### Asientos calefaccionados

El botón le pide calor al módulo, y el módulo alimenta las resistencias del cojín y del respaldo hasta llegar a la temperatura.

**Componentes:** Batería, Fusible de los asientos calefaccionados, Botón del asiento, Módulo del asiento, Resistencia del cojín, Resistencia del respaldo, Masa.

**Diagnóstico:**
1. ¿Falla un asiento o los dos? Esperado: Si falla uno, cambia el conector con el del otro asiento para comparar. Si no: Si fallan los dos, seguir con el fusible.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado: resistencia en corto, revisa si el tapiz está quemado.
3. Pedido del botón. Medir *voltaje (respecto a masa)* en entrada del módulo (botón encendido). Esperado: 12 V. Si no: Botón o cable.
4. Salida a la resistencia. Medir *voltaje (respecto a masa)* en conector bajo el asiento (botón encendido y asiento frío). Esperado: 12 V. Si no: Módulo, o conector suelto por mover el asiento.
5. Resistencia. Medir *continuidad / resistencia* en entre los dos cables de la resistencia, desconectada (contacto cortado). Esperado: Unos pocos ohms. Si no: Infinito: hilo cortado, se cambia la malla.

**Variantes:**
- Bajo el asiento pasan también los conectores amarillos del airbag: no los desconectes ni los midas.
- La malla lleva un sensor de temperatura. En muchos autos el botón se comunica por la red del auto y no por un cable directo.

### Luz interior

La luz recibe siempre 12 V, y se enciende cuando la puerta abierta o su propio interruptor le dan la masa.

**Componentes:** Batería, Fusible de la luz interior, Luz interior, Contacto de la puerta, Interruptor de la luz, Masa.

**Diagnóstico:**
1. ¿Enciende con su propio interruptor? Esperado: Si enciende, el fusible y la ampolleta están bien: la falla está en el contacto de la puerta. Si no: Si no enciende de ninguna forma, seguir con el fusible.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado. Suele compartirse con la radio, el tablero o la luz del maletero.
3. Positivo de la luz. Medir *voltaje (respecto a masa)* en positivo del portalámparas (cualquiera). Esperado: 12 V. Si no: Cable cortado entre el fusible y el techo.
4. Masa por la puerta. Medir *voltaje (respecto a masa)* en cable del contacto de la puerta (puerta cerrada y luego abierta). Esperado: 12 V con la puerta cerrada y casi 0 V al abrirla. Si no: Si queda en 12 V con la puerta abierta: contacto sulfatado o sin masa.

**Variantes:**
- Si la luz queda encendida, busca el contacto de una puerta pegado: descarga la batería en pocos días.
- En muchos autos el contacto está dentro de la chapa de la puerta y le avisa al módulo de carrocería, que apaga la luz de a poco.

### Radio y amplificador

La radio recibe un positivo directo, que guarda la hora y las emisoras, y otro de contacto que le permite encender. Al encender manda 12 V por el cable remoto para despertar al amplificador.

**Componentes:** Batería, Fusible de la radio (memoria), Fusible de la radio (contacto), Fusible del amplificador, Radio, Amplificador, Masa.

**Diagnóstico:**
1. ¿Enciende la radio? Esperado: Si enciende pero no suena, ir al cable remoto (paso 5). Si no: Si no enciende, seguir con los fusibles.
2. Positivo de memoria. Medir *voltaje (respecto a masa)* en conector trasero de la radio (contacto cortado). Esperado: 12 V. Si no: Fusible de memoria. Señal típica: la radio funciona, pero pierde la hora y las emisoras al cortar el contacto.
3. Positivo de contacto. Medir *voltaje (respecto a masa)* en conector trasero de la radio (contacto en accesorios). Esperado: 12 V. Si no: Fusible de contacto o chapa de encendido.
4. Masa de la radio. Medir *caída de voltaje* en masa de la radio a negativo de batería (radio encendida). Esperado: 0,1 V o menos. Si no: Masa floja: ruido, reinicios o apagones al subir el volumen.
5. Cable remoto. Medir *voltaje (respecto a masa)* en entrada de encendido del amplificador (radio encendida). Esperado: 12 V. Si no: La radio no manda la señal, o el cable está cortado.
6. Alimentación del amplificador. Medir *voltaje (respecto a masa)* en positivo del amplificador (cualquiera). Esperado: 12 V. Si no: Fusible del amplificador.

**Variantes:**
- Los autos sin amplificador separado llevan los parlantes directo a la radio.
- La salida a los parlantes es una señal de audio: no se mide con voltaje continuo ni se prueba con lámpara.
- En muchos autos recientes el encendido llega por la red del auto y no por un cable de contacto. Algunas radios piden un código después de desconectar la batería: consíguelo antes.

### Limpialuneta y lavador trasero

La palanca alimenta el motor del portón y, por separado, la bomba que lanza agua a la luneta.

**Componentes:** Batería, Fusible del limpialuneta, Palanca: limpialuneta, Palanca: lavador trasero, Motor del limpialuneta, Bomba del lavador, Masa.

**Diagnóstico:**
1. ¿Sale agua a la luneta? Esperado: Si sale agua, el fusible está bien: ir a la salida de la palanca (paso 3). Si no: Si no sale agua ni se mueve, seguir con el fusible.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado: motor trabado o cables pelados en el fuelle del portón.
3. Salida de la palanca. Medir *voltaje (respecto a masa)* en cable de salida de la palanca (limpialuneta encendido). Esperado: 12 V. Si no: Palanca gastada.
4. Positivo en el motor. Medir *voltaje (respecto a masa)* en conector del motor, en el portón (limpialuneta encendido). Esperado: 12 V. Si no: Cable cortado en el fuelle entre la carrocería y el portón: es la falla más común.
5. Masa del motor. Medir *caída de voltaje* en masa del motor a negativo de batería (limpialuneta encendido). Esperado: 0,1 V o menos. Si no: Masa del portón cortada: pueden fallar juntas la patente y la luneta térmica.

**Variantes:**
- El motor real lleva además un positivo fijo para volver a su posición de descanso.
- En muchos autos el limpialuneta se activa solo al poner marcha atrás con el limpiaparabrisas andando.
- Con el eje agarrotado el motor zumba y no gira: suéltalo antes de cambiarlo.

### Espejos calefaccionados

El botón del desempañador activa un relé, y el relé alimenta la resistencia que va pegada detrás de cada espejo.

**Componentes:** Batería, Fusible de mando, Botón del desempañador, Fusible de los espejos, Relé del desempañador, Espejo izquierdo, Espejo derecho, Masa.

**Diagnóstico:**
1. ¿Calienta la luneta trasera? Esperado: Si la luneta calienta, el botón y el relé suelen estar bien: ir al fusible de los espejos. Si no: Si tampoco calienta, empezar por el botón y el relé.
2. Fusible de los espejos. Medir *voltaje (respecto a masa)* en ambos lados del fusible (motor en marcha). Esperado: 12 V en ambos lados. Si no: Fusible cortado: vidrio de espejo mal cambiado o cable pelado en la puerta.
3. Salida del relé. Medir *voltaje (respecto a masa)* en borne 87 del relé (desempañador encendido). Esperado: 12 V. Si no: Relé, o falta el mando en 86.
4. Positivo en el espejo. Medir *voltaje (respecto a masa)* en terminal detrás del vidrio (desempañador encendido). Esperado: 12 V. Si no: Cable cortado en el fuelle de la puerta.
5. Resistencia del espejo. Medir *continuidad / resistencia* en entre los dos terminales del vidrio, desconectados (contacto cortado). Esperado: Unos pocos ohms. Si no: Infinito: se cambia el vidrio, la resistencia viene pegada.

**Variantes:**
- El sistema se apaga solo a los pocos minutos: mide apenas lo enciendas.
- Muchos autos lo activan junto con la luneta térmica y con un solo relé. Otros lo manejan desde el módulo de cada puerta.
- Al cambiar un vidrio por otro sin calefacción quedan los dos terminales sueltos: aíslalos.

### Techo corredizo

El botón le pide movimiento al módulo del techo, y el módulo alimenta el motor. Para cerrar, el módulo invierte la polaridad.

**Componentes:** Batería, Fusible del techo corredizo, Fusible de contacto, Botón del techo, Módulo del techo, Motor del techo, Masa.

**Diagnóstico:**
1. ¿Se escucha el motor? Esperado: Si suena y el techo no se mueve, la falla es mecánica: guías secas, cable o engranaje. Si no: Si no suena, seguir con el fusible.
2. Fusible del techo. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: techo trabado o motor con agua.
3. Contacto en el módulo. Medir *voltaje (respecto a masa)* en pin de contacto del módulo (contacto dado). Esperado: 12 V. Si no: Fusible de contacto o cable.
4. Pedido del botón. Medir *voltaje (respecto a masa)* en pin del botón en el módulo (botón apretado y suelto). Esperado: La lectura cambia al apretar. Si no: Botón o cable. En este dibujo el botón da 12 V; en otros autos da masa.
5. Salida al motor. Medir *voltaje (respecto a masa)* en entre los dos cables del motor (botón apretado). Esperado: 12 V. Si no: Con alimentación, masa y pedido correctos, y sin salida: módulo dañado o sin inicializar.

**Variantes:**
- El motor y el módulo suelen venir en una sola pieza, sobre el plafón: la unión entre ambos no se mide desde afuera.
- Después de cortar la batería muchos techos pierden la posición. Se recupera manteniendo apretado el botón de cierre, según el manual de cada auto.
- Si entra agua, revisa primero los desagües de las esquinas: tapados mojan el módulo y el piso.

### Bomba de agua eléctrica

El computador le da masa a la bobina del relé, y el relé alimenta la bomba que mueve el refrigerante. En muchos autos sigue trabajando un rato con el motor apagado.

**Componentes:** Batería, Fusible de mando, Computador del motor, Fusible de la bomba de agua, Relé de la bomba de agua, Bomba de agua eléctrica, Masa.

**Diagnóstico:**
1. Nivel de refrigerante. Esperado: Entre las marcas y sin aire en el circuito, con el motor frío. Si no: Completa y purga primero: con aire la bomba gira y no mueve líquido.
2. Leer códigos con el escáner. Esperado: P2600 a P2603 apuntan al mando de esta bomba. Si no: Muchos escáneres permiten activarla para escucharla.
3. Fusible de la bomba. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: bomba trabada o con agua en el conector.
4. Positivo en la bomba. Medir *voltaje (respecto a masa)* en conector de la bomba (bomba activada). Esperado: 12 V. Si no: Relé, su mando o el cable.
5. Masa de la bomba. Medir *caída de voltaje* en masa de la bomba a negativo de batería (bomba activada). Esperado: 0,1 V o menos. Si no: Masa sulfatada: la bomba gira lento y el motor se calienta en ralentí.

**Variantes:**
- Muchas bombas actuales tienen tres o más cables: positivo fijo, masa y un cable de mando por el que el computador regula la velocidad. En esas no hay relé.
- Puede haber más de una bomba: la del motor, la del turbo o la de la calefacción.
- Abre el circuito de refrigerante solo con el motor frío: sale con presión y quema.

### Luces diurnas (DRL)

Con el contacto dado y las luces apagadas, el módulo enciende las luces diurnas. Al prender los faros las apaga o las baja de intensidad.

**Componentes:** Batería, Fusible de las luces diurnas, Fusible de contacto, Módulo de luces, Luz diurna izquierda, Luz diurna derecha, Masa.

**Diagnóstico:**
1. ¿Falla una o las dos? Esperado: Si falla una, ir a su conector y a su masa. Si no: Si fallan las dos, comprobar que las luces estén apagadas y el freno de mano suelto, y seguir con el fusible.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: agua en el foco o un corto en el frente.
3. Señal de contacto. Medir *voltaje (respecto a masa)* en entrada del módulo (contacto dado). Esperado: 12 V. Si no: Fusible de contacto o cable.
4. Positivo en la luz. Medir *voltaje (respecto a masa)* en conector del foco (contacto dado y luces apagadas). Esperado: 12 V. Si no: Módulo o cable entre el módulo y el foco.
5. Masa de la luz. Medir *caída de voltaje* en masa del foco a negativo de batería (luz encendida). Esperado: 0,1 V o menos. Si no: Masa sulfatada en el frente.

**Variantes:**
- Hay autos que usan la luz alta a media intensidad en lugar de un LED propio.
- Si el módulo regula la intensidad, el tester puede marcar menos de 12 V con la luz funcionando bien.
- En varias marcas la luz diurna se apaga del lado en que trabaja el intermitente: no es una falla.

### Freno de mano eléctrico (EPB)

El botón le pide al módulo apretar o soltar, y el módulo mueve un motor en cada cáliper trasero.

**Componentes:** Batería, Fusible de potencia del freno, Fusible de contacto, Botón del freno de mano, Módulo del freno, Motor trasero izquierdo, Motor trasero derecho, Masa.

**Diagnóstico:**
1. Voltaje de la batería. Medir *voltaje (respecto a masa)* en bornes de la batería (contacto dado). Esperado: 12,4 V o más. Si no: Con batería baja el freno no se suelta. Repara eso primero.
2. Leer códigos con el escáner. Esperado: Indica el lado que falla y si es motor, botón o alimentación. Si no: Usa un escáner que entre en frenos o ABS.
3. Fusible de potencia. Medir *voltaje (respecto a masa)* en alimentación del módulo (cualquiera). Esperado: 12 V. Si no: Fusible cortado: motor trabado o cable cortado junto a la rueda.
4. Pedido del botón. Medir *voltaje (respecto a masa)* en pin del botón en el módulo (botón accionado y suelto). Esperado: La lectura cambia al accionar. Si no: Botón o cable. El botón real lleva varios contactos que se vigilan entre sí.
5. Motor del cáliper. Medir *voltaje (respecto a masa)* en entre los dos cables del motor (mientras aprieta o suelta). Esperado: 12 V por un par de segundos. Si no: Sin voltaje: cable del brazo de suspensión o módulo. Con voltaje y sin giro: motor o cáliper trabado.

**Variantes:**
- Antes de cambiar pastillas traseras pon el sistema en modo de servicio con el escáner. Empujar el pistón a la fuerza rompe el cáliper.
- No acerques los dedos al cáliper con la batería conectada: el motor puede moverse solo.
- En otros autos hay un solo motor que tira de los dos cables. En muchos el mando está dentro del módulo del ABS, con un fusible para cada lado.

### Neblinero trasero

El interruptor alimenta la luz roja antiniebla de atrás y su testigo en el tablero. Muchos autos traen una sola, del lado del conductor.

**Componentes:** Batería, Fusible del neblinero trasero, Interruptor del neblinero trasero, Neblinero trasero, Testigo del tablero, Masa.

**Diagnóstico:**
1. Condición para que encienda. Esperado: Con las luces bajas o los neblineros delanteros encendidos. Si no: En casi todos los autos no enciende solo: prueba con las luces puestas antes de medir.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (luces encendidas). Esperado: 12 V en ambos lados. Si no: Fusible cortado: agua en el foco o un corto en el arnés del portalón.
3. Salida del interruptor. Medir *voltaje (respecto a masa)* en cable de salida del interruptor (neblinero encendido). Esperado: 12 V. Si no: Interruptor o módulo que lo maneja.
4. Positivo en la luz. Medir *voltaje (respecto a masa)* en conector del foco (neblinero encendido). Esperado: 12 V. Si no: Cable cortado, muchas veces en el fuelle del portalón.
5. Masa de la luz. Medir *caída de voltaje* en masa del foco a negativo de batería (neblinero encendido). Esperado: 0,1 V o menos. Si no: Masa sulfatada.

**Variantes:**
- Que haya una sola luz no es falla: del otro lado suele ir la de retroceso.
- En los autos con módulo de carrocería, el interruptor solo da la orden y el módulo alimenta la luz.

### Cámara de retroceso

Al poner marcha atrás, la pantalla recibe la señal, cambia de imagen y alimenta la cámara.

**Componentes:** Batería, Fusible de la pantalla o cámara, Fusible de las luces de retroceso, Interruptor de marcha atrás, Pantalla o radio, Cámara, Masa.

**Diagnóstico:**
1. ¿Qué muestra la pantalla? Esperado: Si cambia a una imagen negra o azul, la señal de retroceso llega: ir a la cámara (paso 4). Si no: Si no cambia, falta la señal de retroceso: seguir con el paso 2.
2. Luces de retroceso. Medir *voltaje (respecto a masa)* en ambos lados del fusible de retroceso (contacto dado). Esperado: 12 V en ambos lados. Si no: Si las luces de retroceso tampoco encienden, la falla está en ese circuito.
3. Señal en la pantalla. Medir *voltaje (respecto a masa)* en cable de marcha atrás en la pantalla (marcha atrás puesta). Esperado: 12 V. Si no: Cable cortado, o señal que en ese auto llega por la red de datos.
4. Alimentación de la cámara. Medir *voltaje (respecto a masa)* en conector de la cámara (marcha atrás puesta). Esperado: El voltaje que indique el manual, 12 V en este dibujo. Si no: Cable cortado en el fuelle del portalón, o salida de la pantalla dañada.
5. Masa de la cámara. Medir *caída de voltaje* en masa de la cámara a negativo de batería (marcha atrás puesta). Esperado: 0,1 V o menos. Si no: Masa sulfatada: la imagen parpadea o sale con rayas.

**Variantes:**
- Muchas cámaras de fábrica trabajan con 6 V o menos. Mira el voltaje en el manual antes de alimentarla directo.
- La imagen viaja por un cable de video blindado que no aparece en el dibujo: si la cámara tiene alimentación y masa y no hay imagen, revisa ese cable y sus conectores.
- Limpia el lente antes de desarmar: la imagen borrosa casi siempre es suciedad o humedad.

### Sensores de estacionamiento

Al poner marcha atrás el módulo enciende los sensores del parachoques y avisa la distancia con un zumbador.

**Componentes:** Batería, Fusible de los sensores, Fusible de las luces de retroceso, Interruptor de marcha atrás, Módulo de estacionamiento, Zumbador, Masa.

**Diagnóstico:**
1. Escuchar los sensores. Esperado: Con marcha atrás, cada sensor bueno hace un tic tac suave al acercar el oído. Si no: Si uno no suena, ese es el sospechoso. Si no suena ninguno, seguir con el fusible.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado: revisa el arnés del parachoques, sobre todo después de un golpe.
3. Señal de marcha atrás. Medir *voltaje (respecto a masa)* en entrada del módulo (marcha atrás puesta). Esperado: 12 V. Si no: Interruptor de marcha atrás, su fusible o el cable.
4. Salida al zumbador. Medir *voltaje (respecto a masa)* en conector del zumbador (con un objeto cerca del parachoques). Esperado: Pulsos de voltaje. Si no: Con alimentación, masa y señal, y sin salida: módulo o sensores.

**Variantes:**
- Los sensores van al módulo con tres cables: alimentación, señal y masa. No aparecen en el dibujo porque cambian en cada marca.
- Si pita sin nada cerca: barro, agua, una patente suelta, un enganche de remolque o un sensor pintado con mucha capa.
- Para confirmar un sensor, cámbialo de lugar con el del lado y mira si la falla se mueve.

### Tablero de instrumentos

El tablero recibe un positivo permanente, que guarda los datos, y otro de contacto, que lo despierta. Las agujas y testigos los maneja su propio módulo.

**Componentes:** Batería, Fusible del tablero, Contacto (15), Fusible de contacto del tablero, Tablero de instrumentos, Luces y pantalla del tablero, Masa.

**Diagnóstico:**
1. ¿Muerto entero o solo una aguja? Esperado: Si falla una sola aguja o testigo, la alimentación está bien: ir a ese sensor con el escáner. Si no: Si está todo apagado, seguir con el paso 2.
2. Fusible permanente. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: puede compartirse con la radio, la luz interior o el conector de diagnóstico.
3. Positivo de contacto. Medir *voltaje (respecto a masa)* en pin de contacto del tablero (contacto dado). Esperado: 12 V. Si no: Su fusible, la chapa de contacto o el cable.
4. Masa del tablero. Medir *caída de voltaje* en pin de masa del tablero a negativo de batería (contacto dado). Esperado: 0,1 V o menos. Si no: Masa suelta: las agujas saltan y los testigos prenden a medias al encender otras luces.
5. Comunicación. Esperado: El escáner entra al módulo del tablero. Si no: Con positivos y masa correctos y sin comunicación: red de datos o tablero dañado.

**Variantes:**
- Agujas que tiemblan o se caen al dar partida: mide primero la batería y las masas.
- Un tablero usado suele necesitar programación, y el kilometraje queda guardado adentro: declara siempre el cambio.

### Asiento eléctrico

Cada movimiento tiene un motor. El botón le invierte la polaridad: hacia un lado avanza y hacia el otro retrocede.

**Componentes:** Batería, Fusible del asiento eléctrico, Botón adelante, Botón atrás, Motor del riel del asiento, Masa.

**Diagnóstico:**
1. ¿Falla un movimiento o todos? Esperado: Si falla uno solo, ir a su botón y a su motor. Si no: Si no se mueve nada, seguir con el fusible.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: riel trabado por un objeto o arnés apretado bajo el asiento.
3. Conector bajo el asiento. Medir *voltaje (respecto a masa)* en alimentación en el botón (cualquiera). Esperado: 12 V. Si no: Enchufe suelto bajo el asiento: se tira al mover el asiento o al aspirar.
4. Voltaje en el motor. Medir *voltaje (respecto a masa)* en entre los dos cables del motor (botón apretado). Esperado: 12 V, con el signo contrario hacia el otro lado. Si no: Botón con contactos sulfatados o cable cortado.
5. Masa del botón. Medir *caída de voltaje* en masa del botón a negativo de batería (botón apretado). Esperado: Casi 0 V. Si no: Masa deficiente: el asiento se mueve lento.

**Variantes:**
- Bajo el asiento también pasan los cables del airbag, con enchufes amarillos: no los midas ni los desconectes con la batería puesta.
- Los asientos con memoria usan un módulo: el botón solo da la orden.

### Espejos eléctricos

La palanquita elige el espejo y le invierte la polaridad a un motor chico que mueve el vidrio. El dibujo muestra un solo movimiento de un espejo.

**Componentes:** Batería, Fusible de los espejos, Mando hacia arriba, Mando hacia abajo, Motor del espejo, Masa.

**Diagnóstico:**
1. ¿Falla un espejo o los dos? Esperado: Si falla uno, ir a los cables que pasan por el fuelle de esa puerta y a su motor. Si no: Si fallan los dos, seguir con el fusible y el mando.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto en accesorios). Esperado: 12 V en ambos lados. Si no: Fusible cortado: puede compartirse con la radio o la toma de 12 V.
3. Voltaje en el espejo. Medir *voltaje (respecto a masa)* en entre los dos cables del motor (mando accionado). Esperado: 12 V, con el signo contrario hacia el otro lado. Si no: Mando sulfatado o cable cortado en el fuelle de la puerta.
4. Masa del mando. Medir *caída de voltaje* en masa del mando a negativo de batería (mando accionado). Esperado: Casi 0 V. Si no: Masa deficiente: el vidrio se mueve lento o a saltos.

**Variantes:**
- Cada espejo tiene dos motores, uno para arriba y abajo y otro para los lados. Es común que compartan un cable.
- Si el motor suena y el vidrio no se mueve, el engranaje plástico está roto: se cambia el conjunto.

### Lavaparabrisas

Al tirar la palanca llega corriente a la bomba del depósito, que empuja el agua hasta los chicleres.

**Componentes:** Batería, Fusible del lavaparabrisas, Mando del lavador, Bomba del lavaparabrisas, Masa.

**Diagnóstico:**
1. ¿Suena la bomba? Esperado: Si suena y no sale agua, la falla no es eléctrica: depósito vacío, manguera suelta o chicler tapado. Si no: Si no suena, seguir con el fusible.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (contacto dado). Esperado: 12 V en ambos lados. Si no: Fusible cortado: bomba trabada o con agua en el conector.
3. Positivo en la bomba. Medir *voltaje (respecto a masa)* en conector de la bomba (palanca accionada). Esperado: 12 V. Si no: Mando de la palanca o cable.
4. Masa de la bomba. Medir *caída de voltaje* en masa de la bomba a negativo de batería (palanca accionada). Esperado: 0,1 V o menos. Si no: Masa sulfatada o cable cortado cerca del tapabarro.

**Variantes:**
- Si la misma bomba lava la luneta, recibe la polaridad al revés para mandar el agua hacia atrás: mide entre sus dos cables, no contra la masa.
- En los autos con módulo de carrocería la palanca solo da la orden y el módulo alimenta la bomba.
- Una bomba que trabaja sin agua se quema: revisa el nivel antes de cambiarla otra vez.

### Lavafaros

Con las luces encendidas, el mando del lavador activa un relé, y el relé alimenta la bomba que lava los focos a presión.

**Componentes:** Batería, Fusible de mando, Mando del lavador, Fusible del lavafaros, Relé del lavafaros, Bomba del lavafaros, Masa.

**Diagnóstico:**
1. Condición para que funcione. Esperado: Contacto dado, luces bajas encendidas y agua en el depósito. Si no: Muchos autos solo lavan los focos una vez cada varios accionamientos: repite la prueba.
2. Fusible del lavafaros. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: bomba trabada. Es una bomba de alto consumo.
3. Mando del relé. Medir *voltaje (respecto a masa)* en borne 86 del relé (mando accionado con luces). Esperado: 12 V. Si no: Mando, su fusible o el cable.
4. Salida del relé. Medir *voltaje (respecto a masa)* en borne 87 del relé (mando accionado con luces). Esperado: 12 V. Si no: Relé dañado o sin masa en 85.
5. Positivo en la bomba. Medir *voltaje (respecto a masa)* en conector de la bomba (mando accionado con luces). Esperado: 12 V. Si no: Cable cortado, muchas veces por un golpe en el parachoques.
6. Masa de la bomba. Medir *caída de voltaje* en masa de la bomba a negativo de batería (bomba trabajando). Esperado: 0,1 V o menos. Si no: Masa sulfatada.

**Variantes:**
- Si la bomba suena y un surtidor no sale, está pegado: se saca a mano con cuidado y se limpia.
- El depósito suele ser el mismo del lavaparabrisas, con una bomba aparte.

### Alarma

El módulo de la alarma tiene alimentación permanente. Al detectar una puerta o el capó abiertos hace sonar la sirena.

**Componentes:** Batería, Fusible de la alarma, Módulo de la alarma, Bocina de la alarma, Luz de alarma puesta, Masa.

**Diagnóstico:**
1. ¿Suena sola o no suena nunca? Esperado: Si suena sola, buscar primero un contacto de puerta o de capó sucio, o la batería baja. Si no: Si no suena nunca, seguir con el fusible.
2. Batería en reposo. Medir *voltaje (respecto a masa)* en bornes de la batería (motor apagado hace varias horas). Esperado: 12,4 V o más. Si no: Con la batería baja muchas alarmas se disparan solas.
3. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: sirena con agua o cable pelado en el vano motor.
4. Positivo en la sirena. Medir *voltaje (respecto a masa)* en conector de la sirena (alarma disparada). Esperado: 12 V. Si no: Cable cortado o salida del módulo dañada.
5. Masa de la sirena. Medir *caída de voltaje* en masa de la sirena a negativo de batería (alarma disparada). Esperado: 0,1 V o menos. Si no: Masa sulfatada: suena débil.
6. Masa del módulo. Medir *caída de voltaje* en pin de masa del módulo a negativo de batería (alarma puesta). Esperado: 0,1 V o menos. Si no: Masa suelta: la alarma se vuelve loca al encender luces.

**Variantes:**
- Los contactos de puertas, capó y maletero avisan al módulo dando masa, y no aparecen en el dibujo. Con el escáner, o mirando el testigo de puerta abierta, se ve cuál queda abierto.
- Algunas sirenas de fábrica traen batería propia: siguen sonando al desconectar la batería del auto.
- Si es una alarma instalada después, revisa primero sus empalmes: es donde más fallan.

### Caja automática

El computador de la caja recibe un positivo permanente y otro de contacto, y alimenta los solenoides que mueven el aceite para cada marcha. El dibujo muestra dos.

**Componentes:** Batería, Fusible del computador de la caja, Contacto (15), Fusible de contacto, Computador de la caja (TCU), Solenoide de cambio A, Solenoide de cambio B, Masa.

**Diagnóstico:**
1. Nivel y estado del aceite. Esperado: Nivel correcto y aceite sin olor a quemado, medido como indica el manual. Si no: Corrige el aceite primero: con nivel bajo patina y marca códigos de solenoide.
2. Leer códigos con el escáner. Esperado: P0700 solo avisa que la caja tiene un código propio: hay que entrar al módulo de la caja. Si no: Si el escáner no entra a la caja, seguir con las alimentaciones.
3. Positivo permanente. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: la caja queda fija en una marcha de emergencia.
4. Positivo de contacto. Medir *voltaje (respecto a masa)* en pin de contacto del computador de la caja (contacto dado). Esperado: 12 V. Si no: Su fusible, la chapa de contacto o el cable.
5. Orden al solenoide. Medir *voltaje (respecto a masa)* en conector de la caja, cable del solenoide (solenoide activado con el escáner). Esperado: 12 V, o pulsos si es de presión. Si no: Cable cortado o salida del computador dañada.
6. Masa del computador. Medir *caída de voltaje* en pin de masa a negativo de batería (contacto dado). Esperado: 0,1 V o menos. Si no: Masa sulfatada: cambios bruscos y códigos que aparecen y se van.

**Variantes:**
- En muchas cajas los solenoides reciben positivo fijo y el computador les da la masa: mira el diagrama del auto antes de medir.
- La resistencia de cada solenoide se mide en el conector de la caja, desenchufado, y se compara con el manual y entre solenoides iguales.
- Revisa si hay aceite dentro del conector: sube por el arnés y daña el computador.

### Toma de remolque

El módulo recibe la señal de las luces del auto y alimenta las del remolque desde su propio fusible. El dibujo muestra la luz de freno; las demás trabajan igual.

**Componentes:** Batería, Fusible del remolque, Fusible de luces de freno, Interruptor del pedal de freno, Módulo del remolque, Freno izquierdo del remolque, Freno derecho del remolque, Masa.

**Diagnóstico:**
1. ¿Falla el auto o el remolque? Esperado: Probar el remolque en otro auto, o la toma con un probador o lámpara. Si no: Si la toma entrega bien, la falla está en el remolque: casi siempre es su masa.
2. Fusible del remolque. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: cable del remolque aplastado o arrastrado.
3. Señal de freno. Medir *voltaje (respecto a masa)* en entrada del módulo (freno pisado). Esperado: 12 V. Si no: Si tampoco encienden las del auto, revisar las luces de freno.
4. Salida en la toma. Medir *voltaje (respecto a masa)* en contacto de freno en la toma (freno pisado). Esperado: 12 V. Si no: Contacto sulfatado, cable cortado o módulo protegido por un corto.
5. Masa del remolque. Medir *caída de voltaje* en contacto de masa de la toma a negativo de batería (freno pisado). Esperado: 0,2 V o menos. Si no: Masa sulfatada: las luces del remolque se mezclan o encienden débiles.

**Variantes:**
- Toma europea de 7 contactos (ISO 1724): 1 intermitente izquierdo, 2 neblinero trasero, 3 masa, 4 intermitente derecho, 5 posición derecha, 6 freno, 7 posición izquierda.
- Las tomas americanas de 4 y 7 contactos tienen otro orden: confirma con el manual del enganche.
- En instalaciones simples no hay módulo: los cables salen directo de los focos traseros y suman su consumo al fusible original.

### Bomba de vacío del freno

Cuando el servofreno necesita vacío, el computador le da masa a la bobina del relé, y el relé alimenta la bomba.

**Componentes:** Batería, Fusible de mando, Computador del motor, Fusible de la bomba de vacío, Relé de la bomba de vacío, Bomba de vacío, Masa.

**Diagnóstico:**
1. Pedal de freno duro. Esperado: Con el contacto dado, al pisar varias veces la bomba se escucha y el pedal recupera asistencia. Si no: No entregues el auto así: el freno necesita mucha más fuerza.
2. Mangueras de vacío. Esperado: Sin grietas, bien puestas y con la válvula antirretorno en su sentido. Si no: Una fuga hace trabajar la bomba sin parar hasta quemarla.
3. Fusible de la bomba. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: bomba trabada.
4. Mando del relé. Medir *voltaje (respecto a masa)* en borne 85 del relé (bomba activada con el escáner). Esperado: Casi 0 V. Si no: El computador no da la orden: revisar el sensor de vacío y los códigos.
5. Positivo en la bomba. Medir *voltaje (respecto a masa)* en conector de la bomba (bomba activada). Esperado: 12 V. Si no: Relé o cable.
6. Masa de la bomba. Medir *caída de voltaje* en masa de la bomba a negativo de batería (bomba activada). Esperado: 0,1 V o menos. Si no: Masa sulfatada: la bomba gira lento.

**Variantes:**
- Muchos motores traen una bomba mecánica movida por el árbol de levas: esa no tiene circuito eléctrico.
- En híbridos y eléctricos el freno trabaja con otro sistema: sigue el procedimiento del manual.

### Calefactor eléctrico (PTC)

En muchos diésel el agua tarda en calentarse, y unas resistencias dentro del ducto calientan el aire de la cabina. El computador las activa con un relé.

**Componentes:** Batería, Fusible de mando, Computador del motor o del clima, Fusible del calefactor, Relé del calefactor, Resistencia 1, Resistencia 2, Masa.

**Diagnóstico:**
1. Condición para que trabaje. Esperado: Motor en marcha, agua fría, frío afuera y ventilador interior encendido. Si no: Con el motor caliente es normal que no se active.
2. Batería y carga. Medir *voltaje (respecto a masa)* en bornes de la batería (motor en marcha). Esperado: Entre 13,5 y 14,8 V. Si no: Con carga baja el computador no lo activa: consume mucho.
3. Fusible del calefactor. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: resistencia en corto o conector derretido.
4. Salida del relé. Medir *voltaje (respecto a masa)* en borne 87 del relé (calefactor activado). Esperado: 12 V. Si no: Relé o su mando.
5. Conector del calefactor. Medir *voltaje (respecto a masa)* en positivo en el conector (calefactor activado). Esperado: 12 V. Si no: Conector recalentado: cámbialo junto con sus terminales.
6. Masa del calefactor. Medir *caída de voltaje* en masa a negativo de batería (calefactor activado). Esperado: 0,2 V o menos. Si no: Masa sulfatada: se calienta el terminal y no el aire.

**Variantes:**
- Suele tener dos o tres etapas, cada una con su relé: el computador las suma según el frío y la carga del alternador.
- En algunos autos el calefactor trae su propio módulo y recibe la orden por la red de datos.

### Portalón eléctrico

El botón o la llave le piden movimiento al módulo, y el módulo alimenta el motor. Para cerrar, invierte la polaridad.

**Componentes:** Batería, Fusible del portalón eléctrico, Botón del portalón, Módulo del portalón, Motor del portalón, Masa.

**Diagnóstico:**
1. Mover el portalón a mano. Esperado: Sube y baja parejo, y se queda arriba. Si no: Si cae o cuesta moverlo, los amortiguadores o el brazo están malos y el módulo corta por seguridad.
2. Fusible. Medir *voltaje (respecto a masa)* en ambos lados del fusible (cualquiera). Esperado: 12 V en ambos lados. Si no: Fusible cortado: motor trabado o cable cortado en el fuelle.
3. Pedido del botón. Medir *voltaje (respecto a masa)* en pin del botón en el módulo (botón apretado y suelto). Esperado: La lectura cambia al apretar. Si no: Botón o cable. En este dibujo el botón da 12 V; en otros autos da masa.
4. Salida al motor. Medir *voltaje (respecto a masa)* en entre los dos cables del motor (botón apretado). Esperado: 12 V. Si no: Con alimentación, masa y pedido correctos, y sin salida: módulo sin aprender la posición o dañado.
5. Masa del módulo. Medir *caída de voltaje* en pin de masa a negativo de batería (portalón en movimiento). Esperado: 0,1 V o menos. Si no: Masa sulfatada: se detiene a mitad de camino.

**Variantes:**
- Después de cortar la batería puede perder la posición: ciérralo a mano y sigue el aprendizaje del manual.
- Tiene protección contra atrapamiento: si la goma o el sensor del borde están dañados, vuelve a abrir solo.
- Mantén las manos lejos de los brazos al probarlo: se mueve con fuerza.

## Qué publica cada marca

Sitios de EE. UU.; en Chile el equipamiento puede cambiar. El manual del propietario trae las cajas de fusibles (circuito y amperaje), no colores de cable ni pines.

| Marca | Manual del propietario (gratis) | Información de servicio |
|---|---|---|
| Toyota | [enlace](https://www.toyota.com/owners/web/pages/resources/owners-manuals), desde 1996. Gratis, cada capítulo en un documento aparte. | Toyota TIS (Technical Information System): De pago. Precio actual no confirmado. |
| Ford | [enlace](https://owner.ford.com/tools/account/how-tos/owner-manuals.html), desde 1996. Gratis; incluye Lincoln y Mercury. | Motorcraft Service (información de servicio Ford): De pago, con accesos por tiempo corto. Precio actual no confirmado. |
| Chevrolet | [enlace](https://www.chevrolet.com/owner-manuals), desde 2006. PDF gratis buscando por año y modelo. | ACDelco TDS (información de servicio GM): De pago. Precio actual no confirmado. |
| Hyundai | [enlace](https://owners.hyundaiusa.com/), desde 2003, con cuenta. Gratis, pide crear una cuenta. | Hyundai Tech Info: US$40 una semana, US$60 un mes, US$600 un año (lista de 2021) |
| Kia | [enlace](https://owners.kia.com/), desde 2005, con cuenta. Gratis, pide crear una cuenta. | Kia Tech Info: De pago. Precio actual no confirmado. |
| Nissan ⚠️ *verificar* | [enlace](https://owners.nissanusa.com/). Gratis; las fuentes no coinciden en desde qué año (2006 o 2013). | Nissan Tech Info: De pago. Precio actual no confirmado. |

El acceso de pago por tiempo corto existe en casi todas las marcas: según la marca va de unos US$10 por 72 horas hasta unos US$44 por hora, y también por día o por VIN. Una alternativa de pago que reúne varias marcas es Autodata (licencia de un día o de un mes).

## Los 50 modelos para un taller fuera del sector oriente

Elegidos desde los rankings ANAC (2019, 2021, 2024, 2025), priorizando los que se repiten y los de trabajo. No hay datos públicos de parque por comuna y modelo.

| Marca | Modelo | Segmento | Años en ranking | Manual del propietario |
|---|---|---|---|---|
| Chevrolet | Sail | pasajeros | 2019, 2021, 2024, 2025 | [Oficial, publicado para Chile](https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/fichas-tecnicas/manuales/pdf/manual-sail.pdf). Manual de Chevrolet Chile, Sail 2020, con esquema y circuitos de las dos cajas, sin amperes. El manual 2024 (fichas-tecnicas/manuales/pdf/sail/dic/manual-sail.pdf) manda a la tapa. |
| Kia | Morning | pasajeros | 2019, 2021, 2024, 2025 | [Oficial, publicado para Chile](https://ownersmanual.kia.com/manual/Picanto?langCode=es_ES&countryCode=B07). Portal de Kia con Chile como país (aparece como Picanto). Generaciones: TA hasta ~2016, JA desde ~2017. Manual en versión web; la tabla de fusibles usa íconos. |
| Hyundai | Accent / Verna | pasajeros | 2019, 2021, 2024, 2025 | [Oficial, solo en otro idioma](https://ownersmanual.hyundai.com/full_pdf/BN7i/2024/en_GN). Para el All New Accent (desde 2024): manual oficial del Verna BN7i en inglés, la misma generación (medidas y motor 1.497 cc iguales a la ficha de hyundai.cl). Para generaciones anteriores del Accent no hay manual en línea: ni en el portal de Hyundai (solo el RB en coreano) ni en hyundai.cl, que publica solo fichas técnicas (revisado 2026-12-14). |
| Suzuki | Baleno | pasajeros | 2019, 2021, 2024, 2025 | [Oficial, solo en otro idioma](https://marutisuzuki.scene7.com/is/content/maruti/For%20MSIL%20website_Baleno_99011M55T12-74Wpdf). Oficial de Maruti Suzuki (India), en inglés: los Suzuki de Chile se fabrican allá. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa porque el equipamiento cambia por mercado. |
| Kia | Rio | pasajeros | 2019 | [Oficial, publicado para Chile](https://ownersmanual.kia.com/manual/Rio?langCode=es_ES&countryCode=B07). Portal de Kia con Chile como país. Generaciones: UB 2014-2017, SC 2021-2023. Tabla de fusibles del Rio 2023 ya extraída (íconos, no números). |
| Kia | Soluto | pasajeros | 2021, 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://ownersmanual.kia.com/full_pdf/AB/2020/es_ES). Portal global de Kia (código AB), en español. Trae tabla de amperajes. |
| Hyundai | Grand i10 | pasajeros | 2019, 2024, 2025 | [Oficial, publicado para Chile](https://www.hyundai.cl/content/uploads/i10.pdf). Manual en español publicado por Hyundai Chile, de la generación BA (hecha en India; largo 3765/3995 mm, motores 1.0 y 1.2 Kappa). No está en el portal global de Hyundai (ownersmanual.hyundai.com no tiene la generación BA en ningún país, revisado 2026-12-14). Para la generación siguiente (Grand i10 NIOS, desde 2019) Hyundai India publica su manual en inglés. |
| Toyota | Yaris | pasajeros | 2019, 2021, 2024, 2025 | [Oficial, solo en otro idioma](https://manual.toyota.jp/pdf/vitz/vitz_201205.pdf). Oficial de Toyota Japón, en japonés: trae la tabla de fusibles. Las ediciones más nuevas mandan a la tapa de la caja. |
| Nissan | Versa | pasajeros | 2019, 2021, 2024, 2025 | [Oficial, publicado para Chile](https://www.nissan-cdn.net/content/dam/Nissan/cl/manuals-and-guides/Versa/2021/NISSAN_VERSA_N18.pdf). Nissan Chile (nissan.cl/manuales-y-guias.html): Versa N18 2019-2021 y N19 2026. No trae tabla de amperajes. |
| Suzuki | Swift | pasajeros | 2021, 2024, 2025 | [Oficial, solo en otro idioma](https://www.marutisuzuki.com/content/dam/msil/arena/in/en/assets/cars/swift/manuals/Swift_99011M75T08-74W.pdf). Oficial de Maruti Suzuki (India), en inglés: los Suzuki de Chile se fabrican allá. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa porque el equipamiento cambia por mercado. |
| Suzuki | Alto | pasajeros | 2019, 2024 | [Oficial, solo en otro idioma](https://marutisuzuki.scene7.com/is/content/maruti/Alto_99011M53T09-74Wpdf). Alto K10 de Maruti Suzuki (India), en inglés. suzuki.cl solo publica la garantía. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa. |
| Suzuki | Celerio | pasajeros | 2024, 2025 | [Oficial, solo en otro idioma](https://marutisuzuki.scene7.com/is/content/maruti/CELERIO_99011M81R09-74Wpdf). Oficial de Maruti Suzuki (India), en inglés: los Suzuki de Chile se fabrican allá. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa porque el equipamiento cambia por mercado. |
| Suzuki | S-Presso | pasajeros | 2021, 2024, 2025 | [Oficial, solo en otro idioma](https://marutisuzuki.scene7.com/is/content/maruti/S-Presso_99011M62S12-74Epdf). Oficial de Maruti Suzuki (India), en inglés: los Suzuki de Chile se fabrican allá. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa porque el equipamiento cambia por mercado. |
| MG | MG3 | pasajeros | 2021, 2024, 2025 | [Oficial, publicado para Chile](https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-3/PDf/--manual-mg3-2015.pdf.pdf). MG Chile (mgmotor.cl/user-manual): MG3 2015 y New MG3 2025 (gasolina e híbrido). Tablas de fusibles de ambos extraídas. |
| Mazda | Mazda3 | pasajeros | 2019, 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://owners-manual.mazda.com/gen/es/mazda3/mazda3_8hd1sp19b/contents/07031602.html). Portal global de Mazda (español) y Mazda Canadá. |
| Peugeot | 208 | pasajeros | 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://www.peugeot.com.ar/content/dam/peugeot/argentina/b2c/our-range/nuevo-208/208-manual-my26.pdf). Oficial de Peugeot Argentina (español). |
| Citroën | C3 | pasajeros | 2024, 2025 | [Oficial, publicado para Chile](https://www.citroen.cl/content/dam/citroen/chile/modelos/manuales/C3.CC21.pdf). Citroën Chile (citroen.cl/servicios/manuales.html), C3 CC21. Tabla de fusibles extraída, con variantes por motor. |
| Changan | Alsvin | pasajeros | 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://www.motornation.com.mx/static/agency-go-virtual/Motornation/Manuales_de_Propietario/Manuales_de_Propietario_CHANGAN/Manual_del_propietario__CHANGAN_Alsvin.pdf). Publicado por un distribuidor Changan de México (2018). Confirmar versión chilena. |
| Chery | Tiggo 2 | suv | 2019, 2021, 2025 | [Oficial, publicado para Chile](https://chery.cl/wp-content/uploads/2025/12/Tiggo-2-Manual-de-usuario-2022.pdf). Chery Chile (chery.cl/manual-de-usuario-y-garantia), Tiggo 2 2022; también Tiggo 2 Pro y Pro Max. Trae posición y función de cada fusible, sin amperaje (está en la tapa). |
| Chevrolet | Groove | suv | 2021, 2024, 2025 | [Oficial, publicado para Chile](https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/manuales/tab-years/suvs/groove/manual-propietarios/2026-manual-propietarios-groove.pdf). Chevrolet Chile (chevrolet.cl/manuales), Groove 2026. No trae tabla de amperajes. Tampoco los de Chevrolet México 2023, 2026 y 2027: dan solo la ubicación de las cajas. |
| MG | ZS | suv | 2019, 2021, 2024, 2025 | [Oficial, publicado para Chile](https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-ZS/PDf/--manual-de-usuario-mg-zs.pdf.pdf). MG Chile publica el ZS anterior y el ZS / ZS Hybrid+ 2025. Tablas extraídas: ZS 2025 de Chile y ZS 1.5 de MG Ecuador. |
| Hyundai | Tucson | suv | 2019, 2024, 2025 | [Oficial, publicado para Chile](https://ownersmanual.hyundai.com/full_pdf/NX4/2026/es_GN). Portal de Hyundai con Chile como país (es_GN). Generaciones en el portal: NX4e 2021, NX4 2022-2026. Tablas de fusibles de ambas ya extraídas. |
| Toyota | RAV4 | suv | 2019, 2021, 2024, 2025 | [Oficial, solo en otro idioma](https://manual.toyota.jp/pdf/rav4/rav4_201312.pdf). Oficial de Toyota Japón, en japonés: trae la tabla de fusibles. Las ediciones más nuevas mandan a la tapa de la caja. |
| Mazda | CX-5 | suv | 2019, 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://owners-manual.mazda.com/gen/es/cx-5/cx-5_8hd7sp18k.pdf). Portal global de Mazda (español). |
| Nissan | Kicks | suv | 2019, 2021, 2024 | [Oficial, publicado para Chile](https://www.nissan-cdn.net/content/dam/Nissan/cl/manuals-and-guides/Kicks/2021/NISSAN_KICKS_P15.pdf). Nissan Chile (nissan.cl/manuales-y-guias.html): Kicks P15 2016-2021 y P16 2026. No trae tabla de amperajes. |
| Kia | Sportage | suv | 2019 | [Oficial, publicado para Chile](https://ownersmanual.kia.com/manual/Sportage?langCode=es_ES&countryCode=B07). Portal de Kia con Chile como país. Generaciones: SL 2014-2016, QL 2016-2021, NQ5 2022 en adelante. |
| Nissan | Qashqai | suv | 2019 | [Oficial, publicado para Chile](https://www.nissan-cdn.net/content/dam/Nissan/cl/manuals-and-guides/Qashqai/2021/NISSAN_QASHQAI_J11.pdf). Nissan Chile: Qashqai J10 2008-2013 y J11 2014-2021. No trae tabla de amperajes. |
| Ford | Territory | suv | 2021, 2024, 2025 | [Oficial, publicado para Chile](https://www.fordservicecontent.com/Ford_Content/Catalog/owner_information/territory_manual.pdf). Servidor oficial de Ford; edición 07/2020 que menciona a Ford Chile SpA. |
| Hyundai | Creta | suv | 2024, 2025 | [Oficial, publicado para Chile](https://ownersmanual.hyundai.com/full_pdf/SU2b/2026/es_GN). Portal de Hyundai con Chile como país (es_GN). Generación SU2b 2023-2026; tabla de fusibles extraída. |
| Kia | Sonet | suv | 2024, 2025 | [Oficial, publicado para Chile](https://ownersmanual.kia.com/manual/Sonet?langCode=es_ES&countryCode=B07). Portal de Kia con Chile como país. Generaciones: QY 2023-2026, QYC 2026-2027. |
| GWM | Jolion | suv | 2024, 2025 | [Oficial, publicado para Chile](https://www.gwm.cl/media/zlkp50pq/jolion-max.pdf). GWM Chile (gwm.cl/servicio-al-cliente/manual-propietarios) publica el Jolion Max, no el Jolion anterior. No trae tabla de amperajes (manda a la tapa). |
| Suzuki | Jimny | suv | 2024, 2025 | [Oficial, solo en otro idioma](https://marutisuzuki.scene7.com/is/content/maruti/Jimny%20-99011M80T07-74Wpdf). Jimny 5 puertas de Maruti Suzuki (India), en inglés. Trae tabla de fusibles con amperaje (extraída); el Jimny 3 puertas viene de Japón y puede ser distinto. |
| Chery | Tiggo 3 | suv | 2021 | [Oficial, publicado para Chile](https://chery.cl/wp-content/uploads/2025/12/Chery-Tiggo-3-PRO_Manual-de-usuario.pdf). Chery Chile publica el Tiggo 3 Pro (no el Tiggo 3 anterior). No trae tabla de amperajes. |
| JAC | JS2 / S2 | suv | 2019, 2021 | [Oficial, publicado para Chile](https://www.jacautoschile.cl/content/uploads/2025/06/JS2-PRO-Manual-de-usuario.pdf). Oficial de JAC Chile (JS2 Pro). |
| Toyota | Corolla Cross | suv | 2024, 2025 | [Oficial, solo en otro idioma](https://assets.sia.toyota.com/publications/en/om-s/OM0A010U/pdf/OM0A010U.pdf). Solo hallado el manual de Toyota EE.UU., en inglés (el de Chile viene de Brasil). toyota.cl no publica manuales; los Toyota de la región mandan a la tapa para los amperajes. |
| Peugeot | 2008 | suv | 2021, 2024 | [Oficial de la marca (portal global u otro país, en español)](https://www.peugeot.com.ar/content/dam/peugeot/argentina/b2c/our-range/nuevo-2008/sitio/manual-2008.pdf). Oficial de Peugeot Argentina (español). |
| Mitsubishi | L200 | camioneta | 2019, 2021, 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://www.mitsubishi-motors.mx/content/dam/mitsubishi-motors-mx/descargadebrochure/manuales-y-guias/l200/L200%20Manual%20de%20Propietario.pdf). Oficial de Mitsubishi México (español). |
| Toyota | Hilux | camioneta | 2019, 2021, 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://s3.amazonaws.com/cd-content.cd-1.prod.tweddle.com/4324c7bd-9003-4e10-89ff-af26508c44d2/pdf/es_es/c4ca2890_70af_4df7_b8db_215f882d4eca.pdf). Oficial de Toyota Europa, en español, para la Hilux 2005-2015. Desde 2016 el manual manda a la tapa de la caja (revisados Europa, Japón y México 2024, 2026 y 2027). |
| Nissan | NP300 / Navara | camioneta | 2019, 2021, 2024 | [Oficial, solo en otro idioma](https://www.nissan.com.br/content/dam/Nissan/br/site/servicos/manuais/frontier/Manual_Proprietario_FRONTIER_2022.pdf). Oficial de Nissan Brasil (Frontier 2022, mismo modelo que NP300/Navara), portugués. No trae tabla de amperajes. |
| Mazda | BT-50 | camioneta | 2019, 2021, 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://owners-manual.mazda.com/gen/es/bt-50/bt-50_8fx7sl17dt.pdf). Portal global de Mazda, 2018 (español). |
| Ford | Ranger | camioneta | 2019, 2021, 2024, 2025 | [Oficial, publicado para Chile](https://www.fordservicecontent.com/Ford_Content/Catalog/owner_information/Ranger_2025_chile.pdf). Servidor oficial de Ford; el archivo se llama "chile" pero la portada indica edición Argentina 2024. |
| Maxus | T60 | camioneta | 2019, 2021, 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://www.maxusmotors.ch/images/bedienungsanleitungen/DE/T60Max%20user%20manual%20EN-komprimiert-compressed_1_compressed.pdf). Oficial del importador de Maxus en Suiza, en inglés, traducido. maxus.cl solo publica fichas técnicas. |
| SsangYong / KGM | Musso / Actyon | camioneta | 2019, 2021, 2024, 2025 | [Oficial, publicado para Chile](https://www.kgmauto.cl/wp-content/uploads/2026/06/Musso-Q200_compressed.pdf). KGM Chile (kgmauto.cl/clientes/manual-del-propietario), Musso Q200. Actyon no publicado. No trae tabla de amperajes. |
| Chevrolet | D-Max / Colorado | camioneta | 2019, 2021, 2024, 2025 | [Oficial, publicado para Chile](https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/manuales/tab-years/pickups/colorado/manual-propietarios/2024/2024-manual-propietario-colorado.pdf). Chevrolet Chile (chevrolet.cl/manuales), Colorado 2024; tabla de fusibles extraída. D-Max: buscar en mi.chevrolet.cl (pide cuenta). |
| GWM | Poer | camioneta | 2021, 2024, 2025 | [Oficial, publicado para Chile](https://www.gwm.cl/media/ldznzjml/poer-24.pdf). GWM Chile publica Poer Plus 2.4 y Nueva Poer (2026). No trae tabla de amperajes (manda a la tapa). |
| Peugeot | Partner | comercial | 2019, 2021, 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://www.peugeot.com.ar/content/dam/peugeot/argentina/b2c/our-range/partner-patagonica/fichas-tecnicas/Manual-Partner-Patag%C3%B3nica.pdf). Oficial de Peugeot Argentina (Partner Patagónica). |
| Citroën | Berlingo | comercial | 2019, 2021, 2024, 2025 | [Oficial, publicado para Chile](https://www.citroen.cl/content/dam/citroen/chile/modelos/manuales/berlingo.pdf). Citroën Chile (citroen.cl/servicios/manuales.html). No trae tabla de amperajes. |
| Hyundai | Porter | comercial | 2019, 2021, 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://ownersmanual.hyundai.com/full_pdf/HR/2023/es_GN). Portal global de Hyundai (código HR), en español. Ediciones 2010, 2012, 2017 y 2020 a 2023. |
| Kia | Frontier | comercial | 2019, 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://ownersmanual.kia.com/full_pdf/PU/2022/es_ES). Portal global de Kia (código PU), en español. Trae tabla de amperajes. |
| Chevrolet | N300 / N400 Max | comercial | 2019, 2021, 2024, 2025 | [Oficial de la marca (portal global u otro país, en español)](https://chevrolet.com.gt/wp-content/uploads/2025/04/25_CHEV_N400.pdf). Oficial de Chevrolet Guatemala, N400 2025 (español). |

Resumen: Oficial, publicado para Chile: 25 · Oficial de la marca (portal global u otro país, en español): 14 · Oficial, solo en otro idioma: 11 · No hallado en sitios oficiales: 0.

En Chile el manual del propietario se entrega impreso con el auto (lo indica, por ejemplo, la libreta de garantía de Kia Chile). Para los modelos "no hallado" quedan dos caminos legales: pedirlo al concesionario o servicio técnico con el VIN, o fotografiar las páginas de fusibles del manual que viene en la guantera cuando el auto llega al taller.
