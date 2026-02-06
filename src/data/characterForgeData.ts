import type { SubRace } from '@/types/characterForge';

// Types for class and background data
export interface ClassDataInfo {
  description: string;
  hitDie: string;
  primaryAbility: string;
  savingThrows: string;
  cantripsKnown: number;
  spellsKnown: number;
  subclasses: { name: string; description: string; icon: string; color: string }[];
}

export interface BackgroundInfo {
  name: string;
  description: string;
  skillProficiencies: string[];
  toolProficiencies?: string[];
  languages?: number;
  equipment: string;
  feature: string;
  featureDescription: string;
}

export interface ClassInfo {
  name: string;
  description: string;
}

// Map bloodline names to their lineage image names for gender selection
export const bloodlineToLineageImageMap: Record<string, string> = {
  // Tiefling bloodlines -> lineage images
  'asmodeus tiefling': 'infernal-tiefling',
  'baalzebul tiefling': 'abyssal-tiefling',
  'zariel tiefling': 'chthonic-tiefling',
  'dispater tiefling': 'dispater-tiefling',
  'fierna tiefling': 'fierna-tiefling',
  'glasya tiefling': 'glasya-tiefling',
  'levistus tiefling': 'levistus-tiefling',
  'mammon tiefling': 'mammon-tiefling',
  'mephistopheles tiefling': 'mephistopheles-tiefling',
  'custom tiefling': 'tiefling',
  
  // Dwarf bloodlines
  'hill dwarf': 'hill-dwarf',
  'mountain dwarf': 'mountain-dwarf',
  
  // Elf bloodlines
  'high elf': 'high-elf',
  'wood elf': 'wood-elf',
  'dark elf': 'drow',
  'drow': 'drow',
  
  // Halfling bloodlines
  'lightfoot': 'lightfoot-halfling',
  'stout': 'stout-halfling',
  'lightfoot halfling': 'lightfoot-halfling',
  'stout halfling': 'stout-halfling',
  
  // Human bloodlines
  'standard human': 'human',
  'variant human': 'human',
  
  // Dragonborn bloodlines
  'chromatic': 'chromatic-dragonborn',
  'metallic': 'metallic-dragonborn',
  'chromatic dragonborn': 'chromatic-dragonborn',
  'metallic dragonborn': 'metallic-dragonborn',
  
  // Gnome bloodlines
  'forest gnome': 'forest-gnome',
  'rock gnome': 'rock-gnome',
  
  // Half-Elf bloodlines
  'half-elf (high)': 'half-elf',
  'half-elf (wood)': 'half-elf',
  
  // Half-Orc bloodlines
  'standard half-orc': 'half-orc',
  'mark of finding': 'half-orc',
  
  // Orc bloodlines
  'gruumsh orc': 'orc',
  'exiled orc': 'orc',
  
  // Goliath bloodlines
  'stone goliath': 'goliath',
  'cloud goliath': 'goliath',
  'storm goliath': 'goliath',
};

// Map bloodlines to their SRD-only class image folder and lineage name
// SRD 5.1 Creative Commons races: Human, Elf (High), Dwarf (Hill), Halfling (Lightfoot), 
// Dragonborn, Gnome (Rock), Half-Elf, Half-Orc, Tiefling
export const bloodlineToClassImageInfo: Record<string, { folder: string; lineage: string }> = {
  // Tiefling bloodlines -> all map to infernal (SRD only has infernal tiefling)
  'asmodeus tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'baalzebul tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'zariel tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'dispater tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'fierna tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'glasya tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'levistus tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'mammon tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'mephistopheles tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'custom tiefling': { folder: 'tieflings', lineage: 'infernal' },
  
  // Dwarf bloodlines -> all map to hill dwarf (SRD only has hill dwarf)
  'hill dwarf': { folder: 'dwarves', lineage: 'hill' },
  'mountain dwarf': { folder: 'dwarves', lineage: 'hill' },
  
  // Elf bloodlines -> all map to high elf (SRD only has high elf)
  'high elf': { folder: 'elves', lineage: 'high' },
  'wood elf': { folder: 'elves', lineage: 'high' },
  'dark elf': { folder: 'elves', lineage: 'high' },
  'drow': { folder: 'elves', lineage: 'high' },
  
  // Halfling bloodlines -> all map to lightfoot (SRD only has lightfoot)
  'lightfoot': { folder: 'halflings', lineage: 'lightfoot' },
  'stout': { folder: 'halflings', lineage: 'lightfoot' },
  'lightfoot halfling': { folder: 'halflings', lineage: 'lightfoot' },
  'stout halfling': { folder: 'halflings', lineage: 'lightfoot' },
  
  // Human bloodlines
  'standard human': { folder: 'humans', lineage: 'standard' },
  'variant human': { folder: 'humans', lineage: 'standard' },
  
  // Dragonborn bloodlines -> SRD has base dragonborn
  'chromatic': { folder: 'dragonborn', lineage: 'chromatic' },
  'metallic': { folder: 'dragonborn', lineage: 'chromatic' },
  'chromatic dragonborn': { folder: 'dragonborn', lineage: 'chromatic' },
  'metallic dragonborn': { folder: 'dragonborn', lineage: 'chromatic' },
  
  // Gnome bloodlines -> all map to rock gnome (SRD only has rock gnome)
  'forest gnome': { folder: 'gnomes', lineage: 'rock' },
  'rock gnome': { folder: 'gnomes', lineage: 'rock' },
  
  // Half-Elf bloodlines
  'half-elf (high)': { folder: 'half-elves', lineage: 'standard' },
  'half-elf (wood)': { folder: 'half-elves', lineage: 'standard' },
  
  // Half-Orc bloodlines
  'standard half-orc': { folder: 'half-orcs', lineage: 'standard' },
  'mark of finding': { folder: 'half-orcs', lineage: 'standard' },
  
  // Orc bloodlines -> map to half-orc (Orc not in SRD)
  'gruumsh orc': { folder: 'half-orcs', lineage: 'standard' },
  'exiled orc': { folder: 'half-orcs', lineage: 'standard' },
  
  // Goliath bloodlines -> not in SRD, default to human
  'stone goliath': { folder: 'humans', lineage: 'standard' },
  'cloud goliath': { folder: 'humans', lineage: 'standard' },
  'storm goliath': { folder: 'humans', lineage: 'standard' },
};

// Get the lineage image name for gender selection
export function getGenderImageName(subrace: SubRace): string {
  const subraceLower = subrace.name.toLowerCase();
  if (bloodlineToLineageImageMap[subraceLower]) {
    return bloodlineToLineageImageMap[subraceLower];
  }
  return subraceLower.replace(/\s+/g, '-');
}

// Get the class image path based on class, gender, and subrace
// Format: /images/classes/{folder}/{class}-{gender}-{lineage}.png
export function getClassImagePath(className: string, gender: 'male' | 'female' | null, subrace: SubRace | null): string {
  if (!gender || !subrace) {
    return `/images/classes/${className.toLowerCase()}-pfp.png`;
  }
  
  const subraceLower = subrace.name.toLowerCase();
  const imageInfo = bloodlineToClassImageInfo[subraceLower];
  
  if (imageInfo) {
    return `/images/classes/${imageInfo.folder}/${className.toLowerCase()}-${gender}-${imageInfo.lineage}.png`;
  }
  
  // Fallback to generic class image
  return `/images/classes/${className.toLowerCase()}-pfp.png`;
}

// Full class data with subclasses and cantrips known at level 1
export const classData: Record<string, ClassDataInfo> = {
  Barbarian: {
    description: 'A fierce warrior of primitive background who can enter a battle rage. Barbarians are defined by their rage, a state of primal fury that enhances their physical abilities beyond normal limits.',
    hitDie: 'd12',
    primaryAbility: 'Strength',
    savingThrows: 'Strength, Constitution',
    cantripsKnown: 0,
    spellsKnown: 0,
    subclasses: [
      { name: 'Path of the Berserker', description: 'A path of untrammeled fury, slick with blood', icon: '⚔️', color: '#dc2626' }
    ]
  },
  Bard: {
    description: 'An inspiring magician whose power echoes the music of creation. Bards use their artistic talents to weave magic through words and music.',
    hitDie: 'd8',
    primaryAbility: 'Charisma',
    savingThrows: 'Dexterity, Charisma',
    cantripsKnown: 2,
    spellsKnown: 4,
    subclasses: [
      { name: 'College of Lore', description: 'Pursues beauty and truth through knowledge', icon: '📚', color: '#22c55e' }
    ]
  },
  Cleric: {
    description: 'A priestly champion who wields divine magic in service of a higher power. Clerics are intermediaries between the mortal world and the distant planes of the gods.',
    hitDie: 'd8',
    primaryAbility: 'Wisdom',
    savingThrows: 'Wisdom, Charisma',
    cantripsKnown: 3,
    spellsKnown: 2,
    subclasses: [
      { name: 'Life Domain', description: 'Focuses on the vibrant positive energy of life', icon: '✨', color: '#fbbf24' }
    ]
  },
  Druid: {
    description: 'A priest of the Old Faith, wielding the powers of nature and adopting animal forms. Druids revere nature above all and gain their spells from the force of nature itself.',
    hitDie: 'd8',
    primaryAbility: 'Wisdom',
    savingThrows: 'Intelligence, Wisdom',
    cantripsKnown: 2,
    spellsKnown: 2,
    subclasses: [
      { name: 'Circle of the Land', description: 'Mystic connection to specific natural terrain', icon: '🌿', color: '#16a34a' }
    ]
  },
  Fighter: {
    description: 'A master of martial combat, skilled with a variety of weapons and armor. Fighters learn the basics of all combat styles and combine them into effective tactics.',
    hitDie: 'd10',
    primaryAbility: 'Strength or Dexterity',
    savingThrows: 'Strength, Constitution',
    cantripsKnown: 0,
    spellsKnown: 0,
    subclasses: [
      { name: 'Champion', description: 'Pursues physical excellence and deadly strikes', icon: '🏆', color: '#78716c' }
    ]
  },
  Monk: {
    description: 'A master of martial arts, harnessing the power of the body in pursuit of physical and spiritual perfection. Monks channel ki, a magical energy that flows through living bodies.',
    hitDie: 'd8',
    primaryAbility: 'Dexterity & Wisdom',
    savingThrows: 'Strength, Dexterity',
    cantripsKnown: 0,
    spellsKnown: 0,
    subclasses: [
      { name: 'Way of the Open Hand', description: 'Masters of unarmed martial combat', icon: '🤚', color: '#0ea5e9' }
    ]
  },
  Paladin: {
    description: 'A holy warrior bound to a sacred oath. Paladins combine martial prowess with divine magic to smite evil and protect the innocent.',
    hitDie: 'd10',
    primaryAbility: 'Strength & Charisma',
    savingThrows: 'Wisdom, Charisma',
    cantripsKnown: 0,
    spellsKnown: 0,
    subclasses: [
      { name: 'Oath of Devotion', description: 'Bound to the loftiest ideals of justice and virtue', icon: '⚜️', color: '#ffd700' }
    ]
  },
  Ranger: {
    description: 'A warrior who combats threats on the edges of civilization. Rangers combine martial prowess with wilderness skills and nature magic.',
    hitDie: 'd10',
    primaryAbility: 'Dexterity & Wisdom',
    savingThrows: 'Strength, Dexterity',
    cantripsKnown: 0,
    spellsKnown: 0,
    subclasses: [
      { name: 'Hunter', description: 'Accepts the challenge to protect civilization', icon: '🏹', color: '#22c55e' }
    ]
  },
  Rogue: {
    description: 'A scoundrel who uses stealth and trickery to overcome obstacles and enemies. Rogues rely on skill, stealth, and exploiting vulnerabilities.',
    hitDie: 'd8',
    primaryAbility: 'Dexterity',
    savingThrows: 'Dexterity, Intelligence',
    cantripsKnown: 0,
    spellsKnown: 0,
    subclasses: [
      { name: 'Thief', description: 'Hones skills in larceny and treasure hunting', icon: '🗝️', color: '#6b7280' }
    ]
  },
  Sorcerer: {
    description: 'A spellcaster who draws on inherent magic from a gift or bloodline. Sorcerers carry a magical birthright conferred upon them by an exotic origin.',
    hitDie: 'd6',
    primaryAbility: 'Charisma',
    savingThrows: 'Constitution, Charisma',
    cantripsKnown: 4,
    spellsKnown: 2,
    subclasses: [
      { name: 'Draconic Bloodline', description: 'Magic inherited from draconic ancestry', icon: '🐉', color: '#8b5cf6' }
    ]
  },
  Warlock: {
    description: 'A wielder of magic derived from a bargain with an extraplanar entity. Warlocks are seekers of knowledge that lies hidden in the fabric of the multiverse.',
    hitDie: 'd8',
    primaryAbility: 'Charisma',
    savingThrows: 'Wisdom, Charisma',
    cantripsKnown: 2,
    spellsKnown: 2,
    subclasses: [
      { name: 'The Fiend', description: 'Pact with a lord of the lower planes', icon: '🔥', color: '#7c3aed' }
    ]
  },
  Wizard: {
    description: 'A scholarly magic-user capable of manipulating the structures of reality. Wizards are supreme magic-users who learn their spells through dedicated study.',
    hitDie: 'd6',
    primaryAbility: 'Intelligence',
    savingThrows: 'Intelligence, Wisdom',
    cantripsKnown: 3,
    spellsKnown: 6,
    subclasses: [
      { name: 'School of Evocation', description: 'Masters spells that create powerful elemental effects', icon: '💥', color: '#3b82f6' }
    ]
  }
};

// SRD Backgrounds data
export const backgrounds: BackgroundInfo[] = [
  {
    name: 'Acolyte',
    description: 'You have spent your life in service to a temple, learning sacred rites and providing sacrifices to the gods.',
    skillProficiencies: ['Insight', 'Religion'],
    languages: 2,
    equipment: 'A holy symbol, prayer book, 5 sticks of incense, vestments, common clothes, and 15 gp',
    feature: 'Shelter of the Faithful',
    featureDescription: 'You and your companions can expect free healing and care at temples of your faith.'
  },
  {
    name: 'Charlatan',
    description: 'You have always had a way with people. You know what makes them tick and can tease out their desires.',
    skillProficiencies: ['Deception', 'Sleight of Hand'],
    toolProficiencies: ['Disguise kit', 'Forgery kit'],
    equipment: 'Fine clothes, disguise kit, tools of the con, and 15 gp',
    feature: 'False Identity',
    featureDescription: 'You have created a second identity including documentation, acquaintances, and disguises.'
  },
  {
    name: 'Criminal',
    description: 'You are an experienced criminal with a history of breaking the law and contacts within the criminal underworld.',
    skillProficiencies: ['Deception', 'Stealth'],
    toolProficiencies: ['Gaming set', 'Thieves\' tools'],
    equipment: 'A crowbar, dark common clothes with a hood, and 15 gp',
    feature: 'Criminal Contact',
    featureDescription: 'You have a reliable and trustworthy contact who acts as your liaison to a criminal network.'
  },
  {
    name: 'Entertainer',
    description: 'You thrive in front of an audience. You know how to entrance, entertain, and inspire those who watch you.',
    skillProficiencies: ['Acrobatics', 'Performance'],
    toolProficiencies: ['Disguise kit', 'Musical instrument'],
    equipment: 'A musical instrument, favor of an admirer, costume, and 15 gp',
    feature: 'By Popular Demand',
    featureDescription: 'You can always find a place to perform, receiving free lodging and food of a modest standard.'
  },
  {
    name: 'Folk Hero',
    description: 'You come from a humble background, but you are destined for much more. The common folk look to you as their champion.',
    skillProficiencies: ['Animal Handling', 'Survival'],
    toolProficiencies: ['Artisan\'s tools', 'Vehicles (land)'],
    equipment: 'Artisan\'s tools, shovel, iron pot, common clothes, and 10 gp',
    feature: 'Rustic Hospitality',
    featureDescription: 'Common folk will shield you from the law or anyone searching for you, hiding you in their homes.'
  },
  {
    name: 'Guild Artisan',
    description: 'You are a member of an artisan\'s guild, skilled in a particular field and closely associated with other artisans.',
    skillProficiencies: ['Insight', 'Persuasion'],
    toolProficiencies: ['Artisan\'s tools'],
    languages: 1,
    equipment: 'Artisan\'s tools, letter of introduction from guild, traveler\'s clothes, and 15 gp',
    feature: 'Guild Membership',
    featureDescription: 'Your guild offers lodging, food, and funeral support. You have access to powerful political connections.'
  },
  {
    name: 'Hermit',
    description: 'You lived in seclusion for a formative part of your life, in prayer, study, or some other form of contemplation.',
    skillProficiencies: ['Medicine', 'Religion'],
    toolProficiencies: ['Herbalism kit'],
    languages: 1,
    equipment: 'Scroll case with notes, winter blanket, common clothes, herbalism kit, and 5 gp',
    feature: 'Discovery',
    featureDescription: 'You have discovered a unique and powerful truth about the cosmos, the gods, or powerful beings.'
  },
  {
    name: 'Noble',
    description: 'You understand wealth, power, and privilege. You carry a noble title and your family owns land and collects taxes.',
    skillProficiencies: ['History', 'Persuasion'],
    toolProficiencies: ['Gaming set'],
    languages: 1,
    equipment: 'Fine clothes, signet ring, scroll of pedigree, and 25 gp',
    feature: 'Position of Privilege',
    featureDescription: 'People assume you have the right to be wherever you are. Common folk make every effort to accommodate you.'
  },
  {
    name: 'Outlander',
    description: 'You grew up in the wilds, far from civilization. You\'ve witnessed the migration of herds and survived harsh weather.',
    skillProficiencies: ['Athletics', 'Survival'],
    toolProficiencies: ['Musical instrument'],
    languages: 1,
    equipment: 'Staff, hunting trap, trophy from animal, traveler\'s clothes, and 10 gp',
    feature: 'Wanderer',
    featureDescription: 'You have an excellent memory for maps and geography, and can always find food and water for yourself and five others.'
  },
  {
    name: 'Sage',
    description: 'You spent years learning the lore of the multiverse. You have an appetite for knowledge that can never be sated.',
    skillProficiencies: ['Arcana', 'History'],
    languages: 2,
    equipment: 'Bottle of black ink, quill, small knife, letter from colleague, common clothes, and 10 gp',
    feature: 'Researcher',
    featureDescription: 'When you don\'t know information, you often know where and from whom you can obtain it.'
  },
  {
    name: 'Sailor',
    description: 'You sailed on a seagoing vessel, whether it was a pirate ship, a military vessel, or a merchant marine.',
    skillProficiencies: ['Athletics', 'Perception'],
    toolProficiencies: ['Navigator\'s tools', 'Vehicles (water)'],
    equipment: 'Belaying pin, 50 feet of rope, lucky charm, common clothes, and 10 gp',
    feature: 'Ship\'s Passage',
    featureDescription: 'You can secure free passage on a sailing ship for yourself and your companions.'
  },
  {
    name: 'Soldier',
    description: 'War has been your life for as long as you care to remember. You trained as a youth and studied the use of weapons.',
    skillProficiencies: ['Athletics', 'Intimidation'],
    toolProficiencies: ['Gaming set', 'Vehicles (land)'],
    equipment: 'Insignia of rank, trophy from fallen enemy, bone dice, common clothes, and 10 gp',
    feature: 'Military Rank',
    featureDescription: 'You have a military rank from your career as a soldier. Soldiers loyal to your former organization still recognize your authority.'
  },
  {
    name: 'Urchin',
    description: 'You grew up on the streets alone, orphaned, and poor. You survived despite hardship, developing skills to stay alive.',
    skillProficiencies: ['Sleight of Hand', 'Stealth'],
    toolProficiencies: ['Disguise kit', 'Thieves\' tools'],
    equipment: 'Small knife, map of your home city, pet mouse, token of your parents, common clothes, and 10 gp',
    feature: 'City Secrets',
    featureDescription: 'You know secret passages through cities that allow you to travel twice as fast when not in combat.'
  }
];

// Class list for carousel
export const classes: ClassInfo[] = [
  { name: 'Barbarian', description: 'A fierce warrior who can enter a battle rage' },
  { name: 'Bard', description: 'An inspiring magician whose music creates magic' },
  { name: 'Cleric', description: 'A priestly champion who wields divine magic' },
  { name: 'Druid', description: 'A priest of the Old Faith, wielding nature\'s power' },
  { name: 'Fighter', description: 'A master of martial combat, skilled with weapons' },
  { name: 'Monk', description: 'A master of martial arts, harnessing body\'s power' },
  { name: 'Paladin', description: 'A holy warrior bound to a sacred oath' },
  { name: 'Ranger', description: 'A warrior who combats threats on civilization\'s edge' },
  { name: 'Rogue', description: 'A scoundrel who uses stealth and trickery' },
  { name: 'Sorcerer', description: 'A spellcaster who draws on inherent magic' },
  { name: 'Warlock', description: 'A wielder of magic derived from a bargain' },
  { name: 'Wizard', description: 'A scholarly magic-user of arcane power' }
];

export const totalClasses = classes.length;
export const totalBackgrounds = backgrounds.length;
