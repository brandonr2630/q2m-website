'use strict';
// Silos category page: technical overview copy and the strings of the 3D silo cutaway figure.
// English was drafted for the owner's review; es/pt/nl/fr are translations: native review needed.
// p1 is also the category `intro` (products-silos.js). The page renders p1, paras, the figure,
// blocks (heading + paragraphs) and the sizing list (sizeH, sizeItems).

const NARRATIVE = {
  en: {
    p1: 'A cement silo is the bulk store at the head of a concrete operation. Cement arrives by bulk tanker, is blown up a pipe into the silo, stays dry and sealed from the weather, and leaves from the bottom when the plant calls for it. Compared with bagged cement, bulk storage cuts handling, waste and dust, and lets the batching plant draw exactly what each mix needs.',
    paras: [
      'Filling is pneumatic. The tanker connects to a fill pipe at ground level and compressed air carries the cement to the top of the silo. All of that air has to get out again, so a dust filter on the roof lets the air through and holds the cement back. A pressure and vacuum relief valve protects the silo if the filter blocks or the fill is too fast, and level sensors show when the silo is nearly full or nearly empty.',
      'Emptying relies on gravity, helped by the shape of the bottom. The hopper is steep, 60° on Q2M silos, so that powder keeps sliding toward the outlet. Cement that has stood for some time can still arch over the outlet (bridging) or drain only down the middle (rat-holing). Aeration pads in the hopper blow low-pressure air into the powder to loosen it. A butterfly valve closes the outlet, and a screw conveyor usually carries the cement from there to the weigh hopper.',
    ],
    blocks: [
      ['Silo capacity: tonnes, volume and barrels', [
        'A silo holds a fixed volume, but cement is bought by weight. The two are linked by bulk density, the weight of loose powder in each cubic metre. Q2M capacities are stated for cement at 1.44 t/m³, so 60 tonnes occupies about 42 m³.',
        'Freshly blown cement is full of air and takes up more room until it settles, so the high-level sensor can trip before the rated tonnage is in. Lighter materials such as fly ash or hydrated lime fill the same silo with fewer tonnes. Tell us the material and we size on its density.',
        'Capacity is also quoted in cement barrels of 376 lb and in imperial tons of 2,240 lb. The Cement Silos page converts between the three.',
      ]],
      ['Choosing a silo size', [
        'The silo has to hold the stock you want in reserve and still have room for the next delivery. Multiply daily use by the number of days you need to be covered if a delivery is late, then add one full delivery.',
        'For example, a plant using 15 tonnes a day that wants three days of cover needs 45 tonnes in reserve. With 25 tonne deliveries the requirement is 45 + 25 = 70 tonnes, so the 80 tonne silo is the size to choose.',
        'Sites that depend on shipped cement often need more days of cover. Space matters too: the 40 and 60 tonne sizes each come as a taller, narrower silo or a shorter, wider one.',
      ]],
      ['Safe operation and upkeep', [
        'The main danger to a silo is pressure during filling. A blocked filter, a stuck relief valve or an overfill can rupture the roof or throw equipment off it. Agree a filling pressure with the supplier, stop the delivery when the high-level signal shows, and never bypass the alarm.',
        'Routine care is straightforward: check that the filter cleans itself and replace spent cartridges, free and test the relief valve, test the level sensors, keep the aeration air dry, and inspect welds, bolts, ladder and anchor bolts for corrosion, which works quickly in coastal air.',
        'The inside of a silo is a confined space. Nobody should enter without isolation, a permit and a rescue plan, because stored cement can collapse and engulf a person.',
      ]],
    ],
    sizeH: 'What we need to size your silo',
    sizeItems: [
      'Material to be stored (cement, fly ash, lime or another powder) and its bulk density',
      'Daily consumption and days of cover wanted',
      'Delivery size and how often it arrives',
      'Space available, height limits and crane access',
      'Discharge arrangement (screw conveyor, weigh hopper, existing plant)',
      'Site location, ground conditions, wind and seismic requirements',
    ],
  },
  es: {
    p1: 'Un silo de cemento es el almacén a granel al inicio de una operación de concreto. El cemento llega en camión cisterna, se impulsa por una tubería hasta el silo, permanece seco y protegido de la intemperie, y sale por la parte inferior cuando la planta lo pide. Frente al cemento en sacos, el almacenamiento a granel reduce la manipulación, el desperdicio y el polvo, y permite que la planta dosificadora tome exactamente lo que cada mezcla necesita.',
    paras: [
      'El llenado es neumático. La cisterna se conecta a una tubería de llenado a nivel del suelo y el aire comprimido lleva el cemento hasta la parte alta del silo. Todo ese aire tiene que salir, por lo que un filtro de polvo en el techo deja pasar el aire y retiene el cemento. Una válvula de alivio de presión y vacío protege el silo si el filtro se obstruye o el llenado es demasiado rápido, y los sensores de nivel indican cuándo el silo está casi lleno o casi vacío.',
      'El vaciado se hace por gravedad, ayudado por la forma del fondo. La tolva es empinada, de 60° en los silos Q2M, para que el polvo siga deslizándose hacia la salida. Aun así, el cemento que ha reposado puede formar un arco sobre la salida (efecto puente) o vaciarse solo por el centro (efecto chimenea). Los aireadores de la tolva inyectan aire a baja presión en el polvo para soltarlo. Una válvula mariposa cierra la salida y, desde allí, un transportador de tornillo suele llevar el cemento a la tolva de pesaje.',
    ],
    blocks: [
      ['Capacidad del silo: toneladas, volumen y barriles', [
        'Un silo tiene un volumen fijo, pero el cemento se compra por peso. Ambos se relacionan mediante la densidad aparente, el peso del polvo suelto en cada metro cúbico. Las capacidades Q2M se indican para cemento a 1,44 t/m³, de modo que 60 toneladas ocupan unos 42 m³.',
        'El cemento recién impulsado está lleno de aire y ocupa más espacio hasta que se asienta, por lo que el sensor de nivel alto puede activarse antes de que entre el tonelaje nominal. Materiales más ligeros, como la ceniza volante o la cal hidratada, llenan el mismo silo con menos toneladas. Díganos el material y dimensionamos según su densidad.',
        'La capacidad también se expresa en barriles de cemento de 376 lb y en toneladas imperiales de 2.240 lb. La página Silos de Cemento convierte entre las tres unidades.',
      ]],
      ['Cómo elegir el tamaño del silo', [
        'El silo debe contener la reserva que usted quiere tener y además dejar espacio para la próxima entrega. Multiplique el consumo diario por los días que necesita cubrir si una entrega se retrasa y sume una entrega completa.',
        'Por ejemplo, una planta que usa 15 toneladas al día y quiere tres días de cobertura necesita 45 toneladas de reserva. Con entregas de 25 toneladas el requisito es 45 + 25 = 70 toneladas, así que corresponde el silo de 80 toneladas.',
        'Las obras que dependen de cemento transportado por barco suelen necesitar más días de cobertura. El espacio también importa: los tamaños de 40 y 60 toneladas se ofrecen como silo más alto y estrecho o más bajo y ancho.',
      ]],
      ['Operación segura y mantenimiento', [
        'El principal peligro para un silo es la presión durante el llenado. Un filtro obstruido, una válvula de alivio trabada o un sobrellenado pueden romper el techo o arrancar equipos de él. Acuerde la presión de llenado con el proveedor, detenga la descarga cuando se active la señal de nivel alto y nunca anule la alarma.',
        'El cuidado rutinario es sencillo: compruebe que el filtro se limpia solo y cambie los cartuchos agotados, libere y pruebe la válvula de alivio, pruebe los sensores de nivel, mantenga seco el aire de aireación e inspeccione soldaduras, pernos, escalera y anclajes en busca de corrosión, que avanza rápido en ambiente costero.',
        'El interior de un silo es un espacio confinado. Nadie debe entrar sin aislamiento de energías, permiso y plan de rescate, porque el cemento almacenado puede desplomarse y sepultar a una persona.',
      ]],
    ],
    sizeH: 'Qué necesitamos para dimensionar su silo',
    sizeItems: [
      'Material a almacenar (cemento, ceniza volante, cal u otro polvo) y su densidad aparente',
      'Consumo diario y días de cobertura deseados',
      'Tamaño de cada entrega y frecuencia',
      'Espacio disponible, límites de altura y acceso de grúa',
      'Disposición de descarga (transportador de tornillo, tolva de pesaje, planta existente)',
      'Ubicación, condiciones del terreno y requisitos de viento y sismo',
    ],
  },
  pt: {
    p1: 'Um silo de cimento é o estoque a granel no início de uma operação de concreto. O cimento chega em caminhão-silo, é soprado por uma tubulação até o silo, permanece seco e protegido do tempo e sai pela parte inferior quando a central pede. Em comparação com o cimento ensacado, o armazenamento a granel reduz o manuseio, o desperdício e a poeira, e permite que a central dosadora retire exatamente o que cada traço precisa.',
    paras: [
      'O enchimento é pneumático. O caminhão se conecta a um tubo de enchimento no nível do piso e o ar comprimido leva o cimento até o topo do silo. Todo esse ar precisa sair, por isso um filtro de pó no teto deixa o ar passar e retém o cimento. Uma válvula de alívio de pressão e vácuo protege o silo se o filtro entupir ou o enchimento for rápido demais, e os sensores de nível indicam quando o silo está quase cheio ou quase vazio.',
      'O esvaziamento é por gravidade, ajudado pela forma do fundo. A tremonha é íngreme, 60° nos silos Q2M, para que o pó continue deslizando em direção à saída. Mesmo assim, cimento parado por algum tempo pode formar um arco sobre a saída (efeito ponte) ou escoar apenas pelo centro (efeito funil). Os aeradores da tremonha sopram ar de baixa pressão no pó para soltá-lo. Uma válvula borboleta fecha a saída e, dali, um transportador helicoidal normalmente leva o cimento à balança.',
    ],
    blocks: [
      ['Capacidade do silo: toneladas, volume e barris', [
        'Um silo tem volume fixo, mas o cimento é comprado por peso. Os dois se ligam pela densidade aparente, o peso do pó solto em cada metro cúbico. As capacidades Q2M são informadas para cimento a 1,44 t/m³, de modo que 60 toneladas ocupam cerca de 42 m³.',
        'O cimento recém-soprado está cheio de ar e ocupa mais espaço até assentar, por isso o sensor de nível alto pode atuar antes de entrar a tonelagem nominal. Materiais mais leves, como cinza volante ou cal hidratada, enchem o mesmo silo com menos toneladas. Informe o material e dimensionamos pela densidade dele.',
        'A capacidade também é expressa em barris de cimento de 376 lb e em toneladas imperiais de 2.240 lb. A página Silos de Cimento converte entre as três unidades.',
      ]],
      ['Como escolher o tamanho do silo', [
        'O silo precisa guardar a reserva que você quer ter e ainda ter espaço para a próxima entrega. Multiplique o consumo diário pelos dias que precisa cobrir caso uma entrega atrase e some uma entrega completa.',
        'Por exemplo, uma central que usa 15 toneladas por dia e quer três dias de cobertura precisa de 45 toneladas de reserva. Com entregas de 25 toneladas, a necessidade é 45 + 25 = 70 toneladas, portanto o silo de 80 toneladas é o indicado.',
        'Obras que dependem de cimento transportado por navio costumam precisar de mais dias de cobertura. O espaço também conta: os tamanhos de 40 e 60 toneladas vêm como silo mais alto e estreito ou mais baixo e largo.',
      ]],
      ['Operação segura e manutenção', [
        'O principal perigo para um silo é a pressão durante o enchimento. Um filtro entupido, uma válvula de alívio travada ou um transbordamento podem romper o teto ou arrancar equipamentos dele. Combine a pressão de enchimento com o fornecedor, pare a descarga quando o sinal de nível alto acender e nunca anule o alarme.',
        'Os cuidados de rotina são simples: verifique se o filtro se limpa sozinho e troque os cartuchos gastos, destrave e teste a válvula de alívio, teste os sensores de nível, mantenha seco o ar de aeração e inspecione soldas, parafusos, escada e chumbadores quanto à corrosão, que avança rápido no ar litorâneo.',
        'O interior de um silo é um espaço confinado. Ninguém deve entrar sem bloqueio de energias, permissão e plano de resgate, porque o cimento armazenado pode desabar e soterrar uma pessoa.',
      ]],
    ],
    sizeH: 'O que precisamos para dimensionar seu silo',
    sizeItems: [
      'Material a armazenar (cimento, cinza volante, cal ou outro pó) e sua densidade aparente',
      'Consumo diário e dias de cobertura desejados',
      'Tamanho de cada entrega e frequência',
      'Espaço disponível, limites de altura e acesso de guindaste',
      'Arranjo de descarga (transportador helicoidal, balança, central existente)',
      'Localização, condições do solo e requisitos de vento e sismo',
    ],
  },
  nl: {
    p1: "Een cementsilo is de bulkopslag aan het begin van een betonbedrijf. Cement komt per bulkwagen aan, wordt door een leiding de silo in geblazen, blijft droog en afgesloten van het weer en verlaat de silo onderaan wanneer de centrale erom vraagt. Vergeleken met zakgoed vraagt bulkopslag minder handwerk, geeft het minder verlies en stof en kan de menginstallatie precies doseren wat elk mengsel nodig heeft.",
    paras: [
      'Het vullen gebeurt pneumatisch. De bulkwagen koppelt aan een vulleiding op maaiveld en perslucht voert het cement naar de top van de silo. Al die lucht moet er weer uit, daarom laat een stoffilter op het dak de lucht door en houdt het cement tegen. Een over- en onderdrukventiel beschermt de silo als het filter verstopt raakt of te snel wordt gevuld, en niveausensoren geven aan wanneer de silo bijna vol of bijna leeg is.',
      "Het lossen gaat op zwaartekracht, geholpen door de vorm van de bodem. De trechter is steil, 60° bij Q2M-silo's, zodat het poeder naar de uitloop blijft glijden. Cement dat een tijd heeft gestaan kan toch een brug vormen boven de uitloop of alleen in het midden wegzakken (rattengaten). Beluchtingspads in de trechter blazen lucht onder lage druk in het poeder om het los te maken. Een vlinderklep sluit de uitloop en van daaruit brengt meestal een transportschroef het cement naar de weegbunker.",
    ],
    blocks: [
      ['Silocapaciteit: tonnen, volume en vaten', [
        'Een silo heeft een vast volume, maar cement wordt op gewicht gekocht. De schakel is de stortdichtheid, het gewicht van los poeder per kubieke meter. Q2M-capaciteiten gelden voor cement bij 1,44 t/m³, dus 60 ton neemt ongeveer 42 m³ in.',
        'Vers ingeblazen cement zit vol lucht en neemt meer ruimte in tot het is ingezakt, daarom kan de sensor voor hoog niveau aanspreken voordat de nominale tonnage erin zit. Lichtere materialen zoals vliegas of gebluste kalk vullen dezelfde silo met minder tonnen. Noem ons het materiaal en we dimensioneren op de dichtheid ervan.',
        "Capaciteit wordt ook uitgedrukt in cementvaten van 376 lb en in imperiale tonnen van 2.240 lb. De pagina Cementsilo's rekent tussen de drie om.",
      ]],
      ['De juiste silomaat kiezen', [
        'De silo moet de voorraad bevatten die u achter de hand wilt houden en dan nog ruimte hebben voor de volgende levering. Vermenigvuldig het dagverbruik met het aantal dagen dat u moet overbruggen als een levering te laat is, en tel er een volle levering bij op.',
        'Voorbeeld: een centrale die 15 ton per dag verbruikt en drie dagen reserve wil, heeft 45 ton voorraad nodig. Met leveringen van 25 ton is de behoefte 45 + 25 = 70 ton, dus kiest u de silo van 80 ton.',
        'Locaties die afhankelijk zijn van verscheept cement hebben vaak meer dagen reserve nodig. Ook de ruimte telt: de maten van 40 en 60 ton zijn er als hogere, smallere silo of als lagere, bredere silo.',
      ]],
      ['Veilig gebruik en onderhoud', [
        'Het grootste gevaar voor een silo is druk tijdens het vullen. Een verstopt filter, een vastzittend ventiel of overvullen kan het dak doen scheuren of apparatuur ervan af slaan. Spreek de vuldruk af met de leverancier, stop de levering zodra het signaal voor hoog niveau komt en overbrug het alarm nooit.',
        'Het gewone onderhoud is eenvoudig: controleer of het filter zichzelf reinigt en vervang versleten patronen, maak het ventiel gangbaar en test het, test de niveausensoren, houd de beluchtingslucht droog en controleer lasnaden, bouten, ladder en ankerbouten op corrosie, die in zeelucht snel toeslaat.',
        'De binnenkant van een silo is een besloten ruimte. Niemand mag naar binnen zonder vergrendeling, werkvergunning en reddingsplan, want opgeslagen cement kan instorten en een persoon bedelven.',
      ]],
    ],
    sizeH: 'Wat wij nodig hebben om uw silo te dimensioneren',
    sizeItems: [
      'Op te slaan materiaal (cement, vliegas, kalk of ander poeder) en de stortdichtheid',
      'Dagverbruik en gewenste dagen reserve',
      'Grootte en frequentie van de leveringen',
      'Beschikbare ruimte, hoogtebeperkingen en kraantoegang',
      'Losinrichting (transportschroef, weegbunker, bestaande installatie)',
      'Locatie, bodemgesteldheid en eisen voor wind en aardbevingen',
    ],
  },
  fr: {
    p1: "Un silo à ciment est le stockage en vrac en tête d'une exploitation de béton. Le ciment arrive par camion-citerne, est soufflé par une conduite jusque dans le silo, reste au sec et à l'abri des intempéries, et sort par le bas quand la centrale le demande. Par rapport au ciment en sacs, le stockage en vrac réduit la manutention, les pertes et la poussière, et permet à la centrale de prélever exactement ce que chaque gâchée exige.",
    paras: [
      "Le remplissage est pneumatique. Le camion se raccorde à une conduite de remplissage au niveau du sol et l'air comprimé porte le ciment au sommet du silo. Tout cet air doit ressortir : un filtre à poussière sur le toit laisse passer l'air et retient le ciment. Une soupape de surpression et de dépression protège le silo si le filtre se colmate ou si le remplissage est trop rapide, et des capteurs de niveau signalent quand le silo est presque plein ou presque vide.",
      "La vidange se fait par gravité, aidée par la forme du fond. La trémie est raide, 60° sur les silos Q2M, pour que la poudre continue de glisser vers la sortie. Un ciment resté longtemps au repos peut néanmoins former une voûte au-dessus de la sortie ou ne s'écouler que par le centre (effet cheminée). Des coussins d'aération dans la trémie insufflent de l'air à basse pression pour décompacter la poudre. Une vanne papillon ferme la sortie et, de là, une vis de transport conduit généralement le ciment à la bascule.",
    ],
    blocks: [
      ['Capacité du silo : tonnes, volume et barils', [
        "Un silo a un volume fixe, mais le ciment s'achète au poids. Le lien entre les deux est la masse volumique apparente, le poids de la poudre en vrac par mètre cube. Les capacités Q2M sont données pour du ciment à 1,44 t/m³ : 60 tonnes occupent environ 42 m³.",
        "Le ciment fraîchement soufflé est plein d'air et prend plus de place tant qu'il ne s'est pas tassé ; le capteur de niveau haut peut donc se déclencher avant que le tonnage nominal soit entré. Des matériaux plus légers, comme les cendres volantes ou la chaux hydratée, remplissent le même silo avec moins de tonnes. Indiquez-nous le matériau et nous dimensionnons selon sa densité.",
        'La capacité est aussi exprimée en barils de ciment de 376 lb et en tonnes impériales de 2 240 lb. La page Silos à Ciment convertit entre les trois unités.',
      ]],
      ['Choisir la taille du silo', [
        "Le silo doit contenir le stock de sécurité voulu et garder de la place pour la livraison suivante. Multipliez la consommation journalière par le nombre de jours à couvrir en cas de retard, puis ajoutez une livraison complète.",
        'Par exemple, une centrale qui consomme 15 tonnes par jour et veut trois jours de couverture a besoin de 45 tonnes de réserve. Avec des livraisons de 25 tonnes, le besoin est de 45 + 25 = 70 tonnes : le silo de 80 tonnes convient.',
        "Les sites qui dépendent de ciment acheminé par bateau demandent souvent plus de jours de couverture. La place compte aussi : les tailles de 40 et 60 tonnes existent en silo plus haut et étroit ou plus bas et large.",
      ]],
      ['Exploitation sûre et entretien', [
        "Le principal danger pour un silo est la pression pendant le remplissage. Un filtre colmaté, une soupape grippée ou un débordement peuvent rompre le toit ou en arracher des équipements. Convenez d'une pression de remplissage avec le fournisseur, arrêtez la livraison dès le signal de niveau haut et ne neutralisez jamais l'alarme.",
        "L'entretien courant est simple : vérifiez que le filtre se décolmate et remplacez les cartouches usées, dégagez et testez la soupape, testez les capteurs de niveau, gardez l'air d'aération sec et inspectez soudures, boulons, échelle et tiges d'ancrage contre la corrosion, rapide en air marin.",
        "L'intérieur d'un silo est un espace confiné. Personne ne doit y entrer sans consignation, permis et plan de sauvetage, car le ciment stocké peut s'effondrer et ensevelir une personne.",
      ]],
    ],
    sizeH: 'Ce qu’il nous faut pour dimensionner votre silo',
    sizeItems: [
      'Matériau à stocker (ciment, cendres volantes, chaux ou autre poudre) et sa masse volumique apparente',
      'Consommation journalière et jours de couverture souhaités',
      'Taille et fréquence des livraisons',
      'Place disponible, limites de hauteur et accès pour la grue',
      'Mode de vidange (vis de transport, bascule, installation existante)',
      'Emplacement, nature du sol et exigences de vent et de séisme',
    ],
  },
};

const figure = (aria, caption, nogl, lFill, lFilter, lRelief, lHi, lLo, lAer, lValve, filling) =>
  ({ aria, caption, nogl, lFill, lFilter, lRelief, lHi, lLo, lAer, lValve, filling });

const FIGURE = {
  en: figure('Animated cutaway of a cement silo being filled: cement is blown up the fill pipe, the level rises and the air leaves through the roof filter',
    'Cutaway of the Q2M 6010 (60 t). The level rises as the tanker blows cement up the fill pipe and the air leaves through the roof filter. Illustrative, not a construction drawing.',
    'The 3D view needs a browser with WebGL.',
    'Fill pipe', 'Dust filter', 'Relief valve', 'High-level sensor', 'Low-level sensor', 'Aeration pads', 'Discharge valve', 'Filling'),
  es: figure('Corte animado del llenado de un silo de cemento: el cemento sube por la tubería de llenado, el nivel crece y el aire sale por el filtro del techo',
    'Corte del Q2M 6010 (60 t). El nivel sube mientras la cisterna impulsa cemento por la tubería de llenado y el aire sale por el filtro del techo. Ilustrativo, no es un plano de construcción.',
    'La vista 3D necesita un navegador con WebGL.',
    'Tubería de llenado', 'Filtro de polvo', 'Válvula de alivio', 'Sensor de nivel alto', 'Sensor de nivel bajo', 'Aireadores', 'Válvula de descarga', 'Llenando'),
  pt: figure('Corte animado do enchimento de um silo de cimento: o cimento sobe pelo tubo de enchimento, o nível aumenta e o ar sai pelo filtro no teto',
    'Corte do Q2M 6010 (60 t). O nível sobe enquanto o caminhão sopra cimento pelo tubo de enchimento e o ar sai pelo filtro no teto. Ilustrativo, não é desenho de construção.',
    'A vista 3D precisa de um navegador com WebGL.',
    'Tubo de enchimento', 'Filtro de pó', 'Válvula de alívio', 'Sensor de nível alto', 'Sensor de nível baixo', 'Aeradores', 'Válvula de descarga', 'Enchendo'),
  nl: figure('Geanimeerde doorsnede van het vullen van een cementsilo: cement gaat door de vulleiding omhoog, het niveau stijgt en de lucht ontsnapt door het dakfilter',
    'Doorsnede van de Q2M 6010 (60 t). Het niveau stijgt terwijl de bulkwagen cement door de vulleiding blaast en de lucht door het dakfilter ontsnapt. Illustratie, geen constructietekening.',
    'De 3D-weergave vraagt een browser met WebGL.',
    'Vulleiding', 'Stoffilter', 'Drukventiel', 'Sensor hoog niveau', 'Sensor laag niveau', 'Beluchtingspads', 'Losklep', 'Vullen'),
  fr: figure("Écorché animé du remplissage d'un silo à ciment : le ciment monte par la conduite de remplissage, le niveau s'élève et l'air sort par le filtre de toit",
    "Écorché du Q2M 6010 (60 t). Le niveau monte pendant que le camion souffle le ciment par la conduite de remplissage et que l'air sort par le filtre de toit. Illustration, pas un plan de construction.",
    'La vue 3D nécessite un navigateur avec WebGL.',
    'Conduite de remplissage', 'Filtre à poussière', 'Soupape', 'Capteur niveau haut', 'Capteur niveau bas', "Coussins d'aération", 'Vanne de vidange', 'Remplissage'),
};

module.exports = { NARRATIVE, FIGURE };
