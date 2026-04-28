export const HERBS_DATA = [ 
  { 
    id: '1', 
    name: 'Ginger', 
    localName: 'Akakadro', 
    safety: 'safe', 
    image: require('../assets/images/ginger.png'), 
    description: 'Safe for nausea relief during pregnancy when used in moderation.', 
    // --- NEW DETAILED DATA --- 
    about: 'Ginger is a flowering plant whose rhizome, ginger root, is widely used as a spice and a folk medicine.', 
    uses: [ 
        'Relieves morning sickness and nausea.', 
        'Aids digestion and reduces bloating.', 
        'Boosts the immune system.' 
    ], 
    audio: {
    English:  null,
    Twi: null,
    Ga: require('../assets/audio/ginger_ga.mp3'), // Set to null if you don't have it yet
    Ewe: null 
  },
    preparation: 'Boil fresh ginger slices in water for 5-10 minutes. Add honey if desired.', 
    safetyNote: 'Safe in normal food amounts. Do not take high-dose supplements without asking a doctor.', 
    myth: { 
        claim: 'Ginger causes miscarriage because it is "hot".', 
        fact: 'There is no scientific evidence for this. It is safe for stomach relief.' 
    }
  }, 
  { 
    id: '2', 
    name: 'Red Raspberry Leaf', 
    localName: 'Rubus idaeus', 
    safety: 'caution', 
    image: require('../assets/images/raspberry.jpeg'), 
    description: 'May strengthen uterine muscles, use only in third trimester with supervision.', 
    about: 'Red Raspberry Leaf is rich in vitamins and minerals. It works gently to tone and strengthen the muscles of the womb (uterus).', 
    uses: [ 
        'Strengthening the Womb for labor.', 
        'May shorten the second stage of labor.', 
        'Helps uterus return to size after birth.' 
    ], 
    preparation: 'Steep 1 teaspoon of dried leaves in hot water for 10 minutes. Drink 1 cup daily.', 
    safetyNote: 'Do NOT drink before 32 weeks (8th month). It can stimulate mild contractions.', 
    myth: { 
        claim: 'Drinking this tea will force the baby to come out immediately.', 
        fact: 'It does not induce labor like medicine. It only conditions the muscles slowly.' 
    }, 
    audio: {
      English: null,
      Twi: null,
      Ga: null,
      Ewe: null,
    },
  },
  { 
    id: '3', 
    name: 'Blue Cohosh', 
    localName: 'Abebe Leaf', 
    safety: 'avoid', 
    image: require('../assets/images/bluecohosh.jpeg'), 
    description: 'DANGEROUS. Can cause uterine rupture and fetal distress. Avoid completely.', 
    about: 'A flowering plant traditionally used to induce labor, but modern science has proven it to be toxic to the fetus.', 
    uses: [ 
        'Historically used to induce labor (NOT RECOMMENDED).', 
        'Used for menstrual cramps (NOT IN PREGNANCY).' 
    ], 
    preparation: 'Do not prepare. Avoid any mixture containing this.', 
    safetyNote: 'HIGH RISK. Can cause severe heart problems for the baby and uterine rupture for the mother.', 
    myth: { 
        claim: 'It is a natural and fast way to have a baby.', 
        fact: 'It causes violent, uncontrollable contractions that can suffocate the baby.' 
    }, 
    audio: {
      English: null,
      Twi: null,
      Ga: null,
      Ewe: null,
    },
  },
  {
    id: '4',
    name: 'Peppermint Leaf',
    localName: 'Peppermint',
    safety: 'safe',
    image: require('../assets/images/peppermint.jpeg'), 
    description: 'Great for relieving nausea and calming an upset stomach.',
    about: 'Peppermint contains menthol which helps relax the smooth muscles of the stomach, reducing the urge to vomit.',
    uses: [
        'Relieves nausea and vomiting.',
        'Soothes indigestion and bloating.',
        'Freshens breath.'
    ],
    preparation: 'Steep fresh or dried leaves in hot water for 5-7 minutes.',
    safetyNote: 'Safe in normal amounts. Avoid very large doses if you have severe acid reflux.',
    myth: {
        claim: 'Peppermint stops breast milk production completely.',
        fact: 'Large amounts might reduce supply, but a cup of tea for nausea is generally safe.'
    },
    audio: {
      English: null,
      Twi: null,
      Ga: null,
      Ewe: null,
    },
  },
  {
    id: '5',
    name: 'Chamomile',
    localName: 'Chamomile Tea',
    safety: 'safe',
    image: require('../assets/images/chamomile.jpeg'), 
    description: 'A gentle flower used for relaxation and sleep.',
    about: 'Chamomile contains Apigenin which binds to receptors in the brain to promote calmness and reduce inflammation.',
    uses: [
        'Relieves anxiety and stress.',
        'Helps with mild insomnia.',
        'Soothes digestion.'
    ],
    preparation: 'Steep dried flowers in hot water for 5-10 minutes. Drink before bed.',
    safetyNote: 'Safe for most. Avoid if you have allergies to ragweed or daisies.',
    myth: {
        claim: 'Herbal teas are just flavored water and do nothing.',
        fact: 'Chamomile has proven chemical compounds that actively reduce anxiety.'
    },
    audio: {
      English: null,
      Twi: null,
      Ga: null,
      Ewe: null,
    },
  },
  {
    id: '6',
    name: 'Oat Straw',
    localName: 'Avena Sativa',
    safety: 'safe',
    image: require('../assets/images/oatstraw.jpeg'), 
    description: 'A nutritive herb rich in minerals for stress relief.',
    about: 'Oat straw is the green stem of the oat plant. It is rich in calcium and B-vitamins, acting as a mild nervine to support the nervous system.',
    uses: [
        'Relieves stress and nervous exhaustion.',
        'Provides nutritional support (Calcium/Magnesium).',
        'Stabilizes mood.'
    ],
    preparation: 'Often taken as a tea or infusion. Steep for 15-20 minutes.',
    safetyNote: 'Very safe. Contains gluten, so avoid if you have Celiac disease.',
    myth: {
        claim: 'It is just grass for animals.',
        fact: 'It is a powerhouse of minerals essential for a healthy pregnancy.'
    },
    audio: {
      English: null,
      Twi: null,
      Ga: null,
      Ewe: null,
    },
  },
  {
    id: '7',
    name: 'Lemon Balm',
    localName: 'Melissa',
    safety: 'safe',
    image: require('../assets/images/lemonbalm.jpeg'), 
    description: 'A lemon-scented herb used to improve mood and sleep.',
    about: 'Lemon balm enhances GABA transmission in the brain, which creates a natural calming effect without sedation.',
    uses: [
        'Promotes calmness and reduces stress.',
        'Improves sleep quality.',
        'Uplifts mood.'
    ],
    preparation: 'Brew fresh or dried leaves as a hot tea.',
    safetyNote: 'Generally safe. Check with doctor if taking thyroid medication.',
    myth: {
        claim: 'It makes you too sleepy to function.',
        fact: 'It is a mild relaxant, not a strong sedative. It calms without knocking you out.'
    },
    audio: {
      English: null,
      Twi: null,
      Ga: null,
      Ewe: null,
    },
  },
  {
    id: '8',
    name: 'Fenugreek',
    localName: 'Fenugreek Seed',
    safety: 'caution', // Marked caution due to early pregnancy risk
    image: require('../assets/images/fenugreekseed.jpeg'), 
    description: 'Used primarily for milk production. AVOID in early pregnancy.',
    about: 'Fenugreek stimulates the mammary glands to increase milk supply (galactagogue). However, it can also stimulate the uterus.',
    uses: [
        'Increases breast milk production after delivery.',
        'Aids digestion.'
    ],
    preparation: 'Seeds can be boiled into tea or used in cooking.',
    safetyNote: 'CAUTION: Do not use in early pregnancy as it can cause uterine contractions. Use only late term or postpartum.',
    myth: {
        claim: 'It is safe to take anytime during pregnancy.',
        fact: 'No. It is a uterine stimulant and should be avoided until full term or after birth.'
    },
    audio: {
      English: null,
      Twi: null,
      Ga: null,
      Ewe: null,
    },
  },
  {
    id: '9',
    name: 'Nettle Leaf',
    localName: 'Stinging Nettle',
    safety: 'safe',
    image: require('../assets/images/nettleleaf.jpeg'), 
    description: 'A nutritional superfood for iron and anemia prevention.',
    about: 'High in iron, folate, vitamin K, and chlorophyll. It is often used as a pregnancy tonic to build healthy blood.',
    uses: [
        'Prevents anemia (low iron).',
        'Supports kidney function.',
        'Reduces leg cramps.'
    ],
    preparation: 'Dried leaves brewed as a strong infusion (tea).',
    safetyNote: 'Ensure leaves are dried or cooked to remove the "sting". Safe for pregnancy.',
    myth: {
        claim: 'It will sting your insides.',
        fact: 'Drying or cooking the leaves neutralizes the sting completely, leaving only nutrients.'
    },
    audio: {
      English: null,
      Twi: null,
      Ga: null,
      Ewe: null,
    },
  },
  {
    id: '10',
    name: 'Slippery Elm Bark',
    localName: 'Slippery Elm',
    safety: 'safe',
    image: require('../assets/images/slipperyelmbark.jpeg'), 
    description: 'Soothes heartburn and acid reflux naturally.',
    about: 'When mixed with water, the inner bark becomes a gel (mucilage) that coats and soothes the throat and stomach lining.',
    uses: [
        'Relieves Acid Reflux and Heartburn.',
        'Soothes sore throats.',
        'Helps with constipation.'
    ],
    preparation: 'Mix powder with water to form a gruel or take as a lozenge.',
    safetyNote: 'Safe. Take 2 hours apart from other meds as it may slow their absorption.',
    myth: {
        claim: 'It causes miscarriage.',
        fact: 'There is no evidence of this. It works locally in the gut to soothe burning.'
    },
    audio: {
      English: null,
      Twi: null,
      Ga: null,
      Ewe: null,
    },
  },
  {
    id: '11',
    name: 'Psyllium Husk',
    localName: 'Fiber',
    safety: 'safe',
    image: require('../assets/images/psyllium.jpeg'), 
    description: 'A natural fiber source to relieve constipation.',
    about: 'Psyllium is a bulk-forming laxative. It absorbs water in the gut to make bowel movements easier without harsh chemicals.',
    uses: [
        'Relieves Constipation.',
        'Maintains regularity.',
        'Supports heart health.'
    ],
    preparation: 'Mix powder into a full glass of water and drink immediately.',
    safetyNote: 'MUST drink with plenty of water to prevent blockage.',
    myth: {
        claim: 'Laxatives are dangerous in pregnancy.',
        fact: 'Chemical laxatives can be, but Psyllium is just natural fiber and is very safe.'
    },
    audio: {
      English: null,
      Twi: null,
      Ga: null,
      Ewe: null,
    },
  },
  {
    id: '12', 
    name: 'Pawpaw Leaf', 
    localName: 'Brofrere', 
    safety: 'avoid', 
    image: require('../assets/images/pawpawleaf.jpeg'), 
    description: 'Traditionally used for malaria, but can stimulate the womb. AVOID in pregnancy.',
    about: 'Pawpaw (Papaya) leaves are used in traditional medicine to boost blood platelets. However, they contain an enzyme called papain and latex.',
    uses: [
        'Treating Malaria and fever (General population).',
        'Boosting appetite.',
        'Digestion aid.'
    ],
      audio: {
    English:  null,
    Twi: require('../assets/audio/pawpaw_twi.mp3'),
    Ga: require('../assets/audio/pawpaw_ga.mp3'), // Set to null if you don't have it yet
    Ewe: require('../assets/audio/pawpaw_ewe.mp3'), 
  },
    preparation: 'Traditionally boiled as a tea.',
    // CRITICAL UPDATE BELOW:
    safetyNote: 'DANGER: Contains Latex. Papaya leaves and unripe fruit can trigger strong uterine contractions, leading to miscarriage or early labor.',
    myth: {
        claim: 'It is natural so it must be safe for the baby.',
        fact: 'Not all natural things are safe. The latex in the leaves acts like a drug that forces the womb to contract.'
    },
  }
];