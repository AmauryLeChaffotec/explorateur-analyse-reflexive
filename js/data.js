// Contenu tiré de Rosenbloom, « From Scientific Controversies to Structured Understandings »
// (arXiv 2611.38269). Le champ src indique la section ; « déduit » signale une inférence
// de l'application, non une affirmation de l'article.

export const PAPER = {
  title: 'From Scientific Controversies to Structured Understandings: Reflective Analysis in Artificial Intelligence, Cognitive Science, and Computing',
  author: 'Paul S. Rosenbloom',
  ref: 'arXiv 2611.38269, à paraître dans MetaScientia',
};

export const DIMS = [
  { id: 'a', name: '(a)symétrique', en: '(a)symmetric', poles: ['asymétrique', 'symétrique'], short: ['asym.', 'sym.'], color: 'var(--ca)', count: 31 },
  { id: 'c', name: '(non) contrôlé', en: '(un)controlled', poles: ['non contrôlé', 'contrôlé'], short: ['non ctrl', 'ctrl'], color: 'var(--cc)', count: 32 },
  { id: 'd', name: '(méta)données', en: '(meta)data', poles: ['métadonnées', 'données'], short: ['méta', 'données'], color: 'var(--cd)', count: 25 },
];

// Technologies situées en un seul lieu (§3).
export const POINTS = [
  { id: 'ffnn', name: 'Réseaux de neurones à propagation avant', short: 'Propagation avant', at: 'ANM', src: '§3', note: 'Réseaux hétéroassociatifs : le coin « origine » de la carte.' },
  { id: 'soar', name: 'Règles parallèles de Soar', short: 'Règles de Soar', at: 'AND', src: '§3', note: 'À distance 1 des réseaux à propagation avant, mais 2 de la planification.' },
  { id: 'nnf', name: 'Fonctions numériques non monotones', short: 'Fonctions numériques non monotones', at: 'ACM', src: '§3' },
  { id: 'dtree', name: 'Arbres de décision', short: 'Arbres de décision', at: 'ACD', src: '§3' },
  { id: 'boltz', name: 'Machines de Boltzmann', short: 'Machines de Boltzmann', at: 'SNM', src: '§3', note: 'Réseaux autoassociatifs.' },
  { id: 'mono', name: 'Logique monotone', short: 'Logique monotone', at: 'SND', src: '§3' },
  { id: 'plan', name: 'Planification', short: 'Planification', at: 'SCD', src: '§3', note: 'Le coin opposé à l’origine.' },
];

// Régions : systèmes et technologies qui couvrent plusieurs lieux.
export const REGIONS = [
  { id: 'cm', name: 'Modèle commun de la cognition', kind: 'Système', at: ['ANM', 'AND', 'ACM', 'ACD', 'SNM', 'SND'], src: '§3',
    text: 'Consensus abstrait sur les structures et processus d’une architecture cognitive humaine. Union de la moitié asymétrique et de la moitié non contrôlée ; le coin symétrique-contrôlé manque, faute de consensus sur une capacité réflexive.' },
  { id: 'az', name: 'AlphaZero', kind: 'Système', at: ['ACM', 'ACD', 'SCM', 'SCD', 'ANM', 'AND'], src: '§3, note 5',
    text: 'Réseaux de neurones, apprentissage par renforcement et recherche arborescente Monte-Carlo. Moitié contrôlée plus le lieu asymétrique-non contrôlé-métadonnées, et a minima asymétrique-non contrôlé-données, puisque les nœuds d’un réseau sont des données. La mémoire déclarative manque.' },
  { id: 'sigma', name: 'Graphes factoriels de Sigma', kind: 'Technologie large', at: ['ANM', 'AND', 'SNM', 'SND'], src: '§3',
    text: 'Un seul algorithme couvre toute la région non contrôlée ; des microvariations (sens des messages, poids des données et métadonnées) décident où il opère.' },
  { id: 'proc', name: 'Mémoire procédurale', kind: 'Composant', at: ['ANM', 'AND'], src: '§3',
    text: 'Asymétrique et non contrôlée, elle exploite données et métadonnées : surtout des règles dans le Modèle commun, surtout des réseaux à propagation avant dans AlphaZero.' },
  { id: 'decl', name: 'Mémoire déclarative', kind: 'Composant', at: ['SNM', 'SND'], src: 'déduit',
    text: 'Composante symétrique et non contrôlée du Modèle commun. La troisième dimension est déduite de la couverture du Modèle commun.' },
  { id: 'rl', name: 'Action séquentielle et renforcement', kind: 'Composant', at: ['ACM', 'ACD'], src: 'déduit',
    text: 'Asymétrique et contrôlée (§3). La troisième dimension est déduite de la moitié asymétrique que couvrent les deux systèmes.' },
  { id: 'mcts', name: 'Recherche arborescente Monte-Carlo', kind: 'Composant', at: ['SCM', 'SCD'], src: 'déduit',
    text: 'Composante symétrique et contrôlée d’AlphaZero : une forme de réflexion, loin d’une capacité réflexive générale. La troisième dimension est déduite de la couverture d’AlphaZero.' },
  { id: 'explicit', name: 'Explicite', kind: 'Essence (§7)', at: ['SCD'], src: '§7',
    text: 'Explicite exige à la fois symétrique, contrôlé et données.' },
  { id: 'implicit', name: 'Implicite', kind: 'Essence (§7)', at: ['ANM', 'AND', 'ACM', 'ACD', 'SNM', 'SND', 'SCM'], src: '§7',
    text: 'Asymétrique, ou non contrôlé, ou à métadonnées : la négation logique de l’explicite.' },
];

export const COMPARE_NOTES = {
  'cm|az': 'Les deux couvrent la moitié asymétrique : mémoire procédurale et action séquentielle avec renforcement, indispensables à tout système qui agit. Au-delà, chacun a une composante symétrique : contrôlée pour AlphaZero (recherche Monte-Carlo, utile à ses jeux), non contrôlée pour le Modèle commun (mémoire déclarative, faute de consensus sur la réflexion).',
  'explicit|implicit': 'Les deux régions sont complémentaires : un seul coin est explicite, les sept autres sont implicites.',
};

// Ensembles de dichotomies réduits à une dichotomie centrale (§2.1.2, §3, §7).
// Chaque paire est orientée [pôle 1, pôle 2] = [asymétrique | non contrôlé | métadonnées, …].
export const DICHOTOMY_SETS = {
  a: {
    pairs: [
      ['mémoire procédurale', 'mémoire déclarative'], ['mémoires hétéroassociatives', 'autoassociatives'],
      ['apprentissage procédural', 'déclaratif'], ['programmation procédurale', 'déclarative'],
      ['règles', 'logique'], ['réaction', 'réflexion'], ['politiques', 'planification'],
      ['circuits arithmétiques, réseaux somme-produit', 'modèles graphiques probabilistes'],
      ['raisonnement par fonctions', 'raisonnement par modèles'], ['réseaux hétéroassociatifs', 'autoassociatifs'],
      ['savoir-faire', 'connaissance'], ['rétropropagation', 'apprentissage hebbien'],
      ['classification', 'regroupement'], ['apprentissage discriminatif', 'génératif'],
      ['émotions primitives', 'émotions cognitivement élaborées'], ['intervention causale', 'contrefactuels causaux'],
    ],
    hybrid: 'Combiner mémoires procédurale et déclarative (Squire, 2004 ; Laird et al., 2017).',
  },
  c: {
    pairs: [['Système 1', 'Système 2'], ['rétropropagation', 'apprentissage par renforcement']],
    hybrid: 'Théories à double processus (Kahneman, 2011 ; Evans & Stanovich, 2013).',
  },
  d: {
    pairs: [['utilités', 'buts'], ['réseaux de neurones', 'règles']],
    hybrid: 'Hybrides neuro-symboliques (Sun, 2016 ; Hitzler & Sarker, 2022).',
  },
};

// Figure 1 : quatre processus, liens numérotés.
export const PROCESSES = {
  id: { name: ['Identifier &', 'définir les sujets'], en: 'Identify & Define Topics', steps: [1, 3], cores: ['ess', 'clu'], role: 'start' },
  am: { name: ['Collecter &', 'ranger les exemples'], en: 'Amass & Assort Examples', steps: [2, 5], cores: [], role: 'start' },
  st: { name: ['Structurer', 'les sujets'], en: 'Structure Topics', steps: [4], cores: ['dic', 'rel'], role: 'mid' },
  dc: { name: ['Tirer des', 'conclusions'], en: 'Draw Conclusions', steps: [6], cores: ['eva'], role: 'end' },
};

export const LINKS = {
  '1>': { n: 1, from: 'id', to: 'am' },
  '1<': { n: 1, from: 'am', to: 'id' },
  2: { n: 2, from: 'id', to: 'dc' },
  3: { n: 3, from: 'id', to: 'st' },
  4: { n: 4, from: 'am', to: 'dc' },
  5: { n: 5, from: 'st', to: 'am' },
  6: { n: 6, from: 'st', to: 'dc' },
};

export const STEPS6 = [
  'Identifier les sujets d’intérêt.',
  'Collecter des exemples de ces sujets.',
  'Identifier les essences de ces sujets.',
  'Identifier des structures dans et entre ces sujets.',
  'Ranger les exemples dans ces structures.',
  'Dériver d’autres implications des étapes précédentes.',
];

export const CORES = {
  ess: { name: 'Essentielle', process: 'id', controversy: 'Le sens des concepts', structure: 'Traits nécessaires (l’essence) et carte (l’espace définitionnel)',
    criterion: 'Des conditions nécessaires doivent pouvoir être extraites de l’information initiale (définitions, instances, lieux d’une carte, expressions). Un espace extensionnel exige des exemples qui varient au-delà de ces conditions ; un espace intensionnel, des dimensions de variation.' },
  dic: { name: 'Dichotomique', process: 'st', controversy: 'Les types d’éléments des théories, modèles et systèmes', structure: 'Carte formée de dichotomies croisées',
    criterion: 'Il faut identifier des dichotomies centrales sur les éléments de la discipline, et qu’elles en couvrent assez pour être utiles.' },
  eva: { name: 'Évaluative', process: 'dc', controversy: 'L’évaluation des théories, modèles et systèmes', structure: 'Carte d’avantages critériels, hiérarchie de critères, langage CA',
    criterion: 'Il faut des cartes où des compromis entre critères apparaissent le long d’une ou plusieurs dimensions ; la forme simple suffit de dimensions à direction préférentielle.' },
  rel: { name: 'Relationnelle', process: 'st', controversy: 'La place de l’interdisciplinarité', structure: 'Langage ME et cartes dyadiques',
    criterion: 'La discipline doit entretenir des relations significatives avec d’autres, des grands domaines aux sous-disciplines. Implémentation et interaction ont suffi jusqu’ici.' },
  clu: { name: 'Groupement', process: 'id', controversy: 'Aucune en propre', structure: 'Ensembles',
    criterion: 'Analyse de regroupement conventionnelle (Michalski, 1980), enfouie jusque-là dans l’analyse dichotomique ; l’article ne la développe pas.' },
};

export const PATHWAYS = [
  { id: 'methode', name: 'Méthode en six étapes', cores: [], start: 'id', steps: [
    { at: 'id', text: 'Étape 1 : identifier les sujets d’intérêt.' },
    { link: '1>', text: 'Étape 2 : collecter des exemples de ces sujets.' },
    { link: '1<', text: 'Étape 3 : identifier les essences de ces sujets.' },
    { link: '3', text: 'Étape 4 : identifier des structures dans et entre ces sujets.' },
    { link: '5', text: 'Étape 5 : ranger les exemples dans ces structures.' },
    { link: '4', text: 'Étape 6 : dériver d’autres implications. Dans la figure, ces étapes ne sont plus imposées dans cet ordre.' },
  ] },
  { id: 'ess', name: 'Analyse essentielle', cores: ['ess', 'eva'], start: 'id', steps: [
    { at: 'id', text: 'On part d’un concept préexistant, ici l’intelligence et ses nombreuses définitions.' },
    { link: '1<', text: 'Les définitions existantes servent d’exemples : trois essences (immédiate, cumulative, à spectre complet), puis l’adaptativité.' },
    { link: '2', text: 'Cœur évaluatif : des aspects optionnels de l’espace définitionnel ont une direction préférentielle.' },
    { link: '3', text: 'Structuration simple : les trois niveaux d’intelligence s’emboîtent.' },
    { link: '6', text: 'Quelques conclusions sont tirées de cette structuration.' },
  ] },
  { id: 'dic', name: 'Analyse dichotomique', cores: ['ess', 'clu', 'dic', 'eva'], start: 'am', steps: [
    { at: 'am', text: 'On part de 88 dichotomies issues de l’IA, des sciences cognitives et de l’informatique.' },
    { link: '1<', text: 'Groupement en trois ensembles, chacun réduit par l’analyse essentielle à une dichotomie centrale.' },
    { link: '1>', text: 'Retour aux exemples : d’autres dichotomies sont rattachées aux ensembles.' },
    { link: '3', text: 'Les trois dichotomies centrales sont croisées : une carte 3D à huit lieux.' },
    { link: '5', text: 'Les technologies sont rangées dans la carte.' },
    { link: '6', text: 'Cœur évaluatif : cartes d’avantages critériels et langage CA.' },
    { link: '2', text: 'Lien 2 : conclusions tirées directement des définitions des sujets.' },
    { link: '4', text: 'Lien 4 : conclusions tirées directement des exemples. L’article indique que les six liens servent.' },
  ] },
  { id: 'rel', name: 'Analyse relationnelle', cores: ['ess', 'rel', 'eva'], start: 'am', steps: [
    { link: '1<', text: 'Les sciences physiques, de la vie et sociales servent d’exemples pour définir un grand domaine scientifique, définition qui vaut aussi pour l’informatique.' },
    { link: '3', text: 'Les domaines sont structurés par le langage ME : implémentation (/) et interaction (↔, →, ←).' },
    { link: '6', text: 'Conclusions sur les disciplines et leurs relations, avec un peu d’évaluation : la force des méthodes.' },
  ] },
  { id: 'etude', name: 'Étude de cas (§7)', cores: ['ess'], start: 'id', steps: [
    { at: 'id', text: 'Les sujets : deux dichotomies, procédural/déclaratif et implicite/explicite.' },
    { link: '1>', text: 'Collecter leurs exemples : représentations, mémoires, apprentissage, programmation, sémantique ; quatre usages d’implicite/explicite.' },
    { link: '1<', text: 'Définir chaque sujet : (a)symétrique pour le premier ; explicite = symétrique, contrôlé et données pour le second.' },
    { link: '2', text: 'Conclusion directe : la mémoire de travail est le lieu de l’explicite, et de la conscience d’accès.' },
    { link: '3', text: 'Structurer la relation entre les deux définitions.' },
    { link: '6', text: 'Conclusion : seul l’aspect (a)symétrique est partagé, soit tout le premier sujet et un tiers du second.' },
  ] },
];

// Langage CA : expressions de l'article (§4).
export const CA_PRESETS = [
  { id: 'cm', name: 'Modèle commun de la cognition', expr: '[A(P2, C2, R), E(T(C(12, n), R3), S(1, n2)), G(P(a3, gs2, gl3), E), IL3, U2, O2]' },
  { id: 'az', name: 'AlphaZero', expr: '[A(P2, C3, R), E(T(C2, R(1c3, 1d2, n2)), S(1, n2)), G(P(a3, gs3, gl2), E), IL(a3, g2), U2, O(Ef2, R2, Sa3)]' },
];

export const CA_TOP = [
  ['A', 'Exactitude', 'précision (P), justesse (C), robustesse (R)'],
  ['E', 'Efficience', 'temporelle (T) : combinatoire (C), temps réel (R) ; S non développé'],
  ['G', 'Généralité', 'de problème (P) ; E non développé'],
  ['S', 'Simplicité', ''],
  ['I', 'Améliorabilité', 'apprenabilité (L)'],
  ['U', 'Utilisabilité', ''],
  ['O', 'Opérabilité', 'sécurité (Sa) ; Ef et R non développés'],
];

// Langage ME : exemples de l'article (§5).
export const ME_EXAMPLES = [
  { expr: 'C', name: 'Informatique pure', text: 'Analyse d’algorithmes, langages de programmation.' },
  { expr: 'L/P', name: 'Le vivant porté par le physique', text: 'Implémentation naturelle.' },
  { expr: 'S/L', name: 'Le social porté par le vivant', text: 'Implémentation naturelle.' },
  { expr: 'C/P', name: 'Matériel informatique', text: '' },
  { expr: 'S/C', name: 'Intelligence artificielle', text: '' },
  { expr: 'S↔C', name: 'Interaction humain-machine', text: '' },
  { expr: 'C←P', name: 'Vision par ordinateur', text: '' },
  { expr: 'C→P', name: 'Manipulation robotique', text: '' },
  { expr: 'S/L/C', name: 'Réseaux de neurones simulés', text: 'Mise en œuvre informatique de réseaux de neurones qui produisent un comportement intelligent.' },
  { expr: '(S/C)→P', name: 'Systèmes intelligents qui agissent', text: 'Systèmes informatiques intelligents manipulant le monde physique.' },
  { expr: 'S/(C↔L/C)', name: 'Modèles hybrides de l’intelligence', text: 'Interactions entre technologies symboliques (C) et neuronales (L/C).' },
  { expr: '(L/(S/C↔P))↔P', name: 'Robots intelligents', text: 'Une vie (simulée) faite de composants informatiques intelligents et physiques, en interaction avec le monde.' },
  { expr: 'L/(L↔P)', name: 'Prothèse', text: 'L’ancienne relation d’« enchâssement » réduite à implémentation et interaction.' },
];

export const ME_HYBRIDS = [
  { expr: 'A + B', name: 'Cas général', text: 'Les deux pôles existent, dans une relation non précisée.' },
  { expr: 'A ↔ B', name: 'Addition avec interaction', text: 'Un module par pôle, côte à côte, qui interagissent.' },
  { expr: '{A, B}', name: 'Addition sans lien', text: 'Un module par pôle, en simple ensemble non connecté.' },
  { expr: 'A/B', name: 'Réduction de A à B', text: 'Un pôle mis en œuvre par l’autre, comme le symbolique par le neuronal.' },
  { expr: 'B/A', name: 'Réduction de B à A', text: 'La réduction inverse.' },
  { expr: '(A ↔ B)/C', name: 'Substrat commun', text: 'Les deux pôles naissent d’une fonctionnalité commune, comme dans les graphes factoriels de Sigma.' },
];

// Analyse essentielle (§2).
export const ESSENCES = [
  ['Informatique', 'La transformation de l’information', 'Standard'],
  ['Architecture', 'La fixité : structures et processus fixes qui portent un contenu variable', 'Standard'],
  ['Symbole computationnel', 'Un atome, ou un marqueur', 'Standard'],
  ['Intelligence', 'L’adaptativité, à travers trois essences distinctes', 'Alternative 1'],
  ['Théorie', 'Le fait de porter sur quelque chose (aboutness)', 'Standard'],
  ['Grand domaine scientifique', 'Comprendre et façonner les interactions d’un corps cohérent, distinctif et étendu de structures et de processus', 'Alternative 2'],
  ['Ensemble de 31 dichotomies', '(a)symétrique', 'Alternative 3'],
  ['Ensemble de 32 dichotomies', '(non) contrôlé', 'Alternative 3'],
  ['Ensemble de 25 dichotomies', '(méta)données', 'Alternative 3'],
];

export const APPROACHES = [
  ['Standard', 'Des définitions existantes, en partie incompatibles, qui partagent une essence', 'Inductif : les exemples sont des définitions', 'théorie, intelligence comme adaptativité'],
  ['Alternative 1', 'Des définitions existantes, mais un désaccord non reconnu sur ce qui est défini', 'Inductif', 'intelligence : immédiate, cumulative, à spectre complet'],
  ['Alternative 2', 'Un concept implicite, jamais défini explicitement', 'Inductif : les exemples sont des instances', 'grands domaines scientifiques'],
  ['Alternative 3', 'Aucun concept au départ, seulement des dichotomies apparentées', 'Inductif : les exemples sont des instances', 'dichotomies centrales'],
  ['Alternative 4', 'Un lieu dans une carte', 'Déductif', 'asymétrique, non contrôlé, métadonnées (réseaux à propagation avant)'],
  ['Alternative 5', 'Une expression d’un langage', 'Déductif', 'S/C, l’IA dans le langage ME'],
];

export const SYMBOL_ASPECTS = [
  { id: 'comp', name: 'Composition', text: 'combiner des symboles en expressions' },
  { id: 'desi', name: 'Désignation', text: 'des expressions qui indiquent d’autres entités, internes ou externes' },
  { id: 'interp', name: 'Interprétation', text: 'des expressions qui désignent des procédures internes à exécuter' },
  { id: 'hyb', name: 'Hybride', text: 'des métadonnées quantitatives associées aux expressions' },
];

export const INTELLIGENCE = [
  { id: 'imm', name: 'Immédiate', essence: 'la rationalité', text: 'Ne concerne que l’ici et maintenant.' },
  { id: 'cum', name: 'Cumulative', essence: 'l’intelligence immédiate plus l’amélioration tout au long de la vie', text: 'Centrée sur l’apprentissage.' },
  { id: 'full', name: 'À spectre complet', essence: 'l’intelligence cumulative plus dix capacités',
    text: 'Elle détaille les capacités nécessaires.',
    adds: ['situation', 'conscience (de soi)', 'projection de possibles', 'généralité entre problèmes', 'sentiments', 'finalité', 'langage', 'collaboration', 'socialisation', 'éducation'] },
];
