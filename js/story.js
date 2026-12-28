// All the words, in short and simple English. Every name, place and event here is invented.
const STORY = {
  title: "Monte Mansion",
  intro: `<h3>Monte Mansion, 11:40 at night</h3>
    <p>In 1874, this house burned down one night. Six people died: Mr. Monte, his wife Adela, their daughter Elsie, Dr. Imrie, Kaveri the housekeeper and Anthony the cook.</p>
    <p>In the village below, the stories never died. Grandparents told them to their children, and now they have come to you.</p>
    <p><b>Your job:</b> find out if the stories are true. Take photos of 5 of the 6 ghosts as proof, then get out.</p>
    <p>Before midnight, put 5 cameras and 3 readers in the rooms. A camera takes a photo of any ghost in its room, by itself. A reader tells you if a ghost is in its room.</p>
    <p>No camera in that room? Find the ghost, go close, and use the camera you carry. The ghosts change rooms every game.</p>
    <p>For the Master, make a noise near a camera. Then hide! He comes to the noise, and the camera takes his photo.</p>
    <p><b>You have 5 lives.</b> With friends, you all share the same 5. Each time he catches someone, you lose one.</p>`,

  // The arrival in the mountains, before you go in.
  arrive: { high: 'High in the mountains, there is an old house.', gone: 'In 1874, it burned. Six people died. The village still tells their story.', you: 'Tonight, you go in to find the truth.', youCoop: 'Your friends laugh. So tonight, you all go in.' },

  // The opening: what is written under each part.
  opening: { house: 'Monte Mansion, 1874', man: 'Mr. Monte lived here with his family, a doctor, a housekeeper and a cook.', sick: 'His little Elsie got sick. Nobody could save her.', cane: 'He found a black magic book, and a black cane with it.', died: 'At midnight, there was a fire. Nobody got out.', now: 'Now the house is empty and broken.', but: 'But every night, at midnight...', home: '...he comes home.' },
  // Scene 3: the door is gone.
  vanish: { try: 'The door will not open.', voice: 'You can enter... but you cannot exit.', twelve: 'Midnight.' },
  // The Journal. Each piece opens when something happens in the game.
  journal: {
    start: { title: 'The stories', text: 'In 1874, this house burned. Six people died. The village still tells their story.' },
    gone: { title: 'No way out', text: 'The main door is gone. Only a golden keyhole is left.' },
    night: { title: 'Tap. Tap. Tap.', text: 'Someone is walking with a cane. The master of the house is awake.' },
    elsie: { title: 'Elsie', text: 'Elsie got sick. Her father brought Dr. Imrie to live in the house. Nothing worked. Elsie died.' },
    anthony: { title: 'Anthony, the cook', text: 'After Elsie died, Mr. Monte gave Anthony a strange order: forty bags of salt. What did he want to keep?' },
    adela: { title: 'Adela', text: 'Mr. Monte found a black magic book, and an old black cane with it. Adela begged him to stop.' },
    kaveri: { title: 'Kaveri, the housekeeper', text: 'Kaveri kept every key in the house. One night, Mr. Monte took them all from her.' },
    imrie: { title: 'Dr. Imrie', text: 'The doctor took the book and the golden key, and hid. He waited for the right moment to run.' },
    master: { title: 'Mr. Monte', text: 'The book said: the dead can come back, if the living give their breath.' },
    full: { title: 'Locked in', text: 'Mr. Monte locked every door. Nobody could leave. Not then. Not now.' }
  },

  // How to use the cameras and readers: what is written under each part.
  howto: { light: 'A gold light shows where you can put a camera or a reader.', camera: 'Go close and press the button. Your camera is on.', reader: 'Do the same with a reader.', rooms: 'You have 5 cameras and 3 readers. One in each room.', clock: 'Then try to go home by the main door. At midnight, he comes.', look: 'At night, open your cameras.', see: 'Now you can see where he is.', noise: 'Make a noise near a camera. Then hide!', photo: 'He comes to the noise. The camera takes his photo.', beep: 'A reader turns red when he is in that room. Yellow means another ghost is there.', hand: 'You also hold a reader. More lights mean a ghost is near. Go close and use your camera.', red: 'Red light? He may be very close. Stand still!' },

  clues: {
    reading: { name: 'Reader log', lead: 'The reader jumps each time his cane hits the floor.', html: `<h3>Reader log</h3><p>For hours, nothing.</p><p>Then a jump. Then another. Then another.</p><p>One jump for each tap of his cane.</p>` },
    master: { name: 'Photo of the Master', lead: 'He died in 1874. He is in your photo tonight.', html: `<h3>Photo of the Master</h3><p>A tall man in a long coat. His face is grey. His eyes are all white.</p><p>You can see the door through his body.</p>` },
    family: { name: 'Photo of the family', lead: 'His wife and daughter are ghosts too. They want to help you.', html: `<h3>Photo of the family</h3><p>She looks right at you. She is not angry. She is tired.</p><p>She wants to show you something.</p>` },
    ledger: { name: 'The house book', lead: 'Every night he counts all the people in his house. He counts you too.', html: S => `<h3>The house book</h3><p class="hand">I count everyone at midnight.</p><p class="hand">Family: me, Adela and Elsie.<br>Our doctor: Dr. Imrie.<br>Guests at my table: ${S.visitors > 2 ? '<b>(you cannot read this part)</b>' : `<b>${['none', 'one', 'two', 'three'][S.guests]}</b>`}.<br>New visitors: <b>${['none', 'one', 'two', 'three', 'four'][S.visitors]}</b>.</p><p>The ink on the last line is still wet.</p><p class="hand">Add up all the people. That number opens my strongbox.</p>` },
    household: { name: 'Old photo, 1874', lead: 'There are four people in the photo, and one empty place.', html: `<h3>Old photo, 1874</h3><p>Mr. Monte sits with his cane. Adela and Elsie stand behind him. Dr. Imrie stands at the side with his black bag.</p><p>There is an empty place at the end of the row. Who is it for?</p>` },
    letter: { name: "Elsie's letter", lead: 'Papa found something in Grandpa\'s old book.', html: `<h3>Elsie's letter</h3><p class="hand">Dr. Imrie gives me bitter medicine. Papa says I will not need it.</p><p class="hand">Papa reads Grandpa's old book every night. He says midnight will make me well again.</p><p class="hand">Mama cries when he says it.</p>` },
    bond: { name: 'A page from an old book', lead: 'At midnight, the dead can come back, if the living give their breath.', html: `<h3>A page from an old book</h3><p class="hand">At midnight, the dead can come back, if the living give their breath.</p><p>Someone has written below, in a shaking hand:</p><p class="hand">Please let her rest. Adela</p>` },
    doctor: { name: "Dr. Imrie's diary", lead: 'Mr. Monte locked every door. The doctor hid the key.', html: `<h3>Dr. Imrie's diary</h3><p class="hand">Elsie died this morning. I could not save her.</p><p class="hand">Now Mr. Monte keeps her in the chapel, in salt. He talks about a ritual. He has locked every door.</p><p class="hand">Tonight I took his golden key. I hid it under the altar. He must never find it.</p>` },
    invoice: { name: 'A bill for salt', lead: 'He bought forty bags of salt. Salt stops dead things from rotting.', html: `<h3>A bill for salt</h3><p class="hand">Forty bags of salt. Take them to the back door. 7 December 1874.</p><p>Dr. Imrie has written on it:</p><p class="hand">Forty bags? Salt keeps things from rotting. What does he want to keep?</p>` },
    register: { name: 'The chapel book', lead: 'Four people died in a fire at midnight. One of them was already dead.', html: `<h3>The chapel book</h3><p>It says four people died in a fire at midnight on <b>9 December 1874</b>: Mr. Monte, Adela, Elsie and Dr. Imrie.</p><p>But Elsie's name is here twice. She died one week before.</p><p class="hand">She will come back. I will not let her go.</p>` }
  },

  // Small pictures of the things you carry.
  items: {
    key: { name: 'The golden key', pic: '<g fill="none" stroke="#8a5f1c" stroke-width="8"><circle cx="18" cy="32" r="10"/><path d="M28 32h29M48 32v11M56 32v9"/></g><g fill="none" stroke="#ecc05c" stroke-width="5"><circle cx="18" cy="32" r="10"/><path d="M28 32h29M48 32v11M56 32v9"/></g>' },
    bangle: { name: "Kaveri's bangle", pic: '<ellipse cx="32" cy="34" rx="22" ry="19" fill="none" stroke="#8a5f1c" stroke-width="10"/><ellipse cx="32" cy="33" rx="22" ry="19" fill="none" stroke="#e0ae4c" stroke-width="7"/><ellipse cx="32" cy="31.500" rx="22" ry="19" fill="none" stroke="#ffe3a0" stroke-width="1.500"/><g fill="#b3262e" stroke="#8a5f1c"><circle cx="32" cy="52" r="4"/><circle cx="17" cy="47" r="3"/><circle cx="47" cy="47" r="3"/></g>' },
    whistle: { name: "Selvam's whistle", pic: '<path d="M6 25h32a15 15 0 1 1-14 20l-3-7H6z" fill="#b9874a" stroke="#5e3d1a" stroke-width="2.500" stroke-linejoin="round"/><path d="M22 25h9l-4 9h-5z" fill="#2b1a0b"/><circle cx="38" cy="40" r="6" fill="#7a5226" stroke="#5e3d1a" stroke-width="2"/><path d="M52 34q8-4 7-16" fill="none" stroke="#d8cba8" stroke-width="2.500" stroke-linecap="round"/><path d="M9 28.500h11" stroke="#e2b87c" stroke-width="2" stroke-linecap="round"/>' },
    book: { name: "Anthony's cook book", pic: '<path d="M12 10h36a4 4 0 0 1 4 4v40H16a5 5 0 0 1-5-5V11z" fill="#7d2b2b" stroke="#3f1212" stroke-width="2.500" stroke-linejoin="round"/><path d="M16 47h35v7H16a3.500 3.500 0 0 1 0-7z" fill="#e8dcba" stroke="#3f1212" stroke-width="1.500"/><path d="M18 11v35" stroke="#5a1b1b" stroke-width="2"/><path d="M26 32a7 7 0 1 1 4-12 7 7 0 0 1 11 5 5 5 0 0 1-2 7v6H27z" fill="#e8dcba"/><path d="M27 35h12" stroke="#7d2b2b" stroke-width="1.500"/>' }
  },

  // Where the main door was: the wall, before and after you have the key.
  keyhole: `<h3>A golden keyhole</h3><p>The main door is gone. There is only a wall, and one old golden keyhole.</p><p>You need the golden key. First take photos of 5 ghosts. Then ask Dr. Imrie for help.</p>`,
  gotKey: `<p><b>You got the golden key!</b> Go down to the great hall. Put it in the golden keyhole.</p>`,

  // Dr. Imrie: before the door is gone, and when you ask him for help.
  doctor: {
    name: 'Dr. Imrie',
    bound: `<h3>Dr. Imrie</h3><p>He holds his black bag. He looks at you, but he does not move.</p><p class="hand">I could not save her. I am so sorry.</p>`,
    ask: `<h3>Dr. Imrie can help</h3><p class="hand">The door is gone? Then he has locked you in, like he locked me.</p><p class="hand">I took his golden key and hid it under the altar in the chapel. I have opened the chapel and the study for you.</p><p class="hand">Go now. Be quick. Be quiet.</p>`
  },
  // Under the altar: the key is gone, and Mr. Monte has left a note. It says where the key is now.
  moved: `<h3>The key is gone</h3><p>There is nothing under the altar. Only a note, in Mr. Monte's hand:</p>`,
  notes: {
    box: `<p class="hand">Did you think I would not find it, Doctor? My key is with my money now. Only I know the number.</p>`,
    drawer: `<p class="hand">Did you think I would not find it, Doctor? My key sleeps under my dinner bells now.</p>`,
    dolls: `<p class="hand">Did you think I would not find it, Doctor? Elsie keeps my key now, in her little house.</p>`
  },
  servants: {},
  // Kaveri and Anthony, before they ask for your help.
  helpers: {
    kaveri: { bound: `<h3>Kaveri, the housekeeper</h3><p>She holds an empty key ring. She looks at you, but she does not seem to know you are there.</p>` },
    anthony: { bound: `<h3>Anthony, the cook</h3><p>He stirs an empty pot, again and again. When the cane taps, he stops and shakes.</p>` }
  },

  looks: {
    mirror: `<h3>The mirror</h3><p>The mirror shows the old, broken room.</p><p>It does not show you.</p>`,
    altar: `<h3>The altar</h3><p>There are four old candles, one for each person who died.</p><p>There is also one new candle. Is it for you?</p>`
  },

  endings: {
    broken: { title: 'You broke the cane', html: `<p>The cane is broken. The Master has lost his power.</p><p>Everyone is free. Kaveri has her bangle. Anthony has his book. Selvam blows his whistle very loudly. Adela and Elsie go last. Nobody looks back.</p><p>The house is empty now. You have proof of everything.</p>` },
    escaped: { title: 'You escaped', html: `<p>You turn the golden key. The door comes back, and you run down the mountain. You are safe.</p><p>You have the photos. Now everyone will know the stories were true.</p>` },
    counted: { title: 'He counted you', lives: team => `<p><b>No lives left.</b></p>`, html: `<p>The empty place in his old photo is not empty now. You are in it.</p>` }
  }
};
