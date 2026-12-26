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
    Acolyte: {
      feat: 'Magic Initiate (Cleric)',
      skills: ['insight', 'religion'],
      abilities: ['int', 'wis', 'cha'],
      tool: 'Calligrapher\'s Supplies',
      description: 'You devoted yourself to service in a temple, either nestled in a town or secluded in a sacred grove. There you performed rites in honor of a god or pantheon, serving under a priest and studying religion while learning to channel a modicum of divine power.',
      gold: 8,
      equipment: [
        { name: 'Calligrapher\'s Supplies', qty: 1, weight: 5, notes: 'Origin: Acolyte' },
        { name: 'Book (Prayers)', qty: 1, weight: 5, notes: 'Origin: Acolyte' },
        { name: 'Holy Symbol', qty: 1, weight: 1, notes: 'Origin: Acolyte' },
        { name: 'Parchment (sheets)', qty: 10, weight: 0, notes: 'Origin: Acolyte' },
        { name: 'Robe', qty: 1, weight: 4, notes: 'Origin: Acolyte' }
      ]
    },
    Artisan: {
      feat: 'Crafter',
      skills: ['investigation', 'persuasion'],
      abilities: ['str', 'dex', 'int'],
      tool: 'Artisan\'s Tools',
      description: 'You began mopping floors and scrubbing counters in an artisan\'s workshop for a few coppers per day as soon as you were strong enough to carry a bucket. When you were old enough to apprentice, you learned to create basic crafts of your own and developed an eye for detail and haggling.',
      gold: 32,
      equipment: [
        { name: 'Artisan\'s Tools', qty: 1, weight: 5, notes: 'Origin: Artisan (choose type)' },
        { name: 'Pouch', qty: 2, weight: 1, notes: 'Origin: Artisan' },
        { name: 'Traveler\'s Clothes', qty: 1, weight: 4, notes: 'Origin: Artisan' }
      ]
    },
    Charlatan: {
      feat: 'Skilled',
      skills: ['deception', 'sleightOfHand'],
      abilities: ['dex', 'con', 'cha'],
      tool: 'Forgery Kit',
      description: 'Once you were old enough to order an ale, you soon had a favorite stool in every tavern within ten miles. As you traveled the circuit from public house to watering hole, you learned to prey on unfortunates seeking a comforting lie—whether a sham potion or forged records of noble lineage.',
      gold: 15,
      equipment: [
        { name: 'Forgery Kit', qty: 1, weight: 5, notes: 'Origin: Charlatan' },
        { name: 'Costume', qty: 1, weight: 4, notes: 'Origin: Charlatan' },
        { name: 'Fine Clothes', qty: 1, weight: 6, notes: 'Origin: Charlatan' }
      ]
    },
    Criminal: {
      feat: 'Alert',
      skills: ['sleightOfHand', 'stealth'],
      abilities: ['dex', 'con', 'int'],
      tool: 'Thieves\' Tools',
      description: 'You eked out a living in dark alleyways, cutting purses or burgling shops. Perhaps you were part of a small gang of like-minded wrongdoers who looked out for each other, or maybe you were a lone wolf fending for yourself against the local thieves\' guild.',
      gold: 16,
      equipment: [
        { name: 'Dagger', qty: 2, weight: 1, notes: 'Origin: Criminal · 1d4 Piercing · Nick · Finesse, Light, Thrown (20/60)' },
        { name: 'Thieves\' Tools', qty: 1, weight: 1, notes: 'Origin: Criminal' },
        { name: 'Crowbar', qty: 1, weight: 5, notes: 'Origin: Criminal' },
        { name: 'Pouch', qty: 2, weight: 1, notes: 'Origin: Criminal' },
        { name: 'Traveler\'s Clothes', qty: 1, weight: 4, notes: 'Origin: Criminal' }
      ]
    },
    Entertainer: {
      feat: 'Musician',
      skills: ['acrobatics', 'performance'],
      abilities: ['str', 'dex', 'cha'],
      tool: 'Musical Instrument',
      description: 'You spent much of your youth following roving fairs and carnivals, performing odd jobs for musicians and acrobats in exchange for lessons. You may have learned to walk a tightrope, play a lute in a distinct style, or recite poetry with impeccable diction.',
      gold: 11,
      equipment: [
        { name: 'Musical Instrument', qty: 1, weight: 2, notes: 'Origin: Entertainer (choose type)' },
        { name: 'Costume', qty: 2, weight: 4, notes: 'Origin: Entertainer' },
        { name: 'Mirror', qty: 1, weight: 0.5, notes: 'Origin: Entertainer' },
        { name: 'Perfume', qty: 1, weight: 0, notes: 'Origin: Entertainer' },
        { name: 'Traveler\'s Clothes', qty: 1, weight: 4, notes: 'Origin: Entertainer' }
      ]
    },
    Farmer: {
      feat: 'Tough',
      skills: ['animalHandling', 'nature'],
      abilities: ['str', 'con', 'wis'],
      tool: 'Carpenter\'s Tools',
      description: 'You grew up close to the land. Years tending animals and cultivating the earth rewarded you with patience and good health. You have a keen appreciation for nature\'s bounty alongside a healthy respect for nature\'s wrath.',
      gold: 30,
      equipment: [
        { name: 'Sickle', qty: 1, weight: 2, notes: 'Origin: Farmer · 1d4 Slashing · Nick · Light' },
        { name: 'Carpenter\'s Tools', qty: 1, weight: 6, notes: 'Origin: Farmer' },
        { name: 'Healer\'s Kit', qty: 1, weight: 3, notes: 'Origin: Farmer (10 uses)' },
        { name: 'Iron Pot', qty: 1, weight: 10, notes: 'Origin: Farmer' },
        { name: 'Shovel', qty: 1, weight: 5, notes: 'Origin: Farmer' },
        { name: 'Traveler\'s Clothes', qty: 1, weight: 4, notes: 'Origin: Farmer' }
      ]
    },
    Guard: {
      feat: 'Alert',
      skills: ['athletics', 'perception'],
      abilities: ['str', 'int', 'wis'],
      tool: 'Gaming Set',
      description: 'Your feet ache when you remember the countless hours you spent at your post in the tower. You were trained to keep one eye looking outside the wall, watching for marauders sweeping from the nearby forest, and your other eye looking inside the wall, searching for cutpurses and troublemakers.',
      gold: 12,
      equipment: [
        { name: 'Spear', qty: 1, weight: 3, notes: 'Origin: Guard · 1d6 Piercing · Sap · Thrown (20/60), Versatile (1d8)' },
        { name: 'Light Crossbow', qty: 1, weight: 5, notes: 'Origin: Guard · 1d8 Piercing · Slow · Ammo (80/320), Loading, Two-Handed' },
        { name: 'Crossbow Bolts', qty: 20, weight: 0.075, notes: 'Origin: Guard' },
        { name: 'Gaming Set', qty: 1, weight: 0.5, notes: 'Origin: Guard' },
        { name: 'Hooded Lantern', qty: 1, weight: 2, notes: 'Origin: Guard' },
        { name: 'Manacles', qty: 1, weight: 6, notes: 'Origin: Guard' },
        { name: 'Quiver', qty: 1, weight: 1, notes: 'Origin: Guard' },
        { name: 'Traveler\'s Clothes', qty: 1, weight: 4, notes: 'Origin: Guard' }
      ]
    },
    Guide: {
      feat: 'Magic Initiate (Druid)',
      skills: ['stealth', 'survival'],
      abilities: ['dex', 'con', 'wis'],
      tool: 'Cartographer\'s Tools',
      description: 'You came of age outdoors, far from settled lands. Your home was anywhere you chose to spread your bedroll. Exploring the wilds taught you how to fend for yourself, track creatures, and guide travelers safely across untamed terrain.',
      gold: 3,
      equipment: [
        { name: 'Shortbow', qty: 1, weight: 2, notes: 'Origin: Guide · 1d6 Piercing · Vex · Ammo (80/320), Two-Handed' },
        { name: 'Arrows', qty: 20, weight: 0.05, notes: 'Origin: Guide' },
        { name: 'Cartographer\'s Tools', qty: 1, weight: 6, notes: 'Origin: Guide' },
        { name: 'Bedroll', qty: 1, weight: 7, notes: 'Origin: Guide' },
        { name: 'Quiver', qty: 1, weight: 1, notes: 'Origin: Guide' },
        { name: 'Tent', qty: 1, weight: 20, notes: 'Origin: Guide' },
        { name: 'Traveler\'s Clothes', qty: 1, weight: 4, notes: 'Origin: Guide' }
      ]
    },
    Hermit: {
      feat: 'Healer',
      skills: ['medicine', 'religion'],
      abilities: ['con', 'wis', 'cha'],
      tool: 'Herbalism Kit',
      description: 'You spent your early years secluded in a hut or monastery located well beyond the outskirts of the nearest settlement. In those days, your only companions were the creatures of the forest and those who would occasionally visit to bring news of the outside world and supplies.',
      gold: 16,
      equipment: [
        { name: 'Quarterstaff', qty: 1, weight: 4, notes: 'Origin: Hermit · 1d6 Bludgeoning · Topple · Versatile (1d8)' },
        { name: 'Herbalism Kit', qty: 1, weight: 3, notes: 'Origin: Hermit' },
        { name: 'Bedroll', qty: 1, weight: 7, notes: 'Origin: Hermit' },
        { name: 'Book (Philosophy)', qty: 1, weight: 5, notes: 'Origin: Hermit' },
        { name: 'Lamp', qty: 1, weight: 1, notes: 'Origin: Hermit' },
        { name: 'Oil (flask)', qty: 3, weight: 1, notes: 'Origin: Hermit' },
        { name: 'Traveler\'s Clothes', qty: 1, weight: 4, notes: 'Origin: Hermit' }
      ]
    },
    Merchant: {
      feat: 'Lucky',
      skills: ['animalHandling', 'persuasion'],
      abilities: ['con', 'int', 'cha'],
      tool: 'Navigator\'s Tools',
      description: 'You were apprenticed to a trader, caravan master, or shopkeeper, learning the fundamentals of commerce. You traveled broadly, earning your living by buying and selling the raw materials artisans need to practice their craft or finished works from such crafters.',
      gold: 22,
      equipment: [
        { name: 'Navigator\'s Tools', qty: 1, weight: 2, notes: 'Origin: Merchant' },
        { name: 'Pouch', qty: 2, weight: 1, notes: 'Origin: Merchant' },
        { name: 'Traveler\'s Clothes', qty: 1, weight: 4, notes: 'Origin: Merchant' }
      ]
    },
    Noble: {
      feat: 'Skilled',
      skills: ['history', 'persuasion'],
      abilities: ['str', 'int', 'cha'],
      tool: 'Gaming Set',
      description: 'You were raised in a castle, surrounded by wealth, power, and privilege. Your family of minor aristocrats ensured that you received a first-class education, some of which you appreciated and some of which you resented. Your time in the castle taught you much about leadership.',
      gold: 29,
      equipment: [
        { name: 'Gaming Set', qty: 1, weight: 0.5, notes: 'Origin: Noble' },
        { name: 'Fine Clothes', qty: 1, weight: 6, notes: 'Origin: Noble' },
        { name: 'Perfume', qty: 1, weight: 0, notes: 'Origin: Noble' }
      ]
    },
    Sage: {
      feat: 'Magic Initiate (Wizard)',
      skills: ['arcana', 'history'],
      abilities: ['con', 'int', 'wis'],
      tool: 'Calligrapher\'s Supplies',
      description: 'You spent your formative years traveling between manors and monasteries, performing various odd jobs and services in exchange for access to their libraries. You whiled away many a long evening studying books and scrolls, learning the lore of the multiverse and even the rudiments of magic.',
      gold: 8,
      equipment: [
        { name: 'Quarterstaff', qty: 1, weight: 4, notes: 'Origin: Sage · 1d6 Bludgeoning · Topple · Versatile (1d8)' },
        { name: 'Calligrapher\'s Supplies', qty: 1, weight: 5, notes: 'Origin: Sage' },
        { name: 'Book (History)', qty: 1, weight: 5, notes: 'Origin: Sage' },
        { name: 'Parchment (sheets)', qty: 8, weight: 0, notes: 'Origin: Sage' },
        { name: 'Robe', qty: 1, weight: 4, notes: 'Origin: Sage' }
      ]
    },
    Sailor: {
      feat: 'Tavern Brawler',
      skills: ['acrobatics', 'perception'],
      abilities: ['str', 'dex', 'wis'],
      tool: 'Navigator\'s Tools',
      description: 'You lived as a seafarer, wind at your back and decks swaying beneath your feet. You\'ve perched on barstools in more ports of call than you can remember, faced mighty storms, and swapped stories with folk who live beneath the waves.',
      gold: 20,
      equipment: [
        { name: 'Dagger', qty: 1, weight: 1, notes: 'Origin: Sailor · 1d4 Piercing · Nick · Finesse, Light, Thrown (20/60)' },
        { name: 'Navigator\'s Tools', qty: 1, weight: 2, notes: 'Origin: Sailor' },
        { name: 'Rope (50 ft)', qty: 1, weight: 5, notes: 'Origin: Sailor' },
        { name: 'Traveler\'s Clothes', qty: 1, weight: 4, notes: 'Origin: Sailor' }
      ]
    },
    Scribe: {
      feat: 'Skilled',
      skills: ['investigation', 'perception'],
      abilities: ['dex', 'int', 'wis'],
      tool: 'Calligrapher\'s Supplies',
      description: 'You spent formative years in a scriptorium, a monastery dedicated to the preservation of knowledge, or a government agency, where you learned to write with a clear hand and produce finely written texts. You developed an eye for detail and a knack for catching errors.',
      gold: 23,
      equipment: [
        { name: 'Calligrapher\'s Supplies', qty: 1, weight: 5, notes: 'Origin: Scribe' },
        { name: 'Fine Clothes', qty: 1, weight: 6, notes: 'Origin: Scribe' },
        { name: 'Lamp', qty: 1, weight: 1, notes: 'Origin: Scribe' },
        { name: 'Oil (flask)', qty: 3, weight: 1, notes: 'Origin: Scribe' },
        { name: 'Parchment (sheets)', qty: 12, weight: 0, notes: 'Origin: Scribe' }
      ]
    },
    Soldier: {
      feat: 'Savage Attacker',
      skills: ['athletics', 'intimidation'],
      abilities: ['str', 'dex', 'con'],
      tool: 'Gaming Set',
      description: 'You began training for war as soon as you reached adulthood and carry precious few memories of life before you took up arms. Battle is in your blood. Sometimes you catch yourself reflexively performing the basic fighting exercises you learned first.',
      gold: 14,
      equipment: [
        { name: 'Spear', qty: 1, weight: 3, notes: 'Origin: Soldier · 1d6 Piercing · Sap · Thrown (20/60), Versatile (1d8)' },
        { name: 'Shortbow', qty: 1, weight: 2, notes: 'Origin: Soldier · 1d6 Piercing · Vex · Ammo (80/320), Two-Handed' },
        { name: 'Arrows', qty: 20, weight: 0.05, notes: 'Origin: Soldier' },
        { name: 'Gaming Set', qty: 1, weight: 0.5, notes: 'Origin: Soldier' },
        { name: 'Healer\'s Kit', qty: 1, weight: 3, notes: 'Origin: Soldier (10 uses)' },
        { name: 'Quiver', qty: 1, weight: 1, notes: 'Origin: Soldier' },
        { name: 'Traveler\'s Clothes', qty: 1, weight: 4, notes: 'Origin: Soldier' }
      ]
    },
    Wayfarer: {
      feat: 'Lucky',
      skills: ['insight', 'stealth'],
      abilities: ['dex', 'wis', 'cha'],
      tool: 'Thieves\' Tools',
      description: 'You grew up on the streets surrounded by similarly ill-fated castoffs, a few of them friends and a few of them rivals. You slept where you could and did odd jobs for food, learning to stay quick on your feet and read people before trouble finds you.',
      gold: 16,
      equipment: [
        { name: 'Dagger', qty: 2, weight: 1, notes: 'Origin: Wayfarer · 1d4 Piercing · Nick · Finesse, Light, Thrown (20/60)' },
        { name: 'Thieves\' Tools', qty: 1, weight: 1, notes: 'Origin: Wayfarer' },
        { name: 'Gaming Set', qty: 1, weight: 0.5, notes: 'Origin: Wayfarer' },
        { name: 'Bedroll', qty: 1, weight: 7, notes: 'Origin: Wayfarer' },
        { name: 'Pouch', qty: 2, weight: 1, notes: 'Origin: Wayfarer' },
        { name: 'Traveler\'s Clothes', qty: 1, weight: 4, notes: 'Origin: Wayfarer' }
      ]
    }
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

  const WEAPON_PROPERTIES = {
    Ammunition: 'Requires ammunition to make a ranged attack; ranges are normal/long in feet (Disadvantage beyond normal range). Drawing ammo is part of the attack.',
    Finesse: 'Use your choice of Strength or Dexterity modifier for both the attack and damage rolls.',
    Heavy: 'Disadvantage on attack rolls if STR is under 13 (Melee) or DEX is under 13 (Ranged).',
    Light: 'When you take the Attack action with a Light weapon, you can make one extra attack as a Bonus Action with a different Light weapon (no ability mod to damage unless negative).',
    Loading: 'Can fire only one piece of ammunition per action, Bonus Action, or Reaction regardless of the number of attacks you can normally make.',
    Reach: 'Adds 5 feet to your reach when you attack with it and when determining your reach for Opportunity Attacks.',
    Thrown: 'Can be thrown for a ranged attack using the same ability modifier as a melee attack; ranges are normal/long in feet (Disadvantage beyond normal range).',
    'Two-Handed': 'Requires two hands when you attack with it.',
    Versatile: 'Can be used with one or two hands; use the larger damage die in parentheses when making a melee attack with two hands.'
  };

  function getWeaponPropertyDescriptions(propertiesText) {
    const text = String(propertiesText || '').trim();
    if (!text || text === '—') return [];
    const matched = [];
    const seen = new Set();
    Object.keys(WEAPON_PROPERTIES).forEach(propName => {
      const re = new RegExp(`\\b${propName.replace('-', '[-\\s]')}\\b`, 'i');
      if (re.test(text) && !seen.has(propName)) {
        seen.add(propName);
        matched.push({ name: propName, description: WEAPON_PROPERTIES[propName] });
      }
    });
    return matched;
  }

  const WEAPONS = [
    // Simple Melee
    { name: 'Club', category: 'simple', ranged: false, finesse: false, light: true, ability: 'str', damage: '1d4', damageType: 'Bludgeoning', mastery: 'Slow', weight: 2, properties: 'Light', notes: 'Light' },
    { name: 'Dagger', category: 'simple', ranged: false, finesse: true, light: true, ability: 'dex', damage: '1d4', damageType: 'Piercing', mastery: 'Nick', weight: 1, properties: 'Finesse, Light, Thrown (20/60)', notes: 'Finesse, Light, Thrown (20/60)' },
    { name: 'Greatclub', category: 'simple', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d8', damageType: 'Bludgeoning', mastery: 'Push', weight: 10, properties: 'Two-Handed', notes: 'Two-Handed' },
    { name: 'Handaxe', category: 'simple', ranged: false, finesse: false, light: true, ability: 'str', damage: '1d6', damageType: 'Slashing', mastery: 'Vex', weight: 2, properties: 'Light, Thrown (20/60)', notes: 'Light, Thrown (20/60)' },
    { name: 'Javelin', category: 'simple', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d6', damageType: 'Piercing', mastery: 'Slow', weight: 2, properties: 'Thrown (30/120)', notes: 'Thrown (30/120)' },
    { name: 'Light Hammer', category: 'simple', ranged: false, finesse: false, light: true, ability: 'str', damage: '1d4', damageType: 'Bludgeoning', mastery: 'Nick', weight: 2, properties: 'Light, Thrown (20/60)', notes: 'Light, Thrown (20/60)' },
    { name: 'Mace', category: 'simple', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d6', damageType: 'Bludgeoning', mastery: 'Sap', weight: 4, properties: '—', notes: '' },
    { name: 'Quarterstaff', category: 'simple', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d6', damageType: 'Bludgeoning', mastery: 'Topple', weight: 4, properties: 'Versatile (1d8)', notes: 'Versatile (1d8)' },
    { name: 'Sickle', category: 'simple', ranged: false, finesse: false, light: true, ability: 'str', damage: '1d4', damageType: 'Slashing', mastery: 'Nick', weight: 2, properties: 'Light', notes: 'Light' },
    { name: 'Spear', category: 'simple', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d6', damageType: 'Piercing', mastery: 'Sap', weight: 3, properties: 'Thrown (20/60), Versatile (1d8)', notes: 'Thrown (20/60), Versatile (1d8)' },
    // Simple Ranged
    { name: 'Dart', category: 'simple', ranged: true, finesse: true, light: false, ability: 'dex', damage: '1d4', damageType: 'Piercing', mastery: 'Vex', weight: 0.25, properties: 'Finesse, Thrown (20/60)', notes: 'Finesse, Thrown (20/60)' },
    { name: 'Light Crossbow', category: 'simple', ranged: true, finesse: false, light: false, ability: 'dex', damage: '1d8', damageType: 'Piercing', mastery: 'Slow', weight: 5, properties: 'Ammunition (80/320), Loading, Two-Handed', notes: 'Ammunition (80/320), Loading, Two-Handed' },
    { name: 'Shortbow', category: 'simple', ranged: true, finesse: false, light: false, ability: 'dex', damage: '1d6', damageType: 'Piercing', mastery: 'Vex', weight: 2, properties: 'Ammunition (80/320), Two-Handed', notes: 'Ammunition (80/320), Two-Handed' },
    { name: 'Sling', category: 'simple', ranged: true, finesse: false, light: false, ability: 'dex', damage: '1d4', damageType: 'Bludgeoning', mastery: 'Slow', weight: 0, properties: 'Ammunition (30/120)', notes: 'Ammunition (30/120)' },
    // Martial Melee
    { name: 'Battleaxe', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d8', damageType: 'Slashing', mastery: 'Topple', weight: 4, properties: 'Versatile (1d10)', notes: 'Versatile (1d10)' },
    { name: 'Flail', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d8', damageType: 'Bludgeoning', mastery: 'Sap', weight: 2, properties: '—', notes: '' },
    { name: 'Glaive', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d10', damageType: 'Slashing', mastery: 'Graze', weight: 6, properties: 'Heavy, Reach, Two-Handed', notes: 'Heavy, Reach, Two-Handed' },
    { name: 'Greataxe', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d12', damageType: 'Slashing', mastery: 'Cleave', weight: 7, properties: 'Heavy, Two-Handed', notes: 'Heavy, Two-Handed' },
    { name: 'Greatsword', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '2d6', damageType: 'Slashing', mastery: 'Graze', weight: 6, properties: 'Heavy, Two-Handed', notes: 'Heavy, Two-Handed' },
    { name: 'Halberd', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d10', damageType: 'Slashing', mastery: 'Cleave', weight: 6, properties: 'Heavy, Reach, Two-Handed', notes: 'Heavy, Reach, Two-Handed' },
    { name: 'Lance', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d10', damageType: 'Piercing', mastery: 'Topple', weight: 6, properties: 'Heavy, Reach, Two-Handed (unmounted)', notes: 'Heavy, Reach, Two-Handed (unmounted)' },
    { name: 'Longsword', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d8', damageType: 'Slashing', mastery: 'Sap', weight: 3, properties: 'Versatile (1d10)', notes: 'Versatile (1d10)' },
    { name: 'Maul', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '2d6', damageType: 'Bludgeoning', mastery: 'Topple', weight: 10, properties: 'Heavy, Two-Handed', notes: 'Heavy, Two-Handed' },
    { name: 'Morningstar', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d8', damageType: 'Piercing', mastery: 'Sap', weight: 4, properties: '—', notes: '' },
    { name: 'Pike', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d10', damageType: 'Piercing', mastery: 'Push', weight: 18, properties: 'Heavy, Reach, Two-Handed', notes: 'Heavy, Reach, Two-Handed' },
    { name: 'Rapier', category: 'martial', ranged: false, finesse: true, light: false, ability: 'dex', damage: '1d8', damageType: 'Piercing', mastery: 'Vex', weight: 2, properties: 'Finesse', notes: 'Finesse' },
    { name: 'Scimitar', category: 'martial', ranged: false, finesse: true, light: true, ability: 'dex', damage: '1d6', damageType: 'Slashing', mastery: 'Nick', weight: 3, properties: 'Finesse, Light', notes: 'Finesse, Light' },
    { name: 'Shortsword', category: 'martial', ranged: false, finesse: true, light: true, ability: 'dex', damage: '1d6', damageType: 'Piercing', mastery: 'Vex', weight: 2, properties: 'Finesse, Light', notes: 'Finesse, Light' },
    { name: 'Trident', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d8', damageType: 'Piercing', mastery: 'Topple', weight: 4, properties: 'Thrown (20/60), Versatile (1d10)', notes: 'Thrown (20/60), Versatile (1d10)' },
    { name: 'War Pick', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d8', damageType: 'Piercing', mastery: 'Sap', weight: 2, properties: 'Versatile (1d10)', notes: 'Versatile (1d10)' },
    { name: 'Warhammer', category: 'martial', ranged: false, finesse: false, light: false, ability: 'str', damage: '1d8', damageType: 'Bludgeoning', mastery: 'Push', weight: 5, properties: 'Versatile (1d10)', notes: 'Versatile (1d10)' },
    { name: 'Whip', category: 'martial', ranged: false, finesse: true, light: false, ability: 'dex', damage: '1d4', damageType: 'Slashing', mastery: 'Slow', weight: 3, properties: 'Finesse, Reach', notes: 'Finesse, Reach' },
    // Martial Ranged
    { name: 'Hand Crossbow', category: 'martial', ranged: true, finesse: false, light: true, ability: 'dex', damage: '1d6', damageType: 'Piercing', mastery: 'Vex', weight: 3, properties: 'Ammunition (30/120), Light, Loading', notes: 'Ammunition (30/120), Light, Loading' },
    { name: 'Heavy Crossbow', category: 'martial', ranged: true, finesse: false, light: false, ability: 'dex', damage: '1d10', damageType: 'Piercing', mastery: 'Push', weight: 18, properties: 'Ammunition (100/400), Heavy, Loading, Two-Handed', notes: 'Ammunition (100/400), Heavy, Loading, Two-Handed' },
    { name: 'Longbow', category: 'martial', ranged: true, finesse: false, light: false, ability: 'dex', damage: '1d8', damageType: 'Piercing', mastery: 'Slow', weight: 2, properties: 'Ammunition (150/600), Heavy, Two-Handed', notes: 'Ammunition (150/600), Heavy, Two-Handed' },
    { name: 'Musket', category: 'martial', ranged: true, finesse: false, light: false, ability: 'dex', damage: '1d12', damageType: 'Piercing', mastery: 'Slow', weight: 10, properties: 'Ammunition (40/120), Loading, Two-Handed', notes: 'Ammunition (40/120), Loading, Two-Handed' },
    { name: 'Pistol', category: 'martial', ranged: true, finesse: false, light: false, ability: 'dex', damage: '1d10', damageType: 'Piercing', mastery: 'Vex', weight: 3, properties: 'Ammunition (30/90), Loading', notes: 'Ammunition (30/90), Loading' },
    { name: 'Unarmed Strike', category: 'unarmed', ranged: false, finesse: false, light: false, ability: 'str', damage: '1', damageType: 'Bludgeoning', mastery: '', weight: 0, properties: 'Damage, Grapple, or Shove', notes: 'Damage, Grapple, or Shove' }
  ];

  // 2024 PHB Combat / Attack & Damage Spells (filtered by class & character level)
  const COMBAT_SPELLS = [
    // Cantrips (Level 0)
    { name: 'Acid Splash', level: 0, classes: ['Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'DEX', damage: '1d6', damageType: 'Acid', properties: '60 ft, 5 ft rad, DEX Save' },
    { name: 'Chill Touch', level: 0, classes: ['Sorcerer', 'Warlock', 'Wizard'], attackType: 'spell_attack', damage: '1d10', damageType: 'Necrotic', properties: 'Touch, No HP regain' },
    { name: 'Eldritch Blast', level: 0, classes: ['Warlock'], attackType: 'spell_attack', damage: '1d10', damageType: 'Force', beamsScale: true, properties: '120 ft, Multi-beam scaling' },
    { name: 'Fire Bolt', level: 0, classes: ['Sorcerer', 'Wizard'], attackType: 'spell_attack', damage: '1d10', damageType: 'Fire', properties: '120 ft, V/S' },
    { name: 'Mind Sliver', level: 0, classes: ['Sorcerer', 'Warlock', 'Wizard'], attackType: 'save', saveAbility: 'INT', damage: '1d6', damageType: 'Psychic', properties: '60 ft, INT Save, -1d4 save' },
    { name: 'Poison Spray', level: 0, classes: ['Druid', 'Sorcerer', 'Warlock', 'Wizard'], attackType: 'spell_attack', damage: '1d12', damageType: 'Poison', properties: '30 ft, V/S' },
    { name: 'Produce Flame', level: 0, classes: ['Druid'], attackType: 'spell_attack', damage: '1d8', damageType: 'Fire', properties: '60 ft, Light' },
    { name: 'Ray of Frost', level: 0, classes: ['Sorcerer', 'Wizard'], attackType: 'spell_attack', damage: '1d8', damageType: 'Cold', properties: '60 ft, -10 ft speed' },
    { name: 'Sacred Flame', level: 0, classes: ['Cleric'], attackType: 'save', saveAbility: 'DEX', damage: '1d8', damageType: 'Radiant', properties: '60 ft, DEX Save, Ignores cover' },
    { name: 'Shillelagh', level: 0, classes: ['Druid'], attackType: 'spell_attack', damage: '1d8+mod', damageType: 'Force', properties: 'Touch, BA, Club/Staff' },
    { name: 'Shocking Grasp', level: 0, classes: ['Sorcerer', 'Wizard'], attackType: 'spell_attack', damage: '1d8', damageType: 'Lightning', properties: 'Touch, No Opp. Attacks' },
    { name: 'Sorcerous Burst', level: 0, classes: ['Sorcerer'], attackType: 'spell_attack', damage: '1d8', damageType: 'Choice', properties: '120 ft, Exploding 8s' },
    { name: 'Starry Wisp', level: 0, classes: ['Bard', 'Druid'], attackType: 'spell_attack', damage: '1d8', damageType: 'Radiant', properties: '60 ft, Dim Light' },
    { name: 'Thorn Whip', level: 0, classes: ['Druid'], attackType: 'spell_attack', damage: '1d6', damageType: 'Piercing', properties: '30 ft, Pull 10 ft' },
    { name: 'Thunderclap', level: 0, classes: ['Bard', 'Druid', 'Sorcerer', 'Warlock', 'Wizard'], attackType: 'save', saveAbility: 'CON', damage: '1d6', damageType: 'Thunder', properties: '5 ft emanation, CON Save' },
    { name: 'Toll the Dead', level: 0, classes: ['Cleric', 'Warlock', 'Wizard'], attackType: 'save', saveAbility: 'WIS', damage: '1d8/1d12', damageType: 'Necrotic', properties: '60 ft, WIS Save, d12 if hurt' },
    { name: 'True Strike', level: 0, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], attackType: 'spell_attack', damage: 'Weapon+mod', damageType: 'Radiant', properties: 'Weapon + Spell Mod' },
    { name: 'Vicious Mockery', level: 0, classes: ['Bard'], attackType: 'save', saveAbility: 'WIS', damage: '1d6', damageType: 'Psychic', properties: '60 ft, WIS Save, Disadv. atk' },
    // Level 1
    { name: 'Burning Hands', level: 1, classes: ['Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'DEX', damage: '3d6', damageType: 'Fire', properties: '15 ft cone, DEX Save' },
    { name: 'Chromatic Orb', level: 1, classes: ['Sorcerer', 'Wizard'], attackType: 'spell_attack', damage: '3d8', damageType: 'Choice', properties: '90 ft, Bounces on doubles' },
    { name: 'Dissonant Whispers', level: 1, classes: ['Bard'], attackType: 'save', saveAbility: 'WIS', damage: '3d6', damageType: 'Psychic', properties: '60 ft, WIS Save, Flee' },
    { name: 'Divine Smite', level: 1, classes: ['Paladin'], attackType: 'auto', damage: '+2d8', damageType: 'Radiant', properties: 'BA on hit (+1d8 vs Undead/Fiend)' },
    { name: 'Ensnaring Strike', level: 1, classes: ['Ranger'], attackType: 'save', saveAbility: 'STR', damage: '+1d6', damageType: 'Piercing', properties: 'BA, C, STR Save, Restrained' },
    { name: 'Guiding Bolt', level: 1, classes: ['Cleric'], attackType: 'spell_attack', damage: '4d6', damageType: 'Radiant', properties: '120 ft, Next atk Adv.' },
    { name: 'Hail of Thorns', level: 1, classes: ['Ranger'], attackType: 'save', saveAbility: 'DEX', damage: '+1d10', damageType: 'Piercing', properties: 'BA on ranged hit, 5 ft DEX' },
    { name: 'Hellish Rebuke', level: 1, classes: ['Warlock'], attackType: 'save', saveAbility: 'DEX', damage: '2d10', damageType: 'Fire', properties: 'Reaction, 60 ft, DEX Save' },
    { name: 'Hex', level: 1, classes: ['Warlock'], attackType: 'auto', damage: '+1d6', damageType: 'Necrotic', properties: 'BA, C, 90 ft, On hit' },
    { name: 'Hunter\'s Mark', level: 1, classes: ['Ranger'], attackType: 'auto', damage: '+1d6', damageType: 'Force', properties: 'BA, C, 90 ft, On hit' },
    { name: 'Ice Knife', level: 1, classes: ['Druid', 'Sorcerer', 'Wizard'], attackType: 'spell_attack', damage: '1d10+2d6', damageType: 'Pierc/Cold', properties: '60 ft, 5 ft DEX Save' },
    { name: 'Inflict Wounds', level: 1, classes: ['Cleric'], attackType: 'save', saveAbility: 'CON', damage: '2d10', damageType: 'Necrotic', properties: 'Touch, CON Save' },
    { name: 'Magic Missile', level: 1, classes: ['Sorcerer', 'Wizard'], attackType: 'auto', damage: '3x(1d4+1)', damageType: 'Force', properties: '120 ft, Auto-hit' },
    { name: 'Searing Smite', level: 1, classes: ['Paladin'], attackType: 'save', saveAbility: 'CON', damage: '+1d6', damageType: 'Fire', properties: 'BA on hit, Ongoing burn' },
    { name: 'Thunderous Smite', level: 1, classes: ['Paladin'], attackType: 'save', saveAbility: 'STR', damage: '+2d6', damageType: 'Thunder', properties: 'BA on hit, Push 10 ft/Prone' },
    { name: 'Thunderwave', level: 1, classes: ['Bard', 'Druid', 'Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'CON', damage: '2d8', damageType: 'Thunder', properties: '15 ft cube, CON Save, Push 10 ft' },
    { name: 'Witch Bolt', level: 1, classes: ['Sorcerer', 'Warlock', 'Wizard'], attackType: 'spell_attack', damage: '2d12', damageType: 'Lightning', properties: '60 ft, C, BA 1d12' },
    { name: 'Wrathful Smite', level: 1, classes: ['Paladin'], attackType: 'save', saveAbility: 'WIS', damage: '+1d6', damageType: 'Necrotic', properties: 'BA on hit, WIS Save, Frightened' },
    // Level 2
    { name: 'Cloud of Daggers', level: 2, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], attackType: 'auto', damage: '4d4', damageType: 'Slashing', properties: '60 ft, C, 5 ft cube' },
    { name: 'Flaming Sphere', level: 2, classes: ['Druid', 'Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'DEX', damage: '2d6', damageType: 'Fire', properties: '60 ft, C, BA ram, DEX Save' },
    { name: 'Heat Metal', level: 2, classes: ['Bard', 'Druid'], attackType: 'save', saveAbility: 'CON', damage: '2d8', damageType: 'Fire', properties: '60 ft, C, Metal item' },
    { name: 'Melf\'s Acid Arrow', level: 2, classes: ['Wizard'], attackType: 'spell_attack', damage: '4d4+2d4', damageType: 'Acid', properties: '90 ft, Ongoing 2d4' },
    { name: 'Moonbeam', level: 2, classes: ['Druid'], attackType: 'save', saveAbility: 'CON', damage: '2d10', damageType: 'Radiant', properties: '120 ft, C, 5 ft cyl, CON Save' },
    { name: 'Scorching Ray', level: 2, classes: ['Sorcerer', 'Wizard'], attackType: 'spell_attack', damage: '3x 2d6', damageType: 'Fire', properties: '120 ft, 3 attack rays' },
    { name: 'Shatter', level: 2, classes: ['Bard', 'Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'CON', damage: '3d8', damageType: 'Thunder', properties: '60 ft, 10 ft sphere, CON Save' },
    { name: 'Shining Smite', level: 2, classes: ['Paladin'], attackType: 'auto', damage: '+2d6', damageType: 'Radiant', properties: 'BA on hit, C, Glows/Adv.' },
    { name: 'Spike Growth', level: 2, classes: ['Druid', 'Ranger'], attackType: 'auto', damage: '2d4/5ft', damageType: 'Piercing', properties: '150 ft, C, 20 ft rad' },
    { name: 'Spiritual Weapon', level: 2, classes: ['Cleric'], attackType: 'spell_attack', damage: '1d8+mod', damageType: 'Force', properties: '60 ft, C, BA attack' },
    // Level 3
    { name: 'Call Lightning', level: 3, classes: ['Druid'], attackType: 'save', saveAbility: 'DEX', damage: '3d10', damageType: 'Lightning', properties: '120 ft, C, 5 ft rad, DEX Save' },
    { name: 'Conjure Barrage', level: 3, classes: ['Ranger'], attackType: 'save', saveAbility: 'DEX', damage: '5d8', damageType: 'Force', properties: '60 ft cone, DEX Save' },
    { name: 'Fireball', level: 3, classes: ['Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'DEX', damage: '8d6', damageType: 'Fire', properties: '150 ft, 20 ft sphere, DEX Save' },
    { name: 'Hunger of Hadar', level: 3, classes: ['Warlock'], attackType: 'save', saveAbility: 'DEX', damage: '2d6+2d6', damageType: 'Cold/Acid', properties: '150 ft, C, 20 ft sphere' },
    { name: 'Lightning Arrow', level: 3, classes: ['Ranger'], attackType: 'save', saveAbility: 'DEX', damage: '4d8', damageType: 'Lightning', properties: 'BA on ranged hit, 10 ft DEX' },
    { name: 'Lightning Bolt', level: 3, classes: ['Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'DEX', damage: '8d6', damageType: 'Lightning', properties: '100 ft line, DEX Save' },
    { name: 'Spirit Guardians', level: 3, classes: ['Cleric'], attackType: 'save', saveAbility: 'WIS', damage: '3d8', damageType: 'Radiant', properties: '15 ft emanation, C, WIS Save' },
    { name: 'Vampiric Touch', level: 3, classes: ['Sorcerer', 'Warlock', 'Wizard'], attackType: 'spell_attack', damage: '3d6', damageType: 'Necrotic', properties: 'Touch, C, Heal half' },
    // Level 4
    { name: 'Banishing Smite', level: 4, classes: ['Paladin'], attackType: 'save', saveAbility: 'CHA', damage: '+5d10', damageType: 'Force', properties: 'BA on hit, C, Banish <=50 HP' },
    { name: 'Blight', level: 4, classes: ['Druid', 'Sorcerer', 'Warlock', 'Wizard'], attackType: 'save', saveAbility: 'CON', damage: '8d8', damageType: 'Necrotic', properties: '30 ft, CON Save' },
    { name: 'Ice Storm', level: 4, classes: ['Druid', 'Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'DEX', damage: '2d8+4d6', damageType: 'Bludg/Cold', properties: '300 ft, 20 ft cyl, DEX Save' },
    { name: 'Phantasmal Killer', level: 4, classes: ['Bard', 'Wizard'], attackType: 'save', saveAbility: 'WIS', damage: '4d10', damageType: 'Psychic', properties: '120 ft, C, WIS Save' },
    { name: 'Staggering Smite', level: 4, classes: ['Paladin'], attackType: 'save', saveAbility: 'WIS', damage: '+4d6', damageType: 'Psychic', properties: 'BA on hit, WIS Save, Stunned' },
    { name: 'Wall of Fire', level: 4, classes: ['Druid', 'Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'DEX', damage: '5d8', damageType: 'Fire', properties: '120 ft, C, DEX Save' },
    // Level 5
    { name: 'Cone of Cold', level: 5, classes: ['Druid', 'Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'CON', damage: '8d8', damageType: 'Cold', properties: '60 ft cone, CON Save' },
    { name: 'Conjure Volley', level: 5, classes: ['Ranger'], attackType: 'save', saveAbility: 'DEX', damage: '8d8', damageType: 'Force', properties: '150 ft, 40 ft cyl, DEX Save' },
    { name: 'Destructive Wave', level: 5, classes: ['Paladin'], attackType: 'save', saveAbility: 'CON', damage: '5d6+5d6', damageType: 'Thund/Rad', properties: '30 ft emanation, CON Save, Prone' },
    { name: 'Flame Strike', level: 5, classes: ['Cleric'], attackType: 'save', saveAbility: 'DEX', damage: '5d6+5d6', damageType: 'Fire/Rad', properties: '60 ft, 10 ft cyl, DEX Save' },
    { name: 'Steel Wind Strike', level: 5, classes: ['Ranger', 'Wizard'], attackType: 'spell_attack', damage: '6d10', damageType: 'Force', properties: '30 ft, Up to 5 targets' },
    { name: 'Synaptic Static', level: 5, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], attackType: 'save', saveAbility: 'INT', damage: '8d6', damageType: 'Psychic', properties: '120 ft, 20 ft sphere, INT Save' },
    // Level 6–9
    { name: 'Chain Lightning', level: 6, classes: ['Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'DEX', damage: '10d8', damageType: 'Lightning', properties: '150 ft, +3 arcs, DEX Save' },
    { name: 'Disintegrate', level: 6, classes: ['Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'DEX', damage: '10d6+40', damageType: 'Force', properties: '60 ft, DEX Save' },
    { name: 'Harm', level: 6, classes: ['Cleric'], attackType: 'save', saveAbility: 'CON', damage: '14d6', damageType: 'Necrotic', properties: '60 ft, CON Save' },
    { name: 'Sunbeam', level: 6, classes: ['Cleric', 'Druid', 'Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'CON', damage: '6d8', damageType: 'Radiant', properties: '60 ft line, C, CON Save, Blinded' },
    { name: 'Finger of Death', level: 7, classes: ['Sorcerer', 'Warlock', 'Wizard'], attackType: 'save', saveAbility: 'CON', damage: '7d8+30', damageType: 'Necrotic', properties: '60 ft, CON Save' },
    { name: 'Fire Storm', level: 7, classes: ['Cleric', 'Druid', 'Sorcerer'], attackType: 'save', saveAbility: 'DEX', damage: '7d10', damageType: 'Fire', properties: '150 ft, DEX Save' },
    { name: 'Prismatic Spray', level: 7, classes: ['Bard', 'Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'DEX', damage: '10d6', damageType: 'Various', properties: '60 ft cone, DEX Save' },
    { name: 'Incendiary Cloud', level: 8, classes: ['Druid', 'Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'DEX', damage: '10d8', damageType: 'Fire', properties: '150 ft, C, 20 ft sphere' },
    { name: 'Sunburst', level: 8, classes: ['Cleric', 'Druid', 'Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'CON', damage: '12d6', damageType: 'Radiant', properties: '150 ft, 60 ft rad, CON Save' },
    { name: 'Meteor Swarm', level: 9, classes: ['Sorcerer', 'Wizard'], attackType: 'save', saveAbility: 'DEX', damage: '20d6+20d6', damageType: 'Fire/Bludg', properties: '1 mi, 4x 40 ft spheres' },
    { name: 'Power Word Kill', level: 9, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], attackType: 'auto', damage: 'Instant/12d12', damageType: 'Psychic', properties: '60 ft, <=100 HP dies' }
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

  let nextAtkIdCounter = 1;
  function makeAttackId() {
    return 'atk_' + Date.now().toString(36) + '_' + (nextAtkIdCounter++);
  }

  function getWeaponProficiencies(char) {
    const profs = { simple: false, martial: false, martialFinesse: false, martialLight: false, raw: '' };
    const clsName = (char.identity && char.identity.class) || '';
    const subName = (char.identity && char.identity.subclass) || '';
    const clsDef = CLASSES[clsName];
    const rawText = (char.proficiencies && char.proficiencies.weapons) || '';
    const profText = (rawText.trim() ? rawText : (clsDef ? clsDef.weaponProf : '')).toLowerCase();
    profs.raw = profText;

    // If no class AND no weapon proficiency specified yet, treat all weapons as available
    if (!profText.trim() && !clsName) {
      profs.simple = true;
      profs.martial = true;
      return profs;
    }

    if (/\bsimple\b/.test(profText)) profs.simple = true;
    if (/\bmartial\s*\([^)]*finesse/.test(profText)) {
      profs.martialFinesse = true;
      if (/light/.test(profText)) profs.martialLight = true;
    } else if (/\bmartial\s*\([^)]*light/.test(profText)) {
      profs.martialLight = true;
    } else if (/\bmartial\b/.test(profText)) {
      profs.martial = true;
    }

    const featuresBlob = [
      (char.features && char.features.classFeatures) || '',
      (char.features && char.features.originFeats) || '',
      (char.features && char.features.generalFeats) || '',
      subName
    ].join(' \n ').toLowerCase();
    const clsLower = clsName.toLowerCase();

    // 2024 PHB class/order/subclass Martial weapon grants
    if ((clsLower.includes('cleric') && /\bprotector\b/.test(featuresBlob)) || /divine\s+order[^.\n]*protector/.test(featuresBlob)) {
      profs.martial = true;
    }
    if ((clsLower.includes('druid') && /\bwarden\b/.test(featuresBlob)) || /primal\s+order[^.\n]*warden/.test(featuresBlob)) {
      profs.martial = true;
    }
    if (clsLower.includes('bard') && /\bvalor\b/.test(subName.toLowerCase())) {
      profs.martial = true;
    }
    return profs;
  }

  function isProficientWithWeapon(char, weapon) {
    if (!weapon) return true;
    if (weapon.category === 'unarmed') return true;
    const profs = getWeaponProficiencies(char);
    if (weapon.category === 'simple' && profs.simple) return true;
    if (weapon.category === 'martial') {
      if (profs.martial) return true;
      if (profs.martialFinesse && weapon.finesse) return true;
      if (profs.martialLight && weapon.light) return true;
    }
    // Check explicit weapon name mention in proficiencies.weapons
    if (profs.raw && profs.raw.includes(weapon.name.toLowerCase())) return true;
    return false;
  }

  function getWeaponBestAbility(char, weapon) {
    if (!weapon) return 'str';
    const strMod = calcModifier(char.abilities.str);
    const dexMod = calcModifier(char.abilities.dex);
    const clsLower = ((char.identity && char.identity.class) || '').toLowerCase();
    if (weapon.finesse) {
      return dexMod >= strMod ? 'dex' : 'str';
    }
    // 2024 Monk Martial Arts: DEX or STR for Unarmed, Simple Melee, or Light Martial Melee
    if (clsLower.includes('monk') && !weapon.ranged && (weapon.category === 'unarmed' || weapon.category === 'simple' || weapon.light)) {
      return dexMod >= strMod ? 'dex' : 'str';
    }
    return weapon.ability || 'str';
  }

  function getCharacterSpellAbility(char) {
    const explicit = char.spells && char.spells.spellcastingAbility;
    if (explicit && char.abilities && Object.prototype.hasOwnProperty.call(char.abilities, explicit)) {
      return explicit;
    }
    const clsName = (char.identity && char.identity.class) || '';
    const subLower = ((char.identity && char.identity.subclass) || '').toLowerCase();
    if (CLASSES[clsName] && CLASSES[clsName].spellAbility) {
      return CLASSES[clsName].spellAbility;
    }
    if (subLower.includes('eldritch knight') || subLower.includes('arcane trickster')) {
      return 'int';
    }
    return 'int';
  }

  function getAvailableCombatSpells(char) {
    const clsName = (char.identity && char.identity.class) || '';
    const subLower = ((char.identity && char.identity.subclass) || '').toLowerCase();
    const level = Math.max(1, Math.min(20, parseInt(char.identity && char.identity.level, 10) || 1));
    const clsDef = CLASSES[clsName];
    const originText = ((char.features && char.features.originFeats) || '').toLowerCase();

    // Map of className -> maxSpellLevel allowed (0 = cantrips only, -1 = none)
    const allowed = {};
    const allowClass = (cName, maxLvl, includeCantrips) => {
      if (!allowed[cName]) allowed[cName] = { maxLvl: -1, cantrips: false };
      if (maxLvl > allowed[cName].maxLvl) allowed[cName].maxLvl = maxLvl;
      if (includeCantrips) allowed[cName].cantrips = true;
    };

    if (!clsName) {
      // Blank sheet with no class picked: offer all spells up to full-caster level
      const maxL = Math.min(9, Math.ceil(level / 2));
      return COMBAT_SPELLS.filter(sp => sp.level <= maxL);
    }

    if (clsDef) {
      if (clsDef.casterType === 'full') {
        allowClass(clsName, Math.min(9, Math.ceil(level / 2)), true);
      } else if (clsDef.casterType === 'half') {
        // 2024 Paladin & Ranger start with Level 1 slots (no cantrips by default unless Druidic/Blessed Warrior)
        allowClass(clsName, Math.min(5, Math.ceil(level / 4)), false);
      } else if (clsDef.casterType === 'pact') {
        let maxPact = (PACT_MAGIC_SLOTS[level] && PACT_MAGIC_SLOTS[level].level) || 1;
        if (level >= 17) maxPact = 9;
        else if (level >= 15) maxPact = 8;
        else if (level >= 13) maxPact = 7;
        else if (level >= 11) maxPact = 6;
        allowClass(clsName, maxPact, true);
      }
    }

    // 2024 Third-Caster Subclasses (Eldritch Knight & Arcane Trickster)
    if (subLower.includes('eldritch knight') || subLower.includes('arcane trickster')) {
      if (level >= 3) {
        const thirdMax = Math.min(4, Math.ceil((level - 1) / 6));
        allowClass('Wizard', thirdMax, true);
      }
    }

    // 2024 Magic Initiate Origin Feats grant Cantrips + Lv 1 spells of that class
    if (originText.includes('magic initiate (wizard)')) allowClass('Wizard', 1, true);
    if (originText.includes('magic initiate (cleric)')) allowClass('Cleric', 1, true);
    if (originText.includes('magic initiate (druid)')) allowClass('Druid', 1, true);

    return COMBAT_SPELLS.filter(sp => {
      return sp.classes.some(cName => {
        const rule = allowed[cName];
        if (!rule) return false;
        if (sp.level === 0) return rule.cantrips;
        return sp.level <= rule.maxLvl;
      });
    });
  }

  function scaleCantripDamage(baseDamage, charLevel, beamsScale) {
    const lvl = Math.max(1, parseInt(charLevel, 10) || 1);
    const tier = lvl >= 17 ? 4 : lvl >= 11 ? 3 : lvl >= 5 ? 2 : 1;
    if (tier === 1) return baseDamage;
    if (beamsScale) return `${baseDamage} (x${tier})`;
    return String(baseDamage).replace(/\b(\d+)(d\d+)\b/g, (_, cnt, die) => `${Number(cnt) * tier}${die}`);
  }

  function buildAttackFromWeapon(char, weapon, existingId) {
    const abil = getWeaponBestAbility(char, weapon);
    const prof = isProficientWithWeapon(char, weapon);
    return {
      id: existingId || makeAttackId(),
      kind: 'weapon',
      weaponName: weapon.name,
      name: weapon.name,
      ability: abil,
      proficient: prof,
      magicBonus: 0,
      attackType: 'weapon',
      saveAbility: '',
      spellLevel: null,
      hitOverride: '',
      hitBonus: '+0',
      damage: weapon.damage,
      damageType: weapon.damageType,
      damageOverride: '',
      mastery: weapon.mastery || '',
      properties: weapon.properties || weapon.notes || '',
      notes: ''
    };
  }

  function buildAttackFromSpell(char, spell, existingId) {
    const abil = getCharacterSpellAbility(char);
    return {
      id: existingId || makeAttackId(),
      kind: 'spell',
      spellName: spell.name,
      name: spell.name,
      ability: abil,
      proficient: true,
      magicBonus: 0,
      attackType: spell.attackType || 'spell_attack',
      saveAbility: spell.saveAbility || '',
      spellLevel: spell.level,
      beamsScale: !!spell.beamsScale,
      hitOverride: '',
      hitBonus: '+0',
      damage: spell.damage,
      damageType: spell.damageType,
      damageOverride: '',
      mastery: '',
      properties: spell.properties || '',
      notes: ''
    };
  }

  function calcAttackHitBonus(char, atk) {
    if (atk.hitOverride !== '' && atk.hitOverride !== null && atk.hitOverride !== undefined) {
      return String(atk.hitOverride);
    }
    if (atk.attackType === 'auto') {
      return 'Auto';
    }
    if (atk.attackType === 'save') {
      const abil = (atk.ability && char.abilities && Object.prototype.hasOwnProperty.call(char.abilities, atk.ability))
        ? atk.ability
        : getCharacterSpellAbility(char);
      const dc = 8 + calcProficiencyBonus(char.identity.level) + calcModifier(char.abilities[abil] ?? 10);
      return atk.saveAbility ? `DC ${dc} ${atk.saveAbility}` : `DC ${dc}`;
    }
    let abilityKey = (atk.ability || 'str').toLowerCase();
    if (atk.kind === 'weapon' && atk.weaponName) {
      const w = WEAPONS.find(x => x.name === atk.weaponName);
      if (w) abilityKey = getWeaponBestAbility(char, w);
    } else if (atk.kind === 'spell') {
      abilityKey = getCharacterSpellAbility(char);
    }
    const mod = abilityKey === 'none' ? 0 : calcModifier(char.abilities[abilityKey] ?? 10);
    const pb = atk.proficient === false ? 0 : calcProficiencyBonus(char.identity.level);
    const extra = Number(atk.magicBonus) || 0;
    return formatMod(mod + pb + extra);
  }

  function calcAttackDamageDisplay(char, atk) {
    if (atk.damageOverride !== '' && atk.damageOverride !== null && atk.damageOverride !== undefined) {
      return String(atk.damageOverride);
    }
    const base = String(atk.damage || '').trim();
    const type = String(atk.damageType || '').trim();
    if (!base && !type) return '';

    if (atk.kind === 'spell') {
      let dmg = base;
      if (atk.spellLevel === 0) {
        dmg = scaleCantripDamage(dmg, char.identity.level, !!atk.beamsScale);
      }
      if (dmg.includes('mod')) {
        const abil = getCharacterSpellAbility(char);
        const mod = calcModifier(char.abilities[abil] ?? 10);
        dmg = dmg.replace(/\+mod/g, mod >= 0 ? `+${mod}` : `${mod}`);
      }
      return type ? `${dmg} ${type}`.trim() : dmg;
    }

    if (atk.kind === 'weapon') {
      const w = atk.weaponName ? WEAPONS.find(x => x.name === atk.weaponName) : null;
      const abil = w ? getWeaponBestAbility(char, w) : (atk.ability || 'str');
      const mod = abil === 'none' ? 0 : calcModifier(char.abilities[abil] ?? 10);
      const extra = Number(atk.magicBonus) || 0;
      const totalMod = mod + extra;
      let dmg = base;
      if (dmg && !/[+-]\s*\d+$/.test(dmg)) {
        if (dmg === '1' && totalMod !== 0) {
          dmg = String(Math.max(1, 1 + totalMod));
        } else if (totalMod !== 0) {
          dmg = `${dmg}${totalMod > 0 ? '+' + totalMod : totalMod}`;
        }
      }
      return type ? `${dmg} ${type}`.trim() : dmg;
    }

    return type ? `${base} ${type}`.trim() : base;
  }

  function formatWeaponGearStats(char, atk) {
    const parts = [];
    const dmgDisp = calcAttackDamageDisplay(char, atk);
    if (dmgDisp) parts.push(dmgDisp);
    if (atk.mastery) parts.push(`Mastery: ${atk.mastery}`);
    if (atk.properties && atk.properties !== '—') parts.push(atk.properties);
    if (atk.notes && atk.notes.trim()) parts.push(atk.notes.trim());
    return parts.join(' · ');
  }

  function syncEquippedWeaponsToInventory(char) {
    if (!char) return;
    char.inventory = char.inventory || { coins: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 }, items: [] };
    if (!Array.isArray(char.inventory.items)) char.inventory.items = [];
    const items = char.inventory.items;
    const attacks = Array.isArray(char.attacks) ? char.attacks : [];

    // Ensure every attack has a stable ID
    const activeWeaponIds = new Set();
    attacks.forEach(atk => {
      if (!atk.id) atk.id = makeAttackId();
      if (atk.kind !== 'weapon' || !atk.weaponName) return;
      const wDef = WEAPONS.find(w => w.name === atk.weaponName);
      if (!wDef || wDef.category === 'unarmed') return;
      activeWeaponIds.add(atk.id);

      const statsLine = formatWeaponGearStats(char, atk);
      const existing = items.find(it => it && it.autoSource === 'equippedWeapon' && it.autoAttackId === atk.id);
      if (existing) {
        const weaponChanged = existing.autoWeaponName !== wDef.name;
        if (weaponChanged) {
          existing.name = wDef.name;
          existing.weight = wDef.weight;
          existing.qty = 1;
          existing.autoWeaponName = wDef.name;
          existing.notes = statsLine;
          existing.autoStats = statsLine;
        } else {
          // Keep user's manual weight/notes edits; update stats automatically if notes still match autoStats
          if (!existing.notes || existing.notes === existing.autoStats) {
            existing.notes = statsLine;
          }
          existing.autoStats = statsLine;
        }
      } else {
        // Insert after Armor, Shield, and existing equipped weapons
        let insertAt = 0;
        while (
          insertAt < items.length &&
          items[insertAt] &&
          (items[insertAt].autoSource === 'equippedArmor' ||
           items[insertAt].autoSource === 'equippedShield' ||
           items[insertAt].autoSource === 'equippedWeapon')
        ) {
          insertAt++;
        }
        items.splice(insertAt, 0, {
          name: wDef.name,
          qty: 1,
          weight: wDef.weight,
          notes: statsLine,
          autoSource: 'equippedWeapon',
          autoAttackId: atk.id,
          autoWeaponName: wDef.name,
          autoStats: statsLine
        });
      }
    });

    // Remove carried weapon entries whose attack row was deleted or switched to spell/unarmed
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it && it.autoSource === 'equippedWeapon' && !activeWeaponIds.has(it.autoAttackId)) {
        items.splice(i, 1);
      }
    }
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
        appliedBgAbilities: null,
        appliedBgGold: 0,
        appliedBgEquipMode: 'A',
        appliedBgHpBonus: 0,
        appliedBgInitBonus: 0,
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

    // Sync calculated hitBonus & proficiency on every attack so VTT exports & live stats stay accurate
    if (Array.isArray(char.attacks)) {
      char.attacks.forEach(atk => {
        if (!atk.id) atk.id = makeAttackId();
        if (atk.kind === 'weapon' && atk.weaponName) {
          const w = WEAPONS.find(x => x.name === atk.weaponName);
          if (w) {
            atk.ability = getWeaponBestAbility(char, w);
            atk.proficient = isProficientWithWeapon(char, w);
          }
        } else if (atk.kind === 'spell') {
          atk.ability = getCharacterSpellAbility(char);
        }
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
      attacks: Array.isArray(raw.attacks) ? raw.attacks.map(a => {
        const matchedWeapon = a.weaponName
          ? WEAPONS.find(w => w.name === a.weaponName)
          : WEAPONS.find(w => w.name.toLowerCase() === String(a.name || '').trim().toLowerCase());
        const matchedSpell = !matchedWeapon && (a.spellName
          ? COMBAT_SPELLS.find(s => s.name === a.spellName)
          : COMBAT_SPELLS.find(s => s.name.toLowerCase() === String(a.name || '').trim().toLowerCase()));
        const kind = a.kind || (matchedWeapon ? 'weapon' : matchedSpell ? 'spell' : 'custom');
        return {
          id: a.id || makeAttackId(),
          kind,
          weaponName: a.weaponName || (matchedWeapon ? matchedWeapon.name : ''),
          spellName: a.spellName || (matchedSpell ? matchedSpell.name : ''),
          name: a.name || '',
          ability: a.ability || 'str',
          proficient: a.proficient !== false,
          magicBonus: Number(a.magicBonus) || 0,
          attackType: a.attackType || (matchedSpell ? matchedSpell.attackType : 'weapon'),
          saveAbility: a.saveAbility || (matchedSpell ? (matchedSpell.saveAbility || '') : ''),
          spellLevel: a.spellLevel !== undefined ? a.spellLevel : (matchedSpell ? matchedSpell.level : null),
          beamsScale: Boolean(a.beamsScale ?? (matchedSpell && matchedSpell.beamsScale)),
          hitOverride: a.hitOverride ?? '',
          hitBonus: a.hitBonus || '+0',
          damage: a.damage || '',
          damageType: a.damageType || '',
          damageOverride: a.damageOverride ?? '',
          mastery: a.mastery || '',
          properties: a.properties !== undefined ? a.properties : (matchedWeapon ? matchedWeapon.properties : (matchedSpell ? matchedSpell.properties : (a.notes || ''))),
          notes: a.properties !== undefined ? (a.notes || '') : ''
        };
      }) : [],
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
          if (it.autoAttackId) item.autoAttackId = it.autoAttackId;
          if (it.autoWeaponName) item.autoWeaponName = it.autoWeaponName;
          if (it.autoStats) item.autoStats = it.autoStats;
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
    syncEquippedWeaponsToInventory(merged);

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
    WEAPON_PROPERTIES,
    getWeaponPropertyDescriptions,
    WEAPONS,
    COMBAT_SPELLS,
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
    getWeaponProficiencies,
    isProficientWithWeapon,
    getWeaponBestAbility,
    getCharacterSpellAbility,
    getAvailableCombatSpells,
    scaleCantripDamage,
    buildAttackFromWeapon,
    buildAttackFromSpell,
    calcAttackDamageDisplay,
    formatWeaponGearStats,
    syncEquippedWeaponsToInventory,
    calcSaveTotal,
    calcSkillTotal,
    calcAttackHitBonus,
    calcSpellStats,
    createDefaultCharacter,
    recomputeDerived,
    normalizeImportedCharacter
  };
})();
