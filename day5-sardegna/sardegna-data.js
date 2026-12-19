/* ============================================================
   GIORNO 5 – DATI DEL GIOCO (qui compili foto, ricordi, video)
   Round 'match': colleghi foto e nome (in entrambe le direzioni).
     t = nome, sub = nome in dialetto (facoltativo), photo = foto, mem = "Il nostro ricordo".
     Se una foto manca, al suo posto compare il nome del file da aggiungere.
   Round 'quiz': o = opzioni, la PRIMA è sempre quella giusta (il gioco
     le mescola da solo). Per vero/falso metti fix:true e a = indice giusto.
     Domanda con foto da scegliere: po:[{photo,lab},...], la PRIMA è la giusta.
   ============================================================ */
(() => {
  const TF = ['True', 'False'];
  // Le foto stanno in day5-sardegna/photos/ con questi nomi (es. murtas.jpg). Se usi .png o un'altra cartella cambia solo questa riga.
  const P = n => 'day5-sardegna/photos/' + n + '.jpg';
  window.SARDEGNA_DATA = {
    dev: true, // true = mostra riquadri tratteggiati dove mancano i ricordi/il video. METTI false QUANDO HAI FINITO.

    praise: [
      'Correct! Brain AND beauty, as always 💖',
      'Yes! Sardinia is proud of you, principessa.',
      'Bravissima! One kiss unlocked 💋',
      'Right! Honorary Sardinian citizenship incoming 🏝️',
      'Perfect. Is there anything you can\'t do, gorgeous?',
      'Correct! My heart just did a little ballo tondo.'
    ],
    roast: [
      'Wrong. Did the Mediterranean sun melt your brain, principessa?',
      'Even a goat from Barbagia would have got that one.',
      'Bold. Confident. Completely incorrect. Very you.',
      'Wrong! That answer was farther off than the 5-minutes lake.',
      'Ouch. Even a sleepy sheep is embarrassed for you.',
      'Error 404: Sardinian brain not found.',
      'Wrong! I am taking back one forehead kiss. (Kidding. Maybe.)',
      'Incredible. You studied Italian for THIS?'
    ],

    rounds: [
      { type: 'match', icon: '🏖️', title: 'Seven Beaches', intro: 'Match every photo with its beach.', items: [
        { t: 'Cala Pira', photo: P('cala-pira'), fact: 'Cala Pira is in Castiadas: a bay with pinkish sand and turquoise water, hugged by greenery.', mem: '' },
        { t: 'Murtas', photo: P('murtas'), fact: 'Murtas belongs to Villaputzu: dunes, wide sand and big skies.', mem: '' },
        { t: 'Spiaggia del Pastore', photo: P('spiaggia-del-pastore'), fact: 'Sardinia has always been a land of shepherds. This beach carries their name.', mem: '' },
        { t: 'Punta Molentis', photo: P('punta-molentis'), fact: 'Near Villasimius: granite rocks and crystal-clear water.', mem: '' },
        { t: 'Porto Tramatzu', photo: P('porto-tramatzu'), fact: 'Porto Tramatzu is the beach at Porto Corallo, in Villaputzu: practically home.', mem: '' },
        { t: 'Iki Beach', photo: P('iki-beach'), fact: 'Iki Beach sits on Monte Turno beach, in Castiadas. "Iki" is Japanese for "beauty, essence of charm".', mem: '' },
        { t: 'Cala sa Figu', photo: P('cala-sa-figu'), fact: 'A wild, crescent-shaped bay in Muravera, near Capo Ferrato. Its other name is the "Bay of the Amphorae": ancient amphorae were found under its water.', mem: '' }
      ]},
      { type: 'match', icon: '🍝', title: 'Five Bites', intro: 'Match every dish with its name.', items: [
        { t: 'Malloreddus', sub: '"molloreddusu"', photo: P('malloreddus'), fact: 'Tiny ridged shells, nicknamed "gnocchetti sardi", often served with sausage sauce.', mem: '' },
        { t: 'Ravioli', photo: P('ravioli'), fact: 'Soft ricotta, sometimes with lemon zest or saffron.', mem: '' },
        { t: 'Ravioli fritti', photo: P('ravioli-fritti'), fact: 'Crispy outside, creamy inside, finished with honey or sugar. Dangerous for a sweet tooth.', mem: '' },
        { t: 'Porceddu', sub: '"porceddusu"', photo: P('porceddu'), fact: 'Roasted slowly over embers with myrtle. Sardinian pride on a plate.', mem: '' },
        { t: 'Seadas', photo: P('seadas'), fact: 'A fried pastry filled with melted fresh cheese, topped with honey.', mem: '' }
      ]},
      { type: 'match', icon: '📍', title: 'Five Places', intro: 'Match every photo with its place.', items: [
        { t: 'Campu Homus', sub: '"campus homus"', photo: P('campu-homus'), fact: 'Campu Homus is on the SS125, our road.', mem: '' },
        { t: 'Villasimius', photo: P('villasimius'), fact: 'Home of the Capo Carbonara marine protected area, a paradise for swimmers.', mem: '' },
        { t: 'Cagliari', photo: P('cagliari'), fact: 'The capital of Sardinia, with the Poetto beach under the Devil\'s Saddle.', mem: '' },
        { t: 'Muravera', photo: P('muravera'), fact: 'Oranges, mandarins and lemons, on the plain of the Flumendosa.', mem: '' },
        { t: 'San Vito', photo: P('san-vito'), fact: 'San Vito belongs to the Sarrabus: our corner of Sardinia.', mem: '' }
      ]},
      { type: 'quiz', icon: '🗼', title: 'Villaputzu & Porto Corallo', intro: 'Five little secrets from my home.', items: [
        
        { t: 'River finale', q: 'True or false: the Flumendosa river ends in the sea near Olbia.', o: TF, a: 1, fix: 1, fact: 'False! It reaches the sea near Villaputzu and Porto Corallo.', mem: '' },
        { t: 'Spot the tower', q: 'Guess which photo shows the Torre di Porto Corallo (and which is the Torre dei Dieci Cavalli)!',
          po: [
            { photo: P('torre-porto-corallo') },
            { photo: P('torre-dieci-cavalli')}
          ],
          fact: 'The Porto Corallo tower is round, about 14 metres tall, a Spanish-era lookout over the Flumendosa delta. The other is the Torre dei Dieci Cavalli, in Muravera, named after the ten mounted guards ready to gallop and warn the villages.', mem: '' },
        { t: 'Who lives here?', q: 'Which very handsome guy lives in Villaputzu?', o: ['Your bejbisek 😎', 'A very serious goat', 'Nobody, it\'s a secret', 'Fletcher'], fact: 'Correct. Population: one boyfriend (important).', mem: '' }
      ]},
      { type: 'quiz', icon: '💃', title: 'Ballo Sardo', intro: 'Hold hands and follow the circle.',
        video: { src: 'day5-sardegna/ballo-sardo.mp4', poster: 'day5-sardegna/ballo-poster.jpg', mem: '' },
        items: [
        { t: 'Ballo tondo', q: 'The "ballo tondo", Sardinia\'s traditional dance, is danced…', o: ['In a circle, hands joined', 'Alone on a table', 'In two straight lines only', 'Underwater'], fact: 'Everyone joins hands and moves as one, which is exactly how we dance.', mem: '' }
      ]}
    ],

    final: {
      tiers: [ // min = percentuale di risposte giuste al primo colpo
        { min: 0.85, title: 'Honorary Sardinian 🏆', text: 'Citizenship granted, with a free seada.' },
        { min: 0.55, title: 'Almost a local 🌿', text: 'A few more summers here and you\'ll be fluent in goat.' },
        { min: 0, title: 'Tourist with a beautiful smile 📸', text: 'Zero knowledge, maximum charm. I accept.' }
      ],
      message: 'Every beach, every dish and every road in this game has a little of you in it. Thank you for making my island feel even more like home, moja kochana. 💖'
    }
  };
})();