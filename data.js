/**
 * D&D 5.5e (2024 Player's Handbook) Reference Data, Schema, and Rules Engine
 * Offline-first, vanilla JS, zero external dependencies.
 */

window.DND2024 = (function () {
  'use strict';

  const ABILITIES = [
    { key: 'str', label: 'Strength', abbr: 'STR' },
    { key: 'dex', label: 'Dexterity', abbr: 'DEX' },
    { key: 'con', label: 'Constitution', abbr: 'CON' },
    { key: 'int', label: 'Intelligence', abbr: 'INT' },
    { key: 'wis', label: 'Wisdom', abbr: 'WIS' },
    { key: 'cha', label: 'Charisma', abbr: 'CHA' }
  ];

  const SKILLS = [
    { key: 'acrobatics', label: 'Acrobatics', ability: 'dex' },
    { key: 'animalHandling', label: 'Animal Handling', ability: 'wis' },
    { key: 'arcana', label: 'Arcana', ability: 'int' },
    { key: 'athletics', label: 'Athletics', ability: 'str' },
    { key: 'deception', label: 'Deception', ability: 'cha' },
    { key: 'history', label: 'History', ability: 'int' },
    { key: 'insight', label: 'Insight', ability: 'wis' },
    { key: 'intimidation', label: 'Intimidation', ability: 'cha' },
    { key: 'investigation', label: 'Investigation', ability: 'int' },
    { key: 'medicine', label: 'Medicine', ability: 'wis' },
    { key: 'nature', label: 'Nature', ability: 'int' },
    { key: 'perception', label: 'Perception', ability: 'wis' },
    { key: 'performance', label: 'Performance', ability: 'cha' },
    { key: 'persuasion', label: 'Persuasion', ability: 'cha' },
    { key: 'religion', label: 'Religion', ability: 'int' },
    { key: 'sleightOfHand', label: 'Sleight of Hand', ability: 'dex' },
    { key: 'stealth', label: 'Stealth', ability: 'dex' },
    { key: 'survival', label: 'Survival', ability: 'wis' }
  ];

  const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

  const POINT_BUY_COSTS = {
    8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9
  };

  const POINT_BUY_BUDGET = 27;

  const CLASSES = {
    Barbarian: {
      hitDie: 'd12',
      saves: ['str', 'con'],
      spellAbility: '',
      casterType: 'none',
      armorProf: 'Light, Medium, Shields',
      weaponProf: 'Simple, Martial',
      subclasses: ['Path of the Berserker', 'Path of the Wild Heart', 'Path of the World Tree', 'Path of the Zealot'],
      level1Features: 'Rage, Unarmored Defense, Weapon Mastery',
      recommendedStats: { str: 15, dex: 13, con: 14, int: 10, wis: 12, cha: 8 }
    },
    Bard: {
      hitDie: 'd8',
      saves: ['dex', 'cha'],
      spellAbility: 'cha',
      casterType: 'full',
      armorProf: 'Light',
      weaponProf: 'Simple',
      subclasses: ['College of Dance', 'College of Glamour', 'College of Lore', 'College of Valor'],
      level1Features: 'Bardic Inspiration, Spellcasting',
      recommendedStats: { str: 8, dex: 14, con: 13, int: 12, wis: 10, cha: 15 }
    },
    Cleric: {
      hitDie: 'd8',
      saves: ['wis', 'cha'],
      spellAbility: 'wis',
      casterType: 'full',
      armorProf: 'Light, Medium, Shields',
      weaponProf: 'Simple',
      subclasses: ['Life Domain', 'Light Domain', 'Trickery Domain', 'War Domain'],
      level1Features: 'Spellcasting, Divine Order',
      recommendedStats: { str: 14, dex: 8, con: 13, int: 10, wis: 15, cha: 12 }
    },
    Druid: {
      hitDie: 'd8',
      saves: ['int', 'wis'],
      spellAbility: 'wis',
      casterType: 'full',
      armorProf: 'Light, Shields',
      weaponProf: 'Simple',
      subclasses: ['Circle of the Land', 'Circle of the Moon', 'Circle of the Sea', 'Circle of the Stars'],
      level1Features: 'Spellcasting, Druidic, Primal Order',
      recommendedStats: { str: 8, dex: 12, con: 14, int: 13, wis: 15, cha: 10 }
    },
    Fighter: {
      hitDie: 'd10',
      saves: ['str', 'con'],
      spellAbility: '',
      casterType: 'none',
      armorProf: 'Light, Medium, Heavy, Shields',
      weaponProf: 'Simple, Martial',
      subclasses: ['Battle Master', 'Champion', 'Eldritch Knight', 'Psi Warrior'],
      level1Features: 'Fighting Style, Second Wind, Weapon Mastery',
      recommendedStats: { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 }
    },
    Monk: {
      hitDie: 'd8',
      saves: ['str', 'dex'],
      spellAbility: '',
      casterType: 'none',
      armorProf: 'None',
      weaponProf: 'Simple, Martial (Light)',
      subclasses: ['Warrior of Mercy', 'Warrior of Shadow', 'Warrior of the Elements', 'Warrior of the Open Hand'],
      level1Features: 'Martial Arts, Unarmored Defense',
      recommendedStats: { str: 12, dex: 15, con: 13, int: 10, wis: 14, cha: 8 }
    },
    Paladin: {
      hitDie: 'd10',
      saves: ['wis', 'cha'],
      spellAbility: 'cha',
      casterType: 'half',
      armorProf: 'Light, Medium, Heavy, Shields',
      weaponProf: 'Simple, Martial',
      subclasses: ['Oath of Devotion', 'Oath of Glory', 'Oath of the Ancients', 'Oath of Vengeance'],
      level1Features: 'Lay on Hands, Spellcasting, Weapon Mastery',
      recommendedStats: { str: 15, dex: 10, con: 13, int: 8, wis: 12, cha: 14 }
    },
    Ranger: {
      hitDie: 'd10',
      saves: ['str', 'dex'],
      spellAbility: 'wis',
      casterType: 'half',
      armorProf: 'Light, Medium, Shields',
      weaponProf: 'Simple, Martial',
      subclasses: ['Beast Master', 'Fey Wanderer', 'Gloom Stalker', 'Hunter'],
      level1Features: 'Spellcasting, Favored Enemy, Weapon Mastery',
      recommendedStats: { str: 12, dex: 15, con: 13, int: 8, wis: 14, cha: 10 }
    },
    Rogue: {
      hitDie: 'd8',
      saves: ['dex', 'int'],
      spellAbility: '',
      casterType: 'none',
      armorProf: 'Light',
      weaponProf: 'Simple, Martial (Finesse or Light)',
      subclasses: ['Arcane Trickster', 'Assassin', 'Soulknife', 'Thief'],
      level1Features: 'Expertise, Sneak Attack, Thieves\' Cant, Weapon Mastery',
      recommendedStats: { str: 8, dex: 15, con: 14, int: 12, wis: 13, cha: 10 }
    },
    Sorcerer: {
      hitDie: 'd6',
      saves: ['con', 'cha'],
      spellAbility: 'cha',
      casterType: 'full',
      armorProf: 'None',
      weaponProf: 'Simple',
      subclasses: ['Aberrant Sorcery', 'Clockwork Sorcery', 'Draconic Sorcery', 'Wild Magic Sorcery'],
      level1Features: 'Spellcasting, Innate Sorcery',
      recommendedStats: { str: 8, dex: 13, con: 14, int: 10, wis: 12, cha: 15 }
    },
    Warlock: {
      hitDie: 'd8',
      saves: ['wis', 'cha'],
      spellAbility: 'cha',
      casterType: 'pact',
      armorProf: 'Light',
      weaponProf: 'Simple',
      subclasses: ['Archfey Patron', 'Celestial Patron', 'Fiend Patron', 'Great Old One Patron'],
      level1Features: 'Eldritch Invocations, Pact Magic',
      recommendedStats: { str: 8, dex: 13, con: 14, int: 12, wis: 10, cha: 15 }
    },
    Wizard: {
      hitDie: 'd6',
      saves: ['int', 'wis'],
      spellAbility: 'int',
      casterType: 'full',
      armorProf: 'None',
      weaponProf: 'Simple',
      subclasses: ['Abjurer', 'Diviner', 'Evoker', 'Illusionist'],
      level1Features: 'Spellcasting, Ritual Adept, Arcane Recovery',
      recommendedStats: { str: 8, dex: 12, con: 13, int: 15, wis: 14, cha: 10 }
    }
  };

  const SPECIES = {
    Aasimar: {
      speed: 30,
      traits: 'Celestial Resistance (Necrotic, Radiant); Darkvision (60 ft); Healing Hands; Light Bearer (Light cantrip); Celestial Revelation (Lv 3)'
    },
    Dragonborn: {
      speed: 30,
      traits: 'Draconic Ancestry; Breath Weapon; Damage Resistance; Darkvision (60 ft); Draconic Flight (Lv 5)'
    },
    Drow: {
      speed: 30,
      traits: 'Darkvision (120 ft); Drow Lineage (Dancing Lights cantrip, Faerie Fire Lv 3, Darkness Lv 5); Fey Ancestry (adv. vs Charmed); Keen Senses (Insight, Perception, or Survival); Trance (4 hr long rest)'
    },
    Dwarf: {
      speed: 30,
      traits: 'Darkvision (120 ft); Dwarven Resilience (Poison resistance, adv. vs Poisoned); Dwarven Toughness (+1 HP/level); Stonecunning (Tremorsense 60 ft)'
    },
    Elf: {
      speed: 30,
      traits: 'Darkvision (60 ft); Elven Lineage (Drow/High/Wood); Fey Ancestry (adv. vs Charmed); Keen Senses (Insight, Perception, or Survival); Trance (4 hr long rest)'
    },
    'Elf (High)': {
      speed: 30,
      traits: 'Darkvision (60 ft); High Elf Lineage (Prestidigitation cantrip, Detect Magic Lv 3, Misty Step Lv 5); Fey Ancestry (adv. vs Charmed); Keen Senses; Trance (4 hr long rest)'
    },
    'Elf (Wood)': {
      speed: 35,
      traits: 'Darkvision (60 ft); Wood Elf Lineage (Speed 35 ft, Druidcraft cantrip, Longstrider Lv 3, Pass without Trace Lv 5); Fey Ancestry (adv. vs Charmed); Keen Senses; Trance (4 hr long rest)'
    },
    Gnome: {
      speed: 30,
      traits: 'Darkvision (60 ft); Gnomish Cunning (adv. on INT, WIS, CHA saves); Gnomish Lineage (Forest or Rock)'
    },
    Goliath: {
      speed: 35,
      traits: 'Giant Ancestry (Cloud/Fire/Frost/Hill/Stone/Storm); Large Form (Lv 5); Powerful Build'
    },
    'Half-Elf': {
      speed: 30,
      traits: ''
    },
    Halfling: {
      speed: 30,
      traits: 'Brave (adv. vs Frightened); Halfling Nimbleness; Luck (reroll 1s on d20 Tests); Naturally Stealthy'
    },
    Human: {
      speed: 30,
      traits: 'Resourceful (Heroic Inspiration after Long Rest); Skillful (1 extra Skill proficiency); Versatile (1 extra Origin Feat)'
    },
    Orc: {
      speed: 30,
      traits: 'Adrenaline Rush (Dash as Bonus Action + Temp HP); Darkvision (120 ft); Relentless Endurance (drop to 1 HP instead of 0, 1/LR)'
    },
    Tiefling: {
      speed: 30,
      traits: 'Darkvision (60 ft); Fiendish Legacy (Abyssal/Chthonic/Infernal); Otherworldly Presence (Thaumaturgy cantrip)'
    }
  };

  const BACKGROUNDS = {
    Acolyte: { feat: 'Magic Initiate (Cleric)', skills: ['insight', 'religion'], abilities: ['int', 'wis', 'cha'], tool: 'Calligrapher\'s Supplies' },
    Artisan: { feat: 'Crafter', skills: ['investigation', 'persuasion'], abilities: ['str', 'dex', 'int'], tool: 'Artisan\'s Tools' },
    Charlatan: { feat: 'Skilled', skills: ['deception', 'sleightOfHand'], abilities: ['dex', 'con', 'cha'], tool: 'Forgery Kit' },
    Criminal: { feat: 'Alert', skills: ['sleightOfHand', 'stealth'], abilities: ['dex', 'con', 'int'], tool: 'Thieves\' Tools' },
    Entertainer: { feat: 'Musician', skills: ['acrobatics', 'performance'], abilities: ['str', 'dex', 'cha'], tool: 'Musical Instrument' },
    Farmer: { feat: 'Tough', skills: ['animalHandling', 'nature'], abilities: ['str', 'con', 'wis'], tool: 'Carpenter\'s Tools' },
    Guard: { feat: 'Alert', skills: ['athletics', 'perception'], abilities: ['str', 'int', 'wis'], tool: 'Gaming Set' },
    Guide: { feat: 'Magic Initiate (Druid)', skills: ['stealth', 'survival'], abilities: ['dex', 'con', 'wis'], tool: 'Cartographer\'s Tools' },
    Hermit: { feat: 'Healer', skills: ['medicine', 'religion'], abilities: ['con', 'wis', 'cha'], tool: 'Herbalism Kit' },
    Merchant: { feat: 'Lucky', skills: ['animalHandling', 'persuasion'], abilities: ['con', 'int', 'cha'], tool: 'Navigator\'s Tools' },
    Noble: { feat: 'Skilled', skills: ['history', 'persuasion'], abilities: ['str', 'int', 'cha'], tool: 'Gaming Set' },
    Sage: { feat: 'Magic Initiate (Wizard)', skills: ['arcana', 'history'], abilities: ['con', 'int', 'wis'], tool: 'Calligrapher\'s Supplies' },
    Sailor: { feat: 'Tavern Brawler', skills: ['acrobatics', 'perception'], abilities: ['str', 'dex', 'wis'], tool: 'Navigator\'s Tools' },
    Scribe: { feat: 'Skilled', skills: ['investigation', 'perception'], abilities: ['dex', 'int', 'wis'], tool: 'Calligrapher\'s Supplies' },
    Soldier: { feat: 'Savage Attacker', skills: ['athletics', 'intimidation'], abilities: ['str', 'dex', 'con'], tool: 'Gaming Set' },
    Wayfarer: { feat: 'Lucky', skills: ['insight', 'stealth'], abilities: ['dex', 'wis', 'cha'], tool: 'Thieves\' Tools' }
  };

  const ORIGIN_FEATS = [
    { name: 'Alert', summary: 'Add Proficiency Bonus to Initiative; may swap initiative with a willing ally.' },
    { name: 'Crafter', summary: 'Proficiency with 3 Artisan\'s Tools; 20% discount on nonmagical items; Fast Crafting.' },
    { name: 'Healer', summary: 'Battle Medic (expend Healer\'s Kit use to heal via Hit Die + PB); reroll 1s on healing dice.' },
    { name: 'Lucky', summary: 'Luck Points equal to PB; spend 1 to gain Advantage on a d20 Test or impose Disadvantage on an attack against you.' },
    { name: 'Magic Initiate (Cleric)', summary: '2 Cleric cantrips and 1 Level 1 Cleric spell (1 free cast/LR; can also cast with slots).' },
    { name: 'Magic Initiate (Druid)', summary: '2 Druid cantrips and 1 Level 1 Druid spell (1 free cast/LR; can also cast with slots).' },
    { name: 'Magic Initiate (Wizard)', summary: '2 Wizard cantrips and 1 Level 1 Wizard spell (1 free cast/LR; can also cast with slots).' },
    { name: 'Musician', summary: 'Proficiency with 3 Musical Instruments; grant Heroic Inspiration to PB allies after a Short or Long Rest.' },
    { name: 'Savage Attacker', summary: '1/turn on a weapon hit, roll the weapon\'s damage dice twice and use either roll.' },
    { name: 'Skilled', summary: 'Gain proficiency in any combination of 3 skills or tools.' },
    { name: 'Tavern Brawler', summary: 'Enhanced Unarmed Strike (1d4 + STR, reroll 1s); Improvised Weaponry; Push 5 ft 1/turn.' },
    { name: 'Tough', summary: 'Hit Point maximum increases by 2 × character level (and +2 each time you gain a level).' }
  ];

  const WEAPON_MASTERIES = {
    Cleave: '1/turn on hit, make another melee attack with this weapon vs. a 2nd creature within 5 ft (no ability mod to damage unless negative).',
    Graze: 'On a miss, deal damage equal to the ability modifier used for the attack roll (min 0).',
    Nick: 'Make the extra Light-weapon attack as part of the Attack action instead of a Bonus Action (1/turn).',
    Push: 'On hit, push a Large or smaller creature up to 10 ft straight away from you.',
    Sap: 'On hit, target has Disadvantage on its next attack roll before the start of your next turn.',
    Slow: 'On hit, reduce target\'s Speed by 10 ft until the start of your next turn.',
    Topple: 'On hit, target makes a CON save (DC 8 + PB + attack mod) or falls Prone.',
    Vex: 'On hit, gain Advantage on your next attack roll against that target before the end of your next turn.'
  };

  const WEAPONS = [
    // Simple Melee
    { name: 'Club', ability: 'str', damage: '1d4', damageType: 'Bludgeoning', mastery: 'Slow', notes: 'Light' },
    { name: 'Dagger', ability: 'dex', damage: '1d4', damageType: 'Piercing', mastery: 'Nick', notes: 'Finesse, Light, Thrown (20/60)' },
    { name: 'Greatclub', ability: 'str', damage: '1d8', damageType: 'Bludgeoning', mastery: 'Push', notes: 'Two-Handed' },
    { name: 'Handaxe', ability: 'str', damage: '1d6', damageType: 'Slashing', mastery: 'Vex', notes: 'Light, Thrown (20/60)' },
    { name: 'Javelin', ability: 'str', damage: '1d6', damageType: 'Piercing', mastery: 'Slow', notes: 'Thrown (30/120)' },
    { name: 'Light Hammer', ability: 'str', damage: '1d4', damageType: 'Bludgeoning', mastery: 'Nick', notes: 'Light, Thrown (20/60)' },
    { name: 'Mace', ability: 'str', damage: '1d6', damageType: 'Bludgeoning', mastery: 'Sap', notes: '' },
    { name: 'Quarterstaff', ability: 'str', damage: '1d6', damageType: 'Bludgeoning', mastery: 'Topple', notes: 'Versatile (1d8)' },
    { name: 'Sickle', ability: 'str', damage: '1d4', damageType: 'Slashing', mastery: 'Nick', notes: 'Light' },
    { name: 'Spear', ability: 'str', damage: '1d6', damageType: 'Piercing', mastery: 'Sap', notes: 'Thrown (20/60), Versatile (1d8)' },
    // Simple Ranged
    { name: 'Dart', ability: 'dex', damage: '1d4', damageType: 'Piercing', mastery: 'Vex', notes: 'Finesse, Thrown (20/60)' },
    { name: 'Light Crossbow', ability: 'dex', damage: '1d8', damageType: 'Piercing', mastery: 'Slow', notes: 'Ammunition (80/320), Loading, Two-Handed' },
    { name: 'Shortbow', ability: 'dex', damage: '1d6', damageType: 'Piercing', mastery: 'Vex', notes: 'Ammunition (80/320), Two-Handed' },
    { name: 'Sling', ability: 'dex', damage: '1d4', damageType: 'Bludgeoning', mastery: 'Slow', notes: 'Ammunition (30/120)' },
    // Martial Melee
    { name: 'Battleaxe', ability: 'str', damage: '1d8', damageType: 'Slashing', mastery: 'Topple', notes: 'Versatile (1d10)' },
    { name: 'Flail', ability: 'str', damage: '1d8', damageType: 'Bludgeoning', mastery: 'Sap', notes: '' },
    { name: 'Glaive', ability: 'str', damage: '1d10', damageType: 'Slashing', mastery: 'Graze', notes: 'Heavy, Reach, Two-Handed' },
    { name: 'Greataxe', ability: 'str', damage: '1d12', damageType: 'Slashing', mastery: 'Cleave', notes: 'Heavy, Two-Handed' },
    { name: 'Greatsword', ability: 'str', damage: '2d6', damageType: 'Slashing', mastery: 'Graze', notes: 'Heavy, Two-Handed' },
    { name: 'Halberd', ability: 'str', damage: '1d10', damageType: 'Slashing', mastery: 'Cleave', notes: 'Heavy, Reach, Two-Handed' },
    { name: 'Lance', ability: 'str', damage: '1d10', damageType: 'Piercing', mastery: 'Topple', notes: 'Heavy, Reach, Two-Handed (unmounted)' },
    { name: 'Longsword', ability: 'str', damage: '1d8', damageType: 'Slashing', mastery: 'Sap', notes: 'Versatile (1d10)' },
    { name: 'Maul', ability: 'str', damage: '2d6', damageType: 'Bludgeoning', mastery: 'Topple', notes: 'Heavy, Two-Handed' },
    { name: 'Morningstar', ability: 'str', damage: '1d8', damageType: 'Piercing', mastery: 'Sap', notes: '' },
    { name: 'Pike', ability: 'str', damage: '1d10', damageType: 'Piercing', mastery: 'Push', notes: 'Heavy, Reach, Two-Handed' },
    { name: 'Rapier', ability: 'dex', damage: '1d8', damageType: 'Piercing', mastery: 'Vex', notes: 'Finesse' },
    { name: 'Scimitar', ability: 'dex', damage: '1d6', damageType: 'Slashing', mastery: 'Nick', notes: 'Finesse, Light' },
    { name: 'Shortsword', ability: 'dex', damage: '1d6', damageType: 'Piercing', mastery: 'Vex', notes: 'Finesse, Light' },
    { name: 'Trident', ability: 'str', damage: '1d8', damageType: 'Piercing', mastery: 'Topple', notes: 'Thrown (20/60), Versatile (1d10)' },
    { name: 'War Pick', ability: 'str', damage: '1d8', damageType: 'Piercing', mastery: 'Sap', notes: 'Versatile (1d10)' },
    { name: 'Warhammer', ability: 'str', damage: '1d8', damageType: 'Bludgeoning', mastery: 'Push', notes: 'Versatile (1d10)' },
    { name: 'Whip', ability: 'dex', damage: '1d4', damageType: 'Slashing', mastery: 'Slow', notes: 'Finesse, Reach' },
    // Martial Ranged
    { name: 'Hand Crossbow', ability: 'dex', damage: '1d6', damageType: 'Piercing', mastery: 'Vex', notes: 'Ammunition (30/120), Light, Loading' },
    { name: 'Heavy Crossbow', ability: 'dex', damage: '1d10', damageType: 'Piercing', mastery: 'Push', notes: 'Ammunition (100/400), Heavy, Loading, Two-Handed' },
    { name: 'Longbow', ability: 'dex', damage: '1d8', damageType: 'Piercing', mastery: 'Slow', notes: 'Ammunition (150/600), Heavy, Two-Handed' },
    { name: 'Musket', ability: 'dex', damage: '1d12', damageType: 'Piercing', mastery: 'Slow', notes: 'Ammunition (40/120), Loading, Two-Handed' },
    { name: 'Pistol', ability: 'dex', damage: '1d10', damageType: 'Piercing', mastery: 'Vex', notes: 'Ammunition (30/90), Loading' },
    { name: 'Unarmed Strike', ability: 'str', damage: '1', damageType: 'Bludgeoning', mastery: '', notes: 'Damage, Grapple, or Shove' }
  ];

  const ARMOR_GROUPS = [
    { key: 'unarmored', label: 'Unarmored' },
    { key: 'light', label: 'Light Armor' },
    { key: 'medium', label: 'Medium Armor' },
    { key: 'heavy', label: 'Heavy Armor' }
  ];

  const SHIELD_WEIGHT = 6;

  const ARMOR_TYPES = [
    // Unarmored
    { id: 'none', name: 'Unarmored (10 + DEX)', shortName: 'Unarmored', gearName: '', weight: 0, group: 'unarmored', category: 'unarmored', base: 10, dexCap: null, strReq: 0, stealthDisadv: false, profReq: null, classReq: null },
    { id: 'unarmored_barb', name: 'Unarmored Defense – Barbarian (10 + DEX + CON)', shortName: 'Unarmored Defense (Barbarian)', gearName: '', weight: 0, group: 'unarmored', category: 'unarmored_con', base: 10, dexCap: null, strReq: 0, stealthDisadv: false, profReq: null, classReq: 'Barbarian' },
    { id: 'unarmored_monk', name: 'Unarmored Defense – Monk (10 + DEX + WIS)', shortName: 'Unarmored Defense (Monk)', gearName: '', weight: 0, group: 'unarmored', category: 'unarmored_wis', base: 10, dexCap: null, strReq: 0, stealthDisadv: false, profReq: null, classReq: 'Monk' },
    { id: 'mage_armor', name: 'Mage Armor / Draconic Resilience (13 + DEX)', shortName: 'Mage Armor / Draconic', gearName: '', weight: 0, group: 'unarmored', category: 'unarmored_mage', base: 13, dexCap: null, strReq: 0, stealthDisadv: false, profReq: null, classReq: null },
    // Light Armor
    { id: 'padded', name: 'Padded (11 + DEX, Stealth Disadv.)', shortName: 'Padded', gearName: 'Padded Armor', weight: 8, group: 'light', category: 'light', base: 11, dexCap: null, strReq: 0, stealthDisadv: true, profReq: 'light', classReq: null },
    { id: 'leather', name: 'Leather (11 + DEX)', shortName: 'Leather', gearName: 'Leather Armor', weight: 10, group: 'light', category: 'light', base: 11, dexCap: null, strReq: 0, stealthDisadv: false, profReq: 'light', classReq: null },
    { id: 'studded_leather', name: 'Studded Leather (12 + DEX)', shortName: 'Studded Leather', gearName: 'Studded Leather Armor', weight: 13, group: 'light', category: 'light', base: 12, dexCap: null, strReq: 0, stealthDisadv: false, profReq: 'light', classReq: null },
    // Medium Armor
    { id: 'hide', name: 'Hide (12 + DEX max 2)', shortName: 'Hide', gearName: 'Hide Armor', weight: 12, group: 'medium', category: 'medium', base: 12, dexCap: 2, strReq: 0, stealthDisadv: false, profReq: 'medium', classReq: null },
    { id: 'chain_shirt', name: 'Chain Shirt (13 + DEX max 2)', shortName: 'Chain Shirt', gearName: 'Chain Shirt', weight: 20, group: 'medium', category: 'medium', base: 13, dexCap: 2, strReq: 0, stealthDisadv: false, profReq: 'medium', classReq: null },
    { id: 'scale_mail', name: 'Scale Mail (14 + DEX max 2, Stealth Disadv.)', shortName: 'Scale Mail', gearName: 'Scale Mail', weight: 45, group: 'medium', category: 'medium', base: 14, dexCap: 2, strReq: 0, stealthDisadv: true, profReq: 'medium', classReq: null },
    { id: 'breastplate', name: 'Breastplate (14 + DEX max 2)', shortName: 'Breastplate', gearName: 'Breastplate', weight: 20, group: 'medium', category: 'medium', base: 14, dexCap: 2, strReq: 0, stealthDisadv: false, profReq: 'medium', classReq: null },
    { id: 'half_plate', name: 'Half Plate (15 + DEX max 2, Stealth Disadv.)', shortName: 'Half Plate', gearName: 'Half Plate Armor', weight: 40, group: 'medium', category: 'medium', base: 15, dexCap: 2, strReq: 0, stealthDisadv: true, profReq: 'medium', classReq: null },
    // Heavy Armor
    { id: 'ring_mail', name: 'Ring Mail (14, Stealth Disadv.)', shortName: 'Ring Mail', gearName: 'Ring Mail', weight: 40, group: 'heavy', category: 'heavy', base: 14, dexCap: 0, strReq: 0, stealthDisadv: true, profReq: 'heavy', classReq: null },
    { id: 'chain_mail', name: 'Chain Mail (16, STR 13, Stealth Disadv.)', shortName: 'Chain Mail', gearName: 'Chain Mail', weight: 55, group: 'heavy', category: 'heavy', base: 16, dexCap: 0, strReq: 13, stealthDisadv: true, profReq: 'heavy', classReq: null },
    { id: 'splint', name: 'Splint (17, STR 15, Stealth Disadv.)', shortName: 'Splint', gearName: 'Splint Armor', weight: 60, group: 'heavy', category: 'heavy', base: 17, dexCap: 0, strReq: 15, stealthDisadv: true, profReq: 'heavy', classReq: null },
    { id: 'plate', name: 'Plate (18, STR 15, Stealth Disadv.)', shortName: 'Plate', gearName: 'Plate Armor', weight: 65, group: 'heavy', category: 'heavy', base: 18, dexCap: 0, strReq: 15, stealthDisadv: true, profReq: 'heavy', classReq: null }
  ];

  // 2024 PHB Spell Slot Progression
  const FULL_CASTER_SLOTS = {
    1: [2,0,0,0,0,0,0,0,0], 2: [3,0,0,0,0,0,0,0,0], 3: [4,2,0,0,0,0,0,0,0],
    4: [4,3,0,0,0,0,0,0,0], 5: [4,3,2,0,0,0,0,0,0], 6: [4,3,3,0,0,0,0,0,0],
    7: [4,3,3,1,0,0,0,0,0], 8: [4,3,3,2,0,0,0,0,0], 9: [4,3,3,3,1,0,0,0,0],
    10:[4,3,3,3,2,0,0,0,0],11:[4,3,3,3,2,1,0,0,0],12:[4,3,3,3,2,1,0,0,0],
    13:[4,3,3,3,2,1,1,0,0],14:[4,3,3,3,2,1,1,0,0],15:[4,3,3,3,2,1,1,1,0],
    16:[4,3,3,3,2,1,1,1,0],17:[4,3,3,3,2,1,1,1,1],18:[4,3,3,3,3,1,1,1,1],
    19:[4,3,3,3,3,2,1,1,1],20:[4,3,3,3,3,2,2,1,1]
  };

  // 2024 PHB Paladin & Ranger start casting at Level 1!
  const HALF_CASTER_SLOTS = {
    1: [2,0,0,0,0,0,0,0,0], 2: [2,0,0,0,0,0,0,0,0], 3: [3,0,0,0,0,0,0,0,0],
    4: [3,0,0,0,0,0,0,0,0], 5: [4,2,0,0,0,0,0,0,0], 6: [4,2,0,0,0,0,0,0,0],
    7: [4,3,0,0,0,0,0,0,0], 8: [4,3,0,0,0,0,0,0,0], 9: [4,3,2,0,0,0,0,0,0],
    10:[4,3,2,0,0,0,0,0,0],11:[4,3,3,0,0,0,0,0,0],12:[4,3,3,0,0,0,0,0,0],
    13:[4,3,3,1,0,0,0,0,0],14:[4,3,3,1,0,0,0,0,0],15:[4,3,3,2,0,0,0,0,0],
    16:[4,3,3,2,0,0,0,0,0],17:[4,3,3,3,1,0,0,0,0],18:[4,3,3,3,1,0,0,0,0],
    19:[4,3,3,3,2,0,0,0,0],20:[4,3,3,3,2,0,0,0,0]
  };

  const PACT_MAGIC_SLOTS = {
    1: { level: 1, count: 1 }, 2: { level: 1, count: 2 }, 3: { level: 2, count: 2 },
    4: { level: 2, count: 2 }, 5: { level: 3, count: 2 }, 6: { level: 3, count: 2 },
    7: { level: 4, count: 2 }, 8: { level: 4, count: 2 }, 9: { level: 5, count: 2 },
    10:{ level: 5, count: 2 }, 11:{ level: 5, count: 3 }, 12:{ level: 5, count: 3 },
    13:{ level: 5, count: 3 }, 14:{ level: 5, count: 3 }, 15:{ level: 5, count: 3 },
    16:{ level: 5, count: 3 }, 17:{ level: 5, count: 4 }, 18:{ level: 5, count: 4 },
    19:{ level: 5, count: 4 }, 20:{ level: 5, count: 4 }
  };

  const ALIGNMENTS = [
    'Lawful Good', 'Neutral Good', 'Chaotic Good',
    'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
    'Lawful Evil', 'Neutral Evil', 'Chaotic Evil',
    'Unaligned'
  ];

  // --- Rule Calculation Helpers ---

  function calcModifier(score) {
    const n = Number(score);
    if (!Number.isFinite(n)) return 0;
    return Math.floor((n - 10) / 2);
  }

  function formatMod(mod) {
    const n = Number(mod) || 0;
    return n >= 0 ? `+${n}` : `${n}`;
  }

  function calcProficiencyBonus(level) {
    const lvl = Math.max(1, Math.min(20, parseInt(level, 10) || 1));
    return Math.ceil(lvl / 4) + 1;
  }

  function getArmorDef(armorId) {
    return ARMOR_TYPES.find(a => a.id === armorId) || ARMOR_TYPES[0];
  }

  function getArmorProficiencies(char) {
    const profs = { light: false, medium: false, heavy: false, shields: false };
    const clsName = (char.identity && char.identity.class) || '';
    const subName = (char.identity && char.identity.subclass) || '';
    const clsDef = CLASSES[clsName];
    const rawProf = (char.proficiencies && char.proficiencies.armor) || '';
    // Use explicit Armor Training field; fall back to 2024 class starting training if blank
    const profText = (rawProf.trim() ? rawProf : (clsDef ? clsDef.armorProf : '')).toLowerCase();

    if (/\ball\b/.test(profText)) {
      profs.light = true;
      profs.medium = true;
      profs.heavy = true;
    }
    if (/\blight\b/.test(profText)) profs.light = true;
    if (/\bmedium\b/.test(profText)) profs.medium = true;
    if (/\bheavy\b/.test(profText)) profs.heavy = true;
    if (/\bshields?\b/.test(profText)) profs.shields = true;

    // Check 2024 class/order features, subclasses, and armor feats
    const featuresBlob = [
      (char.features && char.features.classFeatures) || '',
      (char.features && char.features.originFeats) || '',
      (char.features && char.features.generalFeats) || '',
      (char.features && char.features.invocations) || '',
      subName
    ].join(' \n ').toLowerCase();

    const clsLower = clsName.toLowerCase();
    // Cleric Divine Order: Protector grants Heavy Armor
    if ((clsLower.includes('cleric') && /\bprotector\b/.test(featuresBlob)) || /divine\s+order[^.\n]*protector/.test(featuresBlob)) {
      profs.heavy = true;
    }
    // Druid Primal Order: Warden grants Medium Armor
    if ((clsLower.includes('druid') && /\bwarden\b/.test(featuresBlob)) || /primal\s+order[^.\n]*warden/.test(featuresBlob)) {
      profs.medium = true;
    }
    // Bard College of Valor grants Medium Armor & Shields
    if (clsLower.includes('bard') && /\bvalor\b/.test(subName.toLowerCase())) {
      profs.medium = true;
      profs.shields = true;
    }
    // 2024 Armor Feats
    if (/lightly\s+armored/.test(featuresBlob)) {
      profs.light = true;
      profs.shields = true;
    }
    if (/moderately\s+armored/.test(featuresBlob)) {
      profs.medium = true;
    }
    if (/heavily\s+armored/.test(featuresBlob)) {
      profs.heavy = true;
    }

    return profs;
  }

  function getArmorEligibility(char, armor) {
    const profs = getArmorProficiencies(char);
    const clsLower = ((char.identity && char.identity.class) || '').toLowerCase();

    let proficient = true;
    let classMatch = true;
    let tag = '';

    if (armor.profReq) {
      proficient = !!profs[armor.profReq];
      if (!proficient) tag = 'Not Proficient';
    }
    if (armor.classReq) {
      classMatch = clsLower.includes(armor.classReq.toLowerCase());
      if (!classMatch) tag = `${armor.classReq} Only`;
    }

    return {
      proficient,
      classMatch,
      greyedOut: !proficient || !classMatch,
      tag
    };
  }

  function formatSignedTerm(val, label) {
    const n = Number(val) || 0;
    return n >= 0 ? `+ ${n} (${label})` : `- ${Math.abs(n)} (${label})`;
  }

  function calcACDetails(char) {
    const combat = char.combat || {};
    const armorId = combat.equippedArmor || combat.armorType || 'none';
    const armor = getArmorDef(armorId);
    const shieldEquipped = !!(combat.shieldEquipped ?? combat.shield);
    const miscBonus = Number(combat.acMiscBonus) || 0;

    const dexMod = calcModifier(char.abilities.dex);
    const conMod = calcModifier(char.abilities.con);
    const wisMod = calcModifier(char.abilities.wis);
    const strScore = Number(char.abilities.str) || 10;

    let autoAC = armor.base;
    const parts = [`${armor.base} (${armor.shortName})`];

    if (armor.category === 'unarmored_con') {
      autoAC = 10 + dexMod + conMod;
      parts.push(formatSignedTerm(dexMod, 'DEX'));
      parts.push(formatSignedTerm(conMod, 'CON'));
    } else if (armor.category === 'unarmored_wis') {
      autoAC = 10 + dexMod + wisMod;
      parts.push(formatSignedTerm(dexMod, 'DEX'));
      parts.push(formatSignedTerm(wisMod, 'WIS'));
    } else if (armor.dexCap === null) {
      // Unarmored, Mage Armor, and Light Armor: full DEX mod (positive or negative)
      autoAC = armor.base + dexMod;
      parts.push(formatSignedTerm(dexMod, 'DEX'));
    } else if (armor.dexCap > 0) {
      // Medium Armor: capped at +2, negative DEX still subtracts
      const appliedDex = Math.min(dexMod, armor.dexCap);
      autoAC = armor.base + appliedDex;
      const dexLbl = dexMod > armor.dexCap ? `DEX, max ${armor.dexCap}` : 'DEX';
      parts.push(formatSignedTerm(appliedDex, dexLbl));
    }
    // Heavy Armor (dexCap === 0): DEX mod ignored (neither positive nor negative)

    const monkShieldConflict = shieldEquipped && armor.category === 'unarmored_wis';
    if (shieldEquipped && !monkShieldConflict) {
      autoAC += 2;
      parts.push('+ 2 (Shield)');
    }

    if (miscBonus !== 0) {
      autoAC += miscBonus;
      parts.push(formatSignedTerm(miscBonus, 'Misc'));
    }

    const ov = combat.acOverride;
    const isOverride = ov !== '' && ov !== null && ov !== undefined && !Number.isNaN(Number(ov));
    const effectiveAC = isOverride ? Number(ov) : autoAC;

    const autoFormula = `${parts.join(' ')} = ${autoAC}`;
    const formula = isOverride ? `Override: ${effectiveAC} (Auto: ${autoFormula})` : autoFormula;

    // Proficiency & 2024 Penalties
    const profs = getArmorProficiencies(char);
    const elig = getArmorEligibility(char, armor);
    const notProficientArmor = !elig.proficient;
    const notProficientShield = shieldEquipped && !profs.shields;
    const notProficient = notProficientArmor || notProficientShield;
    const strLow = armor.strReq > 0 && strScore < armor.strReq;
    const stealthDisadv = !!armor.stealthDisadv;
    const speedPenalty = strLow ? 10 : 0;

    const warnings = [];
    if (notProficient) {
      const which = notProficientArmor && notProficientShield
        ? 'Armor & Shield'
        : (notProficientArmor ? armor.shortName : 'Shield');
      warnings.push({
        type: 'not-proficient',
        badge: `Not Proficient (${which})`,
        detail: 'Disadvantage on D20 Tests using STR/DEX; cannot cast spells.'
      });
    }
    if (strLow) {
      warnings.push({
        type: 'str-req',
        badge: `STR < ${armor.strReq}`,
        detail: 'Speed reduced by 10 ft'
      });
    }
    if (stealthDisadv) {
      warnings.push({
        type: 'stealth',
        badge: 'Stealth Disadv.',
        detail: 'Disadvantage on Stealth checks'
      });
    }
    if (monkShieldConflict) {
      warnings.push({
        type: 'monk-shield',
        badge: 'Monk + Shield',
        detail: 'Monk Unarmored Defense requires no Shield (+2 not applied).'
      });
    }

    const printParts = [armor.shortName];
    if (shieldEquipped && !monkShieldConflict) printParts.push('Shield');
    if (miscBonus !== 0) printParts.push(`${formatMod(miscBonus)} Misc`);

    return {
      ac: effectiveAC,
      autoAC,
      isOverride,
      armor,
      shieldEquipped,
      miscBonus,
      formula,
      printLabel: printParts.join(' + '),
      profs,
      eligibility: elig,
      penalties: {
        notProficientArmor,
        notProficientShield,
        notProficient,
        strLow,
        strReq: armor.strReq,
        stealthDisadv,
        monkShieldConflict,
        speedPenalty,
        warnings
      }
    };
  }

  function calcAutoAC(char) {
    return calcACDetails(char).autoAC;
  }

  function calcEffectiveAC(char) {
    return calcACDetails(char).ac;
  }

  function syncEquippedArmorToInventory(char) {
    if (!char || !char.combat) return;
    char.inventory = char.inventory || { coins: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 }, items: [] };
    if (!Array.isArray(char.inventory.items)) char.inventory.items = [];
    const items = char.inventory.items;

    // 1. Sync Equipped Physical Armor
    const armor = getArmorDef(char.combat.equippedArmor || 'none');
    const armorIdx = items.findIndex(it => it && it.autoSource === 'equippedArmor');

    if (armor.weight > 0 && armor.gearName) {
      if (armorIdx >= 0) {
        if (items[armorIdx].autoArmorId !== armor.id) {
          items[armorIdx].name = armor.gearName;
          items[armorIdx].qty = 1;
          items[armorIdx].weight = armor.weight;
          items[armorIdx].notes = '';
          items[armorIdx].autoArmorId = armor.id;
        }
      } else {
        const existingManual = items.find(it =>
          it && !it.autoSource &&
          String(it.name || '').trim().toLowerCase() === armor.gearName.toLowerCase()
        );
        if (existingManual) {
          existingManual.autoSource = 'equippedArmor';
          existingManual.autoArmorId = armor.id;
          if (!Number(existingManual.weight)) existingManual.weight = armor.weight;
        } else {
          items.unshift({
            name: armor.gearName,
            qty: 1,
            weight: armor.weight,
            notes: '',
            autoSource: 'equippedArmor',
            autoArmorId: armor.id
          });
        }
      }
    } else if (armorIdx >= 0) {
      items.splice(armorIdx, 1);
    }

    // 2. Sync Equipped Shield (6 lb)
    const shieldOn = !!char.combat.shieldEquipped;
    const shieldIdx = items.findIndex(it => it && it.autoSource === 'equippedShield');

    if (shieldOn) {
      if (shieldIdx === -1) {
        const existingShield = items.find(it =>
          it && !it.autoSource &&
          String(it.name || '').trim().toLowerCase() === 'shield'
        );
        if (existingShield) {
          existingShield.autoSource = 'equippedShield';
          if (!Number(existingShield.weight)) existingShield.weight = SHIELD_WEIGHT;
        } else {
          const curArmorIdx = items.findIndex(it => it && it.autoSource === 'equippedArmor');
          const insertAt = curArmorIdx >= 0 ? curArmorIdx + 1 : 0;
          items.splice(insertAt, 0, {
            name: 'Shield',
            qty: 1,
            weight: SHIELD_WEIGHT,
            notes: '',
            autoSource: 'equippedShield'
          });
        }
      }
    } else if (shieldIdx >= 0) {
      items.splice(shieldIdx, 1);
    }
  }

  function calcSaveTotal(char, abilityKey) {
    const mod = calcModifier(char.abilities[abilityKey]);
    const pb = calcProficiencyBonus(char.identity.level);
    const prof = !!char.proficiencies.savingThrows[abilityKey];
    return mod + (prof ? pb : 0);
  }

  function calcSkillTotal(char, skillKey) {
    const skillDef = SKILLS.find(s => s.key === skillKey);
    if (!skillDef) return 0;
    const mod = calcModifier(char.abilities[skillDef.ability]);
    const pb = calcProficiencyBonus(char.identity.level);
    const state = char.proficiencies.skills[skillKey] || 'none';
    if (state === 'expertise') return mod + pb * 2;
    if (state === 'proficient') return mod + pb;
    return mod;
  }

  function calcAttackHitBonus(char, atk) {
    if (atk.hitOverride !== '' && atk.hitOverride !== null && atk.hitOverride !== undefined) {
      return String(atk.hitOverride);
    }
    const abilityKey = (atk.ability || 'str').toLowerCase();
    const mod = abilityKey === 'none' ? 0 : calcModifier(char.abilities[abilityKey] ?? 10);
    const pb = atk.proficient === false ? 0 : calcProficiencyBonus(char.identity.level);
    const extra = Number(atk.magicBonus) || 0;
    return formatMod(mod + pb + extra);
  }

  function calcSpellStats(char) {
    const abil = char.spells.spellcastingAbility;
    if (!abil || !char.abilities.hasOwnProperty(abil)) {
      return { saveDC: null, attackBonus: null };
    }
    const mod = calcModifier(char.abilities[abil]);
    const pb = calcProficiencyBonus(char.identity.level);
    return {
      saveDC: 8 + pb + mod,
      attackBonus: pb + mod
    };
  }

  function createEmptySlots() {
    const slots = {};
    for (let i = 1; i <= 9; i++) {
      slots[String(i)] = { max: 0, used: 0 };
    }
    return slots;
  }

  function createDefaultCharacter() {
    const skills = {};
    SKILLS.forEach(s => { skills[s.key] = 'none'; });

    return {
      meta: {
        ruleset: '2024',
        lastUpdated: new Date().toISOString(),
        abilityMethod: 'manual',
        abilityBase: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        abilityBonus: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
        appliedClass: '',
        appliedSpecies: '',
        appliedBackground: '',
        appliedStatLineClass: ''
      },
      identity: {
        name: '',
        class: '',
        subclass: '',
        level: 1,
        species: '',
        background: '',
        alignment: '',
        xp: 0,
        milestoneToggle: false,
        portraitBase64: '',
        appearance: '',
        backstory: '',
        notes: '',
        sketchBase64: ''
      },
      abilities: {
        str: 10,
        dex: 10,
        con: 10,
        int: 10,
        wis: 10,
        cha: 10
      },
      combat: {
        ac: 10,
        acOverride: '',
        equippedArmor: 'none',
        shieldEquipped: false,
        acMiscBonus: 0,
        acNotes: '',
        initiative: 0,
        initiativeBonus: 0,
        speed: 30,
        hp: { current: 10, max: 10, temp: 0 },
        hitDice: '1d8',
        hitDiceSpent: 0,
        deathSaves: { successes: 0, failures: 0 },
        heroicInspiration: false,
        proficiencyBonus: 2
      },
      proficiencies: {
        savingThrows: {
          str: false, dex: false, con: false,
          int: false, wis: false, cha: false
        },
        skills: skills,
        armor: '',
        weapons: '',
        tools: '',
        languages: 'Common'
      },
      attacks: [],
      features: {
        classFeatures: '',
        speciesTraits: '',
        originFeats: '',
        generalFeats: '',
        invocations: ''
      },
      spells: {
        spellcastingAbility: '',
        saveDC: null,
        attackBonus: null,
        slots: createEmptySlots(),
        list: []
      },
      inventory: {
        coins: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 },
        items: []
      }
    };
  }

  function recomputeDerived(char) {
    char.meta = char.meta || { ruleset: '2024', lastUpdated: new Date().toISOString() };
    char.meta.ruleset = '2024';
    char.meta.lastUpdated = new Date().toISOString();

    const pb = calcProficiencyBonus(char.identity.level);
    char.combat.proficiencyBonus = pb;
    char.combat.ac = calcEffectiveAC(char);
    char.combat.initiative = calcModifier(char.abilities.dex) + (Number(char.combat.initiativeBonus) || 0);

    // Sync calculated hitBonus on every attack so VTT exports are ready to read
    if (Array.isArray(char.attacks)) {
      char.attacks.forEach(atk => {
        atk.hitBonus = calcAttackHitBonus(char, atk);
      });
    }

    const spellStats = calcSpellStats(char);
    char.spells.saveDC = spellStats.saveDC;
    char.spells.attackBonus = spellStats.attackBonus;
    return char;
  }

  function normalizeImportedCharacter(raw) {
    const def = createDefaultCharacter();
    if (!raw || typeof raw !== 'object') return def;

    const rawCombat = raw.combat || {};
    const mergedCombat = Object.assign({}, def.combat, rawCombat, {
      equippedArmor: rawCombat.equippedArmor ?? rawCombat.armorType ?? 'none',
      shieldEquipped: Boolean(rawCombat.shieldEquipped ?? rawCombat.shield ?? false),
      acMiscBonus: Number(rawCombat.acMiscBonus) || 0,
      acNotes: String(rawCombat.acNotes || ''),
      hp: Object.assign({}, def.combat.hp, rawCombat.hp || {}),
      deathSaves: Object.assign({}, def.combat.deathSaves, rawCombat.deathSaves || {})
    });
    delete mergedCombat.armorType;
    delete mergedCombat.shield;

    const merged = {
      meta: Object.assign({}, def.meta, raw.meta || {}),
      identity: Object.assign({}, def.identity, raw.identity || {}),
      abilities: Object.assign({}, def.abilities, raw.abilities || {}),
      combat: mergedCombat,
      proficiencies: {
        savingThrows: Object.assign({}, def.proficiencies.savingThrows, (raw.proficiencies && raw.proficiencies.savingThrows) || {}),
        skills: Object.assign({}, def.proficiencies.skills, (raw.proficiencies && raw.proficiencies.skills) || {}),
        armor: (raw.proficiencies && raw.proficiencies.armor) || '',
        weapons: (raw.proficiencies && raw.proficiencies.weapons) || '',
        tools: (raw.proficiencies && raw.proficiencies.tools) || '',
        languages: (raw.proficiencies && raw.proficiencies.languages) ?? 'Common'
      },
      attacks: Array.isArray(raw.attacks) ? raw.attacks.map(a => ({
        name: a.name || '',
        ability: a.ability || 'str',
        proficient: a.proficient !== false,
        magicBonus: Number(a.magicBonus) || 0,
        hitOverride: a.hitOverride ?? '',
        hitBonus: a.hitBonus || '+0',
        damage: a.damage || '',
        damageType: a.damageType || '',
        mastery: a.mastery || '',
        notes: a.notes || ''
      })) : [],
      features: Object.assign({}, def.features, raw.features || {}),
      spells: {
        spellcastingAbility: (raw.spells && raw.spells.spellcastingAbility) || '',
        saveDC: (raw.spells && raw.spells.saveDC) ?? null,
        attackBonus: (raw.spells && raw.spells.attackBonus) ?? null,
        slots: createEmptySlots(),
        list: Array.isArray(raw.spells && raw.spells.list) ? raw.spells.list.map(s => ({
          name: s.name || '',
          level: Number(s.level) || 0,
          prepared: !!s.prepared,
          notes: s.notes || ''
        })) : []
      },
      inventory: {
        coins: Object.assign({}, def.inventory.coins, (raw.inventory && raw.inventory.coins) || {}),
        items: Array.isArray(raw.inventory && raw.inventory.items) ? raw.inventory.items.map(it => {
          const item = {
            name: it.name || '',
            qty: Number(it.qty) || 1,
            weight: Number(it.weight) || 0,
            notes: it.notes || ''
          };
          if (it.autoSource) item.autoSource = it.autoSource;
          if (it.autoArmorId) item.autoArmorId = it.autoArmorId;
          return item;
        }) : []
      }
    };

    if (raw.spells && raw.spells.slots) {
      for (let i = 1; i <= 9; i++) {
        const k = String(i);
        const s = raw.spells.slots[k] || raw.spells.slots[i];
        if (s && typeof s === 'object') {
          merged.spells.slots[k] = { max: Math.max(0, Number(s.max) || 0), used: Math.max(0, Number(s.used) || 0) };
        } else if (typeof s === 'number') {
          merged.spells.slots[k] = { max: Math.max(0, s), used: 0 };
        }
      }
    }

    // Clamp level and ability scores sensibly
    merged.identity.level = Math.max(1, Math.min(20, parseInt(merged.identity.level, 10) || 1));
    ABILITIES.forEach(a => {
      const val = parseInt(merged.abilities[a.key], 10);
      merged.abilities[a.key] = Number.isFinite(val) ? Math.max(1, Math.min(30, val)) : 10;
    });

    if (!merged.meta.abilityBase) {
      merged.meta.abilityBase = Object.assign({}, merged.abilities);
    }
    if (!merged.meta.abilityBonus) {
      merged.meta.abilityBonus = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
    }

    syncEquippedArmorToInventory(merged);

    return recomputeDerived(merged);
  }

  return {
    ABILITIES,
    SKILLS,
    STANDARD_ARRAY,
    POINT_BUY_COSTS,
    POINT_BUY_BUDGET,
    CLASSES,
    SPECIES,
    BACKGROUNDS,
    ORIGIN_FEATS,
    WEAPON_MASTERIES,
    WEAPONS,
    SHIELD_WEIGHT,
    ARMOR_GROUPS,
    ARMOR_TYPES,
    FULL_CASTER_SLOTS,
    HALF_CASTER_SLOTS,
    PACT_MAGIC_SLOTS,
    ALIGNMENTS,
    calcModifier,
    formatMod,
    calcProficiencyBonus,
    getArmorDef,
    getArmorProficiencies,
    getArmorEligibility,
    calcACDetails,
    calcAutoAC,
    calcEffectiveAC,
    syncEquippedArmorToInventory,
    calcSaveTotal,
    calcSkillTotal,
    calcAttackHitBonus,
    calcSpellStats,
    createDefaultCharacter,
    recomputeDerived,
    normalizeImportedCharacter
  };
})();
