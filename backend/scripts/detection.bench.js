/*
 * Jeu de test de la détection automatique de sous-catégorie.
 * Annonces rédigées comme par des étudiants, indépendamment des tags.
 * Format : sous-catégorie attendue -> ["titre :: description", ...]
 * Utilisé par scripts/eval-detection.js
 */

export const DETECTION_BENCH = {
  // Animaux
  "Aquarium & terrarium": [
    "Aquarium 60L complet :: avec filtre, chauffage et éclairage LED",
    "Terrarium pour gecko :: vitré, avec lampe chauffante",
    "Pompe à air aquarium :: très silencieuse, peu servi",
  ],
  "Couchage": [
    "Panier pour chien taille M :: coussin déhoussable",
    "Coussin pour chat tout doux :: lavable en machine",
    "Niche en bois :: pour chien moyen, à récupérer",
  ],
  "Hygiène & soin": [
    "Litière pour chat neuve :: sac de 10kg jamais ouvert",
    "Brosse pour chien :: poils longs, comme neuve",
    "Shampoing pour chien :: flacon entamé",
  ],
  "Jouets": [
    "Arbre à chat 1m20 :: plusieurs griffoirs",
    "Balle et corde pour chien :: lot de jouets",
    "Canne à pêche pour chat avec plumes :: jamais servi",
  ],
  "Promenade": [
    "Laisse et collier chien :: taille M, cuir",
    "Harnais pour chien :: réglable, rouge",
    "Laisse enrouleur 5m :: fonctionne parfaitement",
  ],
  "Repas": [
    "Gamelle inox pour chien :: lot de 2",
    "Distributeur de croquettes automatique :: programmable",
    "Fontaine à eau pour chat :: avec filtre",
  ],
  "Rongeurs & oiseaux": [
    "Cage pour lapin :: grande taille avec accessoires",
    "Cage à oiseaux :: perruches, avec perchoirs",
    "Roue pour hamster :: silencieuse",
  ],
  "Transport": [
    "Caisse de transport pour chat :: plastique, porte grillagée",
    "Sac de transport chien :: petit chien, avion",
    "Cage de transport :: pour voiture, taille L",
  ],

  // Autres
  "Puériculture": [
    "Poussette pliable :: légère, bon état",
    "Siège auto bébé groupe 0 :: Isofix",
    "Chaise haute bébé :: réglable, lavable",
  ],
  "Déménagement": [
    "Lot de cartons de déménagement :: 20 cartons, quasi neufs",
    "Papier bulle et scotch :: reste de mon déménagement",
    "Diable de manutention :: pliable, 80kg",
  ],
  "Divers": [
    "Lot d'objets divers :: je vide ma chambre avant de partir",
    "Vide-chambre fin d'année :: plein de petites choses",
    "Objet insolite à donner :: venez voir",
  ],

  // Créatif & loisirs créatifs
  "Bijoux & perles": [
    "Lot de perles pour bracelets :: plus de 500 perles",
    "Kit création de bijoux :: fermoirs, fil et pinces",
    "Perles Heishi :: couleurs variées",
  ],
  "Couture": [
    "Machine à coudre Singer :: fonctionne très bien",
    "Lot de tissus coton :: coupons pour couture",
    "Boîte à couture complète :: fils, aiguilles, ciseaux",
  ],
  "Dessin": [
    "Carnet de croquis A4 :: papier 200g",
    "Crayons graphite Staedtler :: de 2H à 8B",
    "Feutres à alcool pour dessin :: lot de 48",
  ],
  "Jeux de société": [
    "Monopoly édition classique :: complet",
    "Jeu de société Dixit :: comme neuf",
    "Catan :: boîte un peu abîmée mais complet",
  ],
  "Romans & littérature": [
    "Roman Harry Potter tome 1 :: édition poche",
    "Livre de recettes :: cuisine facile",
    "Lot de romans policiers :: 10 livres",
  ],
  "Modelage & poterie": [
    "Pâte Fimo lot de 24 couleurs :: pâte polymère",
    "Argile autodurcissante 1kg :: pour modelage",
    "Tour de potier électrique :: débutant",
  ],
  "Peinture": [
    "Peinture acrylique lot de 12 tubes :: Pébéo",
    "Chevalet de peinture :: en bois, réglable",
    "Toiles vierges 30x40 :: lot de 5",
  ],
  "Photographie & vidéo": [
    "Trépied photo :: aluminium, 1m60",
    "Réflecteur photo 5 en 1 :: pour portraits",
    "Ring light :: pour vidéo TikTok",
  ],
  "Scrapbooking & carterie": [
    "Kit scrapbooking :: papiers et autocollants",
    "Perforatrice fantaisie :: pour cartes",
    "Washi tape lot de 20 :: pour bullet journal",
  ],
  "Tricot & crochet": [
    "Pelotes de laine :: lot de 10, différentes couleurs",
    "Aiguilles à tricoter :: plusieurs tailles",
    "Crochet et kit amigurumi :: débutant",
  ],

  // Cuisine
  "Assiette": [
    "Lot de 6 assiettes plates :: blanches",
    "Assiettes creuses en grès :: lot de 4",
    "Assiettes à dessert :: motif fleuri",
  ],
  "Boîte de conservation": [
    "Boîtes hermétiques en verre :: lot de 5 avec couvercles",
    "Tupperware lot :: plusieurs tailles",
    "Bocaux en verre :: pour conserves",
  ],
  "Casserole & poêle": [
    "Poêle Tefal 28cm :: compatible induction",
    "Lot de casseroles :: 3 tailles inox",
    "Faitout 5L :: avec couvercle",
  ],
  "Couteaux": [
    "Couteau de chef :: lame 20cm",
    "Bloc couteaux 5 pièces :: avec support bois",
    "Couteau à pain :: bien aiguisé",
  ],
  "Couvert": [
    "Lot de couverts 24 pièces :: fourchettes, couteaux, cuillères",
    "Fourchettes et cuillères inox :: dépareillées",
    "Ménagère complète :: dans sa boîte",
  ],
  "Pâtisserie": [
    "Moule à gâteau :: silicone",
    "Fouet et maryse :: pour pâtisserie",
    "Moule à cupcakes :: 12 empreintes",
  ],
  "Tasse": [
    "Mug Harry Potter :: jamais utilisé",
    "Lot de tasses à café :: 6 tasses avec soucoupes",
    "Grande tasse à thé :: céramique",
  ],
  "Ustensiles": [
    "Spatule, louche et écumoire :: lot",
    "Planche à découper en bois :: grande",
    "Passoire et râpe :: bon état",
  ],
  "Vaisselle": [
    "Service de vaisselle complet :: 6 personnes",
    "Lot de vaisselle pour coloc :: bols, assiettes, plats",
    "Saladier en verre :: grand modèle",
  ],
  "Verre": [
    "Verres à vin :: lot de 6",
    "Verres à eau Duralex :: lot de 4",
    "Flûtes à champagne :: 6 pièces",
  ],

  // Décoration
  "Bougies & senteurs": [
    "Bougie parfumée Yankee Candle :: grande jarre",
    "Diffuseur d'huiles essentielles :: avec LED",
    "Encens et porte-encens :: lot",
  ],
  "Cadre & affiche": [
    "Cadre photo 30x40 :: noir",
    "Affiche de film encadrée :: Pulp Fiction",
    "Poster vintage :: 50x70",
  ],
  "Déco de fête": [
    "Guirlande joyeux anniversaire :: avec ballons",
    "Déco d'Halloween :: lot complet",
    "Sapin de Noël artificiel :: 1m50 avec boules",
  ],
  "Horloge": [
    "Horloge murale :: silencieuse, 30cm",
    "Pendule vintage :: fonctionne",
    "Réveil design :: horloge à poser",
  ],
  "Luminaire": [
    "Lampe de chevet :: abat-jour blanc",
    "Lampadaire sur pied :: 1m70",
    "Guirlande lumineuse LED :: 10m",
  ],
  "Miroir mural": [
    "Miroir rond :: 60cm, cadre doré",
    "Grand miroir à accrocher :: rectangle",
    "Miroir soleil :: déco bohème",
  ],
  "Objets déco": [
    "Vase en céramique :: blanc",
    "Statuette bouddha :: déco zen",
    "Lot de bibelots :: déco salon",
  ],
  "Plantes & végétaux": [
    "Monstera en pot :: 80cm",
    "Plante artificielle :: eucalyptus",
    "Cactus et succulentes :: lot de 3",
  ],
  "Textile déco": [
    "Rideaux occultants :: 140x260 gris",
    "Tapis berbère :: 160x230",
    "Housses de coussin :: lot de 4",
  ],

  // Electroménager
  "Aspirateur": [
    "Aspirateur Dyson V8 :: sans fil, batterie ok",
    "Aspirateur robot :: Roomba",
    "Aspirateur traîneau :: avec sacs",
  ],
  "Bouilloire": [
    "Bouilloire électrique :: 1,7L inox",
    "Bouilloire Moulinex :: chauffe vite",
    "Bouilloire avec température réglable :: pour thé",
  ],
  "Cafetières": [
    "Machine Nespresso :: avec capsules",
    "Cafetière Senseo :: noire",
    "Cafetière italienne :: 6 tasses",
  ],
  "Chauffage & climatisation": [
    "Radiateur d'appoint :: bain d'huile",
    "Ventilateur colonne :: silencieux",
    "Climatiseur mobile :: 2500W",
  ],
  "Congélateur": [
    "Congélateur coffre :: 100L",
    "Petit congélateur armoire :: 3 tiroirs",
    "Congélateur top :: sous plan",
  ],
  "Entretien du linge": [
    "Fer à repasser vapeur :: Calor",
    "Planche à repasser :: pliable",
    "Défroisseur vapeur :: portable",
  ],
  "Frigo": [
    "Réfrigérateur top :: idéal studio",
    "Frigo américain :: Samsung",
    "Mini frigo :: pour chambre étudiante",
  ],
  "Grille-pain": [
    "Grille-pain 2 fentes :: inox",
    "Toaster Philips :: avec réchauffe-viennoiseries",
    "Grille-pain rétro :: rouge",
  ],
  "Lave-vaisselle": [
    "Lave-vaisselle 12 couverts :: Bosch",
    "Mini lave-vaisselle :: à poser sur plan",
    "Lave vaisselle encastrable :: 45cm",
  ],
  "Machine à laver": [
    "Lave-linge 7kg :: hublot",
    "Machine à laver top :: Whirlpool",
    "Lave-linge séchant :: Samsung",
  ],
  "Micro-ondes": [
    "Micro-ondes 20L :: blanc",
    "Four micro-ondes grill :: Samsung",
    "Micro onde :: fonctionne parfaitement",
  ],
  "Mixeur": [
    "Blender Moulinex :: pour smoothies",
    "Mixeur plongeant :: avec fouet",
    "Robot mixeur :: bol 1,5L",
  ],
  "Petits appareils cuisine": [
    "Airfryer :: friteuse sans huile 4L",
    "Cuiseur à riz :: 1L",
    "Gaufrier :: plaques amovibles",
  ],
  "Plaque de cuisson": [
    "Plaque induction 2 feux :: portable",
    "Réchaud électrique :: une plaque",
    "Plaque vitrocéramique :: 4 feux",
  ],
  "Soin & beauté": [
    "Sèche-cheveux Dyson :: comme neuf",
    "Lisseur GHD :: fonctionne parfaitement",
    "Tondeuse barbe Philips :: avec sabots",
  ],

  // Fourniture scolaire
  "Agenda & organisation": [
    "Agenda 2025-2026 :: jamais utilisé",
    "Planner hebdomadaire :: A5",
    "Calendrier de bureau :: neuf",
  ],
  "Calculatrice": [
    "Calculatrice Casio Graph 35+E :: mode examen",
    "TI-83 Premium CE :: avec câble",
    "Calculatrice scientifique :: Casio fx-92",
  ],
  "Cartable": [
    "Sac à dos Eastpak :: pour les cours",
    "Cartable primaire :: à roulettes",
    "Sac de cours :: avec compartiment ordinateur",
  ],
  "Classeur & cahier": [
    "Lot de cahiers grands carreaux :: 24x32",
    "Classeurs A4 :: lot de 5",
    "Cahiers Oxford :: neufs",
  ],
  "Manuel de révision": [
    "Fiches de révision bac :: toutes matières",
    "Annabac maths :: édition 2024",
    "Cahier de révision brevet :: complet",
  ],
  "Matériel de dessin": [
    "Équerre, rapporteur et compas :: kit géométrie",
    "Règle T et table à dessin :: architecture",
    "Compas Maped :: avec mine",
  ],
  "Matériel de labo & pro": [
    "Blouse de chimie :: taille M",
    "Lunettes de protection labo :: neuves",
    "Kit de dissection :: étudiant SVT",
  ],
  "Papeterie": [
    "Lot de stylos Bic :: 4 couleurs",
    "Surligneurs Stabilo :: 6 couleurs",
    "Post-it et blocs notes :: lot",
  ],
  "Trousse": [
    "Trousse double compartiment :: noire",
    "Trousse scolaire :: avec fermeture éclair",
    "Trousse garnie :: stylos inclus",
  ],

  // Informatique & électronique
  "Appareil photo": [
    "Canon EOS 2000D :: avec objectif 18-55",
    "Appareil photo argentique :: Pentax",
    "Sony Alpha a6000 :: boîtier hybride",
  ],
  "Câbles & adaptateurs": [
    "Câble HDMI 2m :: neuf",
    "Adaptateur USB-C vers HDMI :: pour MacBook",
    "Multiprise :: avec ports USB",
  ],
  "Casque audio & écouteur": [
    "AirPods Pro :: avec boîtier de charge",
    "Casque Sony WH-1000XM4 :: réduction de bruit",
    "Écouteurs filaires :: jack",
  ],
  "Chargeurs": [
    "Chargeur iPhone :: 20W",
    "Batterie externe 10000mAh :: Anker",
    "Chargeur ordinateur portable :: HP",
  ],
  "Clavier": [
    "Clavier mécanique :: switches rouges, RGB",
    "Clavier Logitech sans fil :: AZERTY",
    "Clavier gamer :: Corsair",
  ],
  "Clé USB & cartes mémoire": [
    "Clé USB 64 Go :: SanDisk",
    "Carte SD 128 Go :: pour appareil photo",
    "Carte micro SD :: 32 Go",
  ],
  "Console de jeux": [
    "PS4 Slim 500 Go :: avec manette",
    "Nintendo Switch :: avec joy-con",
    "Xbox Series S :: comme neuve",
  ],
  "Disque dur": [
    "Disque dur externe 1To :: Seagate",
    "SSD 500 Go :: Samsung",
    "Disque dur interne 2To :: 3,5 pouces",
  ],
  "Écran": [
    "Écran PC 24 pouces :: Full HD",
    "Moniteur gaming 144Hz :: 27 pouces",
    "Écran Dell :: avec câble",
  ],
  "Enceinte": [
    "Enceinte JBL Flip 5 :: bluetooth",
    "Enceinte Marshall :: Emberton",
    "Barre de son :: Samsung",
  ],
  "Imprimante": [
    "Imprimante HP jet d'encre :: Wi-Fi",
    "Imprimante laser :: Brother",
    "Imprimante multifonction :: scanner inclus",
  ],
  "Liseuse": [
    "Kindle Paperwhite :: avec housse",
    "Liseuse Kobo :: 8 Go",
    "Kindle :: écran tactile",
  ],
  "Montre connectée": [
    "Apple Watch Series 6 :: 44mm",
    "Montre Garmin :: Forerunner",
    "Bracelet connecté Xiaomi :: Mi Band",
  ],
  "Ordinateur": [
    "MacBook Air M1 :: 8Go 256Go",
    "PC portable Lenovo :: i5, 16Go",
    "PC gamer :: RTX 3060",
  ],
  "Réseau": [
    "Répéteur Wi-Fi :: TP-Link",
    "Routeur :: 4 ports",
    "Câble ethernet 10m :: RJ45",
  ],
  "Souris": [
    "Souris sans fil Logitech :: MX Master",
    "Souris gamer :: Razer",
    "Souris ergonomique :: verticale",
  ],
  "Tablette": [
    "iPad 9e génération :: 64 Go",
    "Tablette Samsung Galaxy Tab :: avec coque",
    "iPad Pro :: avec Apple Pencil",
  ],
  "Téléphone": [
    "iPhone 12 :: 128 Go, batterie 89%",
    "Samsung Galaxy S21 :: débloqué",
    "Smartphone Xiaomi :: écran intact",
  ],
  "Télévision": [
    "TV LG 43 pouces :: 4K",
    "Smart TV Samsung :: 55 pouces",
    "Téléviseur :: avec télécommande",
  ],
  "Webcam & streaming": [
    "Webcam Logitech C920 :: Full HD",
    "Micro USB pour streaming :: Blue Yeti",
    "Carte d'acquisition :: Elgato",
  ],

  // Jardinage
  "Arrosage": [
    "Tuyau d'arrosage 20m :: avec pistolet",
    "Arrosoir :: 10L",
    "Programmateur d'arrosage :: automatique",
  ],
  "Barbecue & extérieur": [
    "Barbecue Weber :: charbon",
    "Plancha électrique :: pour terrasse",
    "Parasol :: 3m",
  ],
  "Mobilier de jardin": [
    "Salon de jardin :: table et 4 chaises",
    "Transat :: pliable",
    "Hamac :: avec support",
  ],
  "Outils de jardin": [
    "Sécateur :: Fiskars",
    "Râteau et pelle :: lot",
    "Tondeuse à gazon :: électrique",
  ],
  "Plantes & graines": [
    "Graines de tomates :: bio",
    "Plants d'aromatiques :: basilic, menthe",
    "Bulbes de tulipes :: lot",
  ],
  "Pots & jardinières": [
    "Jardinière balcon :: 60cm",
    "Pots en terre cuite :: lot de 5",
    "Grand pot de fleurs :: résine",
  ],
  "Serre & culture": [
    "Mini serre :: 4 étagères",
    "Kit culture hydroponique :: intérieur",
    "Lampe horticole :: LED",
  ],
  "Terreau & entretien": [
    "Sac de terreau :: 40L",
    "Engrais :: pour plantes vertes",
    "Billes d'argile :: 10L",
  ],

  // Jeux & loisirs
  "BD & mangas": [
    "One Piece tomes 1 à 20 :: manga",
    "BD Astérix :: lot de 5",
    "Naruto :: intégrale",
  ],
  "Cartes à collectionner": [
    "Cartes Pokémon :: lot de 100",
    "Classeur cartes Yu-Gi-Oh :: rares",
    "Booster Pokémon :: scellé",
  ],
  "Figurines & maquettes": [
    "Figurine Funko Pop :: Marvel",
    "Maquette avion :: à monter",
    "Figurine Dragon Ball :: 20cm",
  ],
  "Films & séries": [
    "DVD Harry Potter :: intégrale",
    "Coffret Blu-ray :: Le Seigneur des Anneaux",
    "Lot de DVD :: films d'action",
  ],
  "Instruments de musique": [
    "Guitare acoustique :: avec housse",
    "Piano numérique Yamaha :: 88 touches",
    "Ukulélé :: soprano",
  ],
  "Jeux de plein air": [
    "Mölkky :: en bois",
    "Jeu de pétanque :: 6 boules",
    "Frisbee et cornhole :: lot",
  ],
  "Jeux de rôle & figurines": [
    "Donjons et Dragons :: manuel du joueur",
    "Figurines Warhammer :: non peintes",
    "Dés de jeu de rôle :: set de 7",
  ],
  "Jeux vidéo": [
    "FIFA 23 PS5 :: comme neuf",
    "Zelda Breath of the Wild :: Switch",
    "Lot de jeux PS4 :: 5 jeux",
  ],
  "Puzzle": [
    "Puzzle 1000 pièces :: complet",
    "Puzzle Ravensburger :: 500 pièces",
    "Puzzle 3D :: tour Eiffel",
  ],
  "Vinyles & CD": [
    "Vinyle Daft Punk :: Random Access Memories",
    "Lot de CD :: rap français",
    "Platine vinyle :: avec enceintes",
  ],

  // Linge de maison
  "Couette & oreiller": [
    "Couette 140x200 :: chaude",
    "Oreillers :: lot de 2, 60x60",
    "Couette 4 saisons :: 220x240",
  ],
  "Draps & housses": [
    "Housse de couette 140x200 :: avec taies",
    "Drap housse 90x190 :: coton",
    "Parure de lit :: 2 personnes",
  ],
  "Linge de bain": [
    "Serviettes de bain :: lot de 4",
    "Drap de bain :: grand format",
    "Peignoir :: taille M",
  ],
  "Linge de table": [
    "Nappe rectangulaire :: 150x250",
    "Serviettes de table en tissu :: lot de 6",
    "Sets de table :: lot de 4",
  ],
  "Plaid & couverture": [
    "Plaid polaire :: gris, tout doux",
    "Couverture en laine :: 2 personnes",
    "Plaid tricot :: pour canapé",
  ],

  // Livres & cours
  "Annales & fiches": [
    "Annales PACES :: corrigées",
    "Fiches de cours L1 droit :: complètes",
    "Annales concours :: 5 ans de sujets",
  ],
  "Arts & architecture": [
    "Livre histoire de l'art :: Gombrich",
    "Ouvrage d'architecture :: Le Corbusier",
    "Livre design graphique :: étudiant",
  ],
  "Droit & économie": [
    "Code civil Dalloz :: 2024",
    "Manuel de microéconomie :: L1",
    "Code du travail :: édition récente",
  ],
  "Langues": [
    "Grammaire anglaise :: niveau B2",
    "Méthode Assimil espagnol :: avec CD",
    "Dictionnaire français-allemand :: Larousse",
  ],
  "Lettres & sciences humaines": [
    "Manuel de sociologie :: licence",
    "Livre de philosophie :: Platon",
    "Introduction à la psychologie :: L1 psycho",
  ],
  "Livres scolaires": [
    "Manuel de maths terminale :: Hachette",
    "Livre de SVT seconde :: Nathan",
    "Manuel d'histoire-géo :: première",
  ],
  "Médecine & santé": [
    "Atlas d'anatomie Netter :: comme neuf",
    "Livre de pharmacologie :: PASS",
    "Manuel de physiologie :: médecine",
  ],
  "Préparation aux examens": [
    "Livre préparation TOEIC :: avec CD",
    "Préparation TOEFL :: édition 2024",
    "Code de la route Rousseau :: 2025",
  ],
  "Sciences & ingénierie": [
    "Manuel de physique :: prépa MPSI",
    "Livre d'algorithmique :: informatique",
    "Cours de thermodynamique :: école d'ingénieur",
  ],

  // Mobilier
  "Armoire": [
    "Armoire 2 portes :: blanche",
    "Penderie IKEA :: avec miroir",
    "Grande armoire en bois :: à démonter",
  ],
  "Bibliothèque": [
    "Bibliothèque Billy :: blanche",
    "Bibliothèque en bois :: 5 étagères",
    "Meuble bibliothèque :: pour livres",
  ],
  "Bureau": [
    "Bureau d'angle :: blanc",
    "Bureau étudiant :: avec tiroir",
    "Bureau assis-debout :: électrique",
  ],
  "Canapé": [
    "Canapé 3 places :: gris",
    "Canapé convertible :: clic-clac",
    "Canapé d'angle :: tissu",
  ],
  "Chaise": [
    "Lot de 4 chaises :: bois",
    "Chaise de bureau :: ergonomique",
    "Chaises pliantes :: lot de 2",
  ],
  "Commode": [
    "Commode 4 tiroirs :: IKEA Malm",
    "Commode en bois :: vintage",
    "Petite commode :: 3 tiroirs",
  ],
  "Étagère": [
    "Étagère murale :: bois",
    "Étagère Kallax 4 cases :: blanche",
    "Étagère métallique :: 5 niveaux",
  ],
  "Fauteuil": [
    "Fauteuil en velours :: vert",
    "Fauteuil Poäng :: IKEA",
    "Fauteuil relax :: inclinable",
  ],
  "Lit": [
    "Lit 140x190 :: avec sommier",
    "Lit mezzanine :: 90x200",
    "Cadre de lit :: en bois",
  ],
  "Matelas": [
    "Matelas 90x190 :: mousse",
    "Matelas 140x190 :: ressorts",
    "Surmatelas :: mémoire de forme",
  ],
  "Meuble TV": [
    "Meuble TV :: bas, blanc",
    "Banc TV :: en chêne",
    "Meuble télé :: avec rangements",
  ],
  "Rangement": [
    "Boîtes de rangement :: lot de 6",
    "Meuble à chaussures :: 3 niveaux",
    "Organiseur de placard :: tissu",
  ],
  "Table": [
    "Table à manger :: 4 personnes",
    "Table basse :: scandinave",
    "Table pliante :: pour petit espace",
  ],
  "Table de nuit": [
    "Table de chevet :: avec tiroir",
    "Chevet :: blanc",
    "Table de nuit :: bois",
  ],
  "Tabouret": [
    "Tabouret de bar :: lot de 2",
    "Tabouret en bois :: empilable",
    "Tabouret haut :: réglable",
  ],

  // Mobilité et transport
  "Accessoires auto": [
    "Support téléphone voiture :: magnétique",
    "Housses de siège auto :: universelles",
    "Câbles de démarrage :: pour batterie voiture",
  ],
  "Accessoires vélo": [
    "Antivol vélo :: en U",
    "Éclairage vélo :: avant et arrière",
    "Pompe à vélo :: avec manomètre",
  ],
  "Bagagerie de voyage": [
    "Valise cabine :: 4 roues",
    "Grande valise :: 75cm",
    "Sac de voyage :: week-end",
  ],
  "Casque & protection": [
    "Casque de vélo :: taille M",
    "Casque moto :: intégral",
    "Genouillères et coudières :: protection roller",
  ],
  "Deux-roues motorisé": [
    "Scooter 50cc :: révisé",
    "Moto 125 :: Yamaha",
    "Scooter électrique :: Niu",
  ],
  "Gyropode & glisse électrique": [
    "Hoverboard :: avec chargeur",
    "Gyroroue :: autonomie 30km",
    "Skate électrique :: télécommande",
  ],
  "Trottinette": [
    "Trottinette électrique Xiaomi :: M365",
    "Trottinette :: pliable, adulte",
    "Trottinette électrique :: autonomie 25km",
  ],

  // Outillage
  "Boîte à outils": [
    "Caisse à outils complète :: 100 pièces",
    "Boîte à outils vide :: plastique",
    "Coffret outils :: pour étudiant",
  ],
  "Clés & pinces": [
    "Jeu de clés plates :: 8 à 19mm",
    "Pince multiprise :: Facom",
    "Clé à molette :: grande",
  ],
  "Coupe-tube": [
    "Coupe-tube cuivre :: plomberie",
    "Coupe tube PER :: pour tuyaux",
    "Coupe-tube :: 3 à 28mm",
  ],
  "Électricité": [
    "Multimètre :: digital",
    "Rallonge électrique :: 10m",
    "Testeur de tension :: électricien",
  ],
  "Manomètre": [
    "Manomètre pneu :: digital",
    "Manomètre de pression :: pour compresseur",
    "Manomètre :: gonflage",
  ],
  "Marteau": [
    "Marteau de charpentier :: manche bois",
    "Maillet en caoutchouc :: pour carrelage",
    "Marteau arrache-clou :: 500g",
  ],
  "Mesure & traçage": [
    "Mètre ruban :: 5m",
    "Niveau à bulle :: 60cm",
    "Télémètre laser :: Bosch",
  ],
  "Peinture & finition": [
    "Rouleaux et pinceaux :: pour peindre",
    "Pot de peinture murale :: blanc mat 10L",
    "Bâche de protection :: et scotch de masquage",
  ],
  "Perceuse": [
    "Perceuse visseuse Bosch :: sans fil",
    "Perceuse à percussion :: Makita",
    "Perforateur :: avec forets",
  ],
  "Scie": [
    "Scie sauteuse :: Black+Decker",
    "Scie à métaux :: avec lames",
    "Scie circulaire :: 1200W",
  ],
  "Tournevis": [
    "Jeu de tournevis :: 12 pièces",
    "Tournevis électrique :: rechargeable",
    "Tournevis cruciforme :: et plat",
  ],
  "Vis": [
    "Boîte de vis :: assortiment",
    "Vis à bois :: lot de 200",
    "Chevilles et vis :: pour placo",
  ],

  // Salle de bain
  "Accessoires salle de bain": [
    "Porte-savon :: céramique",
    "Rideau de douche :: avec anneaux",
    "Tapis de bain :: antidérapant",
  ],
  "Pèse-personne & bien-être": [
    "Balance connectée :: Withings",
    "Pèse-personne :: électronique",
    "Appareil de massage :: pistolet",
  ],
  "Rangement salle de bain": [
    "Meuble sous lavabo :: blanc",
    "Étagère de douche :: d'angle",
    "Colonne de salle de bain :: rangement",
  ],

  // Sport
  "Airsoft": [
    "Réplique airsoft :: M4 électrique",
    "Billes airsoft :: 0,25g",
    "Masque airsoft :: grillagé",
  ],
  "Basketball": [
    "Ballon de basket :: Spalding taille 7",
    "Panier de basket :: sur pied",
    "Maillot NBA :: Lakers",
  ],
  "Camping": [
    "Tente 2 places :: Quechua",
    "Sac de couchage :: -5°C",
    "Réchaud camping :: gaz",
  ],
  "Escalade": [
    "Chaussons d'escalade :: taille 41",
    "Baudrier :: Petzl",
    "Sac à magnésie :: avec craie",
  ],
  "Fitness": [
    "Tapis de yoga :: épais",
    "Élastiques de musculation :: lot",
    "Vélo d'appartement :: pliable",
  ],
  "Football": [
    "Ballon de foot :: taille 5",
    "Crampons :: Adidas 42",
    "Protège-tibias :: taille M",
  ],
  "Glisse urbaine": [
    "Skateboard :: complet",
    "Rollers :: taille 40",
    "Longboard :: bon état",
  ],
  "Haltères": [
    "Haltères 2x10kg :: réglables",
    "Kettlebell :: 12kg",
    "Disques de musculation :: fonte",
  ],
  "Natation": [
    "Lunettes de natation :: Speedo",
    "Maillot de bain :: piscine",
    "Palmes et planche :: natation",
  ],
  "Pêche": [
    "Canne à pêche :: carnassier",
    "Moulinet :: Shimano",
    "Boîte de leurres :: pêche",
  ],
  "Randonnée": [
    "Chaussures de randonnée :: taille 43",
    "Sac à dos de rando :: 40L",
    "Bâtons de marche :: télescopiques",
  ],
  "Raquettes": [
    "Raquette de tennis :: Babolat",
    "Raquette de badminton :: Yonex",
    "Raquette de padel :: avec housse",
  ],
  "Running": [
    "Chaussures de running :: Asics 42",
    "Ceinture de course :: porte-bidon",
    "Brassard running :: pour téléphone",
  ],
  "Sports de combat": [
    "Gants de boxe :: 12 oz",
    "Kimono de judo :: taille 170",
    "Sac de frappe :: avec chaîne",
  ],
  "Sports d'hiver": [
    "Skis :: 160cm avec fixations",
    "Snowboard :: avec boots",
    "Masque de ski :: anti-buée",
  ],
  "Vélo": [
    "Vélo de ville :: 7 vitesses",
    "VTT :: taille L",
    "Vélo de route :: cadre carbone",
  ],

  // Vêtements & accessoires
  "Baskets": [
    "Nike Air Force 1 :: taille 42",
    "Adidas Stan Smith :: blanches",
    "Sneakers New Balance 574 :: 40",
  ],
  "Bijoux & montres": [
    "Bracelet en argent :: neuf",
    "Montre Casio :: vintage",
    "Collier plaqué or :: avec pendentif",
  ],
  "Blouson": [
    "Blouson en cuir :: taille M",
    "Bomber :: kaki",
    "Blouson en jean :: Levi's",
  ],
  "Ceinture & accessoires": [
    "Ceinture en cuir :: marron",
    "Bretelles :: noires",
    "Porte-cartes :: cuir",
  ],
  "Chaussures": [
    "Bottines :: taille 38",
    "Mocassins :: cuir",
    "Escarpins :: noirs 39",
  ],
  "Chemise": [
    "Chemise blanche :: taille M",
    "Chemise à carreaux :: flanelle",
    "Chemise en lin :: été",
  ],
  "Costume & tenue de soirée": [
    "Costume homme :: bleu marine 48",
    "Robe de soirée :: longue",
    "Smoking :: avec nœud papillon",
  ],
  "Couvre-chef & accessoires d'hiver": [
    "Bonnet en laine :: gris",
    "Écharpe et gants :: lot",
    "Casquette :: New Era",
  ],
  "Jean": [
    "Jean slim :: W30 L32",
    "Jean Levi's 501 :: bleu",
    "Jean mom :: taille 38",
  ],
  "Lunettes": [
    "Lunettes de soleil Ray-Ban :: Wayfarer",
    "Monture de lunettes :: noire",
    "Lunettes de vue :: avec étui",
  ],
  "Manteau": [
    "Doudoune :: The North Face",
    "Manteau en laine :: long",
    "Parka :: hiver, taille L",
  ],
  "Pantalon": [
    "Pantalon chino :: beige",
    "Jogging :: Nike",
    "Pantalon de costume :: noir",
  ],
  "Pull & sweat": [
    "Sweat à capuche :: Champion",
    "Pull en laine :: col roulé",
    "Hoodie :: oversize",
  ],
  "Robe": [
    "Robe d'été :: fleurie",
    "Robe longue :: bohème",
    "Petite robe noire :: taille 36",
  ],
  "Sac": [
    "Sac à main :: cuir",
    "Tote bag :: toile",
    "Sac banane :: noir",
  ],
  "Short & jupe": [
    "Jupe plissée :: taille S",
    "Short en jean :: taille 38",
    "Mini jupe :: noire",
  ],
  "Sous-vêtements & nuit": [
    "Pyjama :: en coton",
    "Lot de chaussettes :: neuves",
    "Boxers :: lot de 3",
  ],
  "Tee-shirt": [
    "T-shirt blanc :: col rond",
    "Tee-shirt vintage :: imprimé",
    "Lot de t-shirts :: taille M",
  ],
  "Veste": [
    "Veste de costume :: blazer",
    "Veste en jean :: oversize",
    "Veste coupe-vent :: imperméable",
  ],
};

/*
 * Jeu de contrôle : annonces écrites après les réglages,
 * jamais utilisées pour choisir les tags. Mesure la fiabilité réelle.
 */
export const DETECTION_HOLDOUT = {
  "Aquarium & terrarium": ["Bac 120 litres pour poissons tropicaux :: filtre externe Eheim"],
  "Couchage": ["Corbeille moelleuse pour chaton :: diamètre 50cm"],
  "Hygiène & soin": ["Coupe-griffes et peigne :: pour chat"],
  "Jouets": ["Griffoir en carton :: mon chat ne s'en sert plus"],
  "Promenade": ["Muselière taille 3 :: pour berger"],
  "Repas": ["Écuelles en céramique :: pour chat, lot de 2"],
  "Rongeurs & oiseaux": ["Clapier extérieur :: pour 2 lapins"],
  "Transport": ["Panier de transport pour chat :: osier"],
  "Puériculture": ["Lit parapluie Babymoov :: avec matelas"],
  "Déménagement": ["Sangles et couvertures de protection :: pour déménager"],
  "Divers": ["Fin de bail : tout doit partir :: petits objets"],
  "Bijoux & perles": ["Perles de rocaille :: 15 couleurs, création bracelets"],
  "Couture": ["Surjeteuse Brother :: 4 fils"],
  "Dessin": ["Lot de feutres Posca :: pour dessiner"],
  "Jeux de société": ["Skyjo et Uno :: jeux de cartes"],
  "Romans & littérature": ["Saga Twilight complète :: 4 romans"],
  "Modelage & poterie": ["Ébauchoirs et argile :: kit poterie débutant"],
  "Peinture": ["Coffret aquarelle Winsor & Newton :: 24 godets"],
  "Photographie & vidéo": ["Softbox et fond vert :: kit studio photo"],
  "Scrapbooking & carterie": ["Tampons encreurs :: carterie"],
  "Tricot & crochet": ["Kit amigurumi :: crochets et laine coton"],
  "Assiette": ["Assiettes Arcopal :: vintage, lot de 8"],
  "Boîte de conservation": ["Lunch box isotherme :: pour la fac"],
  "Casserole & poêle": ["Cocotte en fonte Le Creuset :: 24cm"],
  "Couteaux": ["Couteau santoku :: lame japonaise"],
  "Couvert": ["Petites cuillères :: lot de 12"],
  "Pâtisserie": ["Rouleau à pâtisserie et emporte-pièces :: pour biscuits"],
  "Tasse": ["Tasses expresso :: lot de 6 avec soucoupes"],
  "Ustensiles": ["Économe, presse-ail et ouvre-boîte :: lot"],
  "Vaisselle": ["Bols et ramequins :: grès"],
  "Verre": ["Verres à cocktail :: lot de 4"],
  "Bougies & senteurs": ["Lot de bougies chauffe-plat :: avec photophores"],
  "Cadre & affiche": ["Posters de concerts :: 40x60"],
  "Déco de fête": ["Arche de ballons :: déco anniversaire"],
  "Horloge": ["Réveil simulateur d'aube :: Philips"],
  "Luminaire": ["Suspension en rotin :: pour plafond"],
  "Miroir mural": ["Miroir sur pied :: pleine longueur"],
  "Objets déco": ["Attrape-rêves et vide-poche :: bohème"],
  "Plantes & végétaux": ["Pothos et calathea :: avec pots"],
  "Textile déco": ["Voilages blancs :: 2 panneaux"],
  "Aspirateur": ["Aspirateur balai Rowenta :: sans fil"],
  "Bouilloire": ["Bouilloire Smeg :: crème"],
  "Cafetières": ["Machine Dolce Gusto :: avec capsules"],
  "Chauffage & climatisation": ["Déshumidificateur :: pour appartement humide"],
  "Congélateur": ["Congélateur armoire :: 5 tiroirs"],
  "Entretien du linge": ["Centrale vapeur Calor :: fonctionne bien"],
  "Frigo": ["Réfrigérateur congélateur :: 250L"],
  "Grille-pain": ["Grille pain 4 fentes :: Moulinex"],
  "Lave-vaisselle": ["Lave vaisselle pose libre :: 60cm"],
  "Machine à laver": ["Lave linge hublot Bosch :: 8kg"],
  "Micro-ondes": ["Petit micro-ondes :: pour studio"],
  "Mixeur": ["Nutribullet :: avec 2 bols"],
  "Petits appareils cuisine": ["Appareil à raclette :: 8 personnes"],
  "Plaque de cuisson": ["Domino induction :: 2 zones"],
  "Soin & beauté": ["Brosse soufflante Babyliss :: comme neuve"],
  "Agenda & organisation": ["Semainier et tableau en liège :: organisation"],
  "Calculatrice": ["NumWorks :: calculatrice lycée"],
  "Cartable": ["Cartable à roulettes :: primaire"],
  "Classeur & cahier": ["Copies doubles et intercalaires :: neufs"],
  "Manuel de révision": ["Cahier de vacances :: CM2"],
  "Matériel de dessin": ["Porte-mine Rotring :: et papier calque"],
  "Matériel de labo & pro": ["Stéthoscope Littmann :: classic III"],
  "Papeterie": ["Agrafeuse et trombones :: lot de bureau"],
  "Trousse": ["Trousse Kipling :: avec singe"],
  "Appareil photo": ["Fujifilm X-T20 :: hybride avec objectif"],
  "Câbles & adaptateurs": ["Hub USB-C :: 7 ports"],
  "Casque audio & écouteur": ["Galaxy Buds 2 :: écouteurs sans fil"],
  "Chargeurs": ["Power bank 20000mAh :: charge rapide"],
  "Clavier": ["Clavier sans fil Apple :: Magic Keyboard"],
  "Clé USB & cartes mémoire": ["Lecteur de cartes :: et micro SD 64 Go"],
  "Console de jeux": ["Switch OLED :: avec étui"],
  "Disque dur": ["SSD NVMe 1To :: Crucial"],
  "Écran": ["Moniteur iiyama 27 pouces :: 165Hz"],
  "Enceinte": ["Google Nest Audio :: enceinte connectée"],
  "Imprimante": ["Epson EcoTank :: multifonction"],
  "Liseuse": ["Kobo Clara HD :: avec housse"],
  "Montre connectée": ["Galaxy Watch 5 :: 44mm"],
  "Ordinateur": ["ThinkPad T480 :: i5, SSD 256"],
  "Réseau": ["Adaptateurs CPL :: TP-Link"],
  "Souris": ["Trackball Logitech :: ergonomique"],
  "Tablette": ["iPad mini 6 :: 64 Go"],
  "Téléphone": ["Google Pixel 7 :: 128 Go"],
  "Télévision": ["Vidéoprojecteur :: Full HD"],
  "Webcam & streaming": ["Stream Deck Elgato :: 15 touches"],
  "Arrosage": ["Enrouleur de tuyau Gardena :: 30m"],
  "Barbecue & extérieur": ["Brasero :: pour terrasse"],
  "Mobilier de jardin": ["Bain de soleil :: lot de 2"],
  "Outils de jardin": ["Taille-haie électrique :: Bosch"],
  "Plantes & graines": ["Plants de fraisiers :: lot de 6"],
  "Pots & jardinières": ["Cache-pots en céramique :: lot"],
  "Serre & culture": ["Germoir et godets :: pour semis"],
  "Terreau & entretien": ["Paillis et engrais :: pour potager"],
  "BD & mangas": ["Coffret Death Note :: intégrale"],
  "Cartes à collectionner": ["Display Lorcana :: scellé"],
  "Figurines & maquettes": ["Lego Technic :: voiture complète"],
  "Films & séries": ["Steelbook 4K :: Dune"],
  "Instruments de musique": ["Violon 4/4 :: avec archet"],
  "Jeux de plein air": ["Kubb en bois :: jeu viking"],
  "Jeux de rôle & figurines": ["Écran du MJ et dés :: Pathfinder"],
  "Jeux vidéo": ["Mario Kart 8 Deluxe :: Switch"],
  "Puzzle": ["Rubik's Cube :: speedcube"],
  "Vinyles & CD": ["33 tours de jazz :: lot"],
  "Couette & oreiller": ["Traversin 140cm :: et oreiller"],
  "Draps & housses": ["Taies d'oreiller :: lot de 4"],
  "Linge de bain": ["Serviette de plage :: grande"],
  "Linge de table": ["Torchons et tabliers :: lot"],
  "Plaid & couverture": ["Couverture lestée :: 7kg"],
  "Annales & fiches": ["Polycopiés de L2 :: biologie"],
  "Arts & architecture": ["Livre Taschen :: sur le design"],
  "Droit & économie": ["Manuel de macroéconomie :: Mankiw"],
  "Langues": ["Assimil italien :: débutant"],
  "Lettres & sciences humaines": ["Bourdieu, La Distinction :: sociologie"],
  "Livres scolaires": ["Manuel de physique-chimie :: terminale"],
  "Médecine & santé": ["Kamina anatomie :: tome 1"],
  "Préparation aux examens": ["Méthode Tage Mage :: édition récente"],
  "Sciences & ingénierie": ["Livre de chimie organique :: Clayden"],
  "Armoire": ["Portant à vêtements :: métal"],
  "Bibliothèque": ["Bibliothèque Hemnes :: blanche"],
  "Bureau": ["Caisson à tiroirs et plateau de bureau :: IKEA Alex"],
  "Canapé": ["Banquette convertible :: BZ"],
  "Chaise": ["Chaise gamer :: DXRacer"],
  "Commode": ["Chiffonnier :: 6 tiroirs"],
  "Étagère": ["Étagère Ivar :: pin massif"],
  "Fauteuil": ["Rocking-chair :: en bois"],
  "Lit": ["Sommier à lattes :: 140x190"],
  "Matelas": ["Matelas Emma :: 140x190"],
  "Meuble TV": ["Meuble Bestå :: pour télé"],
  "Rangement": ["Desserte à roulettes :: Raskog"],
  "Table": ["Table extensible :: 6 personnes"],
  "Table de nuit": ["Chevets suspendus :: lot de 2"],
  "Tabouret": ["Marchepied :: Ikea Bekväm"],
  "Accessoires auto": ["Dashcam :: avant et arrière"],
  "Accessoires vélo": ["Sacoches de porte-bagages :: étanches"],
  "Bagagerie de voyage": ["Samsonite soute :: 4 roues"],
  "Casque & protection": ["Dorsale et gants moto :: taille L"],
  "Deux-roues motorisé": ["MBK Booster :: 50cc"],
  "Gyropode & glisse électrique": ["Onewheel :: avec chargeur"],
  "Trottinette": ["Ninebot Max G30 :: 65km d'autonomie"],
  "Boîte à outils": ["Servante d'atelier :: 7 tiroirs"],
  "Clés & pinces": ["Coffret de douilles :: et cliquet"],
  "Coupe-tube": ["Cintreuse et coupe-tube :: plomberie cuivre"],
  "Électricité": ["Pince ampèremétrique :: et testeur"],
  "Manomètre": ["Gonfleur électrique :: avec manomètre"],
  "Marteau": ["Massette :: 1kg"],
  "Mesure & traçage": ["Laser croix :: autonivelant"],
  "Peinture & finition": ["Ponceuse excentrique :: avec disques"],
  "Perceuse": ["Visseuse à chocs DeWalt :: 18V"],
  "Scie": ["Scie à onglet :: Einhell"],
  "Tournevis": ["Kit tournevis de précision iFixit :: pour réparer"],
  "Vis": ["Chevilles Molly :: boîte de 50"],
  "Accessoires salle de bain": ["Pommeau de douche :: et flexible"],
  "Pèse-personne & bien-être": ["Pistolet de massage :: Theragun"],
  "Rangement salle de bain": ["Armoire à pharmacie :: avec miroir"],
  "Airsoft": ["Plate carrier et holster :: airsoft"],
  "Basketball": ["Mini panier de basket :: pour porte"],
  "Camping": ["Lampe frontale et glacière :: camping"],
  "Escalade": ["Dégaines et corde :: 60m"],
  "Fitness": ["Rameur :: pliable"],
  "Football": ["Gants de gardien :: taille 9"],
  "Glisse urbaine": ["Penny board :: 22 pouces"],
  "Haltères": ["Barre olympique :: et disques"],
  "Natation": ["Pull buoy et plaquettes :: natation"],
  "Pêche": ["Waders :: taille 43"],
  "Randonnée": ["Chaussures Salomon :: rando, pointure 44"],
  "Raquettes": ["Cordeuse :: et grip"],
  "Running": ["Hoka Clifton :: pointure 42"],
  "Sports de combat": ["Kimono de karaté :: 160cm"],
  "Sports d'hiver": ["Chaussures de ski :: Rossignol 27.5"],
  "Vélo": ["Fixie :: cadre 54"],
  "Baskets": ["Adidas Samba :: pointure 41"],
  "Bijoux & montres": ["Créoles en argent :: 925"],
  "Blouson": ["Perfecto :: cuir noir"],
  "Ceinture & accessoires": ["Cravate et boutons de manchette :: soie"],
  "Chaussures": ["Dr Martens :: 1460, pointure 39"],
  "Chemise": ["Surchemise :: en flanelle"],
  "Costume & tenue de soirée": ["Tailleur pantalon :: noir"],
  "Couvre-chef & accessoires d'hiver": ["Bob Kangol :: beige"],
  "Jean": ["Baggy :: W32"],
  "Lunettes": ["Oakley polarisées :: avec étui"],
  "Manteau": ["Caban :: bleu marine"],
  "Pantalon": ["Cargo baggy :: kaki"],
  "Pull & sweat": ["Cardigan en laine :: oversize"],
  "Robe": ["Robe portefeuille :: Sézane"],
  "Sac": ["Sac Longchamp Le Pliage :: noir"],
  "Short & jupe": ["Bermuda :: beige"],
  "Sous-vêtements & nuit": ["Nuisette :: en satin"],
  "Tee-shirt": ["Polo Lacoste :: taille L"],
  "Veste": ["Blazer :: beige"],
};
