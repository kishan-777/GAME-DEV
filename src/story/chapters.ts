import type { StoryBeat } from './cinematic';
import type { BiomeType } from '../game/worldArt';
import type { WorldNPC, Enemy2D } from '../game/engine2d';

export type Lang = 'hi' | 'en';

export interface DialogueLine {
  speakerHi: string;
  speakerEn: string;
  textHi: string;
  textEn: string;
  audioFile?: string;
}

export interface ChapterDef {
  id: number;
  titleHi: string;
  subtitleHi: string;
  biome: BiomeType;
  heroRole: 'ravana' | 'rama';
  weapon: 'sword' | 'bow';
  weaponLabel: string;
  spawnX: number;
  targetX: number;
  objectiveHi: string;
  objectiveEn: string;
  battleObjectiveHi?: string;
  battleObjectiveEn?: string;
  interactPromptHi: string;
  interactPromptEn: string;
  npcs: WorldNPC[];
  enemies: Omit<Enemy2D, 'vx' | 'vy' | 'anim' | 'animTimer' | 'windupTimer' | 'cooldown' | 'alive'>[];
  idleBeat: StoryBeat;
  lines: DialogueLine[];
  completionHi: string;
  completionEn: string;
}

export const PROLOGUE_BEATS: StoryBeat[] = [
  {
    bannerTitle: 'BRAHMA • VISHNU • MAHESH',
    bannerSub: 'Cosmic Creation & The Eternal Dharma',
    durationSec: 7.0,
    panStartX: 80,
    panEndX: 280,
    line: {
      speakerHi: 'Katha-Vachak (Narrator)',
      speakerEn: 'Narrator',
      textHi: 'Brahmand ke aarambh mein Brahma ne srishti rachi, Vishnu ne palan kiya, aur Mahesh ne santulan banaya — kintu Devasur Sangram ne swarg ko hila diya.',
      textEn: 'At the dawn of the cosmos, Brahma created, Vishnu sustained, and Mahesh balanced—yet the war between Devas and Asuras shook the heavens.',
      audioFile: '/audio/film/intro_cosmic.mp3',
    },
  },
  {
    bannerTitle: 'ASURAS vs. INDRA DEV',
    bannerSub: 'The First Celestial Battle',
    durationSec: 7.0,
    panStartX: 280,
    panEndX: 520,
    line: {
      speakerHi: 'Katha-Vachak (Narrator)',
      speakerEn: 'Narrator',
      textHi: 'Himshikhar par Indra Dev aur Asura sena ke beech bhishan yuddha chhida. Parajit Asuraon ne apna pratishodh lene ka sankalp liya.',
      textEn: 'Upon the frozen peaks, a fierce battle raged between Indra Dev and the Asuras. Defeated, the Asuras vowed to rise again.',
      audioFile: '/audio/film/intro_cosmic.mp3',
    },
  },
  {
    bannerTitle: 'RAVANA KI TAPASYA',
    bannerSub: 'Lord Brahma Grants The Boon — March to Lanka',
    durationSec: 7.0,
    panStartX: 520,
    panEndX: 720,
    line: {
      speakerHi: 'Katha-Vachak (Narrator)',
      speakerEn: 'Narrator',
      textHi: 'Kathor tapasya se prasanna hokar Brahma Ji ne Ravana ko vardaan diya. Ab ahankar se bhara Ravana, Kubera se Swarna Lanka chheenne nikal pada!',
      textEn: 'Pleased by his severe penance, Lord Brahma granted Ravana his boon. Empowered, Ravana marches to seize Golden Lanka from Kubera!',
      audioFile: '/audio/film/tapasya_brahma.mp3',
    },
  },
];

export const CHAPTERS: ChapterDef[] = [
  {
    id: 1,
    titleHi: 'Adhyay 1: Ravana Tapasya aur Lanka Vijay',
    subtitleHi: 'Play as Ravana — Battle Kubera’s guards in Golden Lanka',
    biome: 'lanka',
    heroRole: 'ravana',
    weapon: 'sword',
    weaponLabel: '⚔️ Chandrahasa Sword',
    spawnX: 220,
    targetX: 1180,
    objectiveHi: 'Chandrahasa Talwar [Click/F] se Lanka ke sainikon ko parajit karein',
    objectiveEn: 'Defeat Kubera’s guards using Chandrahasa Sword [Click/F]',
    battleObjectiveHi: 'Sainik parajit! Ab Kubera se samvaad karein [E]',
    battleObjectiveEn: 'Guards defeated! Confront Kubera ahead [E]',
    interactPromptHi: 'Kubera ko lalkarein',
    interactPromptEn: 'Confront Kubera',
    npcs: [
      { id: 'vibhishana', role: 'vibhishana', name: 'Vibhishana', x: 1100, y: 0, facing: -1 },
      { id: 'kubera', role: 'kubera', name: 'Kubera', x: 1180, y: 0, facing: -1 },
    ],
    enemies: [
      { id: 'g1', role: 'lanka_guard', name: 'Lanka Sentinel', x: 640, y: 0, facing: -1, hp: 70, maxHp: 70, speed: 135, damage: 10, range: 75 },
      { id: 'g2', role: 'lanka_guard', name: 'Lanka Commander', x: 880, y: 0, facing: -1, hp: 90, maxHp: 90, speed: 150, damage: 12, range: 75 },
    ],
    idleBeat: {
      bannerTitle: 'SWARNA LANKA',
      bannerSub: 'Ravana’s Ambition Grows',
      durationSec: 7.0,
      panStartX: 200,
      panEndX: 540,
      line: {
        speakerHi: 'Ravana',
        speakerEn: 'Ravana',
        textHi: 'Swarna Lanka par ab keval mera adhikar hoga! Koi Dev ya Yaksha mere Chandrahasa ke aage tik nahi sakta.',
        textEn: 'Golden Lanka shall belong to me alone! Neither Deva nor Yaksha can stand before my Chandrahasa.',
        audioFile: '/audio/film/lanka_kubera.mp3',
      },
    },
    lines: [
      {
        speakerHi: 'Kubera',
        speakerEn: 'Kubera',
        textHi: 'Ravana! Brahma ke vardaan ka yeh kaisa durupyog hai? Adharma ke marg par chalta hua tu apna hi vinash bula raha hai.',
        textEn: 'Ravana! How dare you misuse Brahma’s boon? Walking the path of adharma, you invite your own downfall.',
        audioFile: '/audio/film/lanka_kubera.mp3',
      },
      {
        speakerHi: 'Ravana',
        speakerEn: 'Ravana',
        textHi: 'Ab Lanka ka Samrat main hoon! Jab adharma itna badh gaya, tab dharti ki raksha ke liye Ayodhya mein Shri Rama ne avatar liya...',
        textEn: 'I am the Emperor of Lanka now! As adharma grew, Shri Rama took birth in Ayodhya to restore dharma...',
        audioFile: '/audio/film/tapasya_brahma.mp3',
      },
    ],
    completionHi: 'Ravana ne Lanka par adhikar kar liya. Ab katha Ayodhya aur Shri Rama ke Vanvaas ki aur badhti hai!',
    completionEn: 'Ravana seized Lanka. Now the epic shifts to Ayodhya and Shri Rama’s Vanvaas!',
  },
  {
    id: 2,
    titleHi: 'Adhyay 2: Ayodhya se Vangaman',
    subtitleHi: 'Play as Shri Rama — Depart Ayodhya with Sita & Lakshmana',
    biome: 'ayodhya',
    heroRole: 'rama',
    weapon: 'bow',
    weaponLabel: '🏹 Kodanda Bow',
    spawnX: 220,
    targetX: 980,
    objectiveHi: 'Aage badhkar Maharaj Dasharatha aur Lakshmana se samvaad karein [E]',
    objectiveEn: 'Walk forward to speak with King Dasharatha & Lakshmana [E]',
    interactPromptHi: 'Lakshmana aur Sita se samvaad karein',
    interactPromptEn: 'Speak with Lakshmana & Sita',
    npcs: [
      { id: 'dasharatha', role: 'dasharatha', name: 'King Dasharatha', x: 520, y: 0, facing: 1 },
      { id: 'vashistha', role: 'vashistha', name: 'Rishi Vashistha', x: 640, y: 0, facing: -1 },
      { id: 'sita', role: 'sita', name: 'Mata Sita', x: 920, y: 0, facing: -1 },
      { id: 'lakshmana', role: 'lakshmana', name: 'Lakshmana', x: 980, y: 0, facing: -1 },
    ],
    enemies: [],
    idleBeat: {
      bannerTitle: 'PITASHRI KA VACHAN',
      bannerSub: 'Fourteen Years of Vanvaas',
      durationSec: 6.5,
      panStartX: 240,
      panEndX: 600,
      line: {
        speakerHi: 'Shri Rama',
        speakerEn: 'Shri Rama',
        textHi: 'Raghu kul reet sada chali aayi, praan jaaye par vachan na jaayi.',
        textEn: 'Such is the timeless code of the Raghu dynasty—life may depart, but a promise never breaks.',
        audioFile: '/audio/film/ch1_vangaman.mp3',
      },
    },
    lines: [
      {
        speakerHi: 'Shri Rama',
        speakerEn: 'Shri Rama',
        textHi: 'Lakshmana, pitashri ke vachan ki raksha hi hamara param dharma hai. Chaudah varsh ka yeh vanvaas humein satya ka marg dikhayega.',
        textEn: 'Lakshmana, upholding our father’s word is our highest duty. These fourteen years will guide us on the path of truth.',
        audioFile: '/audio/film/ch1_vangaman.mp3',
      },
      {
        speakerHi: 'Lakshmana',
        speakerEn: 'Lakshmana',
        textHi: 'Bhaiya, jahan aap aur bhabhi Sita hain, wahi mere liye Ayodhya hai. Main sadaiv aapki raksha mein tatpar hoon.',
        textEn: 'Brother, wherever you and Sita are, that is Ayodhya to me. I stand ready to protect you always.',
        audioFile: '/audio/film/ch1_vangaman.mp3',
      },
    ],
    completionHi: 'Vanvaas ki paavan yatra aarambh hui. Agla padaav — Chitrakoot aur Viradha Yuddha.',
    completionEn: 'The sacred exile begins. Next — Chitrakoot & the Battle of Viradha.',
  },
  {
    id: 3,
    titleHi: 'Adhyay 3: Chitrakoot aur Viradha Yuddha',
    subtitleHi: 'Play as Shri Rama — Defeat the Giant Viradha',
    biome: 'chitrakoot',
    heroRole: 'rama',
    weapon: 'bow',
    weaponLabel: '🏹 Kodanda Bow',
    spawnX: 220,
    targetX: 1180,
    objectiveHi: 'Kodanda Dhanush [Click/F] se Vishaal Rakshasa Viradha ko parajit karein',
    objectiveEn: 'Defeat the Forest Giant Viradha using Kodanda Bow [Click/F]',
    battleObjectiveHi: 'Viradha samapt! Ab Bharata aur Sita se samvaad karein [E]',
    battleObjectiveEn: 'Giant defeated! Speak with Bharata & Sita [E]',
    interactPromptHi: 'Bharata aur Sita se samvaad karein',
    interactPromptEn: 'Speak with Bharata & Sita',
    npcs: [
      { id: 'bharata', role: 'bharata', name: 'Bharata', x: 1120, y: 0, facing: -1 },
      { id: 'sita', role: 'sita', name: 'Mata Sita', x: 1180, y: 0, facing: -1 },
    ],
    enemies: [
      { id: 'viradha', role: 'viradha_giant', name: 'Viradha (Forest Giant)', x: 840, y: 0, facing: -1, hp: 160, maxHp: 160, speed: 105, damage: 16, range: 95 },
    ],
    idleBeat: {
      bannerTitle: 'DANDAKARANYA TAPOVAN',
      bannerSub: 'Protectors of the Sages',
      durationSec: 6.5,
      panStartX: 220,
      panEndX: 560,
      line: {
        speakerHi: 'Mata Sita',
        speakerEn: 'Mata Sita',
        textHi: 'Is ghor van mein bhi aapka dhanush aur dhairya hamari sabse badi shakti hai, Nath.',
        textEn: 'Even in this deep forest, your bow and steadfast calm are our greatest strength, my Lord.',
        audioFile: '/audio/film/ch2_giant.mp3',
      },
    },
    lines: [
      {
        speakerHi: 'Mata Sita',
        speakerEn: 'Mata Sita',
        textHi: 'Nath, aapne is bhayanak van-rakshasa se rishiyon ki raksha ki. Chitrakoot ka yeh tapovan ab surakshit hai.',
        textEn: 'My Lord, you protected the sages from that terrifying forest giant. Chitrakoot is safe once more.',
        audioFile: '/audio/film/ch2_giant.mp3',
      },
      {
        speakerHi: 'Shri Rama',
        speakerEn: 'Shri Rama',
        textHi: 'Bharata, tum Ayodhya laut kar rajya sambhalo. Ab hum Godavari tat par Panchavati ki aur badhenge.',
        textEn: 'Bharata, return and rule Ayodhya justly. We shall now journey toward Panchavati by the Godavari.',
        audioFile: '/audio/film/ch2_giant.mp3',
      },
    ],
    completionHi: 'Chitrakoot ke darshan purna hue. Ab Panchavati Kutia chalein!',
    completionEn: 'Chitrakoot complete. Onward to Panchavati Kutia!',
  },
  {
    id: 4,
    titleHi: 'Adhyay 4: Panchavati Kutia aur Rakshasa Yuddha',
    subtitleHi: 'Defend Panchavati against Khara-Dushana’s warriors',
    biome: 'panchavati',
    heroRole: 'rama',
    weapon: 'bow',
    weaponLabel: '🏹 Kodanda Bow',
    spawnX: 220,
    targetX: 1180,
    objectiveHi: 'Panchavati ke Rakshasa yoddhaon ko parajit karein [Click/F]',
    objectiveEn: 'Defeat the Rakshasa warriors invading Panchavati [Click/F]',
    battleObjectiveHi: 'Panchavati surakshit! Kutia par Lakshmana se baat karein [E]',
    battleObjectiveEn: 'Panchavati secured! Speak with Lakshmana at the Kutia [E]',
    interactPromptHi: 'Lakshmana aur Agastya Muni se baat karein',
    interactPromptEn: 'Speak with Lakshmana & Rishi Agastya',
    npcs: [
      { id: 'agastya', role: 'agastya', name: 'Rishi Agastya', x: 420, y: 0, facing: 1 },
      { id: 'shurpanakha', role: 'shurpanakha', name: 'Shurpanakha', x: 1020, y: 0, facing: -1 },
      { id: 'lakshmana', role: 'lakshmana', name: 'Lakshmana', x: 1180, y: 0, facing: -1 },
    ],
    enemies: [
      { id: 'r1', role: 'rakshasa_warrior', name: 'Khara', x: 740, y: 0, facing: -1, hp: 90, maxHp: 90, speed: 155, damage: 12, range: 80 },
      { id: 'r2', role: 'rakshasa_warrior', name: 'Dushana', x: 920, y: 0, facing: -1, hp: 95, maxHp: 95, speed: 160, damage: 12, range: 80 },
    ],
    idleBeat: {
      bannerTitle: 'GODAVARI TAT • PANCHAVATI',
      bannerSub: 'Serenity Before the Storm',
      durationSec: 6.5,
      panStartX: 220,
      panEndX: 580,
      line: {
        speakerHi: 'Lakshmana',
        speakerEn: 'Lakshmana',
        textHi: 'Godavari ki nirmal dhara aur Panchavati ki chhaya mein yeh parnakuti swarg se kam nahi.',
        textEn: 'Beside the pure waters of the Godavari, this hermitage in Panchavati is no less than heaven.',
        audioFile: '/audio/film/ch3_panchavati.mp3',
      },
    },
    lines: [
      {
        speakerHi: 'Lakshmana',
        speakerEn: 'Lakshmana',
        textHi: 'Bhaiya, Khara-Dushana ki sena parajit ho chuki hai. Shurpanakha apmanit hokar Lanka laut gayi hai.',
        textEn: 'Brother, Khara and Dushana’s forces are defeated. Shurpanakha has fled back to Lanka.',
        audioFile: '/audio/film/ch3_panchavati.mp3',
      },
      {
        speakerHi: 'Shri Rama',
        speakerEn: 'Shri Rama',
        textHi: 'Satark rehna Lakshmana — ab Ravana avashya hi koi mayavi chhal rachega.',
        textEn: 'Stay vigilant, Lakshmana—Ravana will surely devise a treacherous illusion next.',
        audioFile: '/audio/film/ch3_panchavati.mp3',
      },
    ],
    completionHi: 'Panchavati ki raksha hui — kintu ab Swarna Mrig ka mayajaal aane wala hai.',
    completionEn: 'Panchavati is defended—yet the illusion of the Golden Deer approaches.',
  },
  {
    id: 5,
    titleHi: 'Adhyay 5: Swarna Mrig, Sita Haran aur Jatayu',
    subtitleHi: 'The Golden Deer, Ravana’s deceit & Jatayu’s sacrifice',
    biome: 'panchavati',
    heroRole: 'rama',
    weapon: 'bow',
    weaponLabel: '🏹 Kodanda Bow',
    spawnX: 220,
    targetX: 1080,
    objectiveHi: 'Purva van mein Swarna Mrig aur Jatayu ke paas jaayein [E]',
    objectiveEn: 'Approach the Golden Deer & Jatayu ahead [E]',
    interactPromptHi: 'Swarna Mrig ka peecha karein',
    interactPromptEn: 'Confront the Golden Deer',
    npcs: [
      { id: 'sita', role: 'sita', name: 'Mata Sita', x: 340, y: 0, facing: 1 },
      { id: 'ravana_sadhu', role: 'ravana_sadhu', name: 'Ravana (Sadhu)', x: 520, y: 0, facing: -1 },
      { id: 'golden_deer', role: 'golden_deer', name: 'Swarna Mrig (Maricha)', x: 1080, y: 0, facing: -1 },
      { id: 'jatayu', role: 'jatayu', name: 'Jatayu', x: 960, y: -165, facing: 1 },
    ],
    enemies: [],
    idleBeat: {
      bannerTitle: 'JATAYU KA BALIDAN',
      bannerSub: 'Wings Against Darkness',
      durationSec: 6.5,
      panStartX: 520,
      panEndX: 920,
      line: {
        speakerHi: 'Jatayu',
        speakerEn: 'Jatayu',
        textHi: 'Jab tak mere pankhon mein praan hain, main Mata Sita ko Lanka nahi le jaane doonga!',
        textEn: 'As long as breath remains in my wings, I will not let Ravana take Mata Sita to Lanka!',
        audioFile: '/audio/film/ch4_jatayu.mp3',
      },
    },
    lines: [
      {
        speakerHi: 'Mata Sita',
        speakerEn: 'Mata Sita',
        textHi: 'He Nath! Us adbhut Swarna Mrig ko dekhiye — iski swarnim aabha kitni manmohak hai.',
        textEn: 'O Lord! Look at that wondrous golden deer—how radiant and enchanting it appears.',
        audioFile: '/audio/film/ch4_jatayu.mp3',
      },
      {
        speakerHi: 'Katha-Vachak (Narrator)',
        speakerEn: 'Narrator',
        textHi: 'Mayavi Maricha ki pukaar par Ram aur Lakshman van mein gaye. Sadhu vesh mein Ravana ne Sita ka haran kiya, aur veer Jatayu ne aakash mein Ravana se yuddha kar apna balidan diya!',
        textEn: 'Lured by Maricha’s cry, Rama and Lakshmana left the hut. Disguised as a sage, Ravana abducted Sita—and noble Jatayu fought him in the skies until his final breath!',
        audioFile: '/audio/film/ch4_jatayu.mp3',
      },
    ],
    completionHi: 'Sita Haran aur Jatayu Balidan ka Adhyay purna hua! Aage ki katha (Hanuman Milan aur Lanka Yuddha) agle bhaag mein!',
    completionEn: 'The Sita Haran & Jatayu Sacrifice arc concludes! Hanuman’s arrival & the War of Lanka await in Volume II!',
  },
];
