/* Planee su consulta (portada): cotizador, guía de servicio y lista de preparación.
   Los precios y el calendario vienen de <script id="planear-datos">, que build.py llena con las
   tablas de plantilla.html: aquí no hay ningún precio escrito a mano. No se envía ni se guarda nada
   fuera del navegador; la lista se recuerda solo en este dispositivo (localStorage). */
(function () {
  'use strict';
  var raiz = document.getElementById('planear-app');
  var datosEl = document.getElementById('planear-datos');
  if (!raiz || !datosEl) return;
  var D = JSON.parse(datosEl.textContent);
  var lang = (document.documentElement.lang || 'es').slice(0, 2);
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var T = {
    es: {
      tabs: ['Cotizador', '¿Qué servicio me conviene?', 'Prepare su consulta'],
      svc: { consultorio: 'Consultorio', hotel: 'Visita a hotel', domicilio: 'Consulta a domicilio', teleconsulta: 'Teleconsulta' },
      svcDesc: { consultorio: 'Del Valle, Roma o Polanco', hotel: 'En su habitación, con cita', domicilio: 'En su casa, en la Ciudad de México o Texcoco', teleconsulta: 'Por videollamada' },
      paso: ['¿Qué servicio necesita?', '¿Dónde?', '¿Cuándo?', 'Extras'],
      sede: 'Sede', zona: 'Zona', otraZona: 'Otra zona', tipo: 'Tipo de consulta', primera: 'Primera vez', subsecuente: 'Subsecuente',
      seguimiento: 'Es una consulta de seguimiento', fecha: 'Fecha', hora: 'Hora',
      iv: 'Hidratación intravenosa, si el médico la indica', ivNota: 'Solo adultos (18 años o más). El médico valora primero; si no está indicada, no se cobran los {iv}; la enfermería tampoco, salvo que haya pedido que la enfermera llegue junto con el médico.',
      junto: 'Prefiero que la enfermera llegue junto con el médico', juntoNota: 'Así evita esperar alrededor de 1 h 30 min, pero el honorario de enfermería se cobra aunque la hidratación no esté indicada.',
      asistente: 'Asistente de traducción al francés', sinAsistente: 'La asistente de francés no está disponible en esa fecha: la consulta será en español o inglés y no se cobra la asistente.', asistenteNota: 'Apoyo administrativo y de traducción; no realiza actos médicos. Mismo honorario que enfermería ($1,500 en horario ordinario, $2,500 en horario especial y $3,500 en festivo oficial); no se incluye en el pago en línea: se paga directamente en la consulta. Avise por WhatsApp con anticipación para confirmar su disponibilidad.',
      elija: 'Elija un servicio para ver el costo.', faltaFecha: 'Elija fecha y hora para calcular.', pasada: 'Esa fecha ya pasó. Elija una fecha a partir de hoy.',
      cerrado: 'El consultorio no abre ese día. Horario: lunes a viernes de 18:30 a 21:00 y sábado de 11:00 a 15:00.',
      bloq: 'Próximas fechas sin servicio: ', bloqCons: 'El consultorio también cierra en festivos oficiales y tradicionales.', al: 'al', desdeHora: 'desde las {h}', soloTeleCorto: 'solo teleconsulta', sep: '; ',
      sinServicio: 'Sin servicio en esa fecha y hora. Elija otra fecha.', soloTele: 'Ese día no hay consulta presencial (consultorio, hotel ni domicilio). La teleconsulta sí está disponible y se agenda por WhatsApp.', fueraAnio: 'Para fechas posteriores, consulte por WhatsApp.',
      solo20: 'Entre semana: a las 18:30, primera vez (1 h 30 min) o subsecuente (50 min); a las 20:00, solo subsecuente (50 min). Sábado: primera vez a las 11:00 y subsecuentes a las 13:00 o 14:00.', sabHoy: 'Los sábados, la cita en consultorio se pide solo por WhatsApp, con al menos un día de anticipación, porque hay que apartar el consultorio y no siempre hay espacio. Al escribir, indique si es primera vez o subsecuente. Por WhatsApp se confirma con un anticipo del 50 % por transferencia y el resto se paga en el consultorio.',
      zonaOtra: 'Esa zona se cotiza por WhatsApp.',
      domFuera: 'La consulta a domicilio es en horario ordinario: lunes a viernes de 9:00 a 20:00 y sábado de 9:00 a 15:00. Fuera de ese horario (noches, sábado después de las 15:00, domingos y festivos) es solo para pacientes que ya se atendieron con el médico: si es su caso, marque la casilla de abajo.',
      conocido: 'Ya soy paciente del médico', conocidoNota: 'Necesario para domicilio en noches, sábado después de las 15:00, domingos y festivos: solo pacientes que ya se atendieron con el médico, con acuerdo previo por WhatsApp.', domConocido: 'Fuera de horario, la consulta a domicilio es solo para pacientes conocidos y se confirma por WhatsApp según la agenda del médico.',
      hotelFuera: 'Noches, sábado después de las 15:00, domingos y festivos: solo para hoteles con acuerdo previo con el médico. Si su hotel no lo tiene, elija una hora de lunes a viernes de 9:00 a 20:00 o sábado de 9:00 a 15:00.',
      cita: 'Visita con cita, no inmediata: la hora se confirma por WhatsApp según la agenda del médico (puede ser más tarde el mismo día u otro día). Ante una urgencia, llame al 911.',
      citaHotel: 'Visita con cita, no inmediata. La coordina la recepción o el concierge de su hotel: pídales que nos escriban por WhatsApp al +52 595 109 3969 con su nombre y número de habitación; con ellos se confirma la hora según la agenda del médico (puede ser más tarde el mismo día u otro día). Ante una urgencia, llame al 911.',
      waHotel: 'Compartir con la recepción', waHotelHola: 'Solicitud de visita médica en hotel con el Dr. Ortega-Arenas', waHotelCierre: 'Para coordinarla, por favor escriban por WhatsApp al +52 595 109 3969 con el nombre del huésped y el número de habitación.',
      horario: ['Horario ordinario', 'Horario especial', 'Festivo oficial'],
      motivo: { oficial: 'festivo oficial', tradicional: 'festivo tradicional', domingo: 'domingo', sabado: 'sábado después de las 15:00', noche: 'noche (20:01 a 08:59)' },
      linea: { consulta: 'Consulta', subsecuente: 'Consulta subsecuente', festivo: 'Consulta en día festivo', visita: 'Visita', seguimiento: 'Seguimiento a domicilio', iv: 'Hidratación intravenosa (si está indicada)', enf: 'Honorario de enfermería', asis: 'Asistente de traducción al francés', tele: 'Teleconsulta' },
      total: 'Total estimado', sinIV: 'Si la hidratación no está indicada',
      cuando: { consultorio: ['Al reservar en línea (100 % de la consulta)', 'En el consultorio, el día de la cita'], domicilio: ['Anticipo por transferencia (50 % de la tarifa ordinaria de su zona)', 'Al médico, en la visita'], hotel: ['Anticipo por transferencia (50 % de la visita)', 'Al médico, en la visita'], teleconsulta: ['Antes de la videollamada', null] },
      pago: {
        consultorio: 'Al reservar en línea se paga el 100 % de la consulta ({a}); por WhatsApp, la cita se confirma con una transferencia del 50 % ({b}) y el resto se paga en el consultorio. Después de reservar en línea es obligatorio enviar un WhatsApp y llenar el consentimiento informado; sin ellos, la cita se da por cancelada. La asistente de traducción, si la eligió, se paga en el consultorio.',
        consultorioFestivo: 'El consultorio no abre en días festivos oficiales ni tradicionales. Ese día puede pedir teleconsulta por WhatsApp (la consulta a domicilio en festivo es solo para pacientes conocidos).',
        hotel: 'Se confirma con un anticipo del 50 % de la visita por transferencia; el resto se paga al médico en pesos (tarjeta, transferencia o efectivo). Si su hotel tiene convenio con el médico, todo se paga en la visita.',
        domicilio: 'Se solicita por WhatsApp y se confirma con una transferencia del 50 % de la tarifa ordinaria de su zona ({a}); el resto (y, fuera de horario, la diferencia), incluidas la hidratación intravenosa y la enfermería si se aplican, se paga al médico en la visita.',
        cancelaWA: 'Sin reembolsos: una vez confirmada la cita, lo pagado no se devuelve. Puede cambiar la fecha una sola vez si avisa con 24 horas o más. Si nosotros cancelamos, le devolvemos el anticipo si fue por transferencia SPEI desde una cuenta bancaria; si no, reprogramamos sin costo.',
        teleconsulta: 'Se agenda por WhatsApp; el pago completo se hace antes de la videollamada y ahí se le indica cómo pagar.', teleFestivo: 'Se agenda por WhatsApp; el pago completo se hace antes de la videollamada.'
      },
      aviso: 'Estimación con los honorarios publicados. El médico confirma el total al coordinar su cita. No incluye procedimientos, medicamentos ni documentos. Atención desde los 12 años; los menores de 18 vienen con madre, padre o tutor. No se atiende a personas embarazadas.',
      wa: 'Enviar por WhatsApp', reservar: 'Reservar consultorio', reiniciar: 'Empezar de nuevo',
      waHola: 'Hola, Dr. Ortega-Arenas, quiero solicitar', waTotal: 'Total estimado en la web', waCierre: '¿Tiene disponibilidad?',
      g: {
        alarmaT: '¿Tiene alguno de estos signos ahora?', alarmaS: 'Marque los que apliquen. Esta lista no es completa: si cree que es una emergencia, llame al 911.',
        alarma: ["Dolor u opresión en el pecho, o dolor en brazo, mandíbula, cuello o espalda, con falta de aire, debilidad o sensación de desmayo", "Dificultad para respirar que aparece de pronto o empeora, o falta de aire en reposo", "Signos de EVC de aparición súbita: cara caída, brazo débil, habla arrastrada, pérdida de equilibrio o de la visión", "Pérdida del estado de alerta, desmayo, confusión súbita o dificultad para despertar a la persona", "Convulsión", "Sangrado abundante que no se detiene con presión directa, o vómito o evacuaciones con mucha sangre", "Reacción alérgica grave: hinchazón de labios, lengua o garganta, dificultad para respirar o tragar, o ronchas extensas con mareo", "Dolor abdominal intenso o que no cede, sobre todo con el abdomen duro", "Fiebre con rigidez de nuca, dolor de cabeza intenso, confusión o sensibilidad a la luz", "Deshidratación grave: no poder beber ni retener líquidos, orinar muy poco o nada, somnolencia o confusión", "Golpe en la cabeza con vómito, somnolencia o confusión; accidente de tránsito; posible fractura o herida profunda"],
        ninguno: 'Ninguno de estos', continuar: 'Continuar',
        urgT: 'Llame al 911 o acuda a urgencias ahora', urgS: 'Estos signos necesitan atención de urgencias. Este servicio es ambulatorio y no atiende urgencias. Si está en un hotel, avise también a la recepción.', urgLink: 'Ver la guía: cuándo ir a urgencias →',
        quienT: '¿Quién es el paciente?', quien: ['Tiene 18 años o más y no está embarazada', 'Tiene entre 12 y 17 años y no está embarazada', 'Es menor de 12 años', 'Está embarazada'], menor: 'Durante la consulta debe estar presente su madre, padre o tutor, quien firma el consentimiento informado. La hidratación intravenosa es solo para adultos.',
        noT: 'Este servicio no atiende a menores de 12 años ni a personas embarazadas', noS: 'Acuda con un pediatra o con su ginecólogo-obstetra. Ante una emergencia, llame al 911.',
        dondeT: '¿Dónde está?', donde: ['En un hotel de la Ciudad de México', 'En una casa de la Ciudad de México', 'Puedo ir a un consultorio', 'Fuera de la Ciudad de México'],
        explT: '¿Necesita que lo revisen en persona?', expl: ['Sí: tengo síntomas que hay que revisar', 'No: renovar o revisar una receta (el médico decide si procede), revisar estudios, un seguimiento o una duda'],
        resT: 'Servicio sugerido', calcular: 'Calcular el costo', atras: 'Atrás',
        res: {
          hotel: 'El médico va a su habitación, con cita. Pida a la recepción o al concierge de su hotel que nos escriba por WhatsApp: con ellos se confirma la hora según la agenda del médico (puede ser más tarde el mismo día u otro día); no es atención inmediata.',
          domicilio: 'El médico va a su casa, con cita, de lunes a viernes de 9:00 a 20:00 o sábado de 9:00 a 15:00 (fuera de ese horario, solo pacientes conocidos). Se solicita por WhatsApp y la hora se confirma según la agenda del médico.',
          consultorio: 'Consulta en Del Valle, Roma o Polanco, con cita en línea o por WhatsApp.',
          teleconsulta: 'Por videollamada, sin traslados; se agenda por WhatsApp. Solo para pacientes subsecuentes o, si es la primera vez, como entrevista previa; después, si así se decide, se agenda una consulta presencial. Por teleconsulta no se recetan antibióticos ni medicamentos controlados: la farmacia necesita la receta original con firma autógrafa, así que esos casos requieren consulta presencial. Si la teleconsulta termina en una consulta presencial, se cobran las dos; si cree que puede necesitar uno de estos medicamentos, le conviene agendar directamente la consulta presencial.',
          lejos: 'Si no puede trasladarse a la Ciudad de México, la teleconsulta solo es posible si se encuentra en México y ya es paciente, o como entrevista previa. Para una valoración completa o una receta, acuda con un médico local.'
        },
        frances: 'Si quiere la consulta enteramente en francés, avise por WhatsApp para confirmar a la asistente de traducción.'
      },
      l: {
        titulo: 'Su lista', servicio: 'Su servicio', frances: 'Quiero la consulta en francés', listo: '¡Todo listo para su consulta!', borrar: 'Borrar marcas', enviar: 'Enviar por WhatsApp', copiar: 'Copiar lista', copiado: 'Lista copiada.', compartirT: 'Lista para mi consulta con el Dr. Ortega-Arenas ({s}):', compartirF: 'Formularios: drcjortegaarenas.com/formularios', local: 'Sus marcas se guardan solo en este dispositivo.',
        comun: [['form1', 'Llenar el consentimiento informado', '/formularios/'], ['form2', 'Llenar el cuestionario de salud', '/formularios/'], ['id', 'Tener a la mano su identificación oficial (INE o pasaporte): el consentimiento pide una foto'], ['meds', 'Anotar sus medicamentos con dosis, y sus alergias'], ['estudios', 'Reunir sus estudios previos (puede adjuntarlos en el cuestionario)']],
        consultorio: [['res', 'Reservar en línea y pagar la consulta (o agendar por WhatsApp con anticipo del 50 %)'], ['wa', 'Enviar un WhatsApp después de reservar']],
        hotel: [['wa', 'Pedir a la recepción o al concierge que nos escriba por WhatsApp para coordinar la visita'], ['recep', 'Avisar a la recepción que espera al médico y dar su número de habitación'], ['pago', 'Tener lista la forma de pago en pesos: tarjeta, transferencia o efectivo']],
        domicilio: [['wa', 'Solicitar la visita por WhatsApp'], ['ant', 'Hacer la transferencia del anticipo (50 % de la tarifa de su zona)'], ['dir', 'Tener lista su dirección completa y una referencia']],
        teleconsulta: [['wa', 'Agendar la teleconsulta por WhatsApp'], ['pago', 'Hacer el pago antes de la videollamada (por WhatsApp se le indica cómo)'], ['app', 'Tener lista la app de la videollamada (Google Meet, WhatsApp o FaceTime) y buena conexión']],
        fr: ['fr', 'Avisar por WhatsApp con anticipación para confirmar a la asistente de traducción']
      }
    },
    en: {
      tabs: ['Cost estimator', 'Which service is right for me?', 'Prepare your visit'],
      svc: { consultorio: 'Clinic visit', hotel: 'Hotel visit', domicilio: 'House call', teleconsulta: 'Telemedicine' },
      svcDesc: { consultorio: 'Del Valle, Roma or Polanco', hotel: 'In your room, by appointment', domicilio: 'At your home in Mexico City or Texcoco', teleconsulta: 'By video call' },
      paso: ['Which service do you need?', 'Where?', 'When?', 'Extras'],
      sede: 'Location', zona: 'Area', otraZona: 'Other area', tipo: 'Type of visit', primera: 'First visit', subsecuente: 'Follow-up',
      seguimiento: 'This is a follow-up visit', fecha: 'Date', hora: 'Time',
      iv: 'IV hydration, if the physician prescribes it', ivNota: 'Adults only (18 and older). The physician assesses first; if it is not indicated, the {iv} fee is not charged, and neither is the nursing fee unless you asked for the nurse to arrive with the physician.',
      junto: 'I prefer the nurse to arrive together with the physician', juntoNota: 'This avoids waiting about 1 h 30 min, but the nursing fee is charged even if IV hydration is not indicated.',
      asistente: 'French translation assistant', sinAsistente: 'The French assistant is not available on that date: the visit will be in Spanish or English and there is no assistant fee.', asistenteNota: 'Administrative and translation support only; she does not provide any medical care. Same fee as the nurse ($1,500 MXN at standard hours, $2,500 MXN after hours, $3,500 MXN on official holidays); it is not included in the online payment and is paid directly at the visit. Let us know in advance on WhatsApp so we can confirm her availability.',
      elija: 'Choose a service to see the cost.', faltaFecha: 'Choose a date and time to calculate.', pasada: 'That date has already passed. Please choose a date from today on.',
      cerrado: 'The clinic is closed that day. Hours: Monday to Friday 6:30–9 pm and Saturday 11 am–3 pm.',
      bloq: 'Upcoming dates with no service: ', bloqCons: 'The clinic is also closed on official and traditional holidays.', al: 'to', desdeHora: 'from {h}', soloTeleCorto: 'telemedicine only', sep: '; ',
      sinServicio: 'No service on that date and time. Please choose another date.', soloTele: 'There are no in-person visits that day (clinic, hotel or house call). Telemedicine is available and is booked on WhatsApp.', fueraAnio: 'For later dates, please ask on WhatsApp.',
      solo20: 'Weekdays: at 6:30 pm, a first visit (1 h 30 min) or a follow-up (50 min); at 8 pm, follow-up only (50 min). Saturday: first visit at 11 am and follow-ups at 1 or 2 pm.', sabHoy: 'On Saturdays, clinic appointments are requested on WhatsApp only, at least one day ahead, because the room has to be reserved and is not always available. When you write, please say whether it is a first visit or a follow-up. On WhatsApp it is confirmed with a 50% bank transfer and the rest is paid at the clinic.',
      zonaOtra: 'That area is quoted on WhatsApp.',
      domFuera: 'House calls are during standard hours: Monday to Friday 9 am–8 pm and Saturday 9 am–3 pm. Outside those hours (nights, Saturdays after 3 pm, Sundays and holidays) they are only for patients the physician has already seen: if that is your case, tick the box below.',
      conocido: 'I am already the physician’s patient', conocidoNota: 'Required for house calls at night, on Saturdays after 3 pm, Sundays and holidays: only for patients the physician has already seen, with prior agreement on WhatsApp.', domConocido: 'Outside standard hours, house calls are only for existing patients and are confirmed on WhatsApp based on the physician’s schedule.',
      hotelFuera: 'Nights, Saturdays after 3 pm, Sundays and holidays: only for hotels with a prior agreement with the physician. If your hotel does not have one, choose a time Monday to Friday 9 am–8 pm or Saturday 9 am–3 pm.',
      cita: 'Scheduled visit, not immediate care: the time is confirmed on WhatsApp based on the physician’s schedule (it may be later the same day or another day). In an emergency, call 911.',
      citaHotel: 'Scheduled visit, not immediate care. It is arranged by your hotel’s front desk or concierge: ask them to message us on WhatsApp at +52 595 109 3969 with your name and room number; the time is confirmed with them based on the physician’s schedule (it may be later the same day or another day). In an emergency, call 911.',
      waHotel: 'Share with the front desk', waHotelHola: 'Hotel medical visit request with Dr. Ortega-Arenas', waHotelCierre: 'To arrange it, please message +52 595 109 3969 on WhatsApp with the guest’s name and room number.',
      horario: ['Standard hours', 'Special hours', 'Official public holiday'],
      motivo: { oficial: 'official public holiday', tradicional: 'traditional holiday', domingo: 'Sunday', sabado: 'Saturday after 3:00 pm', noche: 'night (8:01 pm–8:59 am)' },
      linea: { consulta: 'Visit', subsecuente: 'Follow-up visit', festivo: 'Holiday visit', visita: 'Visit', seguimiento: 'Follow-up house call', iv: 'IV hydration (if indicated)', enf: 'Nursing fee', asis: 'French translation assistant', tele: 'Telemedicine' },
      total: 'Estimated total', sinIV: 'If IV hydration is not indicated',
      cuando: { consultorio: ['When booking online (100% of the consultation)', 'At the clinic, on the day of the visit'], domicilio: ['Deposit by bank transfer (50% of the standard fee for your area)', 'To the physician, at the visit'], hotel: ['Deposit by bank transfer (50% of the visit)', 'To the physician, at the visit'], teleconsulta: ['Before the video call', null] },
      pago: {
        consultorio: 'When booking online you pay 100% of the consultation ({a}); on WhatsApp, the appointment is confirmed with a 50% bank transfer ({b}) and the rest is paid at the clinic. After booking online you must send a WhatsApp and fill in the informed consent; without them, the appointment is considered cancelled. The translation assistant, if you chose her, is paid at the clinic.',
        consultorioFestivo: 'The clinic is closed on official and traditional holidays. That day you can request telemedicine via WhatsApp (holiday house calls are only for existing patients).',
        hotel: 'Confirmed with a 50% deposit of the visit fee by bank transfer; the rest is paid to the physician in Mexican pesos (card, transfer or cash). If your hotel has an agreement with the physician, everything is paid at the visit.',
        domicilio: 'Requested on WhatsApp and confirmed with a bank transfer of 50% of the standard fee for your area ({a}); the rest (and, outside standard hours, the difference), including IV hydration and nursing if given, is paid to the physician at the visit.',
        cancelaWA: 'No refunds: once an appointment is confirmed, payments are non-refundable. You may reschedule once with at least 24 hours’ notice. If we cancel, we refund your deposit if it was a SPEI transfer from a bank account; otherwise, we reschedule free of charge.',
        teleconsulta: 'Booked on WhatsApp; full payment is made before the video call, and we tell you how to pay there.', teleFestivo: 'Booked on WhatsApp; full payment is made before the video call.'
      },
      aviso: 'Estimate based on the published fees. The physician confirms the total when arranging your visit. Procedures, medications and documents are not included. We see patients aged 12 and older; under 18s come with a parent or legal guardian. We do not see pregnant patients.',
      wa: 'Send on WhatsApp', reservar: 'Book a clinic visit', reiniciar: 'Start over',
      waHola: 'Hello Dr. Ortega-Arenas, I would like to request', waTotal: 'Estimated total on the website', waCierre: 'Are you available?',
      g: {
        alarmaT: 'Do you have any of these signs right now?', alarmaS: 'Check any that apply. This list is not complete: if you think it is an emergency, call 911.',
        alarma: ["Chest pain or pressure, or pain in the arm, jaw, neck or back, with shortness of breath, weakness or feeling faint", "Trouble breathing that starts suddenly or gets worse, or shortness of breath at rest", "Sudden signs of a stroke: facial droop, arm weakness, slurred speech, loss of balance or vision", "Loss of consciousness, fainting, sudden confusion or difficulty waking the person", "A seizure", "Heavy bleeding that does not stop with direct pressure, or vomit or stools with a lot of blood", "A severe allergic reaction: swelling of the lips, tongue or throat, trouble breathing or swallowing, or widespread hives with dizziness", "Severe abdominal pain or pain that does not ease, especially with a hard belly", "Fever with a stiff neck, severe headache, confusion or sensitivity to light", "Severe dehydration: unable to drink or keep fluids down, passing little or no urine, drowsiness or confusion", "A blow to the head followed by vomiting, drowsiness or confusion; a traffic accident; a possible broken bone or a deep wound"],
        ninguno: 'None of these', continuar: 'Continue',
        urgT: 'Call 911 or go to an emergency room now', urgS: 'These signs need emergency care. This is an outpatient service and does not handle emergencies. If you are at a hotel, also tell the front desk.', urgLink: 'Read the guide: when to go to the ER →',
        quienT: 'Who is the patient?', quien: ['Aged 18 or older and not pregnant', 'Aged 12 to 17 and not pregnant', 'Under 12 years old', 'Pregnant'], menor: 'A parent or legal guardian must be present during the visit and signs the informed consent. IV hydration is for adults only.',
        noT: 'This service does not see children under 12 or pregnant patients', noS: 'Please see a pediatrician or your obstetrician. In an emergency, call 911.',
        dondeT: 'Where are you?', donde: ['At a hotel in Mexico City', 'At a home in Mexico City', 'I can go to a clinic', 'Outside Mexico City'],
        explT: 'Do you need an in-person examination?', expl: ['Yes: I have symptoms that need to be checked', 'No: renewing or reviewing a prescription (the physician decides if appropriate), reviewing test results, a follow-up or a question'],
        resT: 'Suggested service', calcular: 'Estimate the cost', atras: 'Back',
        res: {
          hotel: 'The physician comes to your room, by appointment. Ask your hotel’s front desk or concierge to message us on WhatsApp: the time is confirmed with them based on the physician’s schedule (it may be later the same day or another day); this is not immediate care.',
          domicilio: 'The physician comes to your home, by appointment, Monday to Friday 9 am–8 pm or Saturday 9 am–3 pm (outside those hours, existing patients only). Requested on WhatsApp; the time is confirmed based on the physician’s schedule.',
          consultorio: 'A clinic visit in Del Valle, Roma or Polanco, booked online or on WhatsApp.',
          teleconsulta: 'By video call, no travel needed; booked on WhatsApp. Only for follow-up patients or, for a first contact, as a preliminary interview; afterwards, if so decided, an in-person visit is booked. Antibiotics and controlled medicines are not prescribed by telemedicine: the pharmacy needs the original prescription with a handwritten signature, so those cases require an in-person visit. If the telemedicine visit ends up requiring an in-person visit, both are charged; if you think you may need one of these medicines, it is better to book the in-person visit directly.',
          lejos: 'If you cannot travel to Mexico City, telemedicine is only possible if you are in Mexico and already a patient, or as a preliminary interview. For a full assessment or a prescription, see a local doctor.'
        },
        frances: 'If you want the visit entirely in French, let us know on WhatsApp so we can confirm the translation assistant.'
      },
      l: {
        titulo: 'Your checklist', servicio: 'Your service', frances: 'I want the visit in French', listo: 'You are all set for your visit!', borrar: 'Clear checkmarks', enviar: 'Send on WhatsApp', copiar: 'Copy list', copiado: 'List copied.', compartirT: 'Checklist for my visit with Dr. Ortega-Arenas ({s}):', compartirF: 'Forms: drcjortegaarenas.com/formularios', local: 'Your checkmarks are saved only on this device.',
        comun: [['form1', 'Fill in the informed consent form', '/formularios/'], ['form2', 'Fill in the health questionnaire', '/formularios/'], ['id', 'Have your official ID (passport or INE) at hand: the consent form asks for a photo'], ['meds', 'Write down your medications with doses, and your allergies'], ['estudios', 'Gather your previous test results (you can attach them to the questionnaire)']],
        consultorio: [['res', 'Book online and pay the consultation (or book on WhatsApp with a 50% deposit)'], ['wa', 'Send a WhatsApp message after booking']],
        hotel: [['wa', 'Ask the front desk or concierge to message us on WhatsApp to arrange the visit'], ['recep', 'Tell the front desk you are expecting the physician and give your room number'], ['pago', 'Have your payment ready in Mexican pesos: card, transfer or cash']],
        domicilio: [['wa', 'Request the visit on WhatsApp'], ['ant', 'Make the deposit transfer (50% of the fee for your area)'], ['dir', 'Have your full address and a landmark ready']],
        teleconsulta: [['wa', 'Book the video call on WhatsApp'], ['pago', 'Pay before the video call (we tell you how on WhatsApp)'], ['app', 'Have the video call app ready (Google Meet, WhatsApp or FaceTime) and a good connection']],
        fr: ['fr', 'Let us know on WhatsApp in advance so we can confirm the translation assistant']
      }
    },
    fr: {
      tabs: ['Estimation du coût', 'Quel service me convient ?', 'Préparez votre consultation'],
      svc: { consultorio: 'Cabinet', hotel: 'Visite à l’hôtel', domicilio: 'Visite à domicile', teleconsulta: 'Téléconsultation' },
      svcDesc: { consultorio: 'Del Valle, Roma ou Polanco', hotel: 'Dans votre chambre, sur rendez-vous', domicilio: 'Chez vous, à Mexico ou Texcoco', teleconsulta: 'Par appel vidéo' },
      paso: ['De quel service avez-vous besoin ?', 'Où ?', 'Quand ?', 'Options'],
      sede: 'Cabinet', zona: 'Quartier', otraZona: 'Autre quartier', tipo: 'Type de consultation', primera: 'Première consultation', subsecuente: 'Suivi',
      seguimiento: 'Il s’agit d’une visite de suivi', fecha: 'Date', hora: 'Heure',
      iv: 'Hydratation intraveineuse, si le médecin la prescrit', ivNota: 'Adultes uniquement (18 ans ou plus). Le médecin évalue d’abord ; si elle n’est pas indiquée, les {iv} ne sont pas facturés, ni les honoraires infirmiers, sauf si vous avez demandé que l’infirmière arrive avec le médecin.',
      junto: 'Je préfère que l’infirmière arrive avec le médecin', juntoNota: 'Vous évitez ainsi d’attendre environ 1 h 30, mais ses honoraires sont facturés même si l’hydratation n’est pas indiquée.',
      asistente: 'Assistante de traduction en français', sinAsistente: 'L’assistante francophone n’est pas disponible à cette date : la consultation se déroulera en espagnol ou en anglais et l’assistante n’est pas facturée.', asistenteNota: 'Soutien administratif et de traduction uniquement ; elle ne réalise aucun acte médical. Mêmes honoraires que l’infirmière (1 500 MXN aux horaires ordinaires, 2 500 MXN hors horaires, 3 500 MXN les jours fériés officiels) ; ils ne sont pas inclus dans le paiement en ligne et se règlent directement lors de la consultation. Prévenez-nous à l’avance par WhatsApp pour vérifier sa disponibilité.',
      elija: 'Choisissez un service pour voir le coût.', faltaFecha: 'Choisissez une date et une heure pour calculer.', pasada: 'Cette date est déjà passée. Choisissez une date à partir d’aujourd’hui.',
      cerrado: 'Le cabinet est fermé ce jour-là. Horaires : du lundi au vendredi de 18 h 30 à 21 h et le samedi de 11 h à 15 h.',
      bloq: 'Prochaines dates sans service : ', bloqCons: 'Le cabinet est aussi fermé les jours fériés officiels et traditionnels.', al: 'au', desdeHora: 'à partir de {h}', soloTeleCorto: 'téléconsultation uniquement', sep: ' ; ',
      sinServicio: 'Aucun service à cette date et à cette heure. Choisissez une autre date.', soloTele: 'Pas de consultation en présentiel ce jour-là (cabinet, hôtel ou domicile). La téléconsultation reste possible et se réserve par WhatsApp.', fueraAnio: 'Pour des dates ultérieures, renseignez-vous par WhatsApp.',
      solo20: 'En semaine : à 18 h 30, première consultation (1 h 30) ou suivi (50 min) ; à 20 h, suivi uniquement (50 min). Samedi : première consultation à 11 h et suivis à 13 h ou 14 h.', sabHoy: 'Le samedi, les rendez-vous au cabinet se demandent uniquement par WhatsApp, au moins la veille, car il faut réserver le cabinet et il n’y a pas toujours de place. En écrivant, précisez s’il s’agit d’une première consultation ou d’un suivi. Par WhatsApp, le rendez-vous est confirmé par un virement de 50 % et le reste se règle au cabinet.',
      zonaOtra: 'Ce quartier fait l’objet d’un devis par WhatsApp.',
      domFuera: 'La visite à domicile a lieu aux horaires ordinaires : du lundi au vendredi de 9 h à 20 h et le samedi de 9 h à 15 h. En dehors de ces horaires (nuits, samedi après 15 h, dimanches et jours fériés), elle est réservée aux patients déjà vus par le médecin : si c’est votre cas, cochez la case ci-dessous.',
      conocido: 'Je suis déjà patient(e) du médecin', conocidoNota: 'Nécessaire pour une visite à domicile la nuit, le samedi après 15 h, le dimanche et les jours fériés : uniquement pour les patients déjà vus par le médecin, avec accord préalable par WhatsApp.', domConocido: 'Hors horaires, la visite à domicile est réservée aux patients déjà suivis et se confirme par WhatsApp selon l’agenda du médecin.',
      hotelFuera: 'Nuits, samedi après 15 h, dimanches et jours fériés : uniquement pour les hôtels ayant un accord préalable avec le médecin. Si votre hôtel n’en a pas, choisissez une heure du lundi au vendredi de 9 h à 20 h ou le samedi de 9 h à 15 h.',
      cita: 'Visite sur rendez-vous, pas de prise en charge immédiate : l’heure est confirmée par WhatsApp selon l’agenda du médecin (le rendez-vous peut avoir lieu plus tard le même jour ou un autre jour). En cas d’urgence, appelez le 911.',
      citaHotel: 'Visite sur rendez-vous, pas de prise en charge immédiate. Elle est organisée par la réception ou le concierge de votre hôtel : demandez-leur de nous écrire par WhatsApp au +52 595 109 3969 avec votre nom et votre numéro de chambre ; l’heure est confirmée avec eux selon l’agenda du médecin (le rendez-vous peut avoir lieu plus tard le même jour ou un autre jour). En cas d’urgence, appelez le 911.',
      waHotel: 'Partager avec la réception', waHotelHola: 'Demande de visite médicale à l’hôtel avec le Dr Ortega-Arenas', waHotelCierre: 'Pour l’organiser, merci d’écrire par WhatsApp au +52 595 109 3969 avec le nom du client et le numéro de chambre.',
      horario: ['Horaires ordinaires', 'Horaires spéciaux', 'Jour férié officiel'],
      motivo: { oficial: 'jour férié officiel', tradicional: 'jour férié traditionnel', domingo: 'dimanche', sabado: 'samedi après 15 h', noche: 'nuit (20 h 01 – 8 h 59)' },
      linea: { consulta: 'Consultation', subsecuente: 'Consultation de suivi', festivo: 'Consultation un jour férié', visita: 'Visite', seguimiento: 'Visite de suivi à domicile', iv: 'Hydratation intraveineuse (si indiquée)', enf: 'Honoraires infirmiers', asis: 'Assistante de traduction en français', tele: 'Téléconsultation' },
      total: 'Total estimé', sinIV: 'Si l’hydratation n’est pas indiquée',
      cuando: { consultorio: ['En réservant en ligne (100 % de la consultation)', 'Au cabinet, le jour du rendez-vous'], domicilio: ['Acompte par virement (50 % du tarif ordinaire de votre quartier)', 'Au médecin, lors de la visite'], hotel: ['Acompte par virement (50 % de la visite)', 'Au médecin, lors de la visite'], teleconsulta: ['Avant l’appel vidéo', null] },
      pago: {
        consultorio: 'En réservant en ligne, vous payez 100 % de la consultation ({a}) ; par WhatsApp, le rendez-vous est confirmé par un virement de 50 % ({b}) et le reste se règle au cabinet. Après une réservation en ligne, vous devez obligatoirement envoyer un WhatsApp et remplir le consentement éclairé ; sans cela, le rendez-vous est considéré comme annulé. L’assistante de traduction, si vous l’avez choisie, se règle au cabinet.',
        consultorioFestivo: 'Le cabinet est fermé les jours fériés officiels et traditionnels. Ce jour-là, vous pouvez demander une téléconsultation par WhatsApp (la visite à domicile un jour férié est réservée aux patients déjà suivis).',
        hotel: 'Confirmée par un acompte de 50 % de la visite par virement ; le reste se règle au médecin en pesos (carte, virement ou espèces). Si votre hôtel a un accord avec le médecin, tout se règle lors de la visite.',
        domicilio: 'Se demande par WhatsApp et se confirme par un virement de 50 % du tarif ordinaire de votre quartier ({a}) ; le reste (et, hors horaires, la différence), y compris l’hydratation intraveineuse et les soins infirmiers le cas échéant, se règle au médecin lors de la visite.',
        cancelaWA: 'Aucun remboursement : une fois le rendez-vous confirmé, les sommes versées ne sont pas remboursées. Vous pouvez changer la date une seule fois en prévenant au moins 24 heures à l’avance. Si nous annulons, nous remboursons l’acompte s’il a été versé par virement SPEI depuis un compte bancaire ; sinon, nous reportons le rendez-vous sans frais.',
        teleconsulta: 'Se réserve par WhatsApp ; le paiement complet se fait avant l’appel vidéo et nous vous indiquons comment payer.', teleFestivo: 'Se réserve par WhatsApp ; le paiement complet se fait avant l’appel vidéo.'
      },
      aviso: 'Estimation selon les honoraires publiés. Le médecin confirme le total en planifiant votre rendez-vous. Les actes, les médicaments et les documents ne sont pas inclus. Consultations dès 12 ans ; les mineurs viennent avec un parent ou un tuteur légal. Nous ne recevons pas les personnes enceintes.',
      wa: 'Envoyer par WhatsApp', reservar: 'Réserver au cabinet', reiniciar: 'Recommencer',
      waHola: 'Bonjour Dr Ortega-Arenas, je souhaite demander', waTotal: 'Total estimé sur le site', waCierre: 'Avez-vous des disponibilités ?',
      g: {
        alarmaT: 'Avez-vous l’un de ces signes en ce moment ?', alarmaS: 'Cochez ce qui s’applique. Cette liste n’est pas exhaustive : si vous pensez qu’il s’agit d’une urgence, appelez le 911.',
        alarma: ["Douleur ou oppression dans la poitrine, ou douleur dans le bras, la mâchoire, le cou ou le dos, avec essoufflement, faiblesse ou sensation d’évanouissement", "Difficulté à respirer qui apparaît brusquement ou s’aggrave, ou essoufflement au repos", "Signes soudains d’AVC : visage qui tombe, bras faible, parole pâteuse, perte d’équilibre ou de vision", "Perte de connaissance, évanouissement, confusion soudaine ou difficulté à réveiller la personne", "Crise convulsive", "Saignement abondant qui ne s’arrête pas par une pression directe, ou vomissements ou selles contenant beaucoup de sang", "Réaction allergique grave : gonflement des lèvres, de la langue ou de la gorge, difficulté à respirer ou à avaler, ou urticaire étendue avec étourdissements", "Douleur abdominale intense ou qui ne cède pas, surtout si le ventre est dur", "Fièvre avec raideur de la nuque, mal de tête intense, confusion ou sensibilité à la lumière", "Déshydratation grave : impossibilité de boire ou de garder les liquides, très peu ou pas d’urine, somnolence ou confusion", "Coup à la tête suivi de vomissements, de somnolence ou de confusion ; accident de la route ; fracture possible ou plaie profonde"],
        ninguno: 'Aucun de ces signes', continuar: 'Continuer',
        urgT: 'Appelez le 911 ou allez aux urgences maintenant', urgS: 'Ces signes nécessitent des soins d’urgence. Ce service est ambulatoire et ne prend pas en charge les urgences. Si vous êtes à l’hôtel, prévenez aussi la réception.', urgLink: 'Lire le guide : quand aller aux urgences →',
        quienT: 'Qui est le patient ?', quien: ['18 ans ou plus et pas enceinte', 'Entre 12 et 17 ans et pas enceinte', 'Moins de 12 ans', 'Enceinte'], menor: 'Un parent ou un tuteur légal doit être présent pendant la consultation et signe le consentement éclairé. L’hydratation intraveineuse est réservée aux adultes.',
        noT: 'Ce service ne reçoit pas les enfants de moins de 12 ans ni les personnes enceintes', noS: 'Consultez un pédiatre ou votre gynécologue-obstétricien. En cas d’urgence, appelez le 911.',
        dondeT: 'Où êtes-vous ?', donde: ['Dans un hôtel à Mexico', 'Dans un logement à Mexico', 'Je peux aller au cabinet', 'En dehors de Mexico'],
        explT: 'Avez-vous besoin d’un examen en personne ?', expl: ['Oui : j’ai des symptômes à examiner', 'Non : renouveler ou revoir une ordonnance (le médecin décide si c’est approprié), des résultats à revoir, un suivi ou une question'],
        resT: 'Service suggéré', calcular: 'Estimer le coût', atras: 'Retour',
        res: {
          hotel: 'Le médecin vient dans votre chambre, sur rendez-vous. Demandez à la réception ou au concierge de votre hôtel de nous écrire par WhatsApp : l’heure est confirmée avec eux selon l’agenda du médecin (le rendez-vous peut avoir lieu plus tard le même jour ou un autre jour) ; ce n’est pas une prise en charge immédiate.',
          domicilio: 'Le médecin vient chez vous, sur rendez-vous, du lundi au vendredi de 9 h à 20 h ou le samedi de 9 h à 15 h (en dehors de ces horaires, uniquement pour les patients déjà suivis). Se demande par WhatsApp ; l’heure est confirmée selon l’agenda du médecin.',
          consultorio: 'Consultation à Del Valle, Roma ou Polanco, sur rendez-vous en ligne ou par WhatsApp.',
          teleconsulta: 'Par appel vidéo, sans déplacement ; se réserve par WhatsApp. Uniquement pour les patients déjà suivis ou, la première fois, comme entretien préalable ; ensuite, si cela est décidé, une consultation en présentiel est programmée. Les antibiotiques et les médicaments contrôlés ne sont pas prescrits en téléconsultation : la pharmacie a besoin de l’ordonnance originale avec signature manuscrite, ces cas nécessitent donc une consultation en présentiel. Si la téléconsultation aboutit à une consultation en présentiel, les deux sont facturées ; si vous pensez avoir besoin de l’un de ces médicaments, mieux vaut réserver directement une consultation en présentiel.',
          lejos: 'Si vous ne pouvez pas vous rendre à Mexico, la téléconsultation n’est possible que si vous êtes au Mexique et déjà patient(e), ou comme entretien préalable. Pour une évaluation complète ou une ordonnance, consultez un médecin local.'
        },
        frances: 'Pour une consultation entièrement en français, prévenez-nous par WhatsApp pour confirmer l’assistante de traduction.'
      },
      l: {
        titulo: 'Votre liste', servicio: 'Votre service', frances: 'Je souhaite la consultation en français', listo: 'Tout est prêt pour votre consultation !', borrar: 'Effacer les coches', enviar: 'Envoyer par WhatsApp', copiar: 'Copier la liste', copiado: 'Liste copiée.', compartirT: 'Liste pour ma consultation avec le Dr Ortega-Arenas ({s}) :', compartirF: 'Formulaires : drcjortegaarenas.com/formularios', local: 'Vos coches sont enregistrées uniquement sur cet appareil.',
        comun: [['form1', 'Remplir le consentement éclairé', '/formularios/'], ['form2', 'Remplir le questionnaire de santé', '/formularios/'], ['id', 'Avoir votre pièce d’identité (passeport ou carte d’identité) : le consentement demande une photo'], ['meds', 'Noter vos médicaments avec les doses, et vos allergies'], ['estudios', 'Rassembler vos examens antérieurs (vous pouvez les joindre au questionnaire)']],
        consultorio: [['res', 'Réserver en ligne et payer la consultation (ou réserver par WhatsApp avec un acompte de 50 %)'], ['wa', 'Envoyer un message WhatsApp après la réservation']],
        hotel: [['wa', 'Demander à la réception ou au concierge de nous écrire par WhatsApp pour organiser la visite'], ['recep', 'Prévenir la réception que vous attendez le médecin et donner votre numéro de chambre'], ['pago', 'Prévoir le paiement en pesos : carte, virement ou espèces']],
        domicilio: [['wa', 'Demander la visite par WhatsApp'], ['ant', 'Faire le virement de l’acompte (50 % du tarif de votre quartier)'], ['dir', 'Préparer votre adresse complète et un point de repère']],
        teleconsulta: [['wa', 'Réserver la téléconsultation par WhatsApp'], ['pago', 'Payer avant l’appel vidéo (nous vous indiquons comment par WhatsApp)'], ['app', 'Préparer l’application d’appel vidéo (Google Meet, WhatsApp ou FaceTime) et une bonne connexion']],
        fr: ['fr', 'Prévenir à l’avance par WhatsApp pour confirmer l’assistante de traduction']
      }
    }
  };
  var L = T[lang] || T.es;
  var URGENCIAS = { es: '/guias/cuando-ir-a-urgencias/', en: '/en/guides/emergency-care-mexico-city/', fr: '/fr/guides/urgences-mexico/' }[lang] || '/guias/cuando-ir-a-urgencias/';

  /* ── utilidades ───────────────────────────── */
  function h(tag, attrs, hijos) {
    var el = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k === 'text') el.textContent = attrs[k];
      else if (k === 'html') el.innerHTML = attrs[k];
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) el.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    (hijos || []).forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function mxn(n) { return '$' + Math.round(n).toLocaleString('en-US') + ' MXN'; }
  function minutos(hora) { var p = hora.split(':'); return +p[0] * 60 + +p[1]; }
  function hoy() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var ULTIMA = D.oficiales.concat(D.tradicionales).sort().pop().slice(0, 4) + '-12-31';
  function diaSemana(f) { var p = f.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getDay(); }
  function fechaBonita(f) { var p = f.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }

  // Regla de la web: festivo = oficial; especial = noches 20:01–08:59, sábado desde 15:01, domingo y festivos tradicionales.
  function horario(f, hora) {
    if (D.oficiales.indexOf(f) >= 0) return { n: 2, por: 'oficial' };
    if (D.tradicionales.indexOf(f) >= 0) return { n: 1, por: 'tradicional' };
    var dia = diaSemana(f), m = minutos(hora);
    if (dia === 0) return { n: 1, por: 'domingo' };
    if (dia === 6) return (m >= 540 && m <= 900) ? { n: 0 } : { n: 1, por: m > 900 ? 'sabado' : 'noche' };
    return (m >= 540 && m <= 1200) ? { n: 0 } : { n: 1, por: 'noche' };
  }
  /* Próximas fechas sin servicio, para mostrarlas antes de elegir (el calendario del navegador no las puede tachar). */
  function diaSig(f) { var p = f.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + 1)); return d.toISOString().slice(0, 10); }
  function horaTexto(hh) {
    var m = hh.split(':'), h = +m[0];
    if (lang === 'en') return (h % 12 || 12) + (m[1] !== '00' ? ':' + m[1] : '') + (h < 12 ? ' am' : ' pm');
    if (lang === 'fr') return h + ' h' + (m[1] !== '00' ? ' ' + m[1] : '');
    return hh;
  }
  function bloqueadasTexto(svc) {
    var ya = hoy(), anio = ya.slice(0, 4);
    function fmt(f) {
      var p = f.split('-'), o = { day: 'numeric', month: 'short', timeZone: 'UTC' };
      if (p[0] !== anio) o.year = 'numeric';
      return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).toLocaleDateString(lang, o);
    }
    var grupos = [];
    D.sinServicio.forEach(function (x) {
      if (x.fecha < ya || (x.teleconsulta && svc === 'teleconsulta')) return;
      var tele = !!x.teleconsulta, g = grupos[grupos.length - 1];
      if (g && g.desde === '00:00' && x.desde === '00:00' && g.tele === tele && diaSig(g.fin) === x.fecha) g.fin = x.fecha;
      else grupos.push({ ini: x.fecha, fin: x.fecha, desde: x.desde, tele: tele });
    });
    var partes = grupos.slice(0, 7).map(function (g) {
      var t = g.ini === g.fin ? fmt(g.ini) : fmt(g.ini) + ' ' + L.al + ' ' + fmt(g.fin);
      if (g.desde !== '00:00') t += ' ' + L.desdeHora.replace('{h}', horaTexto(g.desde));
      if (g.tele && svc !== 'teleconsulta') t += ' (' + L.soloTeleCorto + ')';
      return t;
    });
    var txt = partes.length ? L.bloq + partes.join(L.sep) + '.' : '';
    if (svc === 'consultorio') txt += (txt ? ' ' : '') + L.bloqCons;
    return txt;
  }
  function sinServicio(f, hora, svc) {
    return D.sinServicio.some(function (s) { return s.fecha === f && minutos(hora) >= minutos(s.desde) && !(s.teleconsulta && svc === 'teleconsulta'); });
  }
  function horasConsultorio(f, tipo) {  // primera vez: 1 h 30 min; subsecuente: 50 min
    var dia = diaSemana(f), sub = tipo === 'subsecuente';
    if (dia >= 1 && dia <= 5) return sub ? ['18:30', '20:00'] : ['18:30'];
    if (dia === 6) return sub ? ['13:00', '14:00'] : ['11:00'];
    return [];
  }
  function horasTele(f) {
    var dia = diaSemana(f), out = [], i;
    if (D.oficiales.indexOf(f) >= 0 || dia === 0 || dia === 6) { for (i = 11; i <= 14; i++) out.push(String(i).padStart(2, '0') + ':00'); }
    else { for (i = 10; i <= 18; i++) out.push(String(i).padStart(2, '0') + ':00'); }
    return out;
  }

  /* ── cálculo (puro, para poder probarlo) ──── */
  function asistente(s, hz, add, r) {
    if ((D.sinAsistente || []).indexOf(s.fecha) >= 0) { r.notas.push(L.sinAsistente); return; }
    add(L.linea.asis, D.asistente[hz.n]);
    r.notas.push(L.asistenteNota);
  }

  function cotizar(s) {
    var r = { lineas: [], total: 0, notas: [], error: null, horario: null, reservar: null };
    if (!s.svc) { r.error = L.elija; return r; }
    if (s.svc !== 'teleconsulta' && s.svc !== 'consultorio' && s.zona === 'otra') { r.error = L.zonaOtra; return r; }
    var lista = s.svc === 'hotel' ? D.hotel.zonas : s.svc === 'domicilio' ? D.domicilio : null;  // zona retirada o desconocida
    if ((lista && !lista[s.zona]) || (s.svc === 'consultorio' && !D.consultorio[s.sede])) { r.error = L.zonaOtra; return r; }
    if (!s.fecha || !s.hora) { r.error = L.faltaFecha; return r; }
    if (s.fecha < hoy()) { r.error = L.pasada; return r; }
    if (s.fecha > ULTIMA) { r.error = L.fueraAnio; return r; }
    if (sinServicio(s.fecha, s.hora, s.svc)) { r.error = s.svc !== 'teleconsulta' && D.sinServicio.some(function (x) { return x.fecha === s.fecha && x.teleconsulta; }) ? L.soloTele : L.sinServicio; return r; }
    var hz = horario(s.fecha, s.hora);
    r.horario = hz;
    var add = function (txt, monto) { r.lineas.push([txt, monto]); r.total += monto; };
    if (s.svc === 'consultorio') {
      var sede = D.consultorio[s.sede];
      if (horasConsultorio(s.fecha, s.tipo).length === 0) { r.error = L.cerrado; return r; }
      if (horasConsultorio(s.fecha, s.tipo).indexOf(s.hora) < 0) { r.error = L.solo20; return r; }
      if (hz.n === 2 || hz.por === 'tradicional') { r.error = L.pago.consultorioFestivo; return r; }  // cerrado en festivos
      var sub = s.tipo === 'subsecuente' && sede.subsecuente;
      add(sub ? L.linea.subsecuente : L.linea.consulta, sub ? sede.subsecuente : sede.precio);
      if (diaSemana(s.fecha) === 6) r.notas.push(L.sabHoy);  // sábado: solo por WhatsApp, con un día de anticipación
      else {
        r.ahora = r.total;  // en Cal.com se paga el 100 % de la consulta
        r.notas.push(L.pago.consultorio.replace('{a}', mxn(r.ahora)).replace('{b}', mxn(r.total / 2)));
        r.reservar = (s.tipo === 'subsecuente' ? D.calSub : D.cal)[s.sede];
      }
      r.notas.push(L.pago.cancelaWA);
      if (s.asistente) asistente(s, hz, add, r);
    } else if (s.svc === 'hotel') {
      var letra = D.hotel.zonas[s.zona];
      add(L.linea.visita + ' · ' + s.zona, D.hotel[letra][hz.n]);
      r.ahora = D.hotel[letra][hz.n] / 2;  // anticipo del 50 % de la visita (hoteles sin convenio)
      if (hz.n !== 0) r.notas.push(L.hotelFuera);  // fuera de horario: solo hoteles con acuerdo previo
      r.notas.push(L.citaHotel, L.pago.hotel, L.pago.cancelaWA);
    } else if (s.svc === 'domicilio') {
      var area = D.domicilio[s.zona];
      if (hz.n !== 0 && !s.conocido) { r.error = L.domFuera; return r; }  // fuera de horario: solo pacientes conocidos
      if (hz.n !== 0) r.notas.push(L.domConocido);
      if (s.seguimiento && area.seguimiento && hz.n === 0) add(L.linea.seguimiento + ' · ' + s.zona, area.seguimiento);
      else add(L.linea.visita + ' · ' + s.zona, area.precios[hz.n]);
      r.ahora = area.precios[0] / 2;
      r.notas.push(L.cita, L.pago.domicilio.replace('{a}', mxn(r.ahora)), L.pago.cancelaWA);
    } else if (s.svc === 'teleconsulta') {
      if (hz.n === 2) { add(L.linea.tele, D.teleconsulta[1]); r.notas.push(L.pago.teleFestivo); }
      else { add(L.linea.tele, D.teleconsulta[0]); r.notas.push(L.pago.teleconsulta); }
      r.notas.push(L.pago.cancelaWA);
    }
    if ((s.svc === 'hotel' || s.svc === 'domicilio') && s.iv) {
      r.base = r.total + (s.junto ? D.enfermeria[hz.n] : 0);
      add(L.linea.iv, D.iv);
      add(L.linea.enf, D.enfermeria[hz.n]);
      r.notas.push(L.ivNota.replace('{iv}', mxn(D.iv)));
      if (s.junto) r.notas.push(L.juntoNota);
    }
    if (s.svc === 'teleconsulta') r.ahora = r.total;  // la intérprete no se paga por adelantado
    if (s.svc !== 'consultorio' && s.asistente) asistente(s, hz, add, r);
    if (r.ahora != null) r.despues = r.total - r.ahora;
    return r;
  }

  /* ── animaciones ──────────────────────────── */
  function contar(el, hasta) {
    var desde = +(el.dataset.valor || 0);
    el.dataset.valor = hasta;
    if (quieto || desde === hasta) { el.textContent = mxn(hasta); return; }
    var t0 = null, dur = 650;
    function paso(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = mxn(desde + (hasta - desde) * e);
      if (p < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }
  function entrar(el) {
    if (quieto) return;
    el.classList.remove('pl-entra'); void el.offsetWidth; el.classList.add('pl-entra');
  }

  /* ── pestañas ─────────────────────────────── */
  raiz.innerHTML = '';
  var lista = h('div', { class: 'pl-tabs', role: 'tablist', 'aria-label': L.tabs.join(' · ') });
  var paneles = [];
  var indicador = h('span', { class: 'pl-tab-ind', 'aria-hidden': 'true' });
  L.tabs.forEach(function (nombre, i) {
    var b = h('button', { type: 'button', class: 'pl-tab', role: 'tab', id: 'pl-tab-' + i, 'aria-controls': 'pl-panel-' + i, 'aria-selected': i === 0 ? 'true' : 'false', tabindex: i === 0 ? '0' : '-1', text: nombre });
    b.addEventListener('click', function () { abrir(i); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var j = (i + (e.key === 'ArrowRight' ? 1 : 2)) % 3; abrir(j); lista.children[j].focus(); }
    });
    lista.appendChild(b);
    paneles.push(h('div', { class: 'pl-panel', role: 'tabpanel', id: 'pl-panel-' + i, 'aria-labelledby': 'pl-tab-' + i, hidden: i !== 0 }));
  });
  lista.appendChild(indicador);
  raiz.appendChild(lista);
  paneles.forEach(function (p) { raiz.appendChild(p); });
  function moverIndicador() {
    var b = lista.querySelector('[aria-selected="true"]');
    indicador.style.width = b.offsetWidth + 'px';
    indicador.style.transform = 'translateX(' + b.offsetLeft + 'px)';
  }
  function abrir(i) {
    Array.prototype.forEach.call(lista.querySelectorAll('.pl-tab'), function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
    paneles.forEach(function (p, j) { p.hidden = j !== i; });
    moverIndicador(); entrar(paneles[i]);
  }
  window.addEventListener('resize', moverIndicador);

  /* ── cotizador ────────────────────────────── */
  var S = { svc: null, sede: 'Del Valle', tipo: 'primera', zona: null, fecha: '', hora: '', iv: false, junto: false, asistente: false, seguimiento: false, conocido: false };
  var URLP = new URLSearchParams(location.search), PRE = raiz.dataset || {};
  var PREF = URLP.get('zona') || PRE.zona || null;
  function zonaPara(svc) {
    var lista = svc === 'hotel' ? D.hotel.zonas : svc === 'domicilio' ? D.domicilio : null;
    if (!lista) return null;
    return PREF && lista[PREF] ? PREF : (svc === 'hotel' ? 'Roma' : 'Del Valle');
  }
  if (PREF && D.consultorio[PREF]) S.sede = PREF;
  var COT = URLP.get('cotizar') || PRE.cotizar, IV = URLP.get('iv') || PRE.iv;
  if (['consultorio', 'hotel', 'domicilio', 'teleconsulta'].indexOf(COT) >= 0) {
    S.svc = COT; S.zona = zonaPara(S.svc);
    S.iv = IV === '1' && (S.svc === 'hotel' || S.svc === 'domicilio');
  }
  var P0 = paneles[0];
  var formulario = h('div', { class: 'pl-form' });
  var resultado = h('div', { class: 'pl-result', 'aria-live': 'polite' });
  P0.appendChild(h('div', { class: 'pl-cot' }, [formulario, resultado]));

  function chips(nombre, opciones, valor, alElegir, conDesc) {
    var g = h('div', { class: 'pl-chips' + (conDesc ? ' pl-chips-desc' : ''), role: 'radiogroup', 'aria-label': nombre });
    opciones.forEach(function (o) {
      var b = h('button', { type: 'button', class: 'pl-chip', role: 'radio', 'aria-checked': o.v === valor ? 'true' : 'false' }, [h('span', { class: 'pl-chip-t', text: o.t }), o.d ? h('span', { class: 'pl-chip-d', text: o.d }) : null]);
      b.addEventListener('click', function () { alElegir(o.v); });
      g.appendChild(b);
    });
    return g;
  }
  function campo(titulo, control, nota) {
    return h('div', { class: 'pl-field' }, [h('p', { class: 'pl-label', text: titulo }), control, nota ? h('p', { class: 'pl-note', text: nota }) : null]);
  }
  function casilla(texto, valor, alCambiar, nota) {
    var id = 'pl-c-' + Math.random().toString(36).slice(2, 8);
    var input = h('input', { type: 'checkbox', id: id, checked: valor });
    input.addEventListener('change', function () { alCambiar(input.checked); });
    return h('div', { class: 'pl-check' }, [input, h('label', { for: id }, [h('span', { text: texto }), nota ? h('small', { text: nota }) : null])]);
  }
  function paso(n, titulo, contenido) {
    return h('fieldset', { class: 'pl-step' }, [h('legend', {}, [h('span', { class: 'pl-step-n', text: String(n) }), titulo])].concat(contenido));
  }

  function dibujarForm() {
    formulario.innerHTML = '';
    formulario.appendChild(paso(1, L.paso[0], [chips(L.paso[0], ['consultorio', 'hotel', 'domicilio', 'teleconsulta'].map(function (k) { return { v: k, t: L.svc[k], d: L.svcDesc[k] }; }), S.svc, function (v) {
      var nuevo = S.svc !== v;
      S.svc = v;
      if (nuevo) { S.hora = ''; S.zona = zonaPara(v); S.iv = S.junto = S.asistente = S.seguimiento = S.conocido = false; }
      dibujarForm(); calcular(); entrar(formulario.lastElementChild);
    }, true)]));
    if (!S.svc) return;
    var n = 2;
    if (S.svc === 'consultorio') {
      formulario.appendChild(paso(n++, L.paso[1], [
        campo(L.sede, chips(L.sede, Object.keys(D.consultorio).map(function (k) { return { v: k, t: k }; }), S.sede, function (v) { S.sede = v; dibujarForm(); calcular(); })),
        campo(L.tipo, chips(L.tipo, [{ v: 'primera', t: L.primera }, { v: 'subsecuente', t: L.subsecuente }], S.tipo, function (v) { S.tipo = v; S.hora = ''; dibujarForm(); calcular(); }))
      ]));
    } else if (S.svc === 'hotel' || S.svc === 'domicilio') {
      var zonas = Object.keys(S.svc === 'hotel' ? D.hotel.zonas : D.domicilio);
      var sel = h('select', { class: 'pl-select', 'aria-label': L.zona });
      zonas.concat(['otra']).forEach(function (z) { sel.appendChild(h('option', { value: z, selected: z === S.zona, text: z === 'otra' ? L.otraZona : z })); });
      sel.addEventListener('change', function () { S.zona = sel.value; S.seguimiento = false; dibujarForm(); calcular(); });
      var cont = [campo(L.zona, sel)];
      if (S.svc === 'domicilio' && D.domicilio[S.zona] && D.domicilio[S.zona].seguimiento) cont.push(casilla(L.seguimiento, S.seguimiento, function (v) { S.seguimiento = v; calcular(); }));
      formulario.appendChild(paso(n++, L.paso[1], cont));
    }
    var fecha = h('input', { type: 'date', class: 'pl-input', min: hoy(), max: ULTIMA, value: S.fecha, 'aria-label': L.fecha });
    fecha.addEventListener('change', function () {
      var v = fecha.value;
      if (v && +v.slice(0, 4) < 1000) return;  // año a medio escribir con el teclado (p. ej. 0002): no redibujar todavía
      S.fecha = v; if (S.svc === 'consultorio' || S.svc === 'teleconsulta') S.hora = '';
      dibujarForm(); calcular();
      var sig = v && formulario.querySelector('.pl-row select, .pl-row input[type=time]');  // seguir con la hora
      if (sig) sig.focus({ preventScroll: true });
    });
    var hora;
    if (S.svc === 'consultorio' || S.svc === 'teleconsulta') {
      var horas = S.fecha ? (S.svc === 'consultorio' ? horasConsultorio(S.fecha, S.tipo) : horasTele(S.fecha)) : [];
      hora = h('select', { class: 'pl-select', 'aria-label': L.hora, disabled: !horas.length });
      hora.appendChild(h('option', { value: '', text: '—' }));
      horas.forEach(function (x) { hora.appendChild(h('option', { value: x, selected: x === S.hora, text: x })); });
    } else {
      hora = h('input', { type: 'time', class: 'pl-input', step: 900, value: S.hora, 'aria-label': L.hora });
    }
    hora.addEventListener('change', function () { S.hora = hora.value; calcular(); });
    var avisoFechas = bloqueadasTexto(S.svc), contCuando = [h('div', { class: 'pl-row' }, [campo(L.fecha, fecha), campo(L.hora, hora)])];
    if (avisoFechas) contCuando.push(h('p', { class: 'pl-note pl-bloqueadas', text: avisoFechas }));
    formulario.appendChild(paso(n++, L.paso[2], contCuando));
    var extras = [];
    if (S.svc === 'domicilio') extras.push(casilla(L.conocido, S.conocido, function (v) { S.conocido = v; dibujarForm(); calcular(); }, L.conocidoNota));
    if (S.svc === 'hotel' || S.svc === 'domicilio') {
      extras.push(casilla(L.iv, S.iv, function (v) { S.iv = v; if (!v) S.junto = false; dibujarForm(); calcular(); }));
      if (S.iv) extras.push(casilla(L.junto, S.junto, function (v) { S.junto = v; calcular(); }, L.juntoNota));
    }
    extras.push(casilla(L.asistente, S.asistente, function (v) { S.asistente = v; calcular(); }));
    if (extras.length) formulario.appendChild(paso(n++, L.paso[3], extras));
  }

  var totalEl = h('p', { class: 'pl-total-n', text: mxn(0) });
  function calcular() {
    var r = cotizar(S);
    resultado.innerHTML = '';
    if (r.error) {
      resultado.appendChild(h('p', { class: 'pl-empty', text: r.error }));
      if (r.error === L.domFuera) resultado.appendChild(casilla(L.conocido, S.conocido, function (v) { S.conocido = v; dibujarForm(); calcular(); }, L.conocidoNota));  // calcular igual si ya es paciente
      if (r.error === L.zonaOtra || r.error === L.fueraAnio) resultado.appendChild(botonWA(mensaje(null)));
      totalEl.dataset.valor = 0;
      return;
    }
    var etiqueta = L.horario[r.horario.n] + (r.horario.por && r.horario.por !== 'oficial' ? ' · ' + L.motivo[r.horario.por] : '');  // sin repetir «festivo oficial»
    resultado.appendChild(h('span', { class: 'pl-badge pl-badge-' + r.horario.n, text: etiqueta }));
    var tabla = h('dl', { class: 'pl-lines' });
    r.lineas.forEach(function (l) { tabla.appendChild(h('div', {}, [h('dt', { text: l[0] }), h('dd', { text: mxn(l[1]) })])); });
    resultado.appendChild(tabla);
    resultado.appendChild(h('div', { class: 'pl-total' }, [h('p', { class: 'pl-total-l', text: L.total }), totalEl]));
    contar(totalEl, r.total);
    if (r.base != null) resultado.appendChild(h('p', { class: 'pl-sub', text: L.sinIV + ': ' + mxn(r.base) }));
    var cuando = L.cuando[S.svc];
    if (r.ahora != null && cuando) {
      var pagos = h('dl', { class: 'pl-lines pl-pagos' });
      if (cuando[0] && r.ahora) pagos.appendChild(h('div', {}, [h('dt', { text: cuando[0] }), h('dd', { text: mxn(r.ahora) })]));
      if (cuando[1] && r.despues) pagos.appendChild(h('div', {}, [h('dt', { text: cuando[1] }), h('dd', { text: mxn(r.despues) })]));
      if (pagos.children.length) resultado.appendChild(pagos);
    }
    var notas = h('ul', { class: 'pl-notes' });
    r.notas.concat([L.aviso]).forEach(function (t) { notas.appendChild(h('li', { text: t })); });
    resultado.appendChild(notas);
    var acciones = h('div', { class: 'pl-actions' }, [botonWA(mensaje(r))]);
    if (r.reservar) acciones.appendChild(h('a', { class: 'hero-cta ghost', href: r.reservar, target: '_blank', rel: 'noopener', text: L.reservar }));
    resultado.appendChild(acciones);
  }
  function mensaje(r) {
    var hotel = S.svc === 'hotel';
    var partes = [hotel ? L.waHotelHola : L.waHola + ': ' + (S.svc ? L.svc[S.svc] : '')];
    if (S.svc === 'consultorio') partes.push(S.sede + ' (' + (S.tipo === 'subsecuente' ? L.subsecuente : L.primera) + ')');
    else if (S.zona && S.zona !== 'otra') partes.push(S.zona);
    if (S.fecha && S.hora) partes.push(fechaBonita(S.fecha) + ' ' + S.hora + (r && r.horario ? ' (' + L.horario[r.horario.n] + ')' : ''));
    if (S.svc === 'domicilio' && S.seguimiento) partes.push(L.seguimiento);
    if (S.svc === 'domicilio' && S.conocido) partes.push(L.conocido);
    if (S.iv) partes.push(L.linea.iv);
    if (S.asistente) partes.push(L.linea.asis);
    if (r && r.total) partes.push(L.waTotal + ': ' + mxn(r.total));
    var cuando = r && L.cuando[S.svc];
    if (cuando && r.ahora != null) {
      if (cuando[0] && r.ahora) partes.push(cuando[0] + ': ' + mxn(r.ahora));
      if (cuando[1] && r.despues) partes.push(cuando[1] + ': ' + mxn(r.despues));
    }
    return partes.join(' · ') + '. ' + (hotel ? L.waHotelCierre : L.waCierre);
  }
  function botonWA(texto) {
    // hotel: el huésped reenvía la cotización a su recepción; la visita la coordina el hotel, no el huésped
    var hotel = S.svc === 'hotel';
    return h('a', { class: 'hero-cta', href: 'https://wa.me/' + (hotel ? '' : D.whatsapp) + '?text=' + encodeURIComponent(texto), target: '_blank', rel: 'noopener', text: hotel ? L.waHotel : L.wa });
  }
  dibujarForm(); calcular();

  /* ── guía de servicio ─────────────────────── */
  var P1 = paneles[1], G = L.g, pasos = 4;
  var guia = h('div', { class: 'pl-guide' });
  var barra = h('div', { class: 'pl-progress', 'aria-hidden': 'true' }, [h('span')]);
  P1.appendChild(barra); P1.appendChild(guia);
  var respuestas = {};
  function avance(n) { barra.firstChild.style.width = Math.round(n / pasos * 100) + '%'; }
  function opcionesGuia(titulo, opciones, alElegir, atras) {
    guia.innerHTML = '';
    guia.appendChild(h('h3', { class: 'pl-q', text: titulo }));
    var g = h('div', { class: 'pl-options' });
    opciones.forEach(function (o, i) { g.appendChild(h('button', { type: 'button', class: 'pl-option', text: o, onclick: function () { alElegir(i); } })); });
    guia.appendChild(g);
    if (atras) guia.appendChild(h('button', { type: 'button', class: 'pl-back', text: '← ' + G.atras, onclick: atras }));
    entrar(guia);
  }
  function guiaAlarma() {
    avance(0); respuestas = {};
    guia.innerHTML = '';
    guia.appendChild(h('h3', { class: 'pl-q', text: G.alarmaT }));
    guia.appendChild(h('p', { class: 'pl-note', text: G.alarmaS }));
    var marcadas = [];
    var caja = h('div', { class: 'pl-alarms' });
    G.alarma.forEach(function (t, i) { caja.appendChild(casilla(t, false, function (v) { marcadas[i] = v; seguir.textContent = marcadas.some(Boolean) ? G.continuar : G.ninguno; })); });
    guia.appendChild(caja);
    var seguir = h('button', { type: 'button', class: 'hero-cta', text: G.ninguno, onclick: function () { marcadas.some(Boolean) ? guiaUrgencia() : guiaQuien(); } });
    guia.appendChild(h('div', { class: 'pl-actions' }, [seguir]));
    entrar(guia);
  }
  function guiaUrgencia() {
    avance(4);
    guia.innerHTML = '';
    guia.appendChild(h('div', { class: 'pl-alert' }, [
      h('p', { class: 'pl-alert-t', text: G.urgT }), h('p', { text: G.urgS }),
      h('div', { class: 'pl-actions' }, [h('a', { class: 'hero-cta pl-911', href: 'tel:911', text: '911' }), h('a', { class: 'hero-cta ghost', href: URGENCIAS, text: G.urgLink })])
    ]));
    guia.appendChild(h('button', { type: 'button', class: 'pl-back', text: '← ' + L.reiniciar, onclick: guiaAlarma }));
    entrar(guia);
  }
  function guiaQuien() {
    avance(1);
    opcionesGuia(G.quienT, G.quien, function (i) {
      respuestas.menor = i === 1;
      if (i > 1) {
        avance(4);
        guia.innerHTML = '';
        guia.appendChild(h('div', { class: 'pl-alert pl-alert-soft' }, [h('p', { class: 'pl-alert-t', text: G.noT }), h('p', { text: G.noS })]));
        guia.appendChild(h('button', { type: 'button', class: 'pl-back', text: '← ' + L.reiniciar, onclick: guiaAlarma }));
        entrar(guia);
      } else guiaDonde();
    }, guiaAlarma);
  }
  function guiaDonde() {
    avance(2);
    opcionesGuia(G.dondeT, G.donde, function (i) { respuestas.donde = i; i === 3 ? guiaResultado('teleconsulta', G.res.lejos) : guiaExpl(); }, guiaQuien);
  }
  function guiaExpl() {
    avance(3);
    opcionesGuia(G.explT, G.expl, function (i) {
      if (i === 1) return guiaResultado('teleconsulta', G.res.teleconsulta);
      var svc = ['hotel', 'domicilio', 'consultorio'][respuestas.donde];
      guiaResultado(svc, G.res[svc]);
    }, guiaDonde);
  }
  function guiaResultado(svc, texto) {
    avance(4);
    guia.innerHTML = '';
    var tarjeta = h('div', { class: 'pl-reco' }, [h('p', { class: 'pl-label', text: G.resT }), h('h3', { class: 'pl-reco-t', text: L.svc[svc] }), h('p', { text: texto })]);
    if (respuestas.menor) tarjeta.appendChild(h('p', { class: 'pl-note', text: G.menor }));
    if (lang === 'fr') tarjeta.appendChild(h('p', { class: 'pl-note', text: G.frances }));
    var acciones = h('div', { class: 'pl-actions' }, [
      h('button', { type: 'button', class: 'hero-cta', text: G.calcular, onclick: function () { S.svc = svc; S.zona = zonaPara(svc); S.hora = ''; dibujarForm(); calcular(); lServicio = svc; dibujarLista(); abrir(0); } }),
      svc === 'hotel' ? null : h('a', { class: 'hero-cta ghost', href: 'https://wa.me/' + D.whatsapp + '?text=' + encodeURIComponent(L.waHola + ': ' + L.svc[svc] + '. ' + L.waCierre), target: '_blank', rel: 'noopener', text: L.wa })
    ].filter(Boolean));
    tarjeta.appendChild(acciones);
    guia.appendChild(tarjeta);
    guia.appendChild(h('button', { type: 'button', class: 'pl-back', text: '← ' + L.reiniciar, onclick: guiaAlarma }));
    entrar(guia);
  }
  guiaAlarma();

  /* ── lista de preparación ─────────────────── */
  var P2 = paneles[2], LL = L.l, CLAVE = 'planear-lista-v1';
  var guardado = {};
  try { guardado = JSON.parse(localStorage.getItem(CLAVE) || '{}'); } catch (e) { guardado = {}; }
  var lServicio = guardado._svc || 'consultorio';
  var lFrances = !!guardado._fr;
  var cajaLista = h('div', { class: 'pl-list' });
  P2.appendChild(cajaLista);
  function guardar() { try { guardado._svc = lServicio; guardado._fr = lFrances; localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (e) { /* sin almacenamiento */ } }
  function dibujarLista() {
    cajaLista.innerHTML = '';
    cajaLista.appendChild(campo(LL.servicio, chips(LL.servicio, ['consultorio', 'hotel', 'domicilio', 'teleconsulta'].map(function (k) { return { v: k, t: L.svc[k] }; }), lServicio, function (v) { lServicio = v; guardar(); dibujarLista(); })));
    cajaLista.appendChild(casilla(LL.frances, lFrances, function (v) { lFrances = v; guardar(); dibujarLista(); }));
    var items = LL.comun.concat(LL[lServicio]);
    var conFr = lFrances;
    if (conFr) items = items.concat([LL.fr]);
    var anillo = h('div', { class: 'pl-ring' }, [h('span', { class: 'pl-ring-n' })]);
    var ul = h('ul', { class: 'pl-items' });
    function actualizar() {
      var hechos = items.filter(function (it) { return guardado[lServicio + ':' + it[0]]; }).length;
      var pct = Math.round(hechos / items.length * 100);
      anillo.style.setProperty('--p', pct);
      anillo.firstChild.textContent = pct + '%';
      cajaLista.classList.toggle('pl-done', hechos === items.length);
    }
    items.forEach(function (it) {
      var clave = lServicio + ':' + it[0];
      var c = casilla(it[1], !!guardado[clave], function (v) { guardado[clave] = v; guardar(); actualizar(); });
      if (it[2]) c.querySelector('label').appendChild(h('a', { href: it[2], class: 'pl-link', text: ' →' }));
      ul.appendChild(h('li', {}, [c]));
    });
    cajaLista.appendChild(h('div', { class: 'pl-list-head' }, [h('h3', { class: 'pl-q', text: LL.titulo }), anillo]));
    cajaLista.appendChild(ul);
    cajaLista.appendChild(h('p', { class: 'pl-done-msg', text: LL.listo }));
    cajaLista.appendChild(h('p', { class: 'pl-note', text: LL.local }));
    var texto = function () {
      return LL.compartirT.replace('{s}', L.svc[lServicio]) + '\n' + items.map(function (it) { return (guardado[lServicio + ':' + it[0]] ? '✅ ' : '⬜ ') + it[1]; }).join('\n') + '\n' + LL.compartirF;
    };
    var aviso = h('span', { class: 'pl-note', role: 'status' });
    cajaLista.appendChild(h('div', { class: 'pl-actions' }, [
      h('a', { class: 'hero-cta', href: 'https://wa.me/', target: '_blank', rel: 'noopener', text: LL.enviar, onclick: function () { this.href = 'https://wa.me/?text=' + encodeURIComponent(texto()); } }),  // enlace real: no lo bloquean los teléfonos
      h('button', { type: 'button', class: 'hero-cta ghost', text: LL.copiar, onclick: function () {
        var t = texto();
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { aviso.textContent = LL.copiado; }, function () {
          var ta = h('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); aviso.textContent = LL.copiado; } catch (e) { aviso.textContent = ''; }
          ta.remove();
        });
      } }), aviso
    ]));
    cajaLista.appendChild(h('button', { type: 'button', class: 'pl-back', text: LL.borrar, onclick: function () { items.forEach(function (it) { delete guardado[lServicio + ':' + it[0]]; }); guardar(); dibujarLista(); } }));
    actualizar();
  }
  dibujarLista();
  requestAnimationFrame(moverIndicador);

  /* ── buscador de preguntas frecuentes ────── */
  (function () {
    var seccion = document.getElementById('faq'), items = seccion ? seccion.querySelectorAll('.faq-item') : [];
    if (!items.length) return;
    var B = { es: ['Buscar en las preguntas', 'Por ejemplo: hotel, horario, pago, niños', 'No encontramos esa pregunta.', 'Escríbanos por WhatsApp'],
              en: ['Search the questions', 'For example: hotel, hours, payment, children', 'We could not find that question.', 'Message us on WhatsApp'],
              fr: ['Rechercher dans les questions', 'Par exemple : hôtel, horaires, paiement, enfants', 'Nous n’avons pas trouvé cette question.', 'Écrivez-nous par WhatsApp'] }[lang] || [];
    var sin = function (t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    // Sinónimos: lo que el paciente escribe → palabras que sí están en las respuestas.
    var SIN = { es: { nino: ['menor', '12 anos', 'tutor'], ninos: ['menor', '12 anos', 'tutor'], nina: ['menor'], hijo: ['menor'], hija: ['menor'], bebe: ['menor'], embarazo: ['embaraz'], pago: ['anticipo', 'pag', '$'], pagar: ['anticipo', 'pag'], precio: ['$'], precios: ['$'], costo: ['$'], cuesta: ['$'], tarjeta: ['anticipo', 'tarjeta'], cita: ['agend', 'cita'], reservar: ['agend', 'reserv'], llegar: ['llegada', 'tarda'], direccion: ['consultorio'] },
                en: { child: ['under 12', 'guardian'], children: ['under 12', 'guardian'], kid: ['under 12', 'guardian'], kids: ['under 12', 'guardian'], baby: ['under 12', 'guardian'], pregnancy: ['pregnan'], price: ['$'], prices: ['$'], cost: ['$'], payment: ['deposit', 'pay', '$'], pay: ['deposit', 'pay'], appointment: ['book'], address: ['clinic'], arrive: ['reach', 'arrival'] },
                fr: { enfant: ['moins de 12', 'tuteur'], enfants: ['moins de 12', 'tuteur'], bebe: ['moins de 12', 'tuteur'], grossesse: ['enceinte'], prix: ['$'], cout: ['$'], paiement: ['acompte', 'pai', '$'], payer: ['acompte', 'pai'], 'rendez-vous': ['reserv'], adresse: ['cabinet'], arriver: ['arriv'] } }[lang] || {};
    var campo = h('input', { type: 'search', class: 'pl-input pl-faq-input', placeholder: B[1], 'aria-label': B[0] });
    var vacio = h('p', { class: 'pl-empty pl-faq-vacio', hidden: true }, [B[2] + ' ', h('a', { class: 'text-link', href: 'https://wa.me/' + D.whatsapp, target: '_blank', rel: 'noopener', text: B[3] })]);
    var caja = h('div', { class: 'pl-faq-search reveal visible' }, [h('label', { class: 'pl-label', text: B[0] }), campo]);
    seccion.querySelector('.section-header').after(caja);
    items[items.length - 1].parentNode.after(vacio);
    campo.addEventListener('input', function () {
      var q = sin(campo.value.trim()), n = 0;
      Array.prototype.forEach.call(items, function (it) {
        var txt = sin(it.textContent);
        var ok = !q || q.split(/\s+/).every(function (w) { return [w].concat(SIN[w] || []).some(function (x) { return txt.indexOf(sin(x)) >= 0; }); });
        it.hidden = !ok; if (ok) n++;
      });
      vacio.hidden = n > 0;
    });
  })();

  /* ── portada más dinámica ─────────────────── */
  if (!quieto) {
    // Contador del dato principal del hero ("Desde 60 min").
    var dato = document.querySelector('.hero2-facts li strong');
    if (dato) {
      var m = dato.textContent.match(/(\d+)/);
      if (m) {
        var fin = +m[1], antes = dato.textContent.slice(0, m.index), despues = dato.textContent.slice(m.index + m[1].length), t0 = null;
        requestAnimationFrame(function anima(t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 1100);
          dato.textContent = antes + Math.round(fin * (1 - Math.pow(1 - p, 3))) + despues;
          if (p < 1) requestAnimationFrame(anima);
        });
      }
    }
    // Tarjetas de servicio con inclinación y brillo que siguen al ratón (solo con puntero fino).
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      Array.prototype.forEach.call(document.querySelectorAll('.svc-card'), function (c) {
        c.classList.add('pl-tilt');
        c.addEventListener('pointermove', function (e) {
          var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
          c.style.transform = 'perspective(800px) rotateX(' + ((0.5 - y) * 5) + 'deg) rotateY(' + ((x - 0.5) * 6) + 'deg) translateY(-3px)';
        });
        c.addEventListener('pointerleave', function () { c.style.transform = ''; });
      });
    }
  }

  // Para pruebas automáticas (no afecta a la página).
  /* ── calendario: oculta las fechas que ya pasaron ── */
  (function () {
    var ya = hoy();
    document.querySelectorAll('.schedule-list li[data-hasta]').forEach(function (li) { if (li.getAttribute('data-hasta') < ya) li.hidden = true; });
    document.querySelectorAll('.schedule-card').forEach(function (card) {
      var filas = card.querySelectorAll('.schedule-list li[data-hasta]');
      if (filas.length && !card.querySelector('.schedule-list li[data-hasta]:not([hidden])')) card.hidden = true;
    });
  })();

  window.__planear = { cotizar: cotizar, horario: horario, datos: D };
})();
