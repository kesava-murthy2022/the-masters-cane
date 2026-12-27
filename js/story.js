// All the words, in short and simple English. Every name, place and event here is invented.
const STORY = {
  title: "Monte Mansion",
  intro: `<h3>Monte Mansion, 11:40 at night</h3>
    <p>A rich man lived here. His name was Cornelius Harcastle. People called him the Master.</p>
    <p>One night in 1874, everyone in this house died. The Master, his wife, his daughter and three servants.</p>
    <p>People say he comes back at midnight. You can hear his cane. Tap. Tap. Tap.</p>
    <p><b>Your job:</b> six ghosts are in this house. Take photos of five of them, then get out.</p>
    <p>Before midnight, put 5 cameras and 3 readers in the rooms. A camera takes a photo of any ghost in its room, by itself. A reader tells you if a ghost is in its room.</p>
    <p>No camera in that room? Find the ghost, go close, and use the camera you carry. The ghosts change rooms every game.</p>
    <p>For the Master, make a noise near a camera. Then hide! He comes to the noise, and the camera takes his photo.</p>
    <p><b>You have 5 lives.</b> With friends, you all share the same 5. Each time he catches someone, you lose one.</p>`,

  // The arrival in the mountains, before you go in.
  arrive: { high: 'High in the mountains, there is an old house.', gone: 'People went in. They never came back.', you: 'Tonight, you go in.' },

  // The opening: what is written under each part.
  opening: { house: 'Monte Mansion, 1874', man: 'A rich man lived here. People called him the Master.', cane: 'Everyone was afraid of his cane.', died: 'One night, everyone in the house died.', now: 'Now the house is empty and broken.', but: 'But every night, at midnight...', home: '...he comes home.' },

  // How to use the cameras and readers: what is written under each part.
  howto: { light: 'A gold light shows where you can put a camera or a reader.', camera: 'Go close and press the button. Your camera is on.', reader: 'Do the same with a reader.', rooms: 'You have 5 cameras and 3 readers. One in each room.', clock: 'Then go to the tall clock. At midnight, he comes.', look: 'At night, open your cameras.', see: 'Now you can see where he is.', noise: 'Make a noise near a camera. Then hide!', photo: 'He comes to the noise. The camera takes his photo.', beep: 'A reader turns red when he is in that room. Yellow means another ghost is there.', hand: 'You also hold a reader. More lights mean a ghost is near. Go close and use your camera.', red: 'Red light? He may be very close. Stand still!' },

  clues: {
    reading: { name: 'Reader log', lead: 'The reader jumps each time his cane hits the floor.', html: `<h3>Reader log</h3><p>For hours, nothing.</p><p>Then a jump. Then another. Then another.</p><p>One jump for each tap of his cane.</p>` },
    master: { name: 'Photo of the Master', lead: 'He died in 1874. He is in your photo tonight.', html: `<h3>Photo of the Master</h3><p>A tall man in a long coat. His face is grey. His eyes are all white.</p><p>You can see the door through his body.</p>` },
    family: { name: 'Photo of the family', lead: 'His wife and daughter are ghosts too. They want to help you.', html: `<h3>Photo of the family</h3><p>She looks right at you. She is not angry. She is tired.</p><p>She wants to show you something.</p>` },
    ledger: { name: 'The house book', lead: 'Every night he counts all the people in his house. He counts you too.', html: S => `<h3>The house book</h3><p class="hand">I count everyone at midnight.</p><p class="hand">Family: me, Adela and Elsie.<br>Servants: Kaveri, Anthony and Selvam.<br>Guests at my table: ${S.visitors > 2 ? '<b>(you cannot read this part)</b>' : `<b>${['none', 'one', 'two', 'three'][S.guests]}</b>`}.<br>New visitors: <b>${['none', 'one', 'two', 'three', 'four'][S.visitors]}</b>.</p><p>The ink on the last line is still wet.</p><p class="hand">Add up all the people. That number opens my strongbox.</p>` },
    household: { name: 'Old photo, 1874', lead: 'There are six people in the photo, and one empty place.', html: `<h3>Old photo, 1874</h3><p>The Master sits with his cane. His wife and daughter stand behind him. Three servants stand at the side.</p><p>The servants have no shoes. They look sad.</p><p>There is an empty place at the end of the row. Who is it for?</p>` },
    letter: { name: "Elsie's letter", lead: "Papa took one thing from each servant. Selvam's whistle is in the dolls' house.", html: `<h3>Elsie's letter</h3><p class="hand">Papa says the servants can go home when he gives their things back. But he will not give them back. I asked him.</p><p class="hand">He took Kaveri's bangle. He took Anthony's cook book. He took Selvam's whistle.</p><p class="hand">I found the whistle! I hid it in my dolls' house. To open it, put the Selvam doll in the room where the real Selvam stands.</p>` },
    bond: { name: 'The promise', lead: 'His power is in the cane. Give everything back, and you can break it.', html: `<h3>The promise</h3><p class="hand">My servants can leave when I give their things back. I promise this on my cane. C. Harcastle.</p><p>His wife has written below:</p><p class="hand">He will never do it. But a promise is a promise. If all three get their things back, his cane loses its power.</p><p class="hand">Hit the gong in the great hall. He will come. The servants will hold him. Take his cane and break it. Adela</p>` },
    doctor: { name: "The doctor's letter", lead: 'The Master asked for a lot of sleeping medicine. The doctor said no.', html: `<h3>The doctor's letter</h3><p class="hand">Sir, I will not give you this medicine. You asked for enough to make the whole house sleep and never wake up.</p><p class="hand">Your wife came to see me on Tuesday. She was afraid. She asked me: "Can a promise still hold people after they die?"</p><p>Signed, Dr Imrie.</p>` },
    invoice: { name: 'A bill for salt', lead: 'He bought forty bags of salt. Salt stops dead things from rotting.', html: `<h3>A bill for salt</h3><p class="hand">Forty bags of salt. Take them to the back door. 7 December 1874.</p><p>Someone in the kitchen has written on it:</p><p class="hand">Forty bags? For six people? Salt keeps meat fresh. What does he want to keep?</p>` },
    register: { name: 'The chapel book', lead: 'He wrote down their deaths one day before they died.', html: `<h3>The chapel book</h3><p>It says six people died on <b>9 December 1874</b>. The Master, his family and his servants.</p><p>But the Master wrote this page on <b>8 December</b>. That is one day before.</p><p>He planned it.</p><p class="hand">Now nobody can ever leave me.</p>` }
  },

  // Small pictures of the things you carry.
  items: {
    key: { name: 'The golden key', pic: '<g fill="none" stroke="#8a5f1c" stroke-width="8"><circle cx="18" cy="32" r="10"/><path d="M28 32h29M48 32v11M56 32v9"/></g><g fill="none" stroke="#ecc05c" stroke-width="5"><circle cx="18" cy="32" r="10"/><path d="M28 32h29M48 32v11M56 32v9"/></g>' },
    bangle: { name: "Kaveri's bangle", pic: '<ellipse cx="32" cy="34" rx="22" ry="19" fill="none" stroke="#8a5f1c" stroke-width="10"/><ellipse cx="32" cy="33" rx="22" ry="19" fill="none" stroke="#e0ae4c" stroke-width="7"/><ellipse cx="32" cy="31.500" rx="22" ry="19" fill="none" stroke="#ffe3a0" stroke-width="1.500"/><g fill="#b3262e" stroke="#8a5f1c"><circle cx="32" cy="52" r="4"/><circle cx="17" cy="47" r="3"/><circle cx="47" cy="47" r="3"/></g>' },
    whistle: { name: "Selvam's whistle", pic: '<path d="M6 25h32a15 15 0 1 1-14 20l-3-7H6z" fill="#b9874a" stroke="#5e3d1a" stroke-width="2.500" stroke-linejoin="round"/><path d="M22 25h9l-4 9h-5z" fill="#2b1a0b"/><circle cx="38" cy="40" r="6" fill="#7a5226" stroke="#5e3d1a" stroke-width="2"/><path d="M52 34q8-4 7-16" fill="none" stroke="#d8cba8" stroke-width="2.500" stroke-linecap="round"/><path d="M9 28.500h11" stroke="#e2b87c" stroke-width="2" stroke-linecap="round"/>' },
    book: { name: "Anthony's cook book", pic: '<path d="M12 10h36a4 4 0 0 1 4 4v40H16a5 5 0 0 1-5-5V11z" fill="#7d2b2b" stroke="#3f1212" stroke-width="2.500" stroke-linejoin="round"/><path d="M16 47h35v7H16a3.500 3.500 0 0 1 0-7z" fill="#e8dcba" stroke="#3f1212" stroke-width="1.500"/><path d="M18 11v35" stroke="#5a1b1b" stroke-width="2"/><path d="M26 32a7 7 0 1 1 4-12 7 7 0 0 1 11 5 5 5 0 0 1-2 7v6H27z" fill="#e8dcba"/><path d="M27 35h12" stroke="#7d2b2b" stroke-width="1.500"/>' }
  },

  // Where the main door was: the wall, before and after you have the key.
  keyhole: `<h3>A golden keyhole</h3><p>The main door is gone. There is only a wall, and one old golden keyhole.</p><p>You need the key. Ask the ghosts of the servants for help.</p>`,
  gotKey: `<p><b>You got the golden key!</b> Go down to the great hall. Put it in the golden keyhole.</p>`,

  servants: {
    kaveri: { name: 'Kaveri', job: 'maid', item: 'bangle', gift: 'her bangle', bound: `<h3>Kaveri</h3><p>She holds a cloth and does not move. There is a pale mark on her wrist. She used to wear a bangle there.</p><p class="hand">He locked my bangle in his strongbox. I cannot leave without it.</p>`, ask: `<h3>Kaveri can help</h3><p class="hand">The door is gone? The Master hid it. I know where the key is.</p><p class="hand">But I am not free from his spell. My gold bangle is gone. He locked it in the strongbox in the counting room.</p><p class="hand">Bring me my bangle. Then I will give you the key.</p>`, freed: `<h3>Kaveri is free</h3><p>She puts on her bangle and smiles.</p><p class="hand">I can open the study and the chapel for you too.</p>` },
    anthony: { name: 'Anthony', job: 'cook', item: 'book', gift: 'his cook book', bound: `<h3>Anthony</h3><p>He moves his spoon, but there is no pot. He is trying to remember something.</p><p class="hand">My mother wrote a cook book for me. He locked it in the drawer under the bells.</p>`, ask: `<h3>Anthony can help</h3><p class="hand">The door is gone? The Master hid it. I know where the key is.</p><p class="hand">But I am not free from his spell. My cook book is gone. He locked it in the drawer under the kitchen bells. The menu on the dining table tells you which bells to ring.</p><p class="hand">Bring me my book. Then I will give you the key.</p>`, freed: `<h3>Anthony is free</h3><p>He opens the book and laughs.</p><p class="hand">Do you want the Master to go away? Tell me. I will drop all my pans, and he will come to the kitchen.</p>` },
    selvam: { name: 'Selvam', job: 'lamp boy', item: 'whistle', gift: 'his whistle', bound: `<h3>Selvam</h3><p>He is about twelve years old. He holds a long pole for lighting the lamps. He stands very still.</p><p class="hand">I must stand here. I am not allowed to sit.</p>`, ask: `<h3>Selvam can help</h3><p class="hand">The door is gone? The Master hid it. I know where the key is.</p><p class="hand">But I am not free from his spell. My whistle is gone. It is in the dolls' house in the nursery. Put my doll in the room where I am standing now.</p><p class="hand">Bring me my whistle. Then I will give you the key.</p>`, freed: `<h3>Selvam is free</h3><p>He blows his whistle softly. Then he sits down at last.</p><p class="hand">I light all the lamps here. I can turn them off too. The Master cannot see well in the dark.</p>` }
  },

  looks: {
    mirror: `<h3>The mirror</h3><p>The mirror shows the old, broken room.</p><p>It does not show you.</p>`,
    altar: `<h3>The altar</h3><p>There are six old candles, one for each person who died.</p><p>There is also one new candle. Is it for you?</p>`
  },

  endings: {
    broken: { title: 'You broke the cane', html: `<p>The cane is broken. The Master has lost his power.</p><p>Everyone is free. Kaveri has her bangle. Anthony has his book. Selvam blows his whistle very loudly. Adela and Elsie go last. Nobody looks back.</p><p>The house is empty now. You have proof of everything.</p>` },
    escaped: { title: 'You escaped', html: `<p>You turn the golden key. The door comes back, and you run to the road. You are safe.</p><p>You have photos of the ghosts. People will believe you.</p>`, some: names => `<p>${names} can rest now. But the others are still in the house. Could you have saved them all?</p>`, all: `<p>All three servants are free. But the Master still has his cane. Tomorrow at midnight, he will come back.</p>` },
    counted: { title: 'He counted you', lives: team => `<p><b>No lives left.</b></p>`, html: `<p>The empty place in his old photo is not empty now. You are in it.</p>` }
  }
};
