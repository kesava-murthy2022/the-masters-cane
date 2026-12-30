// All the words, in short and simple English. Every name, place and event here is invented.
const STORY = {
  title: "Monte Mansion",
  intro: `<h3>Inside <b>Monte Mansion</b>, <b>11:40</b> at night</h3>
    <p>The village below still tells the stories of this house. Tonight, you go in with your cameras to find out if they are true.</p>
    <p><b>Your task</b></p>
    <ol class="task">
      <li><b>Before midnight:</b> Put your 5 cameras and 3 readers in the rooms, one in each room. Then try to go home by the main door.</li>
      <li><b>At midnight:</b> The house wakes up. Take photos of 5 of the 6 ghosts as proof.
        <ul><li>A camera takes a photo of any ghost in its room, by itself.</li><li>A reader shows when a ghost is in its room.</li><li>No camera in that room? Go close to the ghost and use the camera you carry.</li><li>For the Master: make a noise near a camera, then hide. He comes to the noise, and the camera takes his photo.</li></ul></li>
      <li><b>Then:</b> Find the golden key, and get out before sunrise.</li>
    </ol>
    <p><b>Stay safe</b></p>
    <ul class="task"><li>When a gold ring from his cane touches you, stand still.</li><li>If he can see you, hide.</li><li>You have 5 lives. With friends, you share them.</li></ul>`,

  // The arrival in the mountains, before you go in.
  arrive: { high: 'High in the mountains, there is an old house.', gone: 'In 1874, it burned. Six people died. The village still tells their story.', you: 'Tonight, you go in to find the truth.', youCoop: 'Your friends laugh. So tonight, you all go in.' },

  // The opening: what is written under each part.
  opening: { house: 'Monte Mansion, 1874', man: 'Mr. Monte lived here with his wife Adela, their daughter Elsie, a doctor, a housekeeper and a cook.', sick: 'His little Elsie got sick. Nobody could save her.', cane: 'Mr. Monte found a black magic book, and a black cane with it.', died: 'At midnight, there was a fire. Nobody got out.', now: 'Now the house is empty and broken.', but: 'But every night, at midnight...', home: '...he comes home.' },
  // Scene 10: the cane is broken.
  sunrise: { 0: 'The cane breaks. The tapping stops.', 1: 'One by one, they are free.', 2: 'The sun comes up.' },
  // Scene 3: the door is gone.
  vanish: { try: 'The door will not open.', voice: 'You can enter... but you cannot exit.', twelve: 'Midnight.' },
  // The Journal. Each piece opens when something happens in the game.
  journal: {
    start: { title: 'The stories', text: 'In 1874, this house burned. Six people died. The village still tells their story.' },
    gone: { title: 'No way out', text: 'The main door is gone. Only a golden keyhole is left.' },
    night: { title: 'Tap. Tap. Tap.', text: 'Someone is walking with a cane. The master of the house is awake.' },
    elsie: { title: 'Elsie', text: 'Elsie got sick. Her father brought Dr. Imrie to live in the house. Nothing worked. Elsie died.' },
    anthony: { title: 'Walter, the cook', text: 'After Elsie died, Mr. Monte gave Walter a strange order: forty bags of salt. What did he want to keep?' },
    adela: { title: 'Adela', text: 'Mr. Monte found a black magic book, and an old black cane with it. Adela begged him to stop.' },
    kaveri: { title: 'Martha, the housekeeper', text: 'Martha kept every key in the house. One night, Mr. Monte took them all from her.' },
    imrie: { title: 'Dr. Imrie', text: 'The doctor took the book and the golden key, and hid. He waited for the right moment to run.' },
    master: { title: 'Mr. Monte', text: 'The book said: the dead can come back, if the living give their breath.' },
    kaveriHelped: { title: 'Martha remembers', text: 'Mr. Monte took her keys, but she kept one spare key. It opens the pantry.' },
    anthonyHelped: { title: 'Walter speaks', text: 'The doctor hid the book in the pantry. The master never comes into the kitchen.' },
    imrieHelped: { title: 'The last page', text: 'The cane breaks only when the ones he trapped hold him.' },
    free: { title: 'The tapping stops', text: 'The ones he trapped held him, and the cane broke. The house is quiet at last.' },
    full: { title: 'Locked in', text: 'Mr. Monte locked every door. Nobody could leave. Not then. Not now.' }
  },

  // How to use the cameras and readers: what is written under each part.
  howto: { light: 'A gold light shows where you can put a camera or a reader.', camera: 'Go close and press the button. Your camera is on.', reader: 'Do the same with a reader.', rooms: 'You have 5 cameras and 3 readers. One in each room.', clock: 'Then try to go home by the main door. At midnight, he comes.', look: 'At night, open your cameras.', see: 'Now you can see where he is.', noise: 'Make a noise near a camera. Then hide!', photo: 'He comes to the noise. The camera takes his photo.', beep: 'A reader turns red when he is in that room. Yellow means another ghost is there.', hand: 'You also hold a reader. More lights mean a ghost is near. Go close and use your camera.', red: 'Red light? He may be very close. Hide!' },

  clues: {
    reading: { name: 'Reader log', lead: 'The reader jumps each time his cane hits the floor.', html: `<h3>Reader log</h3><p>For hours, nothing.</p><p>Then a jump. Then another. Then another.</p><p>One jump for each tap of his cane.</p>` },
    master: { name: 'Photo of the Master', lead: 'He died in 1874. He is in your photo tonight.', html: `<h3>Photo of the Master</h3><p>A tall man in a long coat. His face is grey. His eyes are all white.</p><p>You can see the door through his body.</p>` },
    family: { name: 'Photo of the family', lead: 'His wife and daughter are ghosts too. They want to help you.', html: `<h3>Photo of the family</h3><p>She looks right at you. She is not angry. She is tired.</p><p>She wants to show you something.</p>` },
    ledger: { name: 'The house book', lead: 'Every night he counts all the people in his house. He counts you too.', html: S => `<h3>The house book</h3><p class="hand">I count everyone at midnight.</p><p class="hand">Family: me, Adela and Elsie.<br>Our doctor, our housekeeper and our cook: Dr. Imrie, Martha and Walter.<br>Guests at my table: ${S.visitors > 2 ? '<b>(you cannot read this part)</b>' : `<b>${['none', 'one', 'two', 'three'][S.guests]}</b>`}.<br>New visitors: <b>${['none', 'one', 'two', 'three', 'four'][S.visitors]}</b>.</p><p>The ink on the last line is still wet.</p><p class="hand">Add up all the people. That number opens my strongbox.</p>` },
    household: { name: 'Old photo, 1874', lead: 'There are four people in the photo, and one empty place.', html: `<h3>Old photo, 1874</h3><p>Mr. Monte sits with his cane. Adela and Elsie stand behind him. Dr. Imrie stands at the side with his black bag.</p><p>There is an empty place at the end of the row. Who is it for?</p>` },
    letter: { name: "Elsie's letter", lead: 'Papa found something in Grandpa\'s old book.', html: `<h3>Elsie's letter</h3><p class="hand">Dr. Imrie gives me bitter medicine. Papa says I will not need it.</p><p class="hand">Papa reads Grandpa's old book every night. He says midnight will make me well again.</p><p class="hand">Mama cries when he says it.</p>` },
    bond: { name: 'A page from an old book', lead: 'At midnight, the dead can come back, if the living give their breath.', html: `<h3>A page from an old book</h3><p class="hand">At midnight, the dead can come back, if the living give their breath.</p><p>Someone has written below, in a shaking hand:</p><p class="hand">Please let her rest. Adela</p>` },
    doctor: { name: "Dr. Imrie's diary", lead: 'Mr. Monte locked every door. The doctor hid the key.', html: `<h3>Dr. Imrie's diary</h3><p class="hand">Elsie died this morning. I could not save her.</p><p class="hand">Now Mr. Monte keeps her in the chapel, in salt. He talks about a ritual. He has locked every door.</p><p class="hand">Tonight I took his golden key. I hid it under the altar. He must never find it.</p>` },
    invoice: { name: 'A bill for salt', lead: 'He bought forty bags of salt. Salt stops dead things from rotting.', html: `<h3>A bill for salt</h3><p class="hand">Forty bags of salt. Take them to the back door. 7 December 1874.</p><p>Dr. Imrie has written on it:</p><p class="hand">Forty bags? Salt keeps things from rotting. What does he want to keep?</p>` },
    register: { name: 'The chapel book', lead: 'Six people died in a fire at midnight. One of them was already dead.', html: `<h3>The chapel book</h3><p>It says six people died in a fire at midnight on <b>9 December 1874</b>: Mr. Monte, Adela, Elsie, Dr. Imrie, Martha and Walter.</p><p>But Elsie's name is here twice. She died one week before.</p><p class="hand">She will come back. I will not let her go.</p>` }
  },

  // Small pictures of the things you carry.
  items: {
    key: { name: 'The golden key', pic: '<g fill="none" stroke="#8a5f1c" stroke-width="8"><circle cx="18" cy="32" r="10"/><path d="M28 32h29M48 32v11M56 32v9"/></g><g fill="none" stroke="#ecc05c" stroke-width="5"><circle cx="18" cy="32" r="10"/><path d="M28 32h29M48 32v11M56 32v9"/></g>' },
    bangle: { name: "Martha's bangle", short: 'bangle', found: "Martha's gold bangle! Take it back to her.", pic: '<ellipse cx="32" cy="34" rx="22" ry="19" fill="none" stroke="#8a5f1c" stroke-width="10"/><ellipse cx="32" cy="34" rx="22" ry="19" fill="none" stroke="#e2b04a" stroke-width="5"/>' },
    locket: { name: "Martha's locket", short: 'locket', found: "Martha's silver locket! Inside is a tiny picture of a boy. Take it back to her.", pic: '<path d="M22 6q10 14 20 0" fill="none" stroke="#8d8d8d" stroke-width="3"/><circle cx="32" cy="38" r="17" fill="#c9c9c9" stroke="#6d6d6d" stroke-width="4"/><circle cx="32" cy="38" r="7" fill="none" stroke="#8d8d8d" stroke-width="2.5"/>' },
    beads: { name: "Martha's prayer beads", short: 'prayer beads', found: "Martha's prayer beads! Take them back to her.", pic: '<g fill="#7a4a24" stroke="#3e2410" stroke-width="1.5"><circle cx="32" cy="10" r="5"/><circle cx="46" cy="16" r="5"/><circle cx="53" cy="30" r="5"/><circle cx="48" cy="44" r="5"/><circle cx="16" cy="44" r="5"/><circle cx="11" cy="30" r="5"/><circle cx="18" cy="16" r="5"/></g><path d="M32 49v10" stroke="#b02a2a" stroke-width="4"/>' },
    book: { name: 'The black magic book', short: 'book', found: '<h3>The black magic book</h3><p>The cover says <i>Cook Book</i>. But inside, the pages are black, and the writing is red.</p><p>Take it to Dr. Imrie.</p>', pic: '<path d="M12 10h36a4 4 0 0 1 4 4v40H16a5 5 0 0 1-5-5V11z" fill="#7d2b2b" stroke="#3f1212" stroke-width="2.500" stroke-linejoin="round"/><path d="M16 47h35v7H16a3.500 3.500 0 0 1 0-7z" fill="#e8dcba" stroke="#3f1212" stroke-width="1.500"/><path d="M18 11v35" stroke="#5a1b1b" stroke-width="2"/><path d="M26 32a7 7 0 1 1 4-12 7 7 0 0 1 11 5 5 5 0 0 1-2 7v6H27z" fill="#e8dcba"/><path d="M27 35h12" stroke="#7d2b2b" stroke-width="1.500"/>' }
  },

  // Where the main door was: the wall, before and after you have the key.
  keyhole: `<h3>A golden keyhole</h3><p>The main door is gone. There is only a wall, and one old golden keyhole.</p><p>You need the golden key, and your proof: 5 photos. Dr. Imrie has the key. He wants something in return.</p>`,
  gotKey: `<p><b>You got the golden key!</b> Go down to the great hall. Put it in the golden keyhole.</p>`,

  // Dr. Imrie: before and after the trade.
  doctor: {
    name: 'Dr. Imrie',
    bound: `<h3>Dr. Imrie</h3><p>He holds his black bag. He looks toward the kitchen, again and again.</p><p class="hand">The book... bring me the book...</p>`,
    after: `<h3>Dr. Imrie</h3><p>He holds the book close. For the first time, he looks calm.</p>`
  },
  servants: {},
  // Martha and Walter, before they ask for your help.
  helpers: {
    kaveri: {
      bound: lost => `<h3>Martha, the housekeeper</h3><p>She holds an empty key ring. She does not seem to know you are there.</p><p>${{ bangle: 'She keeps touching her empty wrist.', locket: 'She keeps touching her neck, where something used to hang.', beads: 'Her fingers move, as if counting beads that are not there.' }[lost]}</p>`,
      after: `<h3>Martha, the housekeeper</h3><p>She smiles at you, and points to the pantry.</p>`,
      told: name => `${name} helped Martha. She gave her spare key. The pantry is open.`
    },
    anthony: {
      bound: `<h3>Walter, the cook</h3><p>He stirs an empty pot, again and again.</p>`,
      afraid: `<h3>Walter, the cook</h3><p>He shakes his head, and points up. Tap... tap...</p><p>He is too afraid while the Master is near. Make a noise far away, so the Master goes there. Then come back.</p>`,
      after: place => `<h3>Walter, the cook</h3><p class="hand">The book is in my pantry, in ${place}. Go, before he comes back.</p>`,
      told: name => `${name} helped Walter. The book is in the pantry.`
    },
    imrie: { told: name => `${name} gave the book to Dr. Imrie, and got the golden key!` }
  },
  // The words of scenes 5 to 8, one line for each shot.
  scenes: {
    kaveri: S => [`My ${{ bangle: 'bangle', locket: 'locket', beads: 'prayer beads' }[S.lost]}... Now I remember.`, 'I am Martha. I kept the keys of this house.', 'Take my spare key. It opens the pantry.'],
    anthony: S => ['He is far away. Now I can talk.', 'The doctor hid the master\'s book in my pantry. The master never comes into the kitchen.', `Look in ${{ spice: 'the spice shelf', jars: 'the jam jars', sacks: 'the flour sacks' }[S.bookAt]}.`],
    book: () => ['The cookbook is not a cookbook.', 'It is the black magic book.'],
    imrie: () => ['At last. Now he can never finish the ritual.', 'Here. Take my golden key.', 'The last page says: the cane breaks only when the ones he trapped hold him.']
  },

  looks: {
    mirror: `<h3>The mirror</h3><p>The mirror shows the old, broken room.</p><p>It does not show you.</p>`,
    altar: `<h3>The altar</h3><p>There are six old candles, one for each person who died.</p><p>There is also one new candle. Is it for you?</p>`
  },

  endings: {
    broken: { title: 'You broke the cane', html: `<p>The cane is broken. The tapping stops forever.</p><p>Martha, Walter, Dr. Imrie, Adela and little Elsie are free at last. One by one, they go into the morning light.</p><p>You have the photos. The stories were true, and now they are over.</p>`, friends: '<p>Nobody is laughing now.</p>' },
    escaped: { title: 'You escaped', html: `<p>You turn the golden key. The door comes back, and you run down the mountain. You are safe.</p><p>You have the photos. Now everyone will know the stories were true.</p><p>But behind you, in the dark house, the tapping goes on.</p>`, friends: '<p>Your friends are not laughing now.</p>' },
    counted: { title: 'Now you are one of the stories', lives: team => `<p><b>No lives left.</b></p>`, html: `<p>The empty place in his old photo is not empty now. You are in it.</p>` }
  }
};
