// Vocabulaire du jeu. Mots : [anglais, français, image]. Phrases : [anglais, français, image].
export const PLANETES = [
 { id:'bonjour', nom:'Planète Bonjour', icone:'👋', couleur:'#ff8a5b', mots:[
  ['hello','bonjour','👋'],['happy','content','😀'],['yes','oui','✅'],['no','non','❌'],['please','s’il te plaît','🙏'],
  ['thank you','merci','💐'],['goodbye','au revoir','🙋'],['sad','triste','😢'],['friend','ami','🤝'],['good','bien','👍']],
  phrases:[['yes please','oui, s’il te plaît','🙏'],['no thank you','non merci','🙅'],['I am good','je vais bien','👍'],['hello my friend','bonjour mon ami','👋'],
   ['I am happy','je suis content','😀'],['I am sad','je suis triste','😢'],['good morning','bonjour (le matin)','🌅'],['good night','bonne nuit','🌙'],['you are my friend','tu es mon ami','🤝']]},
 { id:'animaux', nom:'Planète des Animaux', icone:'🐱', couleur:'#ffc145', mots:[
  ['cat','chat','🐱'],['dog','chien','🐶'],['bird','oiseau','🐦'],['fish','poisson','🐟'],['horse','cheval','🐴'],
  ['rabbit','lapin','🐰'],['cow','vache','🐮'],['pig','cochon','🐷'],['monkey','singe','🐵'],['chicken','poule','🐔']],
  phrases:[['my little cat','mon petit chat','🐱'],['a big dog','un gros chien','🐶'],['I like birds','j’aime les oiseaux','🐦'],
   ['I like cats','j’aime les chats','🐱'],['I have a dog','j’ai un chien','🐶'],['it is a bird','c’est un oiseau','🐦'],['the fish can swim','le poisson sait nager','🐟'],['I can see a horse','je vois un cheval','🐴']]},
 { id:'actions', nom:'Planète Action', icone:'🤸', couleur:'#f25f8f', mots:[
  ['jump','sauter','🦘'],['run','courir','🏃'],['sleep','dormir','😴'],['eat','manger','😋'],['drink','boire','🥤'],
  ['dance','danser','💃'],['sing','chanter','🎤'],['fly','voler','🦅'],['swim','nager','🏊'],['read','lire','📖']],
  phrases:[['I can run','je sais courir','🏃'],['jump with me','saute avec moi','🦘'],['I can dance','je sais danser','💃'],
   ['I can jump','je sais sauter','🦘'],['I like to dance','j’aime danser','💃'],['we can sing','nous savons chanter','🎤'],['I want to sleep','je veux dormir','😴'],['can you swim','sais-tu nager ?','🏊']]},
 { id:'couleurs', nom:'Planète Arc-en-ciel', icone:'🌈', couleur:'#9b6bff', mots:[
  ['red','rouge','🔴'],['blue','bleu','🔵'],['green','vert','🟢'],['yellow','jaune','🟡'],['orange','orange','🟠'],
  ['purple','violet','🟣'],['black','noir','⚫'],['white','blanc','⚪'],['brown','marron','🟤'],['pink','rose','🌸']],
  phrases:[['it is red','c’est rouge','🔴'],['it is blue','c’est bleu','🔵'],['I like yellow','j’aime le jaune','🟡'],
   ['the apple is red','la pomme est rouge','🍎'],['the sky is blue','le ciel est bleu','🌤️'],['a black cat','un chat noir','🐈'],['a yellow banana','une banane jaune','🍌'],['I like green','j’aime le vert','💚']]},
 { id:'nombres', nom:'Planète des Nombres', icone:'🔢', couleur:'#2fb6c9', mots:[
  ['one','un','1️⃣'],['two','deux','2️⃣'],['three','trois','3️⃣'],['four','quatre','4️⃣'],['five','cinq','5️⃣'],
  ['six','six','6️⃣'],['seven','sept','7️⃣'],['eight','huit','8️⃣'],['nine','neuf','9️⃣'],['ten','dix','🔟']],
  phrases:[['one two three','un, deux, trois','🔢'],['two big cats','deux gros chats','🐱'],['five little birds','cinq petits oiseaux','🐦'],
   ['I am ten years old','j’ai dix ans','🎂'],['I have two cats','j’ai deux chats','🐱'],['three red apples','trois pommes rouges','🍎'],['I can see five birds','je vois cinq oiseaux','🐦'],['one more please','encore un, s’il te plaît','☝️']]},
 { id:'miam', nom:'Planète Miam', icone:'🍎', couleur:'#ef5350', mots:[
  ['apple','pomme','🍎'],['banana','banane','🍌'],['bread','pain','🍞'],['cheese','fromage','🧀'],['egg','œuf','🥚'],
  ['milk','lait','🥛'],['water','eau','💧'],['juice','jus','🧃'],['cake','gâteau','🍰'],['chocolate','chocolat','🍫']],
  phrases:[['I like apples','j’aime les pommes','🍎'],['some bread please','du pain, s’il te plaît','🍞'],['I like cheese','j’aime le fromage','🧀'],
   ['I am hungry','j’ai faim','🤤'],['I like chocolate','j’aime le chocolat','🍫'],['can I have some water','je peux avoir de l’eau ?','💧'],['I want an apple','je veux une pomme','🍎'],['the cake is good','le gâteau est bon','🍰']]},
 { id:'corps', nom:'Planète du Corps', icone:'🖐️', couleur:'#ff9f7a', mots:[
  ['hand','main','✋'],['foot','pied','🦶'],['nose','nez','👃'],['mouth','bouche','👄'],['ear','oreille','👂'],
  ['eye','œil','👁️'],['arm','bras','💪'],['leg','jambe','🦵'],['tooth','dent','🦷'],['face','visage','🙂']],
  phrases:[['a big nose','un gros nez','👃'],['my two hands','mes deux mains','🙌'],['my little foot','mon petit pied','🦶'],
   ['this is my nose','voici mon nez','👃'],['open your mouth','ouvre la bouche','👄'],['give me your hand','donne-moi la main','✋'],['I have two eyes','j’ai deux yeux','👀'],['my foot hurts','j’ai mal au pied','🦶']]},
 { id:'maison', nom:'Planète Maison', icone:'🏠', couleur:'#5c8df6', mots:[
  ['mother','mère','👩'],['father','père','👨'],['sister','sœur','👧'],['brother','frère','👦'],['baby','bébé','👶'],
  ['house','maison','🏠'],['door','porte','🚪'],['bed','lit','🛏️'],['chair','chaise','🪑'],['key','clé','🔑']],
  phrases:[['my big sister','ma grande sœur','👧'],['I love my father','j’aime mon père','👨'],['open the door','ouvre la porte','🚪'],
   ['this is my mother','voici ma mère','👩'],['I have a brother','j’ai un frère','👦'],['open the door please','ouvre la porte, s’il te plaît','🚪'],['welcome to my house','bienvenue chez moi','🏠'],['where is the key','où est la clé ?','🔑']]},
 { id:'dehors', nom:'Planète Dehors', icone:'🌳', couleur:'#4caf6a', mots:[
  ['sun','soleil','☀️'],['moon','lune','🌙'],['rain','pluie','🌧️'],['snow','neige','❄️'],['tree','arbre','🌳'],
  ['flower','fleur','🌼'],['car','voiture','🚗'],['bus','bus','🚌'],['bike','vélo','🚲'],['train','train','🚆']],
  phrases:[['I like the sun','j’aime le soleil','☀️'],['a big tree','un grand arbre','🌳'],['a blue car','une voiture bleue','🚙'],
   ['look at the moon','regarde la lune','🌙'],['I like the snow','j’aime la neige','❄️'],['the car is fast','la voiture est rapide','🚗'],['I have a red bike','j’ai un vélo rouge','🚲'],['it is a big tree','c’est un grand arbre','🌳']]},
 { id:'ecole', nom:'Planète École', icone:'🎒', couleur:'#c98a3d', mots:[
  ['school','école','🏫'],['teacher','professeur','👩‍🏫'],['book','livre','📕'],['pen','stylo','🖊️'],['bag','sac','🎒'],
  ['hat','chapeau','🎩'],['shoes','chaussures','👟'],['shirt','chemise','👔'],['ball','ballon','⚽'],['clock','horloge','⏰']],
  phrases:[['my red bag','mon sac rouge','🎒'],['I like school','j’aime l’école','🏫'],['a good book','un bon livre','📕'],
   ['what is your name','comment tu t’appelles ?','❓'],['I go to school','je vais à l’école','🏫'],['this is my book','c’est mon livre','📕'],['let us play','jouons !','⚽'],['I speak English','je parle anglais','💬']]}
];
// Dialogues : Zibo pose la question, l'enfant répond à voix haute. Trois par planète, du plus simple au plus riche.
// q = question, bonne = numéro de la seule réponse juste (absent : toutes conviennent), dernier texte = réaction de Zibo.
const OUI = ['Yes, I do','oui','Great!'], NON = ['No, I don\'t','non','Oh, okay!'], SI = ['Yes, it is','oui','Yes! Well done!'], PAS = ['No, it is not','non','Oh, okay!'];
const D = {
 bonjour:[
  { q:'Are you my friend?', fr:'Es-tu mon ami ?', img:'🤝', reps:[['Yes, I am','oui','I am happy!'],['No, I am not','non','Oh! I am sad.']] },
  { q:'Do you want a cake?', fr:'Veux-tu un gâteau ?', img:'🍰', reps:[['Yes please','oui, s’il te plaît','Here you are!'],['No thank you','non merci','Okay! I eat it!']] },
  { q:'How are you?', fr:'Comment vas-tu ?', img:'💬', reps:[['I am happy','je suis content','Me too!'],['I am sad','je suis triste','Oh no! I am here, my friend.']] }],
 animaux:[
  { q:'Is it a cat?', fr:'Est-ce un chat ?', img:'🐱', reps:[SI, PAS], bonne:0 },
  { q:'Do you like dogs?', fr:'Aimes-tu les chiens ?', img:'🐶', reps:[OUI, NON] },
  { q:'What is it?', fr:'Qu’est-ce que c’est ?', img:'🐴', reps:[['It is a horse','c’est un cheval','Yes! A horse!'],['It is a cow','c’est une vache','']], bonne:0 }],
 actions:[
  { q:'Can you jump?', fr:'Sais-tu sauter ?', img:'🦘', reps:[['Yes, I can','oui','Jump with me!'],['No, I cannot','non','Look at me!']] },
  { q:'Do you like to sing?', fr:'Aimes-tu chanter ?', img:'🎤', reps:[OUI, NON] },
  { q:'What can you do?', fr:'Que sais-tu faire ?', img:'🤸', reps:[['I can swim','je sais nager','Me too!'],['I can dance','je sais danser','Let us dance!'],['I can run','je sais courir','You are fast!']] }],
 couleurs:[
  { q:'Is it red?', fr:'Est-ce rouge ?', img:'🔴', reps:[SI, PAS], bonne:0 },
  { q:'What color is it?', fr:'De quelle couleur est-ce ?', img:'🔵', reps:[['It is blue','c’est bleu','Yes! It is blue!'],['It is green','c’est vert','']], bonne:0 },
  { q:'What color do you like?', fr:'Quelle couleur aimes-tu ?', img:'🌈', reps:[['I like blue','j’aime le bleu','Me too!'],['I like red','j’aime le rouge','Red is great!'],['I like purple','j’aime le violet','Purple is great!']] }],
 nombres:[
  { q:'How many cats?', fr:'Combien de chats ?', img:'🐱🐱', reps:[['Two cats','deux chats','Yes! Two cats!'],['One cat','un chat','']], bonne:0 },
  { q:'How many apples?', fr:'Combien de pommes ?', img:'🍎🍎🍎', reps:[['Three apples','trois pommes','Yes! Three apples!'],['Five apples','cinq pommes','']], bonne:0 },
  { q:'How old are you?', fr:'Quel âge as-tu ?', img:'🎂', reps:[['I am eight','8 ans','Great!'],['I am nine','9 ans','Great!'],['I am ten','10 ans','Great!'],['I am eleven','11 ans','Great!'],['I am twelve','12 ans','Great!'],['I am thirteen','13 ans','Great!']] }],
 miam:[
  { q:'Do you like apples?', fr:'Aimes-tu les pommes ?', img:'🍎', reps:[OUI, NON] },
  { q:'Are you hungry?', fr:'As-tu faim ?', img:'😋', reps:[['Yes, I am','oui','Let us eat!'],['No, I am not','non','Okay!']] },
  { q:'What do you want?', fr:'Que veux-tu ?', img:'🍽️', reps:[['I want some water','je veux de l’eau','Here you are!'],['I want a cake','je veux un gâteau','Me too!'],['I want some bread','je veux du pain','Here you are!']] }],
 corps:[
  { q:'Is it a nose?', fr:'Est-ce un nez ?', img:'👃', reps:[SI, PAS], bonne:0 },
  { q:'What is it?', fr:'Qu’est-ce que c’est ?', img:'👄', reps:[['It is a mouth','c’est une bouche','Yes! A mouth!'],['It is a foot','c’est un pied','']], bonne:0 },
  { q:'How many eyes do you have?', fr:'Combien d’yeux as-tu ?', img:'👀', reps:[['I have two eyes','j’ai deux yeux','Me too!'],['I have ten eyes','j’ai dix yeux','']], bonne:0 }],
 maison:[
  { q:'Do you have a sister?', fr:'As-tu une sœur ?', img:'👧', reps:[OUI, NON] },
  { q:'Do you have a brother?', fr:'As-tu un frère ?', img:'👦', reps:[OUI, NON] },
  { q:'Where is the baby?', fr:'Où est le bébé ?', img:'👶🛏️', reps:[['In the bed','dans le lit','Yes! Good night, baby!'],['In the car','dans la voiture','']], bonne:0 }],
 dehors:[
  { q:'Is it the sun?', fr:'Est-ce le soleil ?', img:'☀️', reps:[SI, PAS], bonne:0 },
  { q:'Do you like the snow?', fr:'Aimes-tu la neige ?', img:'❄️', reps:[OUI, NON] },
  { q:'How do you go to school?', fr:'Comment vas-tu à l’école ?', img:'🏫', reps:[['I take the bus','je prends le bus','Great!'],['I go by car','j’y vais en voiture','Great!'],['I walk to school','j’y vais à pied','You are strong!']] }],
 ecole:[
  { q:'Is it a book?', fr:'Est-ce un livre ?', img:'📕', reps:[SI, PAS], bonne:0 },
  { q:'Do you like school?', fr:'Aimes-tu l’école ?', img:'🏫', reps:[OUI, NON] },
  { q:'What is in your bag?', fr:'Qu’y a-t-il dans ton sac ?', img:'🎒', reps:[['I have a book','j’ai un livre','Read with me!'],['I have a ball','j’ai un ballon','Let us play!'],['I have a pen','j’ai un stylo','Great!']] }]
};
export const DIALOGUES = PLANETES.flatMap((p, n) => D[p.id].map((d, k) => ({ ...d, id:'d:' + p.id + k, k, p:n, reps:d.reps.map(([en, fr, suite]) => ({ en, fr, suite })) })));
export const ITEMS = PLANETES.flatMap((p, n) => [
  ...p.mots.map(([en, fr, img]) => ({ id:en, en, fr, img, type:'mot', p:n })),
  ...p.phrases.map(([en, fr, img]) => ({ id:en, en, fr, img, type:'phrase', p:n }))]);

// Mots du jeu contenus dans chaque phrase : elle n'est proposée que s'ils ont déjà été vus.
{ const mots = new Set(ITEMS.filter(i => i.type === 'mot').map(i => i.en));
  for (const i of ITEMS) if (i.type === 'phrase') { const t = i.en.split(' '); i.nb = t.length; i.besoin = t.map(m => mots.has(m) ? m : mots.has(m.replace(/s$/, '')) ? m.replace(/s$/, '') : null).filter(Boolean); } }
