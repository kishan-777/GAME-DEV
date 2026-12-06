import type { StoryBeat } from './cinematic';
import type { WeaponType } from '../game/combat';

export type Lang = 'hi' | 'en';

export interface DialogueLine {
  speakerHi: string;
  speakerEn: string;
  textHi: string;
  textEn: string;
  voiceHi?: string;
  voiceEn?: string;
  audioFile?: string;
}

export interface ChapterDef {
  id: number;
  titleHi: string;
  subtitleHi: string;
  heroRole: 'ravana' | 'rama';
  weapon: WeaponType;
  weaponLabel: string;
  hasBattle: boolean;
  startHour: number;
  spawn: { x: number; z: number };
  target: { x: number; z: number };
  objectiveHi: string;
  objectiveEn: string;
  battleObjectiveHi?: string;
  battleObjectiveEn?: string;
  interactPromptHi: string;
  interactPromptEn: string;
  idleBeat: StoryBeat;
  lines: DialogueLine[];
  completionHi: string;
  completionEn: string;
}

export const PROLOGUE_BEATS: StoryBeat[] = [
  {
    bannerTitle: 'BRAHMA • VISHNU • MAHESH',
    bannerSub: 'The Trimurti & Cosmic Creation',
    durationSec: 6.5,
    camFocus: { x: 0, y: 8, z: -78 },
    camRadius: 22,
    camHeight: 12,
    line: {
      speakerHi: 'Katha-Vachak (Narrator)',
      speakerEn: 'Narrator',
      textHi: 'Brahmand ke aarambh mein Brahma ne srishti rachi, Vishnu ne palan kiya, aur Mahesh ne santulan banaya — kintu Devasur Sangram ne swarg ko hila diya.',
      textEn: 'At the dawn of the cosmos, Brahma created, Vishnu sustained, and Mahesh balanced—yet the war between Devas and Asuras shook the heavens.',
      voiceHi: '/audio/voices/pro_1_hi.mp3',
      voiceEn: '/audio/voices/pro_1_en.mp3',
      audioFile: '/audio/film/intro_cosmic.mp3',
    },
  },
  {
    bannerTitle: 'ASURAS vs. INDRA DEV',
    bannerSub: 'The First Celestial Battle',
    durationSec: 6.5,
    camFocus: { x: -48, y: 4, z: -28 },
    camRadius: 16,
    camHeight: 6,
    line: {
      speakerHi: 'Katha-Vachak (Narrator)',
      speakerEn: 'Narrator',
      textHi: 'Himshikhar par Indra Dev aur Asura sena ke beech bhishan yuddha chhida. Parajit Asuraon ne apna pratishodh lene ka sankalp liya.',
      textEn: 'Upon the frozen peaks, a fierce battle raged between Indra Dev and the Asuras. Defeated, the Asuras vowed to rise again.',
      voiceHi: '/audio/voices/pro_2_hi.mp3',
      voiceEn: '/audio/voices/pro_2_en.mp3',
      audioFile: '/audio/film/intro_cosmic.mp3',
    },
  },
  {
    bannerTitle: 'RAVANA KI TAPASYA',
    bannerSub: 'Lord Brahma Grants The Boon — March to Lanka',
    durationSec: 7.0,
    camFocus: { x: -48, y: 4.5, z: -28 },
    camRadius: 12,
    camHeight: 4,
    line: {
      speakerHi: 'Katha-Vachak (Narrator)',
      speakerEn: 'Narrator',
      textHi: 'Kathor tapasya se prasanna hokar Brahma Ji ne Ravana ko amarata ka vardaan diya. Ab ahankar se bhara Ravana, Kubera se Swarna Lanka chheenne nikal pada!',
      textEn: 'Pleased by his severe penance, Lord Brahma granted Ravana his boon. Empowered and proud, Ravana marches to seize Golden Lanka from Kubera!',
      voiceHi: '/audio/voices/pro_3_hi.mp3',
      voiceEn: '/audio/voices/pro_3_en.mp3',
      audioFile: '/audio/film/tapasya_brahma.mp3',
    },
  },
];

export const CHAPTERS: ChapterDef[] = [
  {
    id: 1,
    titleHi: 'Adhyay 1: Ravan Tapasya aur Lanka Vijay',
    subtitleHi: 'Battle Kuber’s guards & claim Golden Lanka',
    heroRole: 'ravana',
    weapon: 'sword',
    weaponLabel: '⚔️ Chandrahasa Sword',
    hasBattle: true,
    startHour: 17.6,
    spawn: { x: -24, z: -28 },
    target: { x: -48, z: -28 },
    objectiveHi: 'Chandrahasa Talwar [Click/F] se Kubera ke sainikon ko parajit karein',
    objectiveEn: 'Defeat Kubera’s guards using Chandrahasa Sword [Click/F]',
    battleObjectiveHi: 'Sainik parajit! Ab Kubera se samvaad karein [E]',
    battleObjectiveEn: 'Guards defeated! Confront Kubera at the Citadel [E]',
    interactPromptHi: 'Kubera ko lalkarein',
    interactPromptEn: 'Confront Kubera',
    idleBeat: {
      bannerTitle: 'LANKA KA SINHASAN',
      bannerSub: 'Ravana’s Ambition Grows',
      durationSec: 7.0,
      camFocus: { x: -48, y: 4, z: -28 },
      camRadius: 15,
      camHeight: 7,
      line: {
        speakerHi: 'Ravan',
        speakerEn: 'Ravan',
        textHi: 'Swarna Lanka par ab keval mera adhikar hoga! Koi Dev ya Yaksha mere Chandrahasa ke aage tik nahi sakta.',
        textEn: 'Golden Lanka shall belong to me alone! Neither Deva nor Yaksha can stand before my Chandrahasa.',
        voiceHi: '/audio/voices/idle_1_hi.mp3',
        voiceEn: '/audio/voices/idle_1_en.mp3',
        audioFile: '/audio/film/lanka_kubera.mp3',
      },
    },
    lines: [
      {
        speakerHi: 'Kuber',
        speakerEn: 'Kubera',
        textHi: 'Ravan! Brahma ke vardaan ka yeh kaisa durupyog hai? Adharma ke marg par chalta hua tu apna hi vinash bula raha hai.',
        textEn: 'Ravana! How dare you misuse Brahma’s boon? Walking the path of adharma, you invite your own downfall.',
        voiceHi: '/audio/voices/ch1_1_hi.mp3',
        voiceEn: '/audio/voices/ch1_1_en.mp3',
        audioFile: '/audio/film/lanka_kubera.mp3',
      },
      {
        speakerHi: 'Ravan',
        speakerEn: 'Ravana',
        textHi: 'Ab Lanka ka Samrat main hoon! Koi Dev ya Yaksha mere Chandrahasa ke aage tik nahi sakta.',
        textEn: 'I am the Emperor of Lanka now! Neither Deva nor Yaksha can stand before my Chandrahasa.',
        voiceHi: '/audio/voices/ch1_2_hi.mp3',
        voiceEn: '/audio/voices/ch1_2_en.mp3',
        audioFile: '/audio/film/tapasya_brahma.mp3',
      },
    ],
    completionHi: 'Ravana ne Lanka par adhikar kar liya. Ab katha Ayodhya aur Shri Rama ke Vanvaas ki aur badhti hai!',
    completionEn: 'Ravana seized Lanka. Now the epic shifts to Ayodhya and Shri Rama’s Vanvaas!',
  },
  {
    id: 2,
    titleHi: 'Adhyay 2: Ayodhya se Vangaman',
    subtitleHi: 'Shri Rama, Mata Sita & Lakshmana enter the forest',
    heroRole: 'rama',
    weapon: 'bow',
    weaponLabel: '🏹 Kodanda Bow',
    hasBattle: false,
    startHour: 8.5,
    spawn: { x: 0, z: -88 },
    target: { x: 0, z: -72 },
    objectiveHi: 'Van-Dwaar paar karke Lakshmana se samvaad karein [E]',
    objectiveEn: 'Walk through the Forest Gate and speak with Lakshmana [E]',
    interactPromptHi: 'Lakshmana se samvaad karein',
    interactPromptEn: 'Speak with Lakshmana',
    idleBeat: {
      bannerTitle: 'PITASHRI KA VACHAN',
      bannerSub: 'Fourteen Years of Vanvaas',
      durationSec: 6.5,
      camFocus: { x: 0, y: 3, z: -78 },
      camRadius: 14,
      camHeight: 5,
      line: {
        speakerHi: 'Shri Ram',
        speakerEn: 'Shri Ram',
        textHi: 'Raghukul reet sada chali aayi... praan jaaye par vachan na jaayi.',
        textEn: 'Such is the timeless code of the Raghu dynasty... life may depart, but a promise never breaks.',
        voiceHi: '/audio/voices/idle_2_hi.mp3',
        voiceEn: '/audio/voices/idle_2_en.mp3',
        audioFile: '/audio/film/ch1_vangaman.mp3',
      },
    },
    lines: [
      {
        speakerHi: 'Shri Rama',
        speakerEn: 'Shri Rama',
        textHi: 'Lakshmana, pitashri ke vachan ki raksha hi hamara param dharma hai. Chaudah varsh ka yeh vanvaas humein satya ka marg dikhayega.',
        textEn: 'Lakshmana, upholding our father’s word is our highest duty. These fourteen years will guide us on the path of truth.',
        voiceHi: '/audio/voices/ch2_1_hi.mp3',
        voiceEn: '/audio/voices/ch2_1_en.mp3',
        audioFile: '/audio/film/ch1_vangaman.mp3',
      },
      {
        speakerHi: 'Lakshmana',
        speakerEn: 'Lakshmana',
        textHi: 'Bhaiya, jahan aap aur bhabhi Sita hain, wahi mere liye Ayodhya hai. Main sadaiv aapki raksha mein tatpar hoon.',
        textEn: 'Brother, wherever you and Sita are, that is Ayodhya to me. I stand ready to protect you always.',
        voiceHi: '/audio/voices/ch2_2_hi.mp3',
        voiceEn: '/audio/voices/ch2_2_en.mp3',
        audioFile: '/audio/film/ch1_vangaman.mp3',
      },
    ],
    completionHi: 'Vanvaas ki paavan yatra aarambh hui. Agla padaav — Chitrakoot aur Dandakaranya.',
    completionEn: 'The sacred exile begins. Next destination — Chitrakoot & Dandakaranya.',
  },
  {
    id: 3,
    titleHi: 'Adhyay 3: Chitrakoot aur Viradha Yuddha',
    subtitleHi: 'Defeat the Forest Giant & receive Ashram blessings',
    heroRole: 'rama',
    weapon: 'bow',
    weaponLabel: '🏹 Kodanda Bow',
    hasBattle: true,
    startHour: 13.5,
    spawn: { x: -16, z: -48 },
    target: { x: -48, z: -28 },
    objectiveHi: 'Kodanda Dhanush [Click/F] se Vishaal Rakshasa Viradha ko parajit karein',
    objectiveEn: 'Defeat the Forest Giant Viradha using Kodanda Bow [Click/F]',
    battleObjectiveHi: 'Rakshasa samapt! Ab Chitrakoot Mandir mein darshan karein [E]',
    battleObjectiveEn: 'Giant defeated! Offer prayers at Chitrakoot Shrine [E]',
    interactPromptHi: 'Chitrakoot Mandir mein darshan karein',
    interactPromptEn: 'Offer prayers at Chitrakoot Shrine',
    idleBeat: {
      bannerTitle: 'DANDAKARANYA TAPOVAN',
      bannerSub: 'Where Sages & Demons Cross Paths',
      durationSec: 6.5,
      camFocus: { x: -48, y: 3, z: -28 },
      camRadius: 15,
      camHeight: 6,
      line: {
        speakerHi: 'Mata Sita',
        speakerEn: 'Mata Sita',
        textHi: 'Is ghor van mein bhi aapka dhanush aur dhairya hamari sabse badi shakti hai, Nath.',
        textEn: 'Even in this deep forest, your bow and steadfast calm are our greatest strength, my Lord.',
        voiceHi: '/audio/voices/idle_3_hi.mp3',
        voiceEn: '/audio/voices/idle_3_en.mp3',
        audioFile: '/audio/film/ch2_giant.mp3',
      },
    },
    lines: [
      {
        speakerHi: 'Mata Sita',
        speakerEn: 'Mata Sita',
        textHi: 'Nath, aapne is bhayanak van-rakshasa se rishiyon ki raksha ki. Chitrakoot ka yeh tapovan ab surakshit hai.',
        textEn: 'My Lord, you protected the sages from that terrifying forest giant. Chitrakoot is safe once more.',
        voiceHi: '/audio/voices/ch3_1_hi.mp3',
        voiceEn: '/audio/voices/ch3_1_en.mp3',
        audioFile: '/audio/film/ch2_giant.mp3',
      },
      {
        speakerHi: 'Shri Rama',
        speakerEn: 'Shri Rama',
        textHi: 'Bharata, tum Ayodhya laut kar rajya sambhalo. Ab hum Godavari tat par Panchavati ki aur badhenge.',
        textEn: 'Bharata, return and rule Ayodhya justly. We shall now journey toward Panchavati by the Godavari.',
        voiceHi: '/audio/voices/ch3_2_hi.mp3',
        voiceEn: '/audio/voices/ch3_2_en.mp3',
        audioFile: '/audio/film/ch2_giant.mp3',
      },
    ],
    completionHi: 'Chitrakoot ke darshan purna hue. Ab Godavari paar kar Panchavati chalein!',
    completionEn: 'Chitrakoot complete. Cross the Godavari to reach Panchavati!',
  },
  {
    id: 4,
    titleHi: 'Adhyay 4: Panchavati Kutia aur Rakshasa Yuddha',
    subtitleHi: 'Cross Godavari & defend the hermitage',
    heroRole: 'rama',
    weapon: 'bow',
    weaponLabel: '🏹 Kodanda Bow',
    hasBattle: true,
    startHour: 16.8,
    spawn: { x: 0, z: -8 },
    target: { x: 37, z: 44 },
    objectiveHi: 'Godavari setu paar kar Panchavati ke Rakshason ko parajit karein [Click/F]',
    objectiveEn: 'Cross the Godavari bridge & defeat the Rakshasas near Panchavati [Click/F]',
    battleObjectiveHi: 'Panchavati surakshit! Kutia ke paas Lakshmana se baat karein [E]',
    battleObjectiveEn: 'Panchavati secured! Speak with Lakshmana at the Kutia [E]',
    interactPromptHi: 'Panchavati Kutia ka nirikshan karein',
    interactPromptEn: 'Inspect Panchavati Hermitage',
    idleBeat: {
      bannerTitle: 'GODAVARI TAT • PANCHAVATI',
      bannerSub: 'A Serene Sanctuary Before the Storm',
      durationSec: 6.5,
      camFocus: { x: 42, y: 3, z: 48 },
      camRadius: 15,
      camHeight: 6,
      line: {
        speakerHi: 'Lakshman',
        speakerEn: 'Lakshman',
        textHi: 'Godavari ki nirmal dhara aur Panchavati ki chhaya mein yeh parnakuti swarg se kam nahi.',
        textEn: 'Beside the pure waters of the Godavari, this hermitage in Panchavati is no less than heaven.',
        voiceHi: '/audio/voices/idle_4_hi.mp3',
        voiceEn: '/audio/voices/idle_4_en.mp3',
        audioFile: '/audio/film/ch3_panchavati.mp3',
      },
    },
    lines: [
      {
        speakerHi: 'Lakshmana',
        speakerEn: 'Lakshmana',
        textHi: 'Bhaiya, Khara-Dushana ki sena parajit ho chuki hai. Shurpanakha apmanit hokar Lanka laut gayi hai.',
        textEn: 'Brother, Khara and Dushana’s forces are defeated. Shurpanakha has fled back to Lanka.',
        voiceHi: '/audio/voices/ch4_1_hi.mp3',
        voiceEn: '/audio/voices/ch4_1_en.mp3',
        audioFile: '/audio/film/ch3_panchavati.mp3',
      },
      {
        speakerHi: 'Shri Rama',
        speakerEn: 'Shri Rama',
        textHi: 'Satark rehna Lakshmana — ab Ravana avashya hi koi mayavi chhal rachega.',
        textEn: 'Stay vigilant, Lakshmana—Ravana will surely devise a treacherous illusion next.',
        voiceHi: '/audio/voices/ch4_2_hi.mp3',
        voiceEn: '/audio/voices/ch4_2_en.mp3',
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
    heroRole: 'rama',
    weapon: 'bow',
    weaponLabel: '🏹 Kodanda Bow',
    hasBattle: false,
    startHour: 18.6,
    spawn: { x: 37, z: 42 },
    target: { x: 64, z: 54 },
    objectiveHi: 'Purva van mein Swarna Mrig ke paas jaayein [E]',
    objectiveEn: 'Approach the Golden Deer in the eastern glade [E]',
    interactPromptHi: 'Swarna Mrig ka peecha karein',
    interactPromptEn: 'Confront the Golden Deer',
    idleBeat: {
      bannerTitle: 'JATAYU KA BALIDAN',
      bannerSub: 'Wings Against Darkness',
      durationSec: 6.5,
      camFocus: { x: 64, y: 5, z: 54 },
      camRadius: 16,
      camHeight: 7,
      line: {
        speakerHi: 'Jatayu',
        speakerEn: 'Jatayu',
        textHi: 'Jab tak mere pankhon mein praan hain, main Mata Sita ko Lanka nahi le jaane doonga!',
        textEn: 'As long as breath remains in my wings, I will not let Ravan take Mata Sita to Lanka!',
        voiceHi: '/audio/voices/idle_5_hi.mp3',
        voiceEn: '/audio/voices/idle_5_en.mp3',
        audioFile: '/audio/film/ch4_jatayu.mp3',
      },
    },
    lines: [
      {
        speakerHi: 'Mata Sita',
        speakerEn: 'Mata Sita',
        textHi: 'He Nath! Us adbhut Swarna Mrig ko dekhiye — iski swarnim aabha kitni manmohak hai.',
        textEn: 'O Lord! Look at that wondrous golden deer—how radiant and enchanting it appears.',
        voiceHi: '/audio/voices/ch5_1_hi.mp3',
        voiceEn: '/audio/voices/ch5_1_en.mp3',
        audioFile: '/audio/film/ch4_jatayu.mp3',
      },
      {
        speakerHi: 'Katha-Vachak (Narrator)',
        speakerEn: 'Narrator',
        textHi: 'Mayavi Maricha ki pukaar par Ram aur Lakshman van mein gaye. Sadhu vesh mein Ravana ne Sita ka haran kiya, aur veer Jatayu ne aakash mein Ravana se yuddha kar apna balidan diya!',
        textEn: 'Lured by Maricha’s cry, Rama and Lakshmana left the hut. Disguised as a sage, Ravana abducted Sita—and noble Jatayu fought him in the skies until his final breath!',
        voiceHi: '/audio/voices/ch5_2_hi.mp3',
        voiceEn: '/audio/voices/ch5_2_en.mp3',
        audioFile: '/audio/film/ch4_jatayu.mp3',
      },
    ],
    completionHi: 'Sita Haran aur Jatayu Balidan ka Adhyay purna hua! Aage ki katha (Hanuman Milan aur Lanka Yuddha) agle bhaag mein!',
    completionEn: 'The Sita Haran & Jatayu Sacrifice arc concludes! Hanuman’s arrival & the War of Lanka await in Volume II!',
  },
];
