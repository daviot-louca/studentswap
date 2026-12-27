/*
 * Compléments du catalogue : renommages, déplacements et ajouts.
 * Utilisé par scripts/complete-catalog.js. Tags séparés par "|".
 */
const t = (value) =>
  value
    .split("|")
    .map((tag) => tag.trim())
    .filter(Boolean);

export const CATEGORY_RENAMES = { "Electroménager": "Électroménager" };

// from: [catégorie, sous-catégorie] -> to: [catégorie, sous-catégorie]
export const SUB_CATEGORY_CHANGES = [
  { from: ["Vêtements & accessoires", "Baskette"], to: ["Vêtements & accessoires", "Baskets"] },
  { from: ["Animaux", "jouets"], to: ["Animaux", "Jouets"] },
  { from: ["Informatique & électronique", "Telephone"], to: ["Informatique & électronique", "Téléphone"] },
  { from: ["Fourniture scolaire", "Manuel de revision"], to: ["Fourniture scolaire", "Manuel de révision"] },
  { from: ["Créatif & loisirs créatifs", "Jeux société"], to: ["Jeux & loisirs", "Jeux de société"] },
  { from: ["Créatif & loisirs créatifs", "Livre"], to: ["Livres & cours", "Romans & littérature"] },
  { from: ["Autres", "Bébé & enfant"], to: ["Bébé & enfant", "Puériculture"] },
];

// Catégories et sous-catégories créées si elles n'existent pas
export const NEW_SUB_CATEGORIES = {
  "Bébé & enfant": {
    "Vêtements bébé & enfant": t("Pyjama bébé|Vêtements enfant|Vêtement fille|Vêtement garçon|Lot vêtements enfant|Combinaison pilote|Chaussons bébé|Chaussures enfant|Manteau enfant|Grenouillère|Barboteuse|Bavoir|Bonnet bébé|Layette|Taille 6 mois|Taille 12 mois|Taille 2 ans|Taille 4 ans|Taille 6 ans|Taille 8 ans|Petit Bateau|Vertbaudet"),
    "Jouets & éveil": t("Jouet en bois|Jouet bébé|Hochet|Peluche|Poupée|Poupon|Barbie|Playmobil enfant|Duplo|Dînette|Cuisine enfant|Garage voiture|Cubes en bois|Portique bébé|Veilleuse enfant|Vtech|Fisher-Price|Boîte à histoires|Lunii|Toniebox|Tricycle|Toboggan enfant|Tente enfant"),
  },
  "Beauté & bien-être": {
    "Parfum": t("Parfum|Eau de parfum|Eau de toilette|Eau de Cologne|Flacon de parfum|Coffret parfum|Échantillon parfum|Brume parfumée|Dior Sauvage|Bleu de Chanel|Miss Dior|La Vie est Belle"),
    "Maquillage": t("Maquillage|Palette maquillage|Fard à paupières|Fond de teint|Mascara|Rouge à lèvres|Gloss|Eye-liner|Crayon yeux|Blush|Highlighter|Anticernes|Poudre visage|Pinceaux maquillage|Éponge maquillage|Sephora|Fenty Beauty|Maybelline|Faux cils"),
    "Soins visage & corps": t("Crème visage|Crème hydratante|Crème solaire|Sérum visage|Masque visage|Gel douche|Lait corporel|Gommage|Huile de massage|Huile essentielle|Démaquillant|Eau micellaire|The Ordinary|CeraVe|La Roche-Posay|Nivea|Coffret beauté"),
    "Coiffure": t("Brosse à cheveux|Peigne cheveux|Shampoing|Après-shampoing|Masque cheveux|Huile cheveux|Gel coiffant|Laque cheveux|Coloration cheveux|Perruque|Extensions cheveux|Bonnet satin"),
    "Manucure": t("Vernis à ongles|Vernis semi-permanent|Faux ongles|Kit manucure|Gel UV ongles|Lime à ongles|Ponceuse ongles|Capsules ongles|Press-on nails"),
  },
  "Entretien de la maison": {
    "Ménage & nettoyage": t("Balai|Balai serpillière|Serpillière|Seau|Seau essoreur|Pelle et balayette|Plumeau|Produit ménager|Produits d'entretien|Lavette|Éponges|Chiffon microfibre|Raclette vitre|Balai vapeur|Gants de ménage|Lessive"),
    "Poubelle & tri": t("Poubelle|Poubelle à pédale|Poubelle de cuisine|Poubelle de tri|Poubelle de bureau|Corbeille à papier|Bac de tri|Sacs poubelle|Seau à compost de cuisine"),
  },
  "Mobilier": {
    "Banc": t("Banc|Banc en bois|Banc de rangement|Banc coffre"),
    "Paravent & cloison": t("Paravent|Paravent 3 panneaux|Cloison amovible|Séparateur de pièce|Claustra"),
  },
  "Informatique & électronique": {
    "Maison connectée": t("Prise connectée|Thermostat connecté|Caméra de surveillance|Caméra IP|Sonnette connectée|Détecteur de mouvement|Alarme maison|Assistant vocal|Domotique|AirTag"),
    "Électronique & DIY": t("Arduino|Raspberry Pi|ESP32|Breadboard|Capteurs Arduino|Kit électronique|Fer à souder électronique|Résistances électroniques|Moteur pas à pas|Module Bluetooth|Oscilloscope"),
  },
  "Cuisine": {
    "Bar & vin": t("Décapsuleur|Carafe à vin|Décanteur|Kit cocktail|Seau à glace|Seau à champagne|Range-bouteilles|Porte-bouteilles|Flasque|Tireuse à bière|Doseur cocktail"),
  },
  "Électroménager": {
    "Four": t("Four|Mini four|Four encastrable|Four électrique|Four à pizza"),
  },
  "Décoration": {
    "Stickers & adhésifs déco": t("Sticker mural|Stickers muraux|Autocollant mural|Adhésif décoratif|Carrelage adhésif|Vitrophanie|Film vitre|Affichage mural lettres"),
  },
  "Outillage": {
    "Échelle & escabeau": t("Échelle|Échelle télescopique|Échafaudage|Échelle aluminium|Escabeau 3 marches"),
    "Plomberie": t("Robinet|Mitigeur|Flexible douche|Siphon|Joint plomberie|Ventouse WC|Furet déboucheur|Tuyau PVC|Raccord PVC|Raccord cuivre|Mécanisme de chasse d'eau|Ruban téflon"),
    "Équipement de protection": t("Gants de travail|Casque de chantier|Casque anti-bruit|Masque FFP2|Combinaison de travail|Bleu de travail|Gilet haute visibilité|Genouillères de travail"),
    "Compresseur & soudure": t("Poste à souder|Poste à souder MIG|Étain à souder|Chalumeau|Masque de soudure|Pistolet à colle|Cloueur|Nettoyeur haute pression|Kärcher"),
  },
  "Sport": {
    "Volley & handball": t("Volley|Volleyball|Ballon de volley|Filet de volley|Genouillères volley|Mikasa|Handball|Ballon de handball|Chaussures de handball|Résine handball"),
    "Rugby": t("Rugby|Ballon de rugby|Crampons rugby|Casque de rugby|Épaulières rugby|Maillot de rugby|Protège-dents rugby|Gilbert rugby"),
    "Danse & gymnastique": t("Danse|Chaussons de danse|Pointes de danse|Justaucorps|Tutu|Demi-pointes|Gymnastique|Tapis de gymnastique|Barre de danse|Ruban de gymnastique|Chaussures de danse|Barre de pole dance"),
    "Équitation": t("Équitation|Bombe équitation|Selle cheval|Bottes équitation|Pantalon équitation|Boots équitation|Licol|Filet cheval|Cravache|Tapis de selle|Gilet équitation|Brosse cheval|Fouganza"),
    "Golf": t("Golf|Club de golf|Clubs de golf|Sac de golf|Balles de golf|Putter|Driver golf|Fer golf|Chariot de golf|Gant de golf|Tee golf"),
    "Tir à l'arc": t("Tir à l'arc|Arc|Arc à poulies|Arc classique|Flèches|Carquois|Cible tir à l'arc|Lancer de haches"),
  },
  "Jeux & loisirs": {
    "Modèles radiocommandés": t("Voiture télécommandée|Voiture RC|Voiture radiocommandée|Hélicoptère télécommandé|Avion RC|Bateau télécommandé"),
    "Objets de collection": t("Timbres|Timbres de collection|Pièces de monnaie|Pièces de collection|Monnaie ancienne|Billets de collection|Cartes postales anciennes|Fèves|Capsules de champagne|Pin's|Album de timbres|Médailles anciennes|Philatélie|Numismatique"),
  },
  "Livres & cours": {
    "Magazines & revues": t("Magazine|Magazines|Revue|Revues|Lot de magazines|National Geographic|Science et Vie|Journal ancien|Abonnement magazine|Géo magazine"),
  },
  "Jardinage": {
    "Piscine & jeux d'eau": t("Piscine gonflable|Piscine hors-sol|Piscine Intex|Pompe piscine|Bâche piscine|Robot piscine|Spa gonflable|Produit piscine|Bouée piscine"),
  },
  "Créatif & loisirs créatifs": {
    "Impression 3D": t("Filament PLA|Filament imprimante 3D|Ender 3|Creality|Bambu Lab|Résine imprimante 3D|Buse imprimante 3D|Impression 3D|Stylo 3D"),
    "Bougies & savons maison": t("Cire de soja|Cire à bougie|Mèches à bougie|Moule à bougie|Kit fabrication bougie|Base de savon|Moule à savon|Kit savon|Kit cosmétique maison|Moule résine"),
  },
  "Autres": {
    "Matériel médical": t("Fauteuil roulant|Déambulateur|Attelle|Canne de marche|Lit médicalisé|Thermomètre médical|Orthèse|Bas de contention|Ceinture lombaire|Minerve|Siège de douche|Paire de béquilles"),
    "Sécurité & coffre-fort": t("Coffre-fort|Extincteur|Serrure|Verrou de porte|Boîte à clés|Trousse de secours"),
  },
};

// Tags ajoutés à des sous-catégories déjà présentes (noms après renommage)
export const EXTRA_TAGS = {
  "Mobilité et transport": {
    "Bagagerie de voyage": t("Valise|Valise cabine|Valise rigide|Valise souple|Grande valise|Sac de voyage|Bagage cabine|Samsonite|Pèse-bagage|Cadenas TSA|Organisateur de valise"),
    "Accessoires auto": t("Pneu|Pneus|Pneus hiver|Jantes|Jante alu|Batterie voiture|Plaquettes de frein|Pare-chocs|Rétroviseur voiture|Phare voiture|Pot d'échappement|Filtre à huile|Huile moteur|Bougies d'allumage|Pièces détachées auto|Autoradio|Remorque|Remorque voiture|Attelage|Boule d'attelage|Barres de toit|Porte-vélo voiture|Porte-vélos attelage|Porte-skis"),
  },
  "Vêtements & accessoires": {
    "Manteau": t("Doudoune longue|Parka|Trench|Duffle-coat|Manteau long"),
    "Ceinture & accessoires": t("Porte-cartes cuir|Porte-monnaie|Bretelles|Cravate|Nœud papillon"),
    "Pantalon": t("Salopette|Combinaison pantalon|Jumpsuit|Salopette short"),
    "Costume & tenue de soirée": t("Déguisement|Costume Halloween|Déguisement adulte|Déguisement enfant|Cosplay|Masque de déguisement|Perruque déguisement|Cape déguisement|Costume carnaval|Accessoires déguisement"),
  },
  "Linge de maison": {
    "Linge de bain": t("Peignoir de bain|Peignoir éponge|Peignoir homme|Peignoir femme|Fouta"),
  },
  "Salle de bain": {
    "Pèse-personne & bien-être": t("Pèse-personne électronique|Balance de salle de bain|Balance pèse-personne|Impédancemètre"),
  },
  "Cuisine": {
    "Ustensiles": t("Planche à découper|Planche à découper bois|Essoreuse à salade|Presse-ail|Économe|Balance de cuisine|Égouttoir|Égouttoir à vaisselle|Porte-épices|Organisateur de tiroir|Panier à fruits|Corbeille à fruits|Dérouleur essuie-tout|Porte-couteaux"),
    "Boîte de conservation": t("Gourde|Gourde inox|Gourde isotherme|Thermos|Bouteille isotherme|Lunch box|Lunchbox|Bento|Boîte à bento|Sac isotherme|Sac à déjeuner|Chilly's|Pain de glace"),
  },
  "Électroménager": {
    "Petits appareils cuisine": t("Gaufrier|Crêpière|Appareil à raclette|Appareil à fondue|Airfryer|Friteuse sans huile|Yaourtière|Machine à pain|Cuiseur à riz"),
    "Bouilloire": t("Bouilloire électrique|Bouilloire à température réglable"),
    "Entretien du linge": t("Étendoir|Étendoir à linge|Séchoir à linge|Tancarville|Pinces à linge|Fil à linge|Corde à linge|Étendoir de balcon|Étendoir pliable"),
    "Plaque de cuisson": t("Cuisinière à gaz|Hotte aspirante|Hotte de cuisine"),
    "Chauffage & climatisation": t("Purificateur d'air|Filtre purificateur|Humidificateur|Humidificateur d'air|Déshumidificateur|Absorbeur d'humidité|Ioniseur|Capteur CO2"),
  },
  "Jeux & loisirs": {
    "Films & séries": t("DVD film|DVD Harry Potter|Coffret Blu-ray"),
    "Jeux de société": t("Mallette de poker|Jetons de poker"),
    "Jeux de plein air": t("Babyfoot|Billard|Queue de billard|Boules de billard|Table de billard|Mini billard|Air hockey|Beer pong"),
  },
  "Livres & cours": {
    "Préparation aux examens": t("Code de la route Rousseau|Livre code de la route|Code Rousseau"),
    "Romans & littérature": t("Livre de cuisine|Livre de recettes|Livre de pâtisserie|Livre de jardinage|Livre de bricolage|Guide de voyage|Guide du Routard|Lonely Planet|Livre de sport|Livre de décoration|Développement personnel|Livre de développement personnel|Atomic Habits|Père riche père pauvre|Miracle Morning|Livre bien-être|Livre de méditation|Les quatre accords toltèques|Livre de productivité|Livre jeunesse|Livre enfant|Album jeunesse|Livre pour enfants|Max et Lili|J'aime lire|Le Petit Prince|Livre sonore|Livre cartonné|Contes pour enfants|Imagier"),
  },
  "Bébé & enfant": {
    "Puériculture": t("Tour de lit|Mobile bébé musical|Tapis de jeu|Barrière de lit|Barrière de sécurité|Assiette bébé|Couverts bébé|Robot bébé|Babycook|Coussin d'allaitement|Tire-lait"),
  },
  "Mobilier": {
    "Rangement": t("Porte-manteau|Portemanteau|Meuble à chaussures|Meuble d'entrée|Console d'entrée|Porte-chaussures|Range-chaussures|Porte-parapluie|Valet de nuit|Meuble de cuisine|Buffet|Buffet de cuisine|Vaisselier|Desserte|Desserte à roulettes|Îlot de cuisine|Placard de cuisine|Meuble micro-ondes|Plan de travail|Garde-manger"),
  },
  "Informatique & électronique": {
    "Ordinateur": t("Carte graphique|RTX 3060|RTX 3070|RTX 4060|GTX 1660|Radeon RX|Processeur|Intel Core i5|Ryzen 5|Ryzen 7|Carte mère|Barrette de RAM|RAM DDR4|RAM DDR5|Alimentation PC|Boîtier PC|Ventirad|Watercooling|Ventilateur PC|Pâte thermique"),
    "Téléphone": t("Coque téléphone|Coque iPhone|Coque Samsung|Étui téléphone|Verre trempé|Support téléphone|Popsocket|Cordon téléphone|Bague téléphone|Stabilisateur smartphone"),
    "Télévision": t("Vidéoprojecteur|Videoprojecteur|Rétroprojecteur|Projecteur vidéo|Mini projecteur|Pico projecteur|Écran de projection|Toile de projection"),
    "Enceinte": t("Chaîne hi-fi|Chaîne hifi|Mini chaîne|Ampli hi-fi|Amplificateur audio|Tuner|Lecteur MP3|iPod|Radio|Radio FM|Poste radio|Radio réveil|Enceintes bibliothèque"),
    "Appareil photo": t("Drone|Drone DJI|DJI Mini|Batterie drone|Hélices drone|Drone FPV"),
  },
  "Décoration": {
    "Textile déco": t("Tapis|Tapis salon|Tapis de salon|Tapis berbère|Tapis rond|Tapis de couloir|Tapis chambre|Tapis persan|Tapis en jute|Paillasson|Tapis d'entrée|Rideau|Rideaux|Voilage|Rideau occultant|Double rideaux|Store|Store enrouleur|Store vénitien|Tringle à rideaux|Tringle|Embrasse rideau|Rideau de porte"),
  },
  "Outillage": {
    "Scie": t("Meuleuse d'angle|Disque à meuler|Touret à meuler"),
    "Peinture & finition": t("Ponceuse orbitale|Ponceuse à bande|Papier peint adhésif"),
  },
  "Sport": {
    "Fitness": t("Tapis de yoga|Yoga|Brique de yoga|Sangle de yoga|Coussin de méditation|Zafu|Pilates|Cercle de pilates|Ballon de pilates|Roue de yoga|Ensemble de sport|Legging de sport|Tenue de sport|Gymshark"),
    "Natation": t("Paddle gonflable|Stand up paddle|Surf|Planche de surf|Combinaison surf|Kayak|Canoë|Pagaie|Planche à voile|Kitesurf|Gilet de sauvetage|Leash surf|Wakeboard|Bouée tractée|Maillot de bain|Maillot de bain femme|Maillot de bain homme|Bikini|Maillot une pièce|Haut de maillot|Bas de maillot|Short de bain|Boardshort|Paréo|Tankini"),
  },
  "Jardinage": {
    "Outils de jardin": t("Tondeuse à gazon|Tondeuse gazon|Tondeuse électrique gazon|Robot tondeuse|Débroussailleuse|Coupe-bordure|Taille-haie|Tronçonneuse|Souffleur de feuilles|Motoculteur|Scarificateur|Broyeur végétaux"),
  },
};
