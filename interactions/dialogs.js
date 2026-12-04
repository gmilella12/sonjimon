export const DIALOGS = {
    bar: {
        text: "Prendi una Peroni?",
        choices: [
            { label: "Si, da portare", action: "give", item: "peroni", reply: "(Birra -> zaino)." },
            { label: "Si, bevo ora", action: "use", reply: "Alla saluuut!", item: "peroni"},
            { label: "No, grazie", action: null, reply: "E c si vnut a fa?" }
        ],
    },
    focacciaro: {
        text: "Cosa le serve?",
        choices: [
            { label: "Focaccia.", action: "give", item: "focaccia", reply: "Ecco, a lei! (Focaccia -> zaino)." },
            { label: "Pane senza glutine.", action: "give", item: "gfBread", reply: "Ecco, a lei (Pane -> zaino)." },
            { label: "Niente, grazie.", action: null, reply: "E c si vnut a fa?" }
        ],
    },
    luke: {
        text: "Amo, andiamo alla falegnameria?",
        choices: [
            { label: "Sii, sono gasata!", action: "changeLocation", reply: "Top!", newLocation: "falegnameria" },
            { label: "No amo... non mi va.", action: null, reply: "Lame..." }
        ],
    },
    lukeFal: {
        text: "Torniamo a casa?",
        choices: [
            { label: "Si amo, sono stanca.", action: "goHome" },
            { label: "No, rimaniamo un po'.", action: null, reply: "Quando vuoi, dimmelo." }
        ],
    },
    robertoFal: {
        text: "Vuoi fumare Sonia cara?",
        choices: [
            { label: "Dai, fammelo fare un tiro.", action: "use", item: "joint" },
            { label: "No Roberto, grazie mille!", action: null, reply: "Tranquilla, quando vuoi dimmelo." }
        ],
    },
    building: {
        text: "Very cool building. Carlo Ratti wouldn't be able to do something like this...",
    },
    wallFalPaints: {
        text: "Questi sono i quadri di Giuseppe Scarangelli!",
    },
    sea: {
        text: "Ahh, lovely smell of seaweed.",
    },
    bed: {
        text: "Mi faccio un riposino?",
        choices: [
            { label: "Si", action: "sleep" },
            { label: "Nahh...", action: null, reply: "Forse posso coccolare Mina...o suonare?" }
        ],
    },
    mina: {
        text: "Ma sei un gattino pelosone?!?",
        choices: [
            { label: "Coccola.", action: "stats", stats: {happiness: 20}, reply: "Purrrr..."},
            { label: "Mina si arrabbia.", action: "stats", stats: {energy: -10, happiness: -10}, reply: "Ahia! Graffio!"},
        ]
    },
    desk: {
        text: "Potrei suonare! Cosa suono?",
        choices: [
            { label: "Jazz", action: "music", genre: "jazz", reply: "Smooth..." },
            { label: "Pop", action: "music", genre: "pop", reply: "Si balla!" },
            { label: "Bass", action: "music", genre: "bass", reply: "MO E DO!!" },
            // { label: "Classica", action: "music", genre: "classica", reply: "Brividi." },
            { label: "Ambient", action: "music", genre: "ambient", reply: "Brividi." },
            { label: "Basta musica", action: "stopMusic", reply: null },
            { label: "Niente", action: null, reply: "Forse coccolo Mina..." },
        ],
    },
    cinema: {
        text: "Potrei guardarmi un film...",
        choices: [
            { label: "Si, cosa c'e' al cinema?", action: "selectShow", venue: "cinema" },
            { label: "No.", action: null, reply: "Mi faccio un giro." },
        ]
    },
    theater: { 
        text: "Mi va di andare a teatro?",
        choices: [
            { label: "Si, cosa c'e' in programma?", action: "selectShow", venue: "theater" },
            { label: "No.", action: null, reply: "Mi faccio un giro." },
        ]
    },
    peppeLerario: {
        text: "Ciao Sonia, ho trovato questa vecchia macchina fotografica che non uso piu'. Te la regalo se vuoi.",
        choices: [
            { label: "Wow, che bel regalo!", action: "give", item: "camera", reply: "Ecco a te! Non ho controllato le foto... spero non siano strambe (Camera -> zaino)!" },
            { label: "No peppe, non posso accettare!", action: null, reply: "Ok, quando vuoi ripassa da qui." }
        ],
        ifHas: "camera",
        ifHasText: "Allora, com'erano le foto? Spero niente di troppo strano!",
    },
    tonyL: {
        text: "Amo, vuoi fumare uno grosso?",
        choices: [
            { label: "Dai, fammelo fare un tiro", action: "use", item: "joint", reply: "Eccolo lo sbombolones." },
            { label: "No amo, sto gia' squagliata di mio", action: null, reply: "Tranqui, quando vuoi sta fatto." }
        ],
    },
    bobby: {
        text: "Amo, ho una cassetta di 22° Halo in piu'. La vuoi?",
        choices: [
            { label: "Moh si!", action: "give", item: "cassette", reply: "Awand." },
            { label: "No amo, grazie.", action: null, reply: "Tranqui, se la vuoi dimmelo." }
        ],
        ifHas: "cassette",
        ifHasText: "Oh, pero' compra l'album su Bandcamp pure...",
    },
    camilla: {
        text: "Bau! Bau!",
        choices: [
            { label: "Lancio la palla.", action: "throwBall" },
            { label: "Coccola.", action: "stats", stats: {energy: 10, happiness: 20}, reply: "Bauuu! Bauuuu!" },
            { label: "Non faccio niente.", action: null }
        ],
    },
    aleuva: {
        text: "Amo, vuoi giocare con Camilla? Le puoi lanciare la palla.",
        choices: [
            { label: "Ok, ci provo.", action: null, reply: "Interagisci con lei." },
            { label: "No amo, non mi va.", action: null, reply: "Ok, perche' non fai un salto al cinema?" }
        ],
        ifBallThrownText: "Amo ma l'hai lanciata in culonia...chissa' quando torna ora!",
    },
    gym: {
        text: "Mi alleno?",
        choices: [
            { label: "Sala pesi.", action: "stats", stats: {energy: -10, satiety: -10, happiness: 15}, reply: "Minchia, che fatica!" },
            { label: "Yoga.", action: "stats", stats: {energy: -5, happiness: 10}, reply: "Mi sento rigenerata." }
        ],
    }, 
    fisherman: {
        text: "Pesce frescooo, allievi fresci, polpo frescooo! Meenn wagnu, meeen.",
        choices: [
            { label: "Polpo.", action: "stats", stats: {energy: 10, satiety: 10}, reply: "Awaand!"},
            { label: "Allievi.", action: "stats", stats: {energy: 10, satiety: 10}, reply: "Questi con una birra bella fresca..."},
            { label: "Niente.", action: null, reply: "E c va acchiann?!"},
        ],
    },
    chiri: {
        text: "Signorina, c cos ue?",
        choices: [
            { label: "Peroni.", action: "use", reply: "Awaand!", item: "peroni"},
            { label: "Coca-cola.", action: "use", reply: "E la birr, nud?!", item: "cola"},
            { label: "Niente.", action: null, reply: "E la birr, nud?!"},
        ],
    },
    rastaman: { text: "Raaastafaraaai!" },
    marcoA: {
        text: "Amo, ho comprato un nuovo gioco clamoroso e la protagonista sei tu. Ci vuoi giocare?",
        choices: [
            { label: "Moh! Vediamo", action: "playGame", stats: {energy: -5, happiness: 10} },
            { label: "No, grazie amo. Alla prossima magari.", action: null, reply: "Okok, no problem." }
        ],
        music: "marcoA"
    },
    lucaB: {
        text: "Eh noo... non riesco ad esprimermi, perche' ieri ho fumato una canna dopo 7 MESI, e il mio fisico non risponde ormai da 24h. Sono morto...collassato qua sul divano. Non riesco a pensare, a ragionare... Non riesco a fare niente.",
        choices: [
            { label: "Ok amo, riposati.", action: null }
        ],
        music: "lucaB"
    },
    ianus: {
        text: "Oggi solo belle vibes, okk okkk!",
        choices: [
            { label: "Birra.", action: "use", reply: "Dai, dai goood mood!", item: "peroni"},
            { label: "Gin-tonic.", action: "use", reply: "All you need is a gin tonic!", item: "peroni"},
            { label: "Wine.", action: "use", reply: "Ahh wine expert, ;)", item: "peroni"},
            { label: "Coca-cola.", action: "use", reply: "Per darti un po' di carica.", item: "cola"},
            { label: "Niente.", action: null, reply: "Ripassa quando vuoi delle gooood vibez."},
        ],
        music: "house"
    },
    okey: {
        text: "Ti va uno smash?",
        choices: [
            { label: "Smash Burger.", action: "use", reply: "Ottima scelta!", item: "burger"},
            { label: "Smash Burger (Takeaway).", action: "give", reply: "(Smash Burger -> Zaino)!", item: "burger"},
            { label: "Doublesmash Burger.", action: "use", reply: "Ottima scelta!!", item: "burger"},
            { label: "XXL Smash Burger.", action: "use", reply: "Ottima scelta!!!", item: "burger"},
            { label: "Doublesmashed Smash Burger.", action: "use", reply: "Ottima scelta!!!!", item: "burger"},
            { label: "Doublesburger Burgersmash.", action: "use", reply: "Ottima scelta!!!!", item: "burger"},
            { label: "Smashsmashasamshs Burger.", action: "use", reply: "Ottima scelta!!!!!", item: "burger"},
            { label: "Triplosmashed smashato Burger.", action: "use", reply: "Ottima scelta!!!!!!", item: "burger"},
            { label: "Sbombasmashed Sbombaburger.", action: "use", reply: "Ottima scelta!!!!!!!", item: "burger"},
            { label: "Niente.", action: null, reply: "Okey, okey, okey."},
        ],
        music: "house"
    },
    cristiano: {text: "Amo e che cosa e' la valle d'Itria? ..... Los Angeles.",},
    thrift: {
        text: "Ciao, ti vuoi provare un nuovo abbinamento o vestito?",
        choices: [
            { label: "Gonna e maglietta bianca.", action: "changeOutfit", outfit: 0, reply: "Stai da dio!"},
            { label: "Jeans e felpa nera.", action: "changeOutfit", outfit: 1, reply: "Molto comodo, no?"},
            { label: "Niente.", action: null, reply: "Ripassa quando vuoi."},
        ],
    },
    valonia: {
        text: "Valonia: Hai lasciato il tuo telefono da me! Ti stavo cercando da ore! Mocca a te!",
        choices: [
            { label: "Oh mio dio! Scusamii!", action: "give", item: "phone", reply: "Come devo fare con te?! (Telefono -> Zaino)" },
        ],
        ifHas: "phone",
        ifHasText: "Ma lo sai usare almeno...?",
    },
    svitol: {
        text: "Mimmo: Stogh nu muess incriccatt...g vol nu muess d svitol. Ue nu picc?",
        choices: [
            { label: "Si, dai fammi provare.", action: "use", item: "cocaine", reply: "Awand, pppisc." },
            { label: "Non faccio uso di quella robaccia.", action: null, reply: "Vabbe, pero statt tranquill la zi." }
        ],
    },
    devilangel: { text: "Minchia, il Devil Angel... Non ci penso proprio ad entrare..." },
};