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
      size: 'Medium or Small',
      darkvision: '60 ft',
      description: 'Mortals who carry a spark of the Upper Planes within their souls, wielding celestial light, healing touch, and angelic transformations.',
      traits: 'Celestial Resistance (Necrotic, Radiant); Darkvision (60 ft); Healing Hands; Light Bearer (Light cantrip); Celestial Revelation (Lv 3)',
      traitList: [
        { level: 1, name: 'Celestial Resistance', summary: 'Resistance to Necrotic damage and Radiant damage.' },
        { level: 1, name: 'Darkvision', summary: 'See in dim light and darkness out to 60 feet.' },
        { level: 1, name: 'Healing Hands', summary: 'Magic Action (1/LR): Touch a creature to restore a number of d4s equal to your Proficiency Bonus.' },
        { level: 1, name: 'Light Bearer', summary: 'You know the Light cantrip (CHA-based).' },
        { level: 3, name: 'Celestial Revelation', summary: 'Bonus Action (1/LR, 1 min): Choose Heavenly Wings (Fly speed), Inner Radiance (radiant aura), or Necrotic Shroud (frighten foes); add PB bonus Radiant/Necrotic damage 1/turn.' }
      ],
      spells: [
        { unlockLevel: 1, level: 0, name: 'Light', notes: 'Aasimar · Light Bearer' }
      ]
    },
    Dragonborn: {
      speed: 30,
      size: 'Medium',
      darkvision: '60 ft',
      description: 'Descendants of dragons who inherit draconic scales, elemental resistance, a devastating Breath Weapon, and spectral dragon wings at Level 5.',
      traits: 'Draconic Ancestry; Breath Weapon; Damage Resistance; Darkvision (60 ft); Draconic Flight (Lv 5)',
      traitList: [
        { level: 1, name: 'Draconic Ancestry', summary: 'Choose a dragon lineage (Black/Acid, Blue/Lightning, Brass/Fire, Bronze/Lightning, Copper/Acid, Gold/Fire, Green/Poison, Red/Fire, Silver/Cold, White/Cold).' },
        { level: 1, name: 'Breath Weapon', summary: 'Replace one Attack (PB/LR): 15 ft cone or 30 ft line; DEX save (DC 8 + CON + PB) for 1d10 elemental damage (scales to 2d10 Lv 5, 3d10 Lv 11, 4d10 Lv 17).' },
        { level: 1, name: 'Damage Resistance', summary: 'Resistance to the damage type determined by your Draconic Ancestry.' },
        { level: 1, name: 'Darkvision', summary: 'See in dim light and darkness out to 60 feet.' },
        { level: 5, name: 'Draconic Flight', summary: 'Bonus Action (1/LR, 10 min): Sprout spectral wings granting a Fly speed equal to your Speed.' }
      ],
      spells: []
    },
    Drow: {
      speed: 30,
      size: 'Medium',
      darkvision: '120 ft',
      description: 'Elves shaped by the Underdark with superior 120-foot Darkvision and innate shadow-and-faerie magic.',
      traits: 'Darkvision (120 ft); Drow Lineage (Dancing Lights cantrip, Faerie Fire Lv 3, Darkness Lv 5); Fey Ancestry (adv. vs Charmed); Keen Senses (Insight, Perception, or Survival); Trance (4 hr long rest)',
      traitList: [
        { level: 1, name: 'Superior Darkvision', summary: 'See in dim light and darkness out to 120 feet.' },
        { level: 1, name: 'Drow Lineage', summary: 'Know Dancing Lights; unlock Faerie Fire at Lv 3 and Darkness at Lv 5 (1 free cast/LR each, INT/WIS/CHA).' },
        { level: 1, name: 'Fey Ancestry', summary: 'Advantage on saving throws to avoid or end the Charmed condition.' },
        { level: 1, name: 'Keen Senses', summary: 'Proficiency in Insight, Perception, or Survival.' },
        { level: 1, name: 'Trance', summary: 'Magic cannot put you to sleep; complete a Long Rest in 4 hours of meditative trance.' }
      ],
      spells: [
        { unlockLevel: 1, level: 0, name: 'Dancing Lights', notes: 'Drow Lineage · Cantrip' },
        { unlockLevel: 3, level: 1, name: 'Faerie Fire', notes: 'Drow Lineage · 1 free cast/LR' },
        { unlockLevel: 5, level: 2, name: 'Darkness', notes: 'Drow Lineage · 1 free cast/LR' }
      ]
    },
    Dwarf: {
      speed: 30,
      size: 'Medium',
      darkvision: '120 ft',
      description: 'Stout, resilient folk forged of stone and resolve, boasting extra Hit Points every level, poison resistance, and tremorsense through stone.',
      traits: 'Darkvision (120 ft); Dwarven Resilience (Poison resistance, adv. vs Poisoned); Dwarven Toughness (+1 HP/level); Stonecunning (Tremorsense 60 ft)',
      traitList: [
        { level: 1, name: 'Darkvision', summary: 'See in dim light and darkness out to 120 feet.' },
        { level: 1, name: 'Dwarven Resilience', summary: 'Resistance to Poison damage and Advantage on saves to avoid or end the Poisoned condition.' },
        { level: 1, name: 'Dwarven Toughness', summary: 'Hit Point maximum increases by +1, and increases by +1 every time you gain a level.' },
        { level: 1, name: 'Stonecunning', summary: 'Bonus Action (PB/LR, 10 min): Gain Tremorsense out to 60 feet while touching stone.' }
      ],
      spells: []
    },
    Elf: {
      speed: 30,
      size: 'Medium',
      darkvision: '60 ft',
      description: 'Graceful, long-lived beings touched by the Feywild who meditate in Trance and choose Drow, High Elf, or Wood Elf heritage.',
      traits: 'Darkvision (60 ft); Elven Lineage (Drow/High/Wood); Fey Ancestry (adv. vs Charmed); Keen Senses (Insight, Perception, or Survival); Trance (4 hr long rest)',
      traitList: [
        { level: 1, name: 'Darkvision', summary: 'See in dim light and darkness out to 60 feet (120 ft for Drow).' },
        { level: 1, name: 'Elven Lineage', summary: 'Choose Drow (Dancing Lights / Faerie Fire / Darkness), High Elf (Prestidigitation / Detect Magic / Misty Step), or Wood Elf (35 ft Speed, Druidcraft / Longstrider / Pass without Trace).' },
        { level: 1, name: 'Fey Ancestry', summary: 'Advantage on saving throws to avoid or end the Charmed condition.' },
        { level: 1, name: 'Keen Senses', summary: 'Proficiency in Insight, Perception, or Survival.' },
        { level: 1, name: 'Trance', summary: 'Magic cannot put you to sleep; complete a Long Rest in 4 hours of meditative trance.' }
      ],
      spells: [
        { unlockLevel: 1, level: 0, name: 'Prestidigitation', notes: 'High Elf Lineage · Swappable on LR' },
        { unlockLevel: 1, level: 0, name: 'Druidcraft', notes: 'Wood Elf Lineage · Cantrip' },
        { unlockLevel: 1, level: 0, name: 'Dancing Lights', notes: 'Drow Lineage · Cantrip' }
      ]
    },
    'Elf (High)': {
      speed: 30,
      size: 'Medium',
      darkvision: '60 ft',
      description: 'Elves steeped in the Feywild\'s arcane currents, wielding a swappable Wizard cantrip along with Detect Magic and Misty Step.',
      traits: 'Darkvision (60 ft); High Elf Lineage (Prestidigitation cantrip, Detect Magic Lv 3, Misty Step Lv 5); Fey Ancestry (adv. vs Charmed); Keen Senses; Trance (4 hr long rest)',
      traitList: [
        { level: 1, name: 'Darkvision', summary: 'See in dim light and darkness out to 60 feet.' },
        { level: 1, name: 'High Elf Lineage', summary: 'Know Prestidigitation (swappable for any Wizard cantrip on LR); unlock Detect Magic at Lv 3 and Misty Step at Lv 5 (1 free cast/LR each).' },
        { level: 1, name: 'Fey Ancestry', summary: 'Advantage on saving throws to avoid or end the Charmed condition.' },
        { level: 1, name: 'Keen Senses', summary: 'Proficiency in Insight, Perception, or Survival.' },
        { level: 1, name: 'Trance', summary: 'Magic cannot put you to sleep; complete a Long Rest in 4 hours of meditative trance.' }
      ],
      spells: [
        { unlockLevel: 1, level: 0, name: 'Prestidigitation', notes: 'High Elf Lineage · Swappable Wizard cantrip' },
        { unlockLevel: 3, level: 1, name: 'Detect Magic', notes: 'High Elf Lineage · 1 free cast/LR' },
        { unlockLevel: 5, level: 2, name: 'Misty Step', notes: 'High Elf Lineage · 1 free cast/LR' }
      ]
    },
    'Elf (Wood)': {
      speed: 35,
      size: 'Medium',
      darkvision: '60 ft',
      description: 'Fleet-footed forest elves with a 35-foot walking speed and innate woodland magic to move swiftly and unseen.',
      traits: 'Darkvision (60 ft); Wood Elf Lineage (Speed 35 ft, Druidcraft cantrip, Longstrider Lv 3, Pass without Trace Lv 5); Fey Ancestry (adv. vs Charmed); Keen Senses; Trance (4 hr long rest)',
      traitList: [
        { level: 1, name: 'Darkvision', summary: 'See in dim light and darkness out to 60 feet.' },
        { level: 1, name: 'Wood Elf Lineage', summary: 'Speed increases to 35 feet; know Druidcraft; unlock Longstrider at Lv 3 and Pass without Trace at Lv 5 (1 free cast/LR each).' },
        { level: 1, name: 'Fey Ancestry', summary: 'Advantage on saving throws to avoid or end the Charmed condition.' },
        { level: 1, name: 'Keen Senses', summary: 'Proficiency in Insight, Perception, or Survival.' },
        { level: 1, name: 'Trance', summary: 'Magic cannot put you to sleep; complete a Long Rest in 4 hours of meditative trance.' }
      ],
      spells: [
        { unlockLevel: 1, level: 0, name: 'Druidcraft', notes: 'Wood Elf Lineage · Cantrip' },
        { unlockLevel: 3, level: 1, name: 'Longstrider', notes: 'Wood Elf Lineage · 1 free cast/LR' },
        { unlockLevel: 5, level: 2, name: 'Pass without Trace', notes: 'Wood Elf Lineage · 1 free cast/LR' }
      ]
    },
    Gnome: {
      speed: 30,
      size: 'Small',
      darkvision: '60 ft',
      description: 'Inventive, magical small folk whose sharp minds resist mental magic and who inherit Forest or Rock Gnome cantrips and tricks.',
      traits: 'Darkvision (60 ft); Gnomish Cunning (adv. on INT, WIS, CHA saves); Gnomish Lineage (Forest or Rock)',
      traitList: [
        { level: 1, name: 'Darkvision', summary: 'See in dim light and darkness out to 60 feet.' },
        { level: 1, name: 'Gnomish Cunning', summary: 'Advantage on all Intelligence, Wisdom, and Charisma saving throws.' },
        { level: 1, name: 'Gnomish Lineage', summary: 'Choose Forest Gnome (Minor Illusion + Speak with Animals PB/LR) or Rock Gnome (Mending + Prestidigitation + clockwork devices).' }
      ],
      spells: [
        { unlockLevel: 1, level: 0, name: 'Minor Illusion', notes: 'Forest Gnome Lineage' },
        { unlockLevel: 1, level: 1, name: 'Speak with Animals', notes: 'Forest Gnome · PB free casts/LR' },
        { unlockLevel: 1, level: 0, name: 'Mending', notes: 'Rock Gnome Lineage' },
        { unlockLevel: 1, level: 0, name: 'Prestidigitation', notes: 'Rock Gnome Lineage' }
      ]
    },
    Goliath: {
      speed: 35,
      size: 'Medium',
      darkvision: 'None',
      description: 'Towering descendants of giants with a 35-foot stride, supernatural Giant Ancestry boons, and the power to grow to Large size at Level 5.',
      traits: 'Giant Ancestry (Cloud/Fire/Frost/Hill/Stone/Storm); Large Form (Lv 5); Powerful Build',
      traitList: [
        { level: 1, name: 'Giant Ancestry', summary: 'PB uses/LR — choose Cloud (BA teleport 30 ft), Fire (+1d10 Fire on hit), Frost (+1d6 Cold & -10 ft speed), Hill (knock Large or smaller Prone), Stone (Reaction reduce dmg by 1d12+CON), or Storm (Reaction 1d8 Thunder).' },
        { level: 1, name: 'Powerful Build', summary: 'Advantage on saves to end Grappled; count as one size larger for carrying capacity.' },
        { level: 5, name: 'Large Form', summary: 'Bonus Action (1/LR, 10 min): Become Large size, gain Adv. on STR checks, and +10 ft Speed.' }
      ],
      spells: []
    },
    'Half-Elf': {
      speed: 30,
      size: 'Medium',
      darkvision: 'Custom',
      description: 'Custom hybrid heritage option (Half-Elf). Customize traits, darkvision, and bonuses directly in the Species Traits box as desired for your table.',
      traits: '',
      traitList: [
        { level: 1, name: 'Custom Heritage', summary: 'No automatic traits applied yet — add any house-rule Half-Elf traits or bonuses in the Species Traits box.' }
      ],
      spells: []
    },
    Halfling: {
      speed: 30,
      size: 'Small',
      darkvision: 'None',
      description: 'Cheerful, nimble wanderers blessed with uncanny Luck that turns natural 1s into second chances and the courage to stand firm against terror.',
      traits: 'Brave (adv. vs Frightened); Halfling Nimbleness; Luck (reroll 1s on d20 Tests); Naturally Stealthy',
      traitList: [
        { level: 1, name: 'Brave', summary: 'Advantage on saving throws to avoid or end the Frightened condition.' },
        { level: 1, name: 'Halfling Nimbleness', summary: 'Move through the space of any creature that is of a size larger than yours.' },
        { level: 1, name: 'Luck', summary: 'When you roll a 1 on the d20 of a d20 Test, you can reroll the die and must use the new roll.' },
        { level: 1, name: 'Naturally Stealthy', summary: 'You can take the Hide action even when obscured only by a creature at least one size larger than you.' }
      ],
      spells: []
    },
    Human: {
      speed: 30,
      size: 'Medium or Small',
      darkvision: 'None',
      description: 'Ambitious, adaptable, and resourceful adventurers who begin every day with Heroic Inspiration, an extra skill, and a bonus Origin Feat.',
      traits: 'Resourceful (Heroic Inspiration after Long Rest); Skillful (1 extra Skill proficiency); Versatile (1 extra Origin Feat)',
      traitList: [
        { level: 1, name: 'Resourceful', summary: 'Gain Heroic Inspiration whenever you finish a Long Rest.' },
        { level: 1, name: 'Skillful', summary: 'Gain proficiency in one skill of your choice.' },
        { level: 1, name: 'Versatile', summary: 'Gain an extra Origin Feat of your choice (such as Skilled, Alert, Tough, Lucky, or Magic Initiate).' }
      ],
      spells: []
    },
    Orc: {
      speed: 30,
      size: 'Medium',
      darkvision: '120 ft',
      description: 'Fierce, enduring travelers who surge forward with Adrenaline Rush and refuse to fall when reduced to 0 Hit Points.',
      traits: 'Adrenaline Rush (Dash as Bonus Action + Temp HP); Darkvision (120 ft); Relentless Endurance (drop to 1 HP instead of 0, 1/LR)',
      traitList: [
        { level: 1, name: 'Adrenaline Rush', summary: 'Bonus Action (PB/SR or LR): Take the Dash action and gain Temporary HP equal to your Proficiency Bonus.' },
        { level: 1, name: 'Darkvision', summary: 'See in dim light and darkness out to 120 feet.' },
        { level: 1, name: 'Relentless Endurance', summary: '1/LR when reduced to 0 HP (and not killed outright), drop to 1 Hit Point instead.' }
      ],
      spells: []
    },
    Tiefling: {
      speed: 30,
      size: 'Medium or Small',
      darkvision: '60 ft',
      description: 'Lower-Planes-touched mortals carrying Abyssal, Chthonic, or Infernal legacies that grant elemental resistance and innate fiendish spells.',
      traits: 'Darkvision (60 ft); Fiendish Legacy (Abyssal/Chthonic/Infernal); Otherworldly Presence (Thaumaturgy cantrip)',
      traitList: [
        { level: 1, name: 'Darkvision', summary: 'See in dim light and darkness out to 60 feet.' },
        { level: 1, name: 'Fiendish Legacy', summary: 'Choose Abyssal (Poison res; Poison Spray / Ray of Sickness Lv 3 / Hold Person Lv 5), Chthonic (Necrotic res; Chill Touch / False Life Lv 3 / Ray of Enfeeblement Lv 5), or Infernal (Fire res; Fire Bolt / Hellish Rebuke Lv 3 / Darkness Lv 5).' },
        { level: 1, name: 'Otherworldly Presence', summary: 'You know the Thaumaturgy cantrip (INT/WIS/CHA).' }
      ],
      spells: [
        { unlockLevel: 1, level: 0, name: 'Thaumaturgy', notes: 'Tiefling · Otherworldly Presence' },
        { unlockLevel: 1, level: 0, name: 'Fire Bolt', notes: 'Infernal Legacy · Cantrip' },
        { unlockLevel: 1, level: 0, name: 'Chill Touch', notes: 'Chthonic Legacy · Cantrip' },
        { unlockLevel: 1, level: 0, name: 'Poison Spray', notes: 'Abyssal Legacy · Cantrip' },
        { unlockLevel: 3, level: 1, name: 'Hellish Rebuke', notes: 'Infernal Legacy · 1 free cast/LR' },
        { unlockLevel: 3, level: 1, name: 'False Life', notes: 'Chthonic Legacy · 1 free cast/LR' },
        { unlockLevel: 3, level: 1, name: 'Ray of Sickness', notes: 'Abyssal Legacy · 1 free cast/LR' },
        { unlockLevel: 5, level: 2, name: 'Darkness', notes: 'Infernal Legacy · 1 free cast/LR' },
        { unlockLevel: 5, level: 2, name: 'Ray of Enfeeblement', notes: 'Chthonic Legacy · 1 free cast/LR' },
        { unlockLevel: 5, level: 2, name: 'Hold Person', notes: 'Abyssal Legacy · 1 free cast/LR' }
      ]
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

  // 2024 PHB Level 1–20 Class Feature Progressions
  const CLASS_FEATURES = {
    Barbarian: [
      { level: 1, name: 'Rage', summary: 'Bonus Action: Resistance to Bludgeoning/Piercing/Slashing, bonus Rage Damage on STR attacks, Adv. on STR checks/saves.' },
      { level: 1, name: 'Unarmored Defense', summary: 'While not wearing armor, AC = 10 + DEX + CON (may use a Shield).' },
      { level: 1, name: 'Weapon Mastery', summary: 'Use Mastery properties of 2 Melee weapons (scales to 4 at higher levels).' },
      { level: 2, name: 'Danger Sense', summary: 'Advantage on DEX saving throws unless Incapacitated.' },
      { level: 2, name: 'Reckless Attack', summary: 'Gain Advantage on STR attacks this turn; attacks against you have Advantage until your next turn.' },
      { level: 3, name: 'Barbarian Subclass', summary: 'Choose your Primal Path (Berserker, Wild Heart, World Tree, or Zealot).' },
      { level: 3, name: 'Primal Knowledge', summary: 'Gain 1 extra Barbarian skill; while Raging, may use STR for Acrobatics, Intimidation, Perception, Stealth, or Survival.' },
      { level: 4, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 5, name: 'Extra Attack', summary: 'Attack twice whenever you take the Attack action on your turn.' },
      { level: 5, name: 'Fast Movement', summary: 'Speed increases by 10 ft while not wearing Heavy armor.' },
      { level: 6, name: 'Subclass Feature', summary: 'Gain your Level 6 Barbarian Subclass feature.' },
      { level: 7, name: 'Feral Instinct', summary: 'Advantage on Initiative rolls.' },
      { level: 7, name: 'Instinctive Pounce', summary: 'Move up to half your Speed when you enter a Rage.' },
      { level: 8, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 9, name: 'Brutal Strike', summary: 'Forgo Reckless Attack Advantage on one attack to add +1d10 damage and apply Forceful or Hamstring Blow.' },
      { level: 10, name: 'Subclass Feature', summary: 'Gain your Level 10 Barbarian Subclass feature.' },
      { level: 11, name: 'Relentless Rage', summary: 'If you drop to 0 HP while Raging, DC 10 CON save to drop to HP = 2 × Barbarian level instead.' },
      { level: 12, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 13, name: 'Improved Brutal Strike', summary: 'Unlock Staggering Blow and Sundering Blow Brutal Strike options.' },
      { level: 14, name: 'Subclass Feature', summary: 'Gain your Level 14 Barbarian Subclass feature.' },
      { level: 15, name: 'Persistent Rage', summary: 'Regain all expended Rages on Initiative (1/LR); Rage lasts 10 minutes without upkeep.' },
      { level: 16, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 17, name: 'Improved Brutal Strike', summary: 'Brutal Strike bonus damage increases to +2d10 and you can apply two effects.' },
      { level: 18, name: 'Indomitable Might', summary: 'If your total for a STR check or STR save is less than your STR score, use your STR score instead.' },
      { level: 19, name: 'Epic Boon', summary: 'Gain an Epic Boon feat or another feat of your choice.' },
      { level: 20, name: 'Primal Champion', summary: 'STR and CON increase by +4 (up to a maximum of 25).' }
    ],
    Bard: [
      { level: 1, name: 'Bardic Inspiration', summary: 'Bonus Action: Grant an ally within 60 ft an Inspiration die (CHA mod uses/LR; scales d6 -> d12).' },
      { level: 1, name: 'Spellcasting', summary: 'Cast CHA-based Bard cantrips and prepared spells using Full Caster spell slots.' },
      { level: 2, name: 'Expertise', summary: 'Double Proficiency Bonus for 2 proficient skills.' },
      { level: 2, name: 'Jack of All Trades', summary: 'Add half your Proficiency Bonus (rounded down) to ability checks without proficiency.' },
      { level: 3, name: 'Bard Subclass', summary: 'Choose your Bard College (Dance, Glamour, Lore, or Valor).' },
      { level: 4, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 5, name: 'Font of Inspiration', summary: 'Regain all Bardic Inspiration uses on a Short or Long Rest; may expend a spell slot for a use.' },
      { level: 6, name: 'Subclass Feature', summary: 'Gain your Level 6 Bard Subclass feature.' },
      { level: 7, name: 'Countercharm', summary: 'Reaction: Grant an ally within 30 ft a reroll with Advantage vs. Charmed or Frightened.' },
      { level: 8, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 9, name: 'Expertise', summary: 'Double Proficiency Bonus for 2 additional proficient skills.' },
      { level: 10, name: 'Magical Secrets', summary: 'Prepare spells from the Bard, Cleric, Druid, and Wizard spell lists.' },
      { level: 12, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 14, name: 'Subclass Feature', summary: 'Gain your Level 14 Bard Subclass feature.' },
      { level: 16, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 18, name: 'Superior Inspiration', summary: 'If you roll Initiative with fewer than 2 Bardic Inspiration uses, regain uses until you have 2.' },
      { level: 19, name: 'Epic Boon', summary: 'Gain an Epic Boon feat or another feat of your choice.' },
      { level: 20, name: 'Words of Creation', summary: 'Always have Power Word Heal and Power Word Kill prepared; can target a second creature within 10 ft.' }
    ],
    Cleric: [
      { level: 1, name: 'Spellcasting', summary: 'Cast WIS-based Cleric cantrips and prepared spells using Full Caster spell slots.' },
      { level: 1, name: 'Divine Order', summary: 'Choose Protector (Heavy Armor & Martial Weapons) or Thaumaturge (+1 Cantrip & +WIS to Arcana/Religion).' },
      { level: 2, name: 'Channel Divinity', summary: 'Use Divine Spark (heal/radiant dmg) or Turn Undead (2 uses/SR or LR; scales up at Lv 6 & 18).' },
      { level: 3, name: 'Cleric Subclass', summary: 'Choose your Divine Domain (Life, Light, Trickery, or War).' },
      { level: 4, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 5, name: 'Sear Undead', summary: 'Turn Undead also deals Radiant damage equal to WIS mod d8s.' },
      { level: 6, name: 'Subclass Feature', summary: 'Gain your Level 6 Divine Domain feature.' },
      { level: 7, name: 'Blessed Strikes', summary: 'Choose Divine Strike (+1d8 Radiant/Necrotic on weapon hit) or Potent Spellcasting (+WIS mod to cantrip damage).' },
      { level: 8, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 10, name: 'Divine Intervention', summary: 'Cast any Cleric spell of Level 5 or lower as an action without a slot or material components (1/LR).' },
      { level: 12, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 14, name: 'Improved Blessed Strikes', summary: 'Divine Strike increases to +2d8, or Potent Spellcasting grants Temp HP = 2 × WIS mod.' },
      { level: 16, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 17, name: 'Subclass Feature', summary: 'Gain your Level 17 Divine Domain feature.' },
      { level: 19, name: 'Epic Boon', summary: 'Gain an Epic Boon feat or another feat of your choice.' },
      { level: 20, name: 'Greater Divine Intervention', summary: 'May use Divine Intervention to cast Wish (recharges in 2d4 Long Rests).' }
    ],
    Druid: [
      { level: 1, name: 'Spellcasting', summary: 'Cast WIS-based Druid cantrips and prepared spells using Full Caster spell slots.' },
      { level: 1, name: 'Druidic', summary: 'Know the secret Druidic language and always have Speak with Animals prepared.' },
      { level: 1, name: 'Primal Order', summary: 'Choose Magician (+1 Cantrip & +WIS to Arcana/Nature) or Warden (Medium Armor & Martial Weapons).' },
      { level: 2, name: 'Wild Shape', summary: 'Bonus Action: Transform into a known Beast form (2 uses; regain 1/SR, all/LR).' },
      { level: 2, name: 'Wild Companion', summary: 'Expend a slot or Wild Shape use to cast Find Familiar (Fey spirit).' },
      { level: 3, name: 'Druid Subclass', summary: 'Choose your Druid Circle (Land, Moon, Sea, or Stars).' },
      { level: 4, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 5, name: 'Wild Resurgence', summary: '1/turn convert a spell slot into a Wild Shape use, or 1/LR convert Wild Shape into a Lv 1 slot.' },
      { level: 6, name: 'Subclass Feature', summary: 'Gain your Level 6 Druid Circle feature.' },
      { level: 7, name: 'Elemental Fury', summary: 'Choose Potent Spellcasting (+WIS to cantrip damage) or Primal Strike (+1d8 Cold/Fire/Lightning/Thunder on weapon/Beast hit).' },
      { level: 8, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 10, name: 'Subclass Feature', summary: 'Gain your Level 10 Druid Circle feature.' },
      { level: 12, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 14, name: 'Subclass Feature', summary: 'Gain your Level 14 Druid Circle feature.' },
      { level: 15, name: 'Improved Elemental Fury', summary: 'Potent Spellcasting adds +300 ft range to cantrips, or Primal Strike increases to +2d8.' },
      { level: 16, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 18, name: 'Beast Spells', summary: 'Cast Druid spells while in Wild Shape.' },
      { level: 19, name: 'Epic Boon', summary: 'Gain an Epic Boon feat or another feat of your choice.' },
      { level: 20, name: 'Archdruid', summary: 'Evergreen Wild Shape (regain 1 use on Initiative if 0), Nature Magician, and Longevity.' }
    ],
    Fighter: [
      { level: 1, name: 'Fighting Style', summary: 'Gain a Fighting Style feat (Archery, Defense, Dueling, Great Weapon Fighting, Protection, Two-Weapon Fighting, etc.).' },
      { level: 1, name: 'Second Wind', summary: 'Bonus Action: Regain 1d10 + Fighter level HP (2 uses; scales to 4; regain 1/SR, all/LR).' },
      { level: 1, name: 'Weapon Mastery', summary: 'Use Mastery properties of 3 Simple or Martial weapons (scales to 6).' },
      { level: 2, name: 'Action Surge', summary: 'Take one additional action on your turn (1/SR or LR; 2 uses at Lv 17; no Magic action).' },
      { level: 2, name: 'Tactical Mind', summary: 'On a failed ability check, expend a Second Wind use to add 1d10 (kept if still fails).' },
      { level: 3, name: 'Fighter Subclass', summary: 'Choose your Martial Archetype (Battle Master, Champion, Eldritch Knight, or Psi Warrior).' },
      { level: 4, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 5, name: 'Extra Attack', summary: 'Attack twice whenever you take the Attack action on your turn.' },
      { level: 5, name: 'Tactical Shift', summary: 'When you use Second Wind, move up to half your Speed without provoking Opportunity Attacks.' },
      { level: 6, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 7, name: 'Subclass Feature', summary: 'Gain your Level 7 Fighter Subclass feature.' },
      { level: 8, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 9, name: 'Indomitable', summary: 'Reroll a failed saving throw with a bonus equal to your Fighter level (1/LR; scales to 3).' },
      { level: 9, name: 'Tactical Master', summary: 'Replace a weapon\'s Mastery property with Push, Sap, or Slow on an attack.' },
      { level: 10, name: 'Subclass Feature', summary: 'Gain your Level 10 Fighter Subclass feature.' },
      { level: 11, name: 'Two Extra Attacks', summary: 'Attack three times whenever you take the Attack action.' },
      { level: 12, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 13, name: 'Studied Attacks', summary: 'When you miss a creature with an attack roll, gain Advantage on your next attack against it before the end of your next turn.' },
      { level: 14, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 15, name: 'Subclass Feature', summary: 'Gain your Level 15 Fighter Subclass feature.' },
      { level: 16, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 18, name: 'Subclass Feature', summary: 'Gain your Level 18 Fighter Subclass feature.' },
      { level: 19, name: 'Epic Boon', summary: 'Gain an Epic Boon feat or another feat of your choice.' },
      { level: 20, name: 'Three Extra Attacks', summary: 'Attack four times whenever you take the Attack action.' }
    ],
    Monk: [
      { level: 1, name: 'Martial Arts', summary: 'Use DEX for Unarmed/Monk weapons, roll Martial Arts die (d6 -> d12), and make 1 Bonus Action Unarmed Strike.' },
      { level: 1, name: 'Unarmored Defense', summary: 'While wearing no armor and no Shield, AC = 10 + DEX + WIS.' },
      { level: 2, name: 'Monk\'s Focus', summary: 'Gain Focus Points equal to Monk level (recharge on SR/LR) for Flurry of Blows, Patient Defense, and Step of the Wind.' },
      { level: 2, name: 'Unarmored Movement', summary: 'Speed increases by +10 ft (+15 at Lv 6, +20 at Lv 10, +25 at Lv 14, +30 at Lv 18) while unarmored.' },
      { level: 2, name: 'Uncanny Metabolism', summary: '1/LR on Initiative, regain all Focus Points and heal 1 Martial Arts die + Monk level.' },
      { level: 3, name: 'Deflect Attacks', summary: 'Reaction: Reduce Bludgeoning/Piercing/Slashing damage by 1d10 + DEX + Monk level; spend 1 Focus to redirect.' },
      { level: 3, name: 'Monk Subclass', summary: 'Choose your Warrior Tradition (Mercy, Shadow, Elements, or Open Hand).' },
      { level: 4, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 4, name: 'Slow Fall', summary: 'Reaction: Reduce falling damage by 5 × Monk level.' },
      { level: 5, name: 'Extra Attack', summary: 'Attack twice whenever you take the Attack action.' },
      { level: 5, name: 'Stunning Strike', summary: '1/turn spend 1 Focus on a melee hit; target makes CON save or is Stunned (halved speed & Adv. vs it on pass).' },
      { level: 6, name: 'Empowered Strikes', summary: 'Unarmed Strikes can deal Force damage instead of Bludgeoning.' },
      { level: 6, name: 'Subclass Feature', summary: 'Gain your Level 6 Monk Subclass feature.' },
      { level: 7, name: 'Evasion', summary: 'Take no damage on successful DEX saves for half damage, and half damage on failures.' },
      { level: 8, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 9, name: 'Acrobatic Movement', summary: 'Move along vertical surfaces and across liquids while unarmored.' },
      { level: 10, name: 'Heightened Focus', summary: 'Flurry of Blows makes 3 strikes; Patient Defense grants Temp HP; Step of the Wind carries a willing ally.' },
      { level: 10, name: 'Self-Restoration', summary: 'End Charmed, Frightened, or Poisoned at end of turn; no need for food/water.' },
      { level: 11, name: 'Subclass Feature', summary: 'Gain your Level 11 Monk Subclass feature.' },
      { level: 12, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 13, name: 'Deflect Energy', summary: 'Deflect Attacks now works against any damage type.' },
      { level: 14, name: 'Disciplined Survivor', summary: 'Proficiency in all saving throws; spend 1 Focus to reroll a failed save.' },
      { level: 15, name: 'Perfect Focus', summary: 'Regain Focus Points up to 4 when rolling Initiative with fewer than 4.' },
      { level: 16, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 17, name: 'Subclass Feature', summary: 'Gain your Level 17 Monk Subclass feature.' },
      { level: 18, name: 'Superior Defense', summary: 'Spend 3 Focus for Resistance to all damage except Force for 1 minute.' },
      { level: 19, name: 'Epic Boon', summary: 'Gain an Epic Boon feat or another feat of your choice.' },
      { level: 20, name: 'Body and Mind', summary: 'DEX and WIS increase by +4 (up to a maximum of 25).' }
    ],
    Paladin: [
      { level: 1, name: 'Lay on Hands', summary: 'Bonus Action: Healing pool equal to 5 × Paladin level (also spend 5 HP to cure Poisoned).' },
      { level: 1, name: 'Spellcasting', summary: 'Cast CHA-based Paladin prepared spells starting at Level 1 (2024 Half Caster slots).' },
      { level: 1, name: 'Weapon Mastery', summary: 'Use Mastery properties of 2 weapons you are proficient with.' },
      { level: 2, name: 'Fighting Style', summary: 'Gain a Fighting Style feat or Blessed Warrior (2 Cleric cantrips).' },
      { level: 2, name: 'Paladin\'s Smite', summary: 'Always have Divine Smite prepared and can cast it once per Long Rest without a spell slot.' },
      { level: 3, name: 'Channel Divinity', summary: 'Use Divine Sense or Subclass Channel Divinity (2 uses; regain 1/SR, all/LR).' },
      { level: 3, name: 'Paladin Subclass', summary: 'Swear your Sacred Oath (Devotion, Glory, Ancients, or Vengeance).' },
      { level: 4, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 5, name: 'Extra Attack', summary: 'Attack twice whenever you take the Attack action.' },
      { level: 5, name: 'Faithful Steed', summary: 'Always have Find Steed prepared and can cast it 1/LR without a spell slot.' },
      { level: 6, name: 'Aura of Protection', summary: 'You and allies within 10 ft add your CHA modifier (min +1) to all saving throws.' },
      { level: 7, name: 'Subclass Feature', summary: 'Gain your Level 7 Sacred Oath feature.' },
      { level: 8, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 9, name: 'Abjure Foes', summary: 'Channel Divinity: Up to CHA mod creatures within 60 ft make WIS save or are Frightened for 1 minute.' },
      { level: 10, name: 'Aura of Courage', summary: 'You and allies in your Aura of Protection have Immunity to Frightened.' },
      { level: 11, name: 'Radiant Strikes', summary: 'Melee weapon & Unarmed hits deal an extra +1d8 Radiant damage.' },
      { level: 12, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 14, name: 'Restoring Touch', summary: 'Spend 5 Lay on Hands HP to remove Blinded, Charmed, Deafened, Frightened, Paralyzed, or Stunned.' },
      { level: 15, name: 'Subclass Feature', summary: 'Gain your Level 15 Sacred Oath feature.' },
      { level: 16, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 18, name: 'Aura Expansion', summary: 'Your Aura of Protection expands to 30 feet.' },
      { level: 19, name: 'Epic Boon', summary: 'Gain an Epic Boon feat or another feat of your choice.' },
      { level: 20, name: 'Subclass Feature', summary: 'Gain your Level 20 Sacred Oath capstone.' }
    ],
    Ranger: [
      { level: 1, name: 'Spellcasting', summary: 'Cast WIS-based Ranger prepared spells starting at Level 1 (2024 Half Caster slots).' },
      { level: 1, name: 'Favored Enemy', summary: 'Always have Hunter\'s Mark prepared and cast it free without a slot (2 uses/LR, scaling up to 6).' },
      { level: 1, name: 'Weapon Mastery', summary: 'Use Mastery properties of 2 weapons you are proficient with.' },
      { level: 2, name: 'Deft Explorer', summary: 'Gain Expertise in 1 proficient skill and learn 2 additional languages.' },
      { level: 2, name: 'Fighting Style', summary: 'Gain a Fighting Style feat or Druidic Warrior (2 Druid cantrips).' },
      { level: 3, name: 'Ranger Subclass', summary: 'Choose your Ranger Conclave (Beast Master, Fey Wanderer, Gloom Stalker, or Hunter).' },
      { level: 4, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 5, name: 'Extra Attack', summary: 'Attack twice whenever you take the Attack action.' },
      { level: 6, name: 'Roving', summary: 'Speed increases by +10 ft (while not in Heavy armor), plus Climb and Swim speeds equal to your Speed.' },
      { level: 7, name: 'Subclass Feature', summary: 'Gain your Level 7 Ranger Subclass feature.' },
      { level: 8, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 9, name: 'Expertise', summary: 'Gain Expertise in 2 additional proficient skills.' },
      { level: 10, name: 'Tireless', summary: 'Action: Gain Temp HP = 1d8 + WIS mod (WIS mod uses/LR); lose 1 Exhaustion on Short Rest.' },
      { level: 11, name: 'Subclass Feature', summary: 'Gain your Level 11 Ranger Subclass feature.' },
      { level: 12, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 13, name: 'Relentless Hunter', summary: 'Taking damage cannot break your Concentration on Hunter\'s Mark.' },
      { level: 14, name: 'Nature\'s Veil', summary: 'Bonus Action: Become Invisible until the end of your next turn (WIS mod uses/LR).' },
      { level: 15, name: 'Subclass Feature', summary: 'Gain your Level 15 Ranger Subclass feature.' },
      { level: 16, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 17, name: 'Precise Hunter', summary: 'Advantage on attack rolls against the creature currently marked by your Hunter\'s Mark.' },
      { level: 18, name: 'Feral Senses', summary: 'Gain Blindsight out to 30 feet.' },
      { level: 19, name: 'Epic Boon', summary: 'Gain an Epic Boon feat or another feat of your choice.' },
      { level: 20, name: 'Foe Slayer', summary: 'Your Hunter\'s Mark extra damage die increases from d6 to d10.' }
    ],
    Rogue: [
      { level: 1, name: 'Expertise', summary: 'Double Proficiency Bonus for 2 proficient skills.' },
      { level: 1, name: 'Sneak Attack', summary: '1/turn deal extra d6 damage (scales 1d6 -> 10d6) with Finesse/Ranged weapon when you have Advantage or an adjacent ally.' },
      { level: 1, name: 'Thieves\' Cant', summary: 'Know Thieves\' Cant plus 1 additional language.' },
      { level: 1, name: 'Weapon Mastery', summary: 'Use Mastery properties of 2 weapons you are proficient with.' },
      { level: 2, name: 'Cunning Action', summary: 'Bonus Action: Dash, Disengage, or Hide.' },
      { level: 3, name: 'Rogue Subclass', summary: 'Choose your Roguish Archetype (Arcane Trickster, Assassin, Soulknife, or Thief).' },
      { level: 3, name: 'Steady Aim', summary: 'Bonus Action (if you haven\'t moved): Gain Advantage on your next attack roll this turn; Speed becomes 0.' },
      { level: 4, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 5, name: 'Cunning Strike', summary: 'Trade Sneak Attack dice to apply Poison (1d6), Trip (1d6), or Withdraw (1d6).' },
      { level: 5, name: 'Uncanny Dodge', summary: 'Reaction: Halve the damage of an attack that hits you from an attacker you can see.' },
      { level: 6, name: 'Expertise', summary: 'Double Proficiency Bonus for 2 additional proficient skills.' },
      { level: 7, name: 'Evasion', summary: 'Take no damage on successful DEX saves for half damage, and half damage on failures.' },
      { level: 7, name: 'Reliable Talent', summary: 'Treat any d20 roll of 9 or lower as a 10 on proficient ability/tool checks.' },
      { level: 8, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 9, name: 'Subclass Feature', summary: 'Gain your Level 9 Rogue Subclass feature.' },
      { level: 10, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 11, name: 'Improved Cunning Strike', summary: 'Use up to two Cunning Strike effects on the same Sneak Attack.' },
      { level: 12, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 13, name: 'Subclass Feature', summary: 'Gain your Level 13 Rogue Subclass feature.' },
      { level: 14, name: 'Devious Strikes', summary: 'Unlock Daze (2d6), Knock Out (6d6), and Obscure (3d6) Cunning Strike options.' },
      { level: 15, name: 'Slippery Mind', summary: 'Gain proficiency in Wisdom and Charisma saving throws.' },
      { level: 16, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 17, name: 'Subclass Feature', summary: 'Gain your Level 17 Rogue Subclass feature.' },
      { level: 18, name: 'Elusive', summary: 'No attack roll has Advantage against you unless you are Incapacitated.' },
      { level: 19, name: 'Epic Boon', summary: 'Gain an Epic Boon feat or another feat of your choice.' },
      { level: 20, name: 'Stroke of Luck', summary: '1/SR or LR: Turn a failed d20 Test into a natural 20.' }
    ],
    Sorcerer: [
      { level: 1, name: 'Spellcasting', summary: 'Cast CHA-based Sorcerer cantrips and prepared spells using Full Caster spell slots.' },
      { level: 1, name: 'Innate Sorcery', summary: 'Bonus Action (2/LR): For 1 minute, +1 Sorcerer Spell Save DC and Advantage on Sorcerer spell attacks.' },
      { level: 2, name: 'Font of Magic', summary: 'Gain Sorcery Points equal to Sorcerer level; convert between Sorcery Points and spell slots.' },
      { level: 2, name: 'Metamagic', summary: 'Choose 2 Metamagic options (Quickened, Twinned, Subtle, Empowered, Careful, etc.) to modify spells.' },
      { level: 3, name: 'Sorcerer Subclass', summary: 'Choose your Sorcerous Origin (Aberrant, Clockwork, Draconic, or Wild Magic).' },
      { level: 4, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 5, name: 'Sorcerous Restoration', summary: '1/LR on a Short Rest, regain Sorcery Points up to half your Sorcerer level.' },
      { level: 6, name: 'Subclass Feature', summary: 'Gain your Level 6 Sorcerer Subclass feature.' },
      { level: 7, name: 'Sorcery Incarnate', summary: 'Spend 2 Sorcery Points to activate Innate Sorcery; use up to 2 Metamagic options per spell while active.' },
      { level: 8, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 10, name: 'Metamagic', summary: 'Learn 2 additional Metamagic options.' },
      { level: 12, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 14, name: 'Subclass Feature', summary: 'Gain your Level 14 Sorcerer Subclass feature.' },
      { level: 16, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 17, name: 'Metamagic', summary: 'Learn 2 additional Metamagic options.' },
      { level: 18, name: 'Subclass Feature', summary: 'Gain your Level 18 Sorcerer Subclass feature.' },
      { level: 19, name: 'Epic Boon', summary: 'Gain an Epic Boon feat or another feat of your choice.' },
      { level: 20, name: 'Arcane Apotheosis', summary: 'While Innate Sorcery is active, use 1 Metamagic option each turn without spending Sorcery Points.' }
    ],
    Warlock: [
      { level: 1, name: 'Eldritch Invocations', summary: 'Gain 1 Invocation (scales to 10 by Lv 18), including Pact of the Blade/Chain/Tome or Agonizing Blast.' },
      { level: 1, name: 'Pact Magic', summary: 'Cast CHA-based Warlock spells with Pact Slots that all cast at max Pact level and recharge on a Short Rest.' },
      { level: 2, name: 'Magical Cunning', summary: '1/LR (1-minute rite): Regain half your maximum Pact Magic spell slots (rounded up).' },
      { level: 3, name: 'Warlock Subclass', summary: 'Choose your Otherworldly Patron (Archfey, Celestial, Fiend, or Great Old One).' },
      { level: 4, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 6, name: 'Subclass Feature', summary: 'Gain your Level 6 Patron feature.' },
      { level: 8, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 9, name: 'Contact Patron', summary: 'Always have Contact Other Plane prepared and cast it 1/LR without a slot (auto-succeeds).' },
      { level: 10, name: 'Subclass Feature', summary: 'Gain your Level 10 Patron feature.' },
      { level: 11, name: 'Mystic Arcanum (Level 6)', summary: 'Choose one Level 6 Warlock spell to cast 1/LR without a spell slot.' },
      { level: 12, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 13, name: 'Mystic Arcanum (Level 7)', summary: 'Choose one Level 7 Warlock spell to cast 1/LR without a spell slot.' },
      { level: 14, name: 'Subclass Feature', summary: 'Gain your Level 14 Patron feature.' },
      { level: 15, name: 'Mystic Arcanum (Level 8)', summary: 'Choose one Level 8 Warlock spell to cast 1/LR without a spell slot.' },
      { level: 16, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 17, name: 'Mystic Arcanum (Level 9)', summary: 'Choose one Level 9 Warlock spell to cast 1/LR without a spell slot.' },
      { level: 19, name: 'Epic Boon', summary: 'Gain an Epic Boon feat or another feat of your choice.' },
      { level: 20, name: 'Eldritch Master', summary: 'Magical Cunning now restores all expended Pact Magic spell slots.' }
    ],
    Wizard: [
      { level: 1, name: 'Spellcasting', summary: 'Cast INT-based Wizard cantrips and prepared spellbook spells using Full Caster spell slots.' },
      { level: 1, name: 'Ritual Adept', summary: 'Cast any Ritual spell in your spellbook as a Ritual without preparing it.' },
      { level: 1, name: 'Arcane Recovery', summary: '1/LR on a Short Rest, recover spell slots with combined levels up to half your Wizard level (rounded up, max Lv 5).' },
      { level: 2, name: 'Scholar', summary: 'Gain Expertise in one academic skill (Arcana, History, Investigation, Medicine, Nature, or Religion).' },
      { level: 3, name: 'Wizard Subclass', summary: 'Choose your Arcane Tradition (Abjurer, Diviner, Evoker, or Illusionist).' },
      { level: 4, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 5, name: 'Memorize Spell', summary: 'On a Short Rest, swap 1 prepared Wizard spell with another from your spellbook.' },
      { level: 6, name: 'Subclass Feature', summary: 'Gain your Level 6 Wizard Subclass feature.' },
      { level: 8, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 10, name: 'Subclass Feature', summary: 'Gain your Level 10 Wizard Subclass feature.' },
      { level: 12, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 14, name: 'Subclass Feature', summary: 'Gain your Level 14 Wizard Subclass feature.' },
      { level: 16, name: 'Ability Score Improvement', summary: 'Gain a General Feat or increase ability scores by +2 total.' },
      { level: 18, name: 'Spell Mastery', summary: 'Cast one chosen Level 1 and one chosen Level 2 Wizard spell at will without expending spell slots.' },
      { level: 19, name: 'Epic Boon', summary: 'Gain an Epic Boon feat or another feat of your choice.' },
      { level: 20, name: 'Signature Spells', summary: 'Always have two chosen Level 3 spells prepared; cast each 1/SR or LR without a spell slot.' }
    ]
  };

  // 2024 PHB Subclass Data (All 48 Subclasses across 12 Core Classes)
  const SUBCLASS_DATA = {
    // --- BARBARIAN ---
    'Path of the Berserker': {
      className: 'Barbarian',
      description: 'Channel untrammeled fury into devastating reckless blows and shrug off fear and charm in the heat of battle.',
      features: [
        { level: 3, name: 'Frenzy', summary: 'While Raging and using Reckless Attack, your first STR hit each turn deals extra d6s equal to your Rage Damage bonus.' },
        { level: 6, name: 'Mindless Rage', summary: 'Immunity to Charmed and Frightened while Raging; entering Rage ends those conditions on you.' },
        { level: 10, name: 'Retaliation', summary: 'Reaction: When damaged by a creature within 5 ft, make one melee weapon/Unarmed attack against it.' },
        { level: 14, name: 'Intimidating Presence', summary: 'Bonus Action (1/LR or expend Rage): Creatures in 30 ft emanation make WIS save or are Frightened for 1 minute.' }
      ],
      spells: []
    },
    'Path of the Wild Heart': {
      className: 'Barbarian',
      description: 'Attune to primal animal spirits—Bear, Eagle, Wolf, Owl, Panther, Salmon, and more—for unmatched versatility.',
      features: [
        { level: 3, name: 'Animal Speaker', summary: 'Cast Beast Sense and Speak with Animals as Rituals (WIS-based).' },
        { level: 3, name: 'Rage of the Wilds', summary: 'Choose Bear (resist all except Force/Necrotic/Psychic/Radiant), Eagle (BA Disengage+Dash), or Wolf (allies get Adv. vs adjacent foes) each Rage.' },
        { level: 6, name: 'Aspect of the Wilds', summary: 'Gain Owl (Darkvision 60/120 ft), Panther (Climb speed), or Salmon (Swim speed); swappable on Long Rest.' },
        { level: 10, name: 'Nature Speaker', summary: 'Cast Commune with Nature as a Ritual.' },
        { level: 14, name: 'Power of the Wilds', summary: 'While Raging, choose Falcon (Fly speed), Lion (impose Disadv. on attacks vs allies), or Ram (knock Large or smaller Prone on hit).' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Speak with Animals', notes: 'Wild Heart · Ritual' },
        { unlockLevel: 3, level: 2, name: 'Beast Sense', notes: 'Wild Heart · Ritual' },
        { unlockLevel: 10, level: 5, name: 'Commune with Nature', notes: 'Wild Heart · Ritual' }
      ]
    },
    'Path of the World Tree': {
      className: 'Barbarian',
      description: 'Draw vitality and spatial branches from Yggdrasil, shielding allies with Temporary HP and teleporting foes across the battlefield.',
      features: [
        { level: 3, name: 'Vitality of the Tree', summary: 'Entering Rage grants Temp HP = Barbarian level; each turn grant an ally within 10 ft Temp HP (d6s = Rage Damage).' },
        { level: 6, name: 'Branches of the Tree', summary: 'Reaction while Raging: Teleport a creature within 30 ft (STR save) to an empty space within 5 ft of you and reduce its Speed to 0.' },
        { level: 10, name: 'Battering Roots', summary: '+10 ft Reach on Heavy/Versatile melee weapons on your turn; apply Push or Topple in addition to another Mastery.' },
        { level: 14, name: 'Travel Along the Tree', summary: 'Bonus Action while Raging: Teleport up to 60 ft; 1/Rage teleport up to 150 ft bringing up to 6 willing allies.' }
      ],
      spells: []
    },
    'Path of the Zealot': {
      className: 'Barbarian',
      description: 'Fuel your Rage with divine fervor, searing enemies with radiant or necrotic power and defying death itself.',
      features: [
        { level: 3, name: 'Divine Fury', summary: 'While Raging, your first hit each turn deals extra 1d6 + half Barbarian level Radiant or Necrotic damage.' },
        { level: 3, name: 'Warrior of the Gods', summary: 'Pool of 4 d12 healing dice (scales to 7 at Lv 17); Bonus Action expend dice to heal yourself (recharges on LR).' },
        { level: 6, name: 'Fanatical Focus', summary: '1/Rage reroll a failed saving throw with a bonus equal to your Rage Damage.' },
        { level: 10, name: 'Zealous Presence', summary: 'Bonus Action (1/LR or expend Rage): Up to 10 allies within 60 ft gain Adv. on attacks and saves until your next turn.' },
        { level: 14, name: 'Rage of the Gods', summary: 'Bonus Action (1/LR): For 1 min gain Fly speed, Necrotic/Psychic/Radiant resistance, and Reaction to keep allies at 1 HP.' }
      ],
      spells: []
    },
    // --- BARD ---
    'College of Dance': {
      className: 'Bard',
      description: 'Weave agile footwork and kinetic rhythm into combat, striking unarmed and inspiring allies to dance past danger.',
      features: [
        { level: 3, name: 'Dazzling Footwork', summary: 'Unarmored AC = 10 + DEX + CHA; Unarmed Strikes use DEX & Bardic Inspiration die; spending Inspiration lets you make an Unarmed Strike.' },
        { level: 6, name: 'Inspiring Movement', summary: 'Reaction when a foe ends turn within 5 ft: Expend Inspiration to move half Speed (no Opp. Atks) and let an ally move too.' },
        { level: 6, name: 'Tandem Footwork', summary: 'On Initiative, expend Inspiration to add the roll to Initiative for you and allies within 30 ft.' },
        { level: 14, name: 'Leading Evasion', summary: 'Evasion on DEX saves, shared with allies within 5 ft of you.' }
      ],
      spells: []
    },
    'College of Glamour': {
      className: 'Bard',
      description: 'Channel Feywild enchantment to cloak allies in temp HP and command the battlefield with mesmerizing presence.',
      features: [
        { level: 3, name: 'Beguiling Magic', summary: 'Always have Charm Person & Mirror Image prepared; after casting Enchantment/Illusion spell, force WIS save (Charmed/Frightened, 1/LR or expend Inspiration).' },
        { level: 3, name: 'Mantle of Inspiration', summary: 'Bonus Action: Expend Inspiration to grant CHA mod allies Temp HP = 2 × die roll and free Reaction movement without Opp. Attacks.' },
        { level: 6, name: 'Mantle of Majesty', summary: 'Always have Command prepared; Bonus Action (1/LR or Lv 3+ slot) cast Command as BA each turn for 1 min (Charmed foes auto-fail).' },
        { level: 14, name: 'Unbreakable Majesty', summary: 'Bonus Action (1/SR or LR): For 1 min, attackers must pass CHA save to hit you or miss.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Charm Person', notes: 'Glamour · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Mirror Image', notes: 'Glamour · Always Prepared' },
        { unlockLevel: 6, level: 1, name: 'Command', notes: 'Glamour · Always Prepared' }
      ]
    },
    'College of Lore': {
      className: 'Bard',
      description: 'Collect secrets from every arcane and divine tradition, cutting down foes\' rolls with sharp wit.',
      features: [
        { level: 3, name: 'Bonus Proficiencies', summary: 'Gain proficiency with 3 additional skills of your choice.' },
        { level: 3, name: 'Cutting Words', summary: 'Reaction: Expend Inspiration to subtract your die roll from a creature\'s attack roll, ability check, or damage roll within 60 ft.' },
        { level: 6, name: 'Magical Discoveries', summary: 'Learn and always have prepared 2 spells from the Cleric, Druid, or Wizard spell lists.' },
        { level: 14, name: 'Peerless Skill', summary: 'When you fail an ability check or attack roll, roll Bardic Inspiration and add it (kept if it still fails).' }
      ],
      spells: []
    },
    'College of Valor': {
      className: 'Bard',
      description: 'Skald and battle-chanter trained in martial arms, bolstering allies\' damage and armor while striking twice per turn.',
      features: [
        { level: 3, name: 'Combat Inspiration', summary: 'Allies can add Bardic Inspiration to weapon damage or as a Reaction to boost AC against one attack.' },
        { level: 3, name: 'Martial Training', summary: 'Gain proficiency with Medium Armor, Shields, and Martial Weapons; use weapons as Spellcasting Focus.' },
        { level: 6, name: 'Extra Attack', summary: 'Attack twice when taking the Attack action; may replace one attack with casting a Bard cantrip.' },
        { level: 14, name: 'Battle Magic', summary: 'When you cast a spell with an action, make one weapon attack as a Bonus Action.' }
      ],
      armorProf: 'Medium, Shields',
      weaponProf: 'Martial',
      spells: []
    },
    // --- CLERIC ---
    'Life Domain': {
      className: 'Cleric',
      description: 'Master of restorative magic who amplifies healing spells and channels positive energy to sustain allies.',
      features: [
        { level: 3, name: 'Disciple of Life', summary: 'Healing spells cast with a slot restore extra HP equal to 2 + spell slot level.' },
        { level: 3, name: 'Preserve Life', summary: 'Channel Divinity (Action): Restore HP = 5 × Cleric level divided among bloodied creatures within 30 ft (up to half max HP).' },
        { level: 6, name: 'Blessed Healer', summary: 'When you cast a healing spell on another creature, you also regain 2 + spell slot level HP.' },
        { level: 17, name: 'Supreme Healing', summary: 'Instead of rolling dice to heal with a spell, use the maximum possible value for every die.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Bless', notes: 'Life Domain · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Cure Wounds', notes: 'Life Domain · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Aid', notes: 'Life Domain · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Lesser Restoration', notes: 'Life Domain · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Mass Healing Word', notes: 'Life Domain · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Revivify', notes: 'Life Domain · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Aura of Life', notes: 'Life Domain · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Death Ward', notes: 'Life Domain · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Greater Restoration', notes: 'Life Domain · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Mass Cure Wounds', notes: 'Life Domain · Always Prepared' }
      ]
    },
    'Light Domain': {
      className: 'Cleric',
      description: 'Wield blazing solar radiance to blind attackers, dispel magical darkness, and scorch foes with divine flame.',
      features: [
        { level: 3, name: 'Radiance of the Dawn', summary: 'Channel Divinity (Action): Dispel darkness in 30 ft; foes make CON save or take 2d10 + Cleric level Radiant damage (half on save).' },
        { level: 3, name: 'Warding Flare', summary: 'Reaction (WIS mod/LR): Impose Disadvantage on an attack roll against you or an ally within 30 ft.' },
        { level: 6, name: 'Improved Warding Flare', summary: 'Regain Warding Flare uses on a Short Rest; target protected by Warding Flare gains 2d6 + WIS mod Temp HP.' },
        { level: 17, name: 'Corona of Light', summary: 'Action: Emit 60 ft sunlight aura for 1 min; enemies have Disadvantage on saves vs. Radiance of the Dawn and Fire/Radiant spells.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Burning Hands', notes: 'Light Domain · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Faerie Fire', notes: 'Light Domain · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Scorching Ray', notes: 'Light Domain · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'See Invisibility', notes: 'Light Domain · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Daylight', notes: 'Light Domain · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Fireball', notes: 'Light Domain · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Arcane Eye', notes: 'Light Domain · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Wall of Fire', notes: 'Light Domain · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Flame Strike', notes: 'Light Domain · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Scrying', notes: 'Light Domain · Always Prepared' }
      ]
    },
    'Trickery Domain': {
      className: 'Cleric',
      description: 'Master of illusions, misdirection, and stealth who projects an illusory duplicate to confound enemies.',
      features: [
        { level: 3, name: 'Blessing of the Trickster', summary: 'Action: Grant yourself or a creature within 30 ft Advantage on Stealth checks until your next Long Rest.' },
        { level: 3, name: 'Invoke Duplicity', summary: 'Channel Divinity (BA): Create an illusory duplicate (1 min) granting Adv. on attacks when adjacent and letting you cast spells from its space.' },
        { level: 6, name: 'Trickster\'s Transposition', summary: 'When you create or move your duplicate, you may teleport and swap places with it.' },
        { level: 17, name: 'Improved Duplicity', summary: 'Allies also get Adv. near your duplicate; when it disappears, you or an ally within 5 ft regains HP = Cleric level.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Charm Person', notes: 'Trickery Domain · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Disguise Self', notes: 'Trickery Domain · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Invisibility', notes: 'Trickery Domain · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Pass without Trace', notes: 'Trickery Domain · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Hypnotic Pattern', notes: 'Trickery Domain · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Nondetection', notes: 'Trickery Domain · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Confusion', notes: 'Trickery Domain · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Dimension Door', notes: 'Trickery Domain · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Dominate Person', notes: 'Trickery Domain · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Modify Memory', notes: 'Trickery Domain · Always Prepared' }
      ]
    },
    'War Domain': {
      className: 'Cleric',
      description: 'Battlefield champion blessed with extra Bonus Action strikes, guided accuracy, and divine resilience.',
      features: [
        { level: 3, name: 'Guided Strike', summary: 'Channel Divinity: Add +10 to your own attack roll (no action) or as a Reaction to an ally\'s attack within 30 ft.' },
        { level: 3, name: 'War Priest', summary: 'Bonus Action (WIS mod/SR or LR): Make one weapon or Unarmed attack.' },
        { level: 6, name: 'War God\'s Blessing', summary: 'Channel Divinity: Cast Shield of Faith or Spiritual Weapon without a spell slot or Concentration (1 min).' },
        { level: 17, name: 'Avatar of Battle', summary: 'Gain Resistance to Bludgeoning, Piercing, and Slashing damage.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Guiding Bolt', notes: 'War Domain · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Shield of Faith', notes: 'War Domain · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Magic Weapon', notes: 'War Domain · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Spiritual Weapon', notes: 'War Domain · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Crusader\'s Mantle', notes: 'War Domain · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Spirit Guardians', notes: 'War Domain · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Fire Shield', notes: 'War Domain · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Freedom of Movement', notes: 'War Domain · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Hold Monster', notes: 'War Domain · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Steel Wind Strike', notes: 'War Domain · Always Prepared' }
      ]
    },
    // --- DRUID ---
    'Circle of the Land': {
      className: 'Druid',
      description: 'Mystic attuned to Arid, Polar, Temperate, or Tropical terrain, wielding versatile nature magic and slot recovery.',
      features: [
        { level: 3, name: 'Circle of the Land Spells', summary: 'Choose Arid, Polar, Temperate, or Tropical after a Long Rest to prepare that terrain\'s bonus spells.' },
        { level: 3, name: 'Land\'s Aid', summary: 'Action (expend Wild Shape): 10 ft sphere within 60 ft—foes take 2d6 Necrotic (CON save) and 1 ally heals 2d6 (scales to 4d6).' },
        { level: 6, name: 'Natural Recovery', summary: 'Cast one Circle spell 1/LR without a slot; 1/LR on Short Rest recover slots up to half Druid level (max Lv 5).' },
        { level: 10, name: 'Nature\'s Ward', summary: 'Immunity to Poisoned and Resistance to damage type matching your chosen terrain.' },
        { level: 14, name: 'Nature\'s Sanctuary', summary: 'Action (expend Wild Shape): Create 15 ft cube of vines/trees giving allies Half Cover and your terrain\'s Resistance.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Burning Hands', notes: 'Land (Arid) · Swappable by terrain' },
        { unlockLevel: 3, level: 2, name: 'Misty Step', notes: 'Land (Temperate) · Swappable by terrain' },
        { unlockLevel: 5, level: 3, name: 'Fireball', notes: 'Land (Arid) · Swappable by terrain' }
      ]
    },
    'Circle of the Moon': {
      className: 'Druid',
      description: 'Fierce shapeshifter who transforms into powerful high-CR Beasts with boosted AC, Temp HP, and radiant strikes.',
      features: [
        { level: 3, name: 'Circle Forms', summary: 'Wild Shape max CR = Druid level / 3 (min 1); Beast AC = max(Beast AC, 13 + WIS); gain Temp HP = 3 × Druid level.' },
        { level: 3, name: 'Circle of the Moon Spells', summary: 'Always have Circle spells prepared and can cast them even while in Wild Shape.' },
        { level: 6, name: 'Improved Circle Forms', summary: 'Beast attacks can deal Radiant damage; add WIS modifier to CON saving throws while in Wild Shape.' },
        { level: 10, name: 'Moonlight Step', summary: 'Bonus Action (WIS mod/LR): Teleport 30 ft and gain Advantage on your next attack roll this turn.' },
        { level: 14, name: 'Lunar Form', summary: '1/turn Beast hits deal +2d10 Radiant damage; Moonlight Step can teleport one willing ally within 10 ft.' }
      ],
      spells: [
        { unlockLevel: 3, level: 0, name: 'Starry Wisp', notes: 'Moon · Castable in Wild Shape' },
        { unlockLevel: 3, level: 1, name: 'Cure Wounds', notes: 'Moon · Castable in Wild Shape' },
        { unlockLevel: 3, level: 2, name: 'Moonbeam', notes: 'Moon · Castable in Wild Shape' },
        { unlockLevel: 5, level: 3, name: 'Conjure Animals', notes: 'Moon · Castable in Wild Shape' },
        { unlockLevel: 7, level: 4, name: 'Fount of Moonlight', notes: 'Moon · Castable in Wild Shape' },
        { unlockLevel: 9, level: 5, name: 'Mass Cure Wounds', notes: 'Moon · Castable in Wild Shape' }
      ]
    },
    'Circle of the Sea': {
      className: 'Druid',
      description: 'Command tempests and crashing tides with a storm aura that blasts and pushes nearby enemies.',
      features: [
        { level: 3, name: 'Circle of the Sea Spells', summary: 'Always have tempest and oceanic Circle spells prepared.' },
        { level: 3, name: 'Wrath of the Sea', summary: 'Bonus Action (expend Wild Shape, 10 min): Emit 5 ft ocean spray emanation; BA force CON save for WIS mod d6 Cold damage + 15 ft push.' },
        { level: 6, name: 'Aquatic Affinity', summary: 'Wrath of the Sea radius increases to 10 ft; gain Swim speed equal to your Speed.' },
        { level: 10, name: 'Stormborn', summary: 'While Wrath of the Sea is active, gain a Fly speed equal to Speed and Resistance to Cold, Lightning, and Thunder.' },
        { level: 14, name: 'Oceanic Gift', summary: 'Grant Wrath of the Sea to an ally within 60 ft instead of (or in addition to, for 2 Wild Shapes) yourself.' }
      ],
      spells: [
        { unlockLevel: 3, level: 0, name: 'Ray of Frost', notes: 'Sea · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Fog Cloud', notes: 'Sea · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Thunderwave', notes: 'Sea · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Gust of Wind', notes: 'Sea · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Shatter', notes: 'Sea · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Lightning Bolt', notes: 'Sea · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Water Breathing', notes: 'Sea · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Control Water', notes: 'Sea · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Ice Storm', notes: 'Sea · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Conjure Elemental', notes: 'Sea · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Hold Monster', notes: 'Sea · Always Prepared' }
      ]
    },
    'Circle of the Stars': {
      className: 'Druid',
      description: 'Read fate in the constellations, adopting Archer, Chalice, or Dragon Starry Forms to blast, heal, or protect Concentration.',
      features: [
        { level: 3, name: 'Star Map', summary: 'Always have Guidance & Guiding Bolt prepared; cast Guiding Bolt PB times/LR without a spell slot.' },
        { level: 3, name: 'Starry Form', summary: 'Bonus Action (expend Wild Shape, 10 min): Choose Archer (BA 1d8+WIS Radiant bolt), Chalice (+1d8+WIS bonus heal), or Dragon (min roll 10 on Concentration/INT/WIS).' },
        { level: 6, name: 'Cosmic Omen', summary: 'Roll daily Weal (even: Reaction +1d6 to ally d20) or Woe (odd: Reaction -1d6 to foe d20), PB uses/LR.' },
        { level: 10, name: 'Twinkling Constellations', summary: 'Archer & Chalice increase to 2d8; Dragon grants 20 ft Fly speed; switch constellations at start of each turn.' },
        { level: 14, name: 'Full of Stars', summary: 'While in Starry Form, gain Resistance to Bludgeoning, Piercing, and Slashing damage.' }
      ],
      spells: [
        { unlockLevel: 3, level: 0, name: 'Guidance', notes: 'Stars · Star Map (Always Prepared)' },
        { unlockLevel: 3, level: 1, name: 'Guiding Bolt', notes: 'Stars · Star Map (Free casts = PB/LR)' }
      ]
    },
    // --- FIGHTER ---
    'Battle Master': {
      className: 'Fighter',
      description: 'Tactical virtuoso who spends Superiority Dice on combat maneuvers to trip, disarm, riposte, and command the field.',
      features: [
        { level: 3, name: 'Combat Superiority', summary: 'Learn 3 Maneuvers (scales to 9) and gain 4 d8 Superiority Dice (recharging on SR/LR; scales to 6 d12s).' },
        { level: 3, name: 'Student of War', summary: 'Gain proficiency with 1 Artisan\'s Tool and 1 Fighter skill.' },
        { level: 7, name: 'Know Your Enemy', summary: 'Bonus Action (1/LR or expend die): Learn a creature\'s Immunities, Resistances, and Vulnerabilities.' },
        { level: 10, name: 'Improved Combat Superiority', summary: 'Superiority Dice increase to d10s (and d12s at Level 18).' },
        { level: 15, name: 'Relentless', summary: '1/turn use a Maneuver without spending a Superiority Die (rolling a d8 instead).' },
        { level: 18, name: 'Ultimate Combat Superiority', summary: 'Superiority Dice become d12s.' }
      ],
      spells: []
    },
    'Champion': {
      className: 'Fighter',
      description: 'Paragon of raw martial excellence with expanded critical hits, Heroic Inspiration every turn, and peak athleticism.',
      features: [
        { level: 3, name: 'Improved Critical', summary: 'Your attack rolls score a Critical Hit on a 19 or 20.' },
        { level: 3, name: 'Remarkable Athlete', summary: 'Advantage on Initiative rolls and Athletics checks; move half Speed without Opp. Attacks after scoring a Crit.' },
        { level: 7, name: 'Additional Fighting Style', summary: 'Gain a second Fighting Style feat of your choice.' },
        { level: 10, name: 'Heroic Warrior', summary: 'At the start of each combat turn, gain Heroic Inspiration if you don\'t already have it.' },
        { level: 15, name: 'Superior Critical', summary: 'Your attack rolls score a Critical Hit on an 18, 19, or 20.' },
        { level: 18, name: 'Survivor', summary: 'Advantage on Death Saves (18–20 counts as 20); while Bloodied, regain 5 + CON mod HP at start of each turn.' }
      ],
      spells: []
    },
    'Eldritch Knight': {
      className: 'Fighter',
      description: 'Spellsword blending Wizard evocation and abjuration magic seamlessly with Extra Attacks and bonded weaponry.',
      features: [
        { level: 3, name: 'Spellcasting', summary: 'Cast INT-based Wizard cantrips and prepared spells using 1/3 Caster spell slots.' },
        { level: 3, name: 'War Bond', summary: 'Bond up to 2 weapons; cannot be disarmed and can summon a bonded weapon as a Bonus Action.' },
        { level: 7, name: 'War Magic', summary: 'Replace one of your attacks in the Attack action with casting a Wizard cantrip.' },
        { level: 10, name: 'Eldritch Strike', summary: 'Creatures hit by your weapon have Disadvantage on their next save against a spell you cast.' },
        { level: 15, name: 'Arcane Charge', summary: 'When you use Action Surge, teleport up to 30 feet before or after the extra action.' },
        { level: 18, name: 'Improved War Magic', summary: 'Replace two attacks in your Attack action with casting a Level 1 or Level 2 Wizard spell.' }
      ],
      spellAbility: 'int',
      spells: []
    },
    'Psi Warrior': {
      className: 'Fighter',
      description: 'Focus telekinetic psionic energy into protective fields, forceful strikes, and gravity-defying leaps.',
      features: [
        { level: 3, name: 'Psionic Power', summary: 'Pool of Psionic Energy dice (4 d6s -> 12 d12s) for Protective Field, Psionic Strike (+die+INT Force), and Telekinetic Movement.' },
        { level: 7, name: 'Telekinetic Adept', summary: 'Unlock Psi-Powered Leap (BA Fly speed = 2× Speed for turn) and Telekinetic Thrust (STR save or Prone/push 10 ft).' },
        { level: 10, name: 'Guarded Mind', summary: 'Resistance to Psychic damage; spend 1 Psionic die at start of turn to end Charmed or Frightened.' },
        { level: 15, name: 'Bulwark of Force', summary: 'Bonus Action (1/LR or spend die): Grant INT mod allies Half Cover (+2 AC & DEX saves) for 1 min.' },
        { level: 18, name: 'Telekinetic Master', summary: 'Cast Telekinesis without a slot (1/LR or spend die) and make a BA weapon attack while maintaining it.' }
      ],
      spells: []
    },
    // --- MONK ---
    'Warrior of Mercy': {
      className: 'Monk',
      description: 'Balance the flow of life and death, mending allies with Hand of Healing and weakening foes with Hand of Harm.',
      features: [
        { level: 3, name: 'Hand of Healing', summary: 'Spend 1 Focus (or replace a Flurry strike) to restore 1 Martial Arts die + WIS mod HP.' },
        { level: 3, name: 'Hand of Harm', summary: '1/turn on Unarmed hit, spend 1 Focus to deal extra 1 Martial Arts die + WIS mod Necrotic damage.' },
        { level: 3, name: 'Implements of Mercy', summary: 'Proficiency in Insight, Medicine, and Herbalism Kit.' },
        { level: 6, name: 'Physician\'s Touch', summary: 'Hand of Healing cures conditions; Hand of Harm automatically inflicts Poisoned until end of your next turn.' },
        { level: 11, name: 'Flurry of Healing and Harm', summary: 'Use Hand of Healing on Flurry strikes and Hand of Harm 1/turn without extra Focus cost (WIS mod/LR).' },
        { level: 17, name: 'Hand of Ultimate Mercy', summary: 'Action (5 Focus, 1/LR): Return a creature dead <=24 hr to life with 4d10 + WIS mod HP.' }
      ],
      spells: []
    },
    'Warrior of Shadow': {
      className: 'Monk',
      description: 'Strike from magical darkness, teleport between shadows, and cloak yourself in near-total invisibility.',
      features: [
        { level: 3, name: 'Shadow Arts', summary: 'Learn Minor Illusion, gain Darkvision 60 ft (+60 ft), and spend 1 Focus to cast Darkness (you can see through your own Darkness).' },
        { level: 6, name: 'Shadow Step', summary: 'Bonus Action in dim light/darkness: Teleport 60 ft to dim light/darkness with Advantage on next melee attack.' },
        { level: 11, name: 'Improved Shadow Step', summary: 'Spend 1 Focus to Shadow Step without dim light/darkness requirement and make an Unarmed Strike right after.' },
        { level: 17, name: 'Cloak of Shadows', summary: 'Magic Action (3 Focus, 1 min): Become Invisible, move through creatures/objects, and use Flurry of Blows without spending Focus.' }
      ],
      spells: [
        { unlockLevel: 3, level: 0, name: 'Minor Illusion', notes: 'Shadow Monk · Shadow Arts' },
        { unlockLevel: 3, level: 2, name: 'Darkness', notes: 'Shadow Monk · 1 Focus, see through' }
      ]
    },
    'Warrior of the Elements': {
      className: 'Monk',
      description: 'Infuse unarmed strikes with acid, cold, fire, lightning, or thunder at 15-foot reach and unleash elemental bursts.',
      features: [
        { level: 3, name: 'Elemental Attunement', summary: 'Spend 1 Focus (10 min): +10 ft reach on Unarmed Strikes, deal Acid/Cold/Fire/Lightning/Thunder, and push/pull 10 ft (STR save).' },
        { level: 3, name: 'Manipulate Elements', summary: 'Learn the Elementalism cantrip.' },
        { level: 6, name: 'Elemental Burst', summary: 'Action (2 Focus): 20 ft sphere within 120 ft deals 3 Martial Arts dice elemental damage (DEX save for half).' },
        { level: 11, name: 'Stride of the Elements', summary: 'While Elemental Attunement is active, gain Fly and Swim speeds equal to your Speed.' },
        { level: 17, name: 'Elemental Epitome', summary: 'While attuned, gain elemental Resistance, +20 ft Speed on Step of the Wind (dealing damage as you pass foes), and +1 Martial Arts die 1/turn.' }
      ],
      spells: [
        { unlockLevel: 3, level: 0, name: 'Elementalism', notes: 'Elements Monk · Cantrip' }
      ]
    },
    'Warrior of the Open Hand': {
      className: 'Monk',
      description: 'Master of martial arts strikes who topples, shoves, and disorients foes with Flurry of Blows.',
      features: [
        { level: 3, name: 'Open Hand Technique', summary: 'Flurry of Blows hits can Addle (no Opp. Atks), Push 15 ft (STR save), or Topple Prone (DEX save).' },
        { level: 6, name: 'Wholeness of Body', summary: 'Bonus Action (WIS mod/LR): Regain 1 Martial Arts die + WIS mod HP.' },
        { level: 11, name: 'Fleet Step', summary: 'When you take any Bonus Action other than Step of the Wind, you can also use Step of the Wind immediately.' },
        { level: 17, name: 'Quivering Palm', summary: 'Spend 4 Focus on Unarmed hit to plant lethal vibrations (Action later: CON save for 10d12 Force, half on save).' }
      ],
      spells: []
    },
    // --- PALADIN ---
    'Oath of Devotion': {
      className: 'Paladin',
      description: 'Classic knight in shining armor whose Sacred Weapon radiates accuracy and protects allies from charm.',
      features: [
        { level: 3, name: 'Sacred Weapon', summary: 'Channel Divinity (part of Attack action, 10 min): Add CHA mod to weapon attack rolls, deal Radiant damage, emit bright light.' },
        { level: 7, name: 'Aura of Devotion', summary: 'You and allies in your Aura of Protection have Immunity to Charmed.' },
        { level: 15, name: 'Smite of Protection', summary: 'Casting Divine Smite grants you and allies within 30 ft Half Cover (+2 AC & DEX saves) until your next turn.' },
        { level: 20, name: 'Holy Nimbus', summary: 'Bonus Action (1/LR or Lv 5 slot, 10 min): 30 ft sunlight aura dealing Radiant damage = PB + CHA mod each turn and Adv. vs Fiends/Undead.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Protection from Evil and Good', notes: 'Oath of Devotion · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Shield of Faith', notes: 'Oath of Devotion · Always Prepared' },
        { unlockLevel: 5, level: 2, name: 'Aid', notes: 'Oath of Devotion · Always Prepared' },
        { unlockLevel: 5, level: 2, name: 'Zone of Truth', notes: 'Oath of Devotion · Always Prepared' },
        { unlockLevel: 9, level: 3, name: 'Beacon of Hope', notes: 'Oath of Devotion · Always Prepared' },
        { unlockLevel: 9, level: 3, name: 'Dispel Magic', notes: 'Oath of Devotion · Always Prepared' },
        { unlockLevel: 13, level: 4, name: 'Freedom of Movement', notes: 'Oath of Devotion · Always Prepared' },
        { unlockLevel: 13, level: 4, name: 'Guardian of Faith', notes: 'Oath of Devotion · Always Prepared' },
        { unlockLevel: 17, level: 5, name: 'Commune', notes: 'Oath of Devotion · Always Prepared' },
        { unlockLevel: 17, level: 5, name: 'Flame Strike', notes: 'Oath of Devotion · Always Prepared' }
      ]
    },
    'Oath of Glory': {
      className: 'Paladin',
      description: 'Heroic champion of athletic feats and inspiring courage who bolsters allies\' speed and shields them after Smites.',
      features: [
        { level: 3, name: 'Inspiring Smite', summary: 'Channel Divinity (after Divine Smite): Distribute 2d8 + Paladin level Temp HP among allies within 30 ft.' },
        { level: 3, name: 'Peerless Athlete', summary: 'Channel Divinity (BA, 1 hr): Adv. on Athletics/Acrobatics and +10 ft jump distance.' },
        { level: 7, name: 'Aura of Alacrity', summary: 'Speed increases by +10 ft; allies starting their turn in your Aura also gain +10 ft Speed.' },
        { level: 15, name: 'Glorious Defense', summary: 'Reaction (CHA mod/LR): Grant +CHA mod AC to you or ally within 10 ft; if attack misses, make a free counterattack.' },
        { level: 20, name: 'Living Legend', summary: 'Bonus Action (1/LR or Lv 5 slot, 10 min): Adv. on CHA checks, turn 1 miss into a hit/turn, and reroll failed saves as Reaction.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Guiding Bolt', notes: 'Oath of Glory · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Heroism', notes: 'Oath of Glory · Always Prepared' },
        { unlockLevel: 5, level: 2, name: 'Enhance Ability', notes: 'Oath of Glory · Always Prepared' },
        { unlockLevel: 5, level: 2, name: 'Magic Weapon', notes: 'Oath of Glory · Always Prepared' },
        { unlockLevel: 9, level: 3, name: 'Haste', notes: 'Oath of Glory · Always Prepared' },
        { unlockLevel: 9, level: 3, name: 'Protection from Energy', notes: 'Oath of Glory · Always Prepared' },
        { unlockLevel: 13, level: 4, name: 'Compulsion', notes: 'Oath of Glory · Always Prepared' },
        { unlockLevel: 13, level: 4, name: 'Freedom of Movement', notes: 'Oath of Glory · Always Prepared' },
        { unlockLevel: 17, level: 5, name: 'Legend Lore', notes: 'Oath of Glory · Always Prepared' },
        { unlockLevel: 17, level: 5, name: 'Yolande\'s Regal Presence', notes: 'Oath of Glory · Always Prepared' }
      ]
    },
    'Oath of the Ancients': {
      className: 'Paladin',
      description: 'Fey-touched warden of light and nature who restrains foes with spectral vines and shields allies from spell damage.',
      features: [
        { level: 3, name: 'Nature\'s Wrath', summary: 'Channel Divinity (Action): Spectral vines restrain creatures of your choice within 15 ft (STR save).' },
        { level: 7, name: 'Aura of Warding', summary: 'You and allies in your Aura of Protection have Resistance to Necrotic, Psychic, and Radiant damage.' },
        { level: 15, name: 'Undying Sentinel', summary: '1/LR when reduced to 0 HP, drop to HP = 3 × Paladin level instead; you no longer age.' },
        { level: 20, name: 'Elder Champion', summary: 'Bonus Action (1/LR or Lv 5 slot, 1 min): Regain 10 HP/turn, cast Action Paladin spells as BA, and foes in Aura have Disadv. on saves.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Ensnaring Strike', notes: 'Oath of the Ancients · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Speak with Animals', notes: 'Oath of the Ancients · Always Prepared' },
        { unlockLevel: 5, level: 2, name: 'Misty Step', notes: 'Oath of the Ancients · Always Prepared' },
        { unlockLevel: 5, level: 2, name: 'Moonbeam', notes: 'Oath of the Ancients · Always Prepared' },
        { unlockLevel: 9, level: 3, name: 'Plant Growth', notes: 'Oath of the Ancients · Always Prepared' },
        { unlockLevel: 9, level: 3, name: 'Protection from Energy', notes: 'Oath of the Ancients · Always Prepared' },
        { unlockLevel: 13, level: 4, name: 'Ice Storm', notes: 'Oath of the Ancients · Always Prepared' },
        { unlockLevel: 13, level: 4, name: 'Stoneskin', notes: 'Oath of the Ancients · Always Prepared' },
        { unlockLevel: 17, level: 5, name: 'Commune with Nature', notes: 'Oath of the Ancients · Always Prepared' },
        { unlockLevel: 17, level: 5, name: 'Tree Stride', notes: 'Oath of the Ancients · Always Prepared' }
      ]
    },
    'Oath of Vengeance': {
      className: 'Paladin',
      description: 'Relentless hunter of the wicked who locks down sworn enemies with Advantage on attacks and pursuing mobility.',
      features: [
        { level: 3, name: 'Vow of Enmity', summary: 'Channel Divinity (part of Attack action, 1 min): Gain Advantage on all attack rolls against a creature within 30 ft (transfer on its death).' },
        { level: 7, name: 'Relentless Avenger', summary: 'When you hit with an Opportunity Attack, reduce target Speed to 0 and move half your Speed without Opp. Attacks.' },
        { level: 15, name: 'Soul of Vengeance', summary: 'Reaction: When your Vow of Enmity target makes an attack, make a melee attack against it.' },
        { level: 20, name: 'Avenging Angel', summary: 'Bonus Action (1/LR or Lv 5 slot, 10 min): 60 ft Fly speed and 30 ft aura frightening foes (WIS save; Adv. on attacks vs frightened).' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Bane', notes: 'Oath of Vengeance · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Hunter\'s Mark', notes: 'Oath of Vengeance · Always Prepared' },
        { unlockLevel: 5, level: 2, name: 'Hold Person', notes: 'Oath of Vengeance · Always Prepared' },
        { unlockLevel: 5, level: 2, name: 'Misty Step', notes: 'Oath of Vengeance · Always Prepared' },
        { unlockLevel: 9, level: 3, name: 'Haste', notes: 'Oath of Vengeance · Always Prepared' },
        { unlockLevel: 9, level: 3, name: 'Protection from Energy', notes: 'Oath of Vengeance · Always Prepared' },
        { unlockLevel: 13, level: 4, name: 'Banishment', notes: 'Oath of Vengeance · Always Prepared' },
        { unlockLevel: 13, level: 4, name: 'Dimension Door', notes: 'Oath of Vengeance · Always Prepared' },
        { unlockLevel: 17, level: 5, name: 'Hold Monster', notes: 'Oath of Vengeance · Always Prepared' },
        { unlockLevel: 17, level: 5, name: 'Scrying', notes: 'Oath of Vengeance · Always Prepared' }
      ]
    },
    // --- RANGER ---
    'Beast Master': {
      className: 'Ranger',
      description: 'Fight side-by-side with a loyal Primal Companion (Beast of the Land, Sea, or Sky) that scales with your level.',
      features: [
        { level: 3, name: 'Primal Companion', summary: 'Summon a Beast of the Land, Sea, or Sky; command it with your Bonus Action or by sacrificing one attack.' },
        { level: 7, name: 'Exceptional Training', summary: 'Bonus Action lets your beast Dash, Disengage, Dodge, or Help; beast attacks can deal Force damage.' },
        { level: 11, name: 'Bestial Fury', summary: 'Your beast makes two attacks when commanded and benefits from your Hunter\'s Mark extra damage 1/turn.' },
        { level: 15, name: 'Share Spells', summary: 'Spells you cast targeting yourself also affect your Primal Companion within 30 ft.' }
      ],
      spells: []
    },
    'Fey Wanderer': {
      className: 'Ranger',
      description: 'Touched by Feywild mirth and dread, adding psychic strikes, uncanny charm, and misty fey magic.',
      features: [
        { level: 3, name: 'Dreadful Strikes', summary: 'Deal +1d4 Psychic damage (1d6 at Lv 11) to each creature you hit with a weapon (1/creature/turn).' },
        { level: 3, name: 'Otherworldly Glamour', summary: 'Add your WIS modifier (min +1) to Charisma checks; gain proficiency in Deception, Performance, or Persuasion.' },
        { level: 7, name: 'Beguiling Twist', summary: 'Advantage vs. Charmed/Frightened; Reaction when someone succeeds vs. Charmed/Frightened to redirect it to another foe.' },
        { level: 11, name: 'Fey Reinforcements', summary: 'Always have Summon Fey prepared (1 free cast/LR; may cast without Concentration for 1 min).' },
        { level: 15, name: 'Misty Wanderer', summary: 'Cast Misty Step WIS mod times/LR without a slot and bring one willing adjacent ally along.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Charm Person', notes: 'Fey Wanderer · Always Prepared' },
        { unlockLevel: 5, level: 2, name: 'Misty Step', notes: 'Fey Wanderer · Always Prepared' },
        { unlockLevel: 9, level: 3, name: 'Summon Fey', notes: 'Fey Wanderer · Always Prepared' },
        { unlockLevel: 13, level: 4, name: 'Dimension Door', notes: 'Fey Wanderer · Always Prepared' },
        { unlockLevel: 17, level: 5, name: 'Mislead', notes: 'Fey Wanderer · Always Prepared' }
      ]
    },
    'Gloom Stalker': {
      className: 'Ranger',
      description: 'Ambusher of dark caverns who adds WIS to Initiative, turns invisible in darkness, and strikes with dreadful fear.',
      features: [
        { level: 3, name: 'Dread Ambusher', summary: 'Add WIS mod to Initiative; +10 ft Speed on Turn 1; WIS mod/LR deal +2d6 Psychic on hit (2d8 at Lv 11) and frighten or splash nearby foe.' },
        { level: 3, name: 'Umbral Sight', summary: 'Gain Darkvision 60 ft (+60 ft if you have it); you are Invisible to creatures relying on Darkvision to see you.' },
        { level: 7, name: 'Iron Mind', summary: 'Gain proficiency in Wisdom saving throws (or INT/CHA if already proficient).' },
        { level: 11, name: 'Stalker\'s Flurry', summary: 'Dreadful Strike increases to 2d8 Psychic and lets you either make an extra attack vs. a second foe or trigger a 10 ft Mass Fear.' },
        { level: 15, name: 'Shadowy Dodge', summary: 'Reaction when attacked: Impose Disadvantage on the attack roll and teleport up to 30 ft.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Disguise Self', notes: 'Gloom Stalker · Always Prepared' },
        { unlockLevel: 5, level: 2, name: 'Rope Trick', notes: 'Gloom Stalker · Always Prepared' },
        { unlockLevel: 9, level: 3, name: 'Fear', notes: 'Gloom Stalker · Always Prepared' },
        { unlockLevel: 13, level: 4, name: 'Greater Invisibility', notes: 'Gloom Stalker · Always Prepared' },
        { unlockLevel: 17, level: 5, name: 'Seeming', notes: 'Gloom Stalker · Always Prepared' }
      ]
    },
    'Hunter': {
      className: 'Ranger',
      description: 'Adaptable monster slayer who learns prey weaknesses and specializes in Colossus Slayer or Horde Breaker strikes.',
      features: [
        { level: 3, name: 'Hunter\'s Lore', summary: 'While a creature is marked by Hunter\'s Mark, you know its Immunities, Resistances, and Vulnerabilities.' },
        { level: 3, name: 'Hunter\'s Prey', summary: 'Choose Colossus Slayer (+1d8 1/turn vs injured foe) or Horde Breaker (extra attack vs adjacent 2nd foe); swappable on rest.' },
        { level: 7, name: 'Defensive Tactics', summary: 'Choose Escape the Horde (Opp. Atks have Disadv.) or Multiattack Defense (+4 AC vs subsequent hits from same foe).' },
        { level: 11, name: 'Superior Hunter\'s Prey', summary: '1/turn deal Hunter\'s Mark extra damage to a second creature within 30 ft of your marked target.' },
        { level: 15, name: 'Superior Hunter\'s Defense', summary: 'Reaction: Gain Resistance to the triggering damage type until end of turn.' }
      ],
      spells: []
    },
    // --- ROGUE ---
    'Arcane Trickster': {
      className: 'Rogue',
      description: 'Cunning spell-thief combining Wizard illusion and enchantment spells with an invisible Mage Hand for remote larceny.',
      features: [
        { level: 3, name: 'Spellcasting', summary: 'Cast INT-based Wizard cantrips (including Mage Hand) and prepared spells using 1/3 Caster spell slots.' },
        { level: 3, name: 'Mage Hand Legerdemain', summary: 'Make Mage Hand invisible; control it with Cunning Action to pick locks, disarm traps, and pick pockets at range.' },
        { level: 9, name: 'Magical Ambush', summary: 'If you are Invisible when casting a spell, targets have Disadvantage on their saving throw.' },
        { level: 13, name: 'Versatile Trickster', summary: 'When you use Trip Cunning Strike, your Mage Hand can also trip a second creature within 5 ft of it.' },
        { level: 17, name: 'Spell Thief', summary: 'Reaction (1/LR): Negate a spell targeting you (save) and steal it to cast yourself for 8 hours.' }
      ],
      spellAbility: 'int',
      spells: [
        { unlockLevel: 3, level: 0, name: 'Mage Hand', notes: 'Arcane Trickster · Legerdemain' }
      ]
    },
    'Assassin': {
      className: 'Rogue',
      description: 'Lethal infiltrator who wins Initiative, opens combat with devastating ambushes, and masters poisons and disguises.',
      features: [
        { level: 3, name: 'Assassinate', summary: 'Adv. on Initiative; on Turn 1, Adv. on attacks vs creatures that haven\'t acted and +Rogue level extra Sneak Attack damage.' },
        { level: 3, name: 'Assassin\'s Tools', summary: 'Proficiency with Disguise Kit and Poisoner\'s Kit.' },
        { level: 9, name: 'Infiltration Expertise', summary: 'Create unfailing false identities and mimic speech/handwriting; Steady Aim allows movement.' },
        { level: 13, name: 'Envenom Weapons', summary: 'Poison Cunning Strike deals an extra 2d6 Poison damage and ignores Poison resistance.' },
        { level: 17, name: 'Death Strike', summary: 'On Turn 1, Sneak Attack target makes CON save or takes double damage from the attack.' }
      ],
      spells: []
    },
    'Soulknife': {
      className: 'Rogue',
      description: 'Manifest shimmering psychic blades that leave no mark, boost skill checks psionically, and teleport via thrown blades.',
      features: [
        { level: 3, name: 'Psionic Power', summary: 'Psionic Energy dice (4 d6s -> 12 d12s) for Psi-Bolstered Knack (add die to failed proficient checks) and Psychic Whispers (telepathy).' },
        { level: 3, name: 'Psychic Blades', summary: 'Manifest 1d6 Psychic Finesse/Thrown (60/120) blade (Vex) and Bonus Action 1d4 off-hand blade.' },
        { level: 9, name: 'Soul Blades', summary: 'Homing Strikes (add Psionic die to missed blade attack) and Psychic Teleportation (throw blade & teleport to it).' },
        { level: 13, name: 'Psychic Veil', summary: 'Action (1/LR or spend die): Become Invisible for 1 hour.' },
        { level: 17, name: 'Rend Mind', summary: '1/LR (or 3 Psionic dice) on Sneak Attack with Psychic Blade: WIS save or target is Stunned for 1 min.' }
      ],
      spells: []
    },
    'Thief': {
      className: 'Rogue',
      description: 'Nimble burglar and relic-expert who uses magic items with Cunning Action and takes two turns in the opening round.',
      features: [
        { level: 3, name: 'Fast Hands', summary: 'Cunning Action can make Sleight of Hand checks, use Thieves\' Tools, or take the Utilize/Magic item action.' },
        { level: 3, name: 'Second-Story Work', summary: 'Gain a Climb speed equal to Speed; jump distance can use DEX instead of STR.' },
        { level: 9, name: 'Supreme Sneak', summary: 'Unlock Stealth Attack Cunning Strike (1d6): Stay hidden after attacking if you end turn behind cover/obscurement.' },
        { level: 13, name: 'Use Magic Device', summary: 'Attune to 4 magic items, chance to avoid expending charges, and use any Spell Scroll.' },
        { level: 17, name: 'Thief\'s Reflexes', summary: 'Take two turns during the first round of any combat (second turn at Initiative − 10).' }
      ],
      spells: []
    },
    // --- SORCERER ---
    'Aberrant Sorcery': {
      className: 'Sorcerer',
      description: 'Wield Far Realm psionics with telepathy, subtle psychic casting, and reality-warping eldritch spells.',
      features: [
        { level: 3, name: 'Psionic Spells', summary: 'Always have Aberrant psionic spells prepared.' },
        { level: 3, name: 'Telepathic Speech', summary: 'Bonus Action: Form a telepathic link with a creature within 30 ft for Sorcerer level minutes.' },
        { level: 6, name: 'Psionic Sorcery', summary: 'Cast Psionic Spells using Sorcery Points equal to spell level (no Verbal/Somatic components).' },
        { level: 6, name: 'Psychic Defenses', summary: 'Resistance to Psychic damage and Advantage on saves vs. Charmed and Frightened.' },
        { level: 14, name: 'Revelation in Flesh', summary: 'Spend 1+ Sorcery Points (BA, 10 min) for Fly speed, Swim/water-breathing, See Invisibility, or squeezing through 1-inch gaps.' },
        { level: 18, name: 'Warping Implosion', summary: 'Action (1/LR or 5 SP): Teleport 120 ft; creatures left within 30 ft take 3d10 Force and are pulled inward (STR save).' }
      ],
      spells: [
        { unlockLevel: 3, level: 0, name: 'Mind Sliver', notes: 'Aberrant · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Arms of Hadar', notes: 'Aberrant · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Dissonant Whispers', notes: 'Aberrant · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Calm Emotions', notes: 'Aberrant · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Detect Thoughts', notes: 'Aberrant · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Hunger of Hadar', notes: 'Aberrant · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Sending', notes: 'Aberrant · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Evard\'s Black Tentacles', notes: 'Aberrant · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Summon Aberration', notes: 'Aberrant · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Rary\'s Telepathic Bond', notes: 'Aberrant · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Telekinesis', notes: 'Aberrant · Always Prepared' }
      ]
    },
    'Clockwork Sorcery': {
      className: 'Sorcerer',
      description: 'Channel the orderly magic of Mechanus to cancel Advantage/Disadvantage, erect protective wards, and restore cosmic balance.',
      features: [
        { level: 3, name: 'Clockwork Spells', summary: 'Always have Clockwork order/protection spells prepared.' },
        { level: 3, name: 'Restore Balance', summary: 'Reaction (PB/LR): Cancel Advantage or Disadvantage on a d20 Test within 60 ft.' },
        { level: 6, name: 'Bastion of Law', summary: 'Action (1–5 SP): Surround yourself or an ally with d8 damage-reducing ward dice.' },
        { level: 14, name: 'Trance of Order', summary: 'Bonus Action (1/LR or 5 SP, 1 min): Attack rolls vs. you can\'t have Adv., and treat d20 rolls of 9 or lower as 10.' },
        { level: 18, name: 'Clockwork Cavalcade', summary: 'Action (1/LR or 7 SP): 30 ft cube restores 100 HP, repairs objects, and ends Level 6 or lower spells.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Alarm', notes: 'Clockwork · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Protection from Evil and Good', notes: 'Clockwork · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Aid', notes: 'Clockwork · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Lesser Restoration', notes: 'Clockwork · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Dispel Magic', notes: 'Clockwork · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Protection from Energy', notes: 'Clockwork · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Freedom of Movement', notes: 'Clockwork · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Summon Construct', notes: 'Clockwork · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Greater Restoration', notes: 'Clockwork · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Wall of Force', notes: 'Clockwork · Always Prepared' }
      ]
    },
    'Draconic Sorcery': {
      className: 'Sorcerer',
      description: 'Innate draconic magic grants scaly resilience (+1 HP/level & 10+DEX+CHA AC), elemental power, and dragon wings.',
      features: [
        { level: 3, name: 'Draconic Resilience', summary: '+1 Max HP per Sorcerer level; while unarmored, AC = 10 + DEX + CHA.' },
        { level: 3, name: 'Draconic Spells', summary: 'Always have Draconic spells prepared.' },
        { level: 6, name: 'Elemental Affinity', summary: 'Choose Acid, Cold, Fire, Lightning, or Poison: gain Resistance and add CHA mod to one damage roll of matching spells.' },
        { level: 14, name: 'Dragon Wings', summary: 'Bonus Action (1/LR or 3 SP, 1 hr): Sprout spectral dragon wings granting a 60 ft Fly speed.' },
        { level: 18, name: 'Dragon Companion', summary: 'Cast Summon Dragon 1/LR without a slot or material components (and without Concentration for 1 min).' }
      ],
      hpPerLevel: 1,
      spells: [
        { unlockLevel: 3, level: 1, name: 'Alter Self', notes: 'Draconic · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Chromatic Orb', notes: 'Draconic · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Command', notes: 'Draconic · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Dragon\'s Breath', notes: 'Draconic · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Fear', notes: 'Draconic · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Fly', notes: 'Draconic · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Arcane Eye', notes: 'Draconic · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Charm Monster', notes: 'Draconic · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Legend Lore', notes: 'Draconic · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Summon Dragon', notes: 'Draconic · Always Prepared' }
      ]
    },
    'Wild Magic Sorcery': {
      className: 'Sorcerer',
      description: 'Tap unpredictable chaos to bend luck on any roll and trigger thrilling Wild Magic Surges.',
      features: [
        { level: 3, name: 'Wild Magic Surge', summary: '1/turn after casting a leveled Sorcerer spell, roll d20 (on a 20, trigger the Wild Magic Surge table).' },
        { level: 3, name: 'Tides of Chaos', summary: 'Gain Advantage on one d20 Test (1/LR or automatically recharged by triggering a Wild Magic Surge on your next leveled spell).' },
        { level: 6, name: 'Bend Luck', summary: 'Reaction (1 SP): Add or subtract 1d4 from another creature\'s d20 Test within 60 ft.' },
        { level: 14, name: 'Controlled Chaos', summary: 'Roll twice on the Wild Magic Surge table and choose either effect.' },
        { level: 18, name: 'Tamed Surge', summary: '1/LR pick almost any result on the Wild Magic Surge table when casting a Sorcerer spell.' }
      ],
      spells: []
    },
    // --- WARLOCK ---
    'Archfey Patron': {
      className: 'Warlock',
      description: 'Pact with a whimsical Fey lord granting frequent bonus Misty Steps with taunts, temp HP, and invisibility.',
      features: [
        { level: 3, name: 'Archfey Spells', summary: 'Always have Archfey patron spells prepared.' },
        { level: 3, name: 'Steps of the Fey', summary: 'Cast Misty Step CHA mod times/LR without a slot; apply Refreshing Step (+1d10 Temp HP) or Taunting Step (Disadv. vs others).' },
        { level: 6, name: 'Misty Escape', summary: 'Reaction when taking damage: Cast Misty Step; unlock Disappearing Step (Invisible) and Dreadful Step (2d10 Psychic).' },
        { level: 10, name: 'Beguiling Defenses', summary: 'Immunity to Charmed; Reaction on hit to halve damage and deal 2d10 Psychic back (WIS save).' },
        { level: 14, name: 'Bewitching Magic', summary: 'Immediately cast Misty Step without a slot after casting an Enchantment or Illusion spell with a slot.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Calm Emotions', notes: 'Archfey · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Faerie Fire', notes: 'Archfey · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Misty Step', notes: 'Archfey · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Phantasmal Force', notes: 'Archfey · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Sleep', notes: 'Archfey · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Blink', notes: 'Archfey · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Plant Growth', notes: 'Archfey · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Dominate Beast', notes: 'Archfey · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Greater Invisibility', notes: 'Archfey · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Dominate Person', notes: 'Archfey · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Seeming', notes: 'Archfey · Always Prepared' }
      ]
    },
    'Celestial Patron': {
      className: 'Warlock',
      description: 'Bound to an Upper Planes entity, wielding radiant fire and a Bonus Action pool of healing dice.',
      features: [
        { level: 3, name: 'Celestial Spells', summary: 'Always have Celestial patron spells prepared (including Light & Sacred Flame).' },
        { level: 3, name: 'Healing Light', summary: 'Bonus Action (60 ft): Spend dice from a pool of (1 + Warlock level) d6s to heal an ally (recharges on LR).' },
        { level: 6, name: 'Radiant Soul', summary: 'Resistance to Radiant damage; 1/turn add CHA mod to one Radiant or Fire spell damage roll.' },
        { level: 10, name: 'Celestial Resilience', summary: 'After a Short or Long Rest, gain Warlock level + CHA mod Temp HP (and up to 5 allies gain half level + CHA).' },
        { level: 14, name: 'Searing Vengeance', summary: '1/LR when you or an ally within 60 ft makes a Death Save, restore half max HP, stand up, and sear nearby foes for 2d8 + CHA Radiant.' }
      ],
      spells: [
        { unlockLevel: 3, level: 0, name: 'Light', notes: 'Celestial · Always Prepared' },
        { unlockLevel: 3, level: 0, name: 'Sacred Flame', notes: 'Celestial · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Cure Wounds', notes: 'Celestial · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Guiding Bolt', notes: 'Celestial · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Aid', notes: 'Celestial · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Lesser Restoration', notes: 'Celestial · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Daylight', notes: 'Celestial · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Revivify', notes: 'Celestial · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Guardian of Faith', notes: 'Celestial · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Wall of Fire', notes: 'Celestial · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Greater Restoration', notes: 'Celestial · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Summon Celestial', notes: 'Celestial · Always Prepared' }
      ]
    },
    'Fiend Patron': {
      className: 'Warlock',
      description: 'Infernal pact fueling Temp HP on kills, hellfire spells, dark luck, and banishment through the Lower Planes.',
      features: [
        { level: 3, name: 'Dark One\'s Blessing', summary: 'When you reduce a foe to 0 HP (or a foe dies within 10 ft), gain CHA mod + Warlock level Temp HP.' },
        { level: 3, name: 'Fiend Spells', summary: 'Always have Fiend patron spells prepared.' },
        { level: 6, name: 'Dark One\'s Own Luck', summary: 'Add 1d10 to an ability check or saving throw (CHA mod uses/LR).' },
        { level: 10, name: 'Fiendish Resilience', summary: 'After a Short or Long Rest, choose any damage type except Force to gain Resistance to it.' },
        { level: 14, name: 'Hurl Through Hell', summary: '1/LR (or expend Pact slot) on hit: Target makes CHA save or vanishes through the Lower Planes taking 8d10 Psychic.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Burning Hands', notes: 'Fiend · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Command', notes: 'Fiend · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Scorching Ray', notes: 'Fiend · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Suggestion', notes: 'Fiend · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Fireball', notes: 'Fiend · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Stinking Cloud', notes: 'Fiend · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Fire Shield', notes: 'Fiend · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Wall of Fire', notes: 'Fiend · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Geas', notes: 'Fiend · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Insect Plague', notes: 'Fiend · Always Prepared' }
      ]
    },
    'Great Old One Patron': {
      className: 'Warlock',
      description: 'Eldritch pact granting telepathy, silent psychic spellcasting, hexed foes, and an aberrant thrall.',
      features: [
        { level: 3, name: 'Awakened Mind', summary: 'Bonus Action: Form a 30 ft telepathic link with a creature for Warlock level minutes.' },
        { level: 3, name: 'Great Old One Spells', summary: 'Always have Great Old One patron spells prepared.' },
        { level: 3, name: 'Psychic Spells', summary: 'Swap Warlock spell damage to Psychic; cast Enchantment/Illusion Warlock spells without Verbal or Somatic components.' },
        { level: 6, name: 'Clairvoyant Combatant', summary: 'Target of Awakened Mind makes WIS save or suffers Disadvantage on attacks vs. you while you have Adv. vs. it (1/SR or LR).' },
        { level: 10, name: 'Eldritch Hex', summary: 'Always have Hex prepared; hexed target also has Disadvantage on saving throws with the chosen ability.' },
        { level: 10, name: 'Thought Shield', summary: 'Thoughts cannot be read; Resistance to Psychic damage and reflect Psychic damage back at attackers.' },
        { level: 14, name: 'Create Thrall', summary: 'Cast Summon Aberration without Concentration (1 min) and it deals extra Psychic damage to your hexed target.' }
      ],
      spells: [
        { unlockLevel: 3, level: 1, name: 'Dissonant Whispers', notes: 'Great Old One · Always Prepared' },
        { unlockLevel: 3, level: 1, name: 'Tasha\'s Hideous Laughter', notes: 'Great Old One · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Detect Thoughts', notes: 'Great Old One · Always Prepared' },
        { unlockLevel: 3, level: 2, name: 'Phantasmal Force', notes: 'Great Old One · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Clairvoyance', notes: 'Great Old One · Always Prepared' },
        { unlockLevel: 5, level: 3, name: 'Hunger of Hadar', notes: 'Great Old One · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Confusion', notes: 'Great Old One · Always Prepared' },
        { unlockLevel: 7, level: 4, name: 'Summon Aberration', notes: 'Great Old One · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Modify Memory', notes: 'Great Old One · Always Prepared' },
        { unlockLevel: 9, level: 5, name: 'Telekinesis', notes: 'Great Old One · Always Prepared' }
      ]
    },
    // --- WIZARD ---
    'Abjurer': {
      className: 'Wizard',
      description: 'Protective arcanist who maintains an Arcane Ward absorbing hits, projects it to allies, and excels at Counterspell.',
      features: [
        { level: 3, name: 'Abjuration Savant', summary: 'Add 2 free Abjuration spells to your spellbook now, plus 1 free Abjuration spell whenever you unlock a new spell level.' },
        { level: 3, name: 'Arcane Ward', summary: 'Casting Abjuration spells creates/recharges a magical ward with Max HP = 2 × Wizard level + INT mod.' },
        { level: 6, name: 'Projected Ward', summary: 'Reaction: Use your Arcane Ward to absorb damage dealt to an ally within 30 ft.' },
        { level: 10, name: 'Spell Breaker', summary: 'Always have Counterspell & Dispel Magic prepared; cast Dispel Magic as BA and add PB to its ability checks.' },
        { level: 14, name: 'Spell Resistance', summary: 'Advantage on saving throws against spells and Resistance to all spell damage.' }
      ],
      spells: [
        { unlockLevel: 10, level: 3, name: 'Counterspell', notes: 'Abjurer · Spell Breaker (Always Prepared)' },
        { unlockLevel: 10, level: 3, name: 'Dispel Magic', notes: 'Abjurer · Spell Breaker (Always Prepared)' }
      ]
    },
    'Diviner': {
      className: 'Wizard',
      description: 'Seer of fate who replaces crucial d20 rolls with pre-rolled Portent dice and recovers slots when casting divinations.',
      features: [
        { level: 3, name: 'Divination Savant', summary: 'Add 2 free Divination spells to your spellbook now, plus 1 free Divination spell per new spell level.' },
        { level: 3, name: 'Portent', summary: 'After a Long Rest, roll 2 d20s (3 at Lv 14) and substitute them for any d20 Test you can see before the roll.' },
        { level: 6, name: 'Expert Divination', summary: 'Casting a Level 2+ Divination spell regains one expended lower-level spell slot (max Lv 5).' },
        { level: 10, name: 'The Third Eye', summary: 'Bonus Action (1/SR or LR): Gain Darkvision 120 ft, Greater Comprehension, or See Invisibility.' },
        { level: 14, name: 'Greater Portent', summary: 'Roll 3 Portent d20s instead of 2 after a Long Rest.' }
      ],
      spells: []
    },
    'Evoker': {
      className: 'Wizard',
      description: 'Master of explosive elemental blasts who sculpts spells safely around allies and maximizes devastating damage.',
      features: [
        { level: 3, name: 'Evocation Savant', summary: 'Add 2 free Evocation spells to your spellbook now, plus 1 free Evocation spell per new spell level.' },
        { level: 3, name: 'Potent Cantrip', summary: 'Creatures that succeed on saves against your cantrips (or are missed by your cantrip attacks) still take half damage.' },
        { level: 6, name: 'Sculpt Spells', summary: 'Protect 1 + spell level allies from your Evocation area spells (auto-succeed save, take 0 damage).' },
        { level: 10, name: 'Empowered Evocation', summary: 'Add your INT modifier to one damage roll of any Wizard Evocation spell you cast.' },
        { level: 14, name: 'Overchannel', summary: 'Deal maximum damage with a Level 1–5 Wizard spell (1st use/LR free; subsequent uses deal self-Necrotic damage).' }
      ],
      spells: []
    },
    'Illusionist': {
      className: 'Wizard',
      description: 'Master of phantasms who upgrades Minor Illusion, casts silent illusions, and weaves solid reality from shadow.',
      features: [
        { level: 3, name: 'Illusion Savant', summary: 'Add 2 free Illusion spells to your spellbook now, plus 1 free Illusion spell per new spell level.' },
        { level: 3, name: 'Improved Illusions', summary: 'Cast Illusion spells without Verbal components (+60 ft range); Minor Illusion creates both sound and image simultaneously.' },
        { level: 6, name: 'Phantasmal Creatures', summary: 'Always have Summon Beast & Summon Fey prepared; may cast each 1/LR as an Illusion without a slot.' },
        { level: 10, name: 'Illusory Self', summary: 'Reaction (1/SR or LR or Lv 2+ slot): Create an illusory double causing an incoming attack to miss.' },
        { level: 14, name: 'Illusory Reality', summary: 'Bonus Action: Make one inanimate, nonmagical object inside an Illusion spell physically real for 1 minute.' }
      ],
      spells: [
        { unlockLevel: 3, level: 0, name: 'Minor Illusion', notes: 'Illusionist · Improved Illusions' },
        { unlockLevel: 6, level: 2, name: 'Summon Beast', notes: 'Illusionist · Phantasmal Creatures' },
        { unlockLevel: 6, level: 3, name: 'Summon Fey', notes: 'Illusionist · Phantasmal Creatures' }
      ]
    }
  };

  function getSubclassFeaturesForLevel(subclassName, level) {
    const sub = SUBCLASS_DATA[subclassName];
    if (!sub || !Array.isArray(sub.features)) return [];
    const lvl = Math.max(1, Math.min(20, parseInt(level, 10) || 1));
    return sub.features.filter(f => f.level <= lvl);
  }

  function getSubclassSpellsForLevel(subclassName, level) {
    const sub = SUBCLASS_DATA[subclassName];
    if (!sub || !Array.isArray(sub.spells)) return [];
    const lvl = Math.max(1, Math.min(20, parseInt(level, 10) || 1));
    return sub.spells.filter(sp => sp.unlockLevel <= lvl);
  }

  function getSpeciesSpellsForLevel(speciesName, level) {
    const sp = SPECIES[speciesName];
    if (!sp || !Array.isArray(sp.spells)) return [];
    const lvl = Math.max(1, Math.min(20, parseInt(level, 10) || 1));
    return sp.spells.filter(s => s.unlockLevel <= lvl);
  }

  // 2024 PHB Utility, Healing, Defense & Control Spells (combined with COMBAT_SPELLS for Class Spell Lists)
  const UTILITY_SPELLS = [
    // Cantrips (Level 0)
    { name: 'Dancing Lights', level: 0, classes: ['Bard', 'Sorcerer', 'Wizard'], notes: '120 ft, C, 4 glowing lights' },
    { name: 'Druidcraft', level: 0, classes: ['Druid'], notes: '30 ft, Nature sensory/weather' },
    { name: 'Guidance', level: 0, classes: ['Cleric', 'Druid'], notes: 'Touch, C, +1d4 to chosen skill' },
    { name: 'Light', level: 0, classes: ['Bard', 'Cleric', 'Sorcerer', 'Wizard'], notes: 'Touch, 20 ft bright light (1 hr)' },
    { name: 'Mage Hand', level: 0, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: '30 ft, Spectral hand (10 lb)' },
    { name: 'Mending', level: 0, classes: ['Bard', 'Cleric', 'Druid', 'Sorcerer', 'Wizard'], notes: 'Touch, Repair small break' },
    { name: 'Message', level: 0, classes: ['Bard', 'Druid', 'Sorcerer', 'Wizard'], notes: '120 ft, Whisper reply' },
    { name: 'Minor Illusion', level: 0, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: '30 ft, Sound or 5 ft image' },
    { name: 'Prestidigitation', level: 0, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: '10 ft, Minor magical tricks' },
    { name: 'Resistance', level: 0, classes: ['Cleric', 'Druid'], notes: 'Touch, C, -1d4 damage type 1/turn' },
    { name: 'Spare the Dying', level: 0, classes: ['Cleric', 'Druid'], notes: '15 ft, Stabilize 0 HP creature' },
    { name: 'Thaumaturgy', level: 0, classes: ['Cleric'], notes: '30 ft, Booming voice / tremors' },
    // Level 1
    { name: 'Alarm', level: 1, classes: ['Ranger', 'Wizard'], notes: '30 ft, R, 8 hr ward' },
    { name: 'Bane', level: 1, classes: ['Bard', 'Cleric', 'Warlock'], notes: '30 ft, C, -1d4 atks/saves' },
    { name: 'Bless', level: 1, classes: ['Cleric', 'Paladin'], notes: '30 ft, C, +1d4 atks/saves (3 allies)' },
    { name: 'Charm Person', level: 1, classes: ['Bard', 'Druid', 'Sorcerer', 'Warlock', 'Wizard'], notes: '30 ft, WIS Save, Charmed 1 hr' },
    { name: 'Command', level: 1, classes: ['Bard', 'Cleric', 'Paladin'], notes: '60 ft, WIS Save, 1-word order' },
    { name: 'Comprehend Languages', level: 1, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: 'Self, R, 1 hr' },
    { name: 'Cure Wounds', level: 1, classes: ['Bard', 'Cleric', 'Druid', 'Paladin', 'Ranger'], notes: 'Touch, Heal 2d8 + mod' },
    { name: 'Detect Magic', level: 1, classes: ['Bard', 'Cleric', 'Druid', 'Paladin', 'Ranger', 'Sorcerer', 'Warlock', 'Wizard'], notes: 'Self, R, C, 30 ft aura' },
    { name: 'Disguise Self', level: 1, classes: ['Bard', 'Sorcerer', 'Wizard'], notes: 'Self, 1 hr illusion' },
    { name: 'Entangle', level: 1, classes: ['Druid', 'Ranger'], notes: '90 ft, C, 20 ft sq, STR Restrained' },
    { name: 'Faerie Fire', level: 1, classes: ['Bard', 'Druid'], notes: '60 ft, C, 20 ft cube, Adv. on atks' },
    { name: 'Feather Fall', level: 1, classes: ['Bard', 'Sorcerer', 'Wizard'], notes: 'Reaction, 60 ft, Slow fall' },
    { name: 'Find Familiar', level: 1, classes: ['Wizard'], notes: '10 ft, R, Summon spirit familiar' },
    { name: 'Fog Cloud', level: 1, classes: ['Druid', 'Ranger', 'Sorcerer', 'Wizard'], notes: '120 ft, C, 20 ft Heavily Obscured' },
    { name: 'Goodberry', level: 1, classes: ['Druid', 'Ranger'], notes: '10 berries (1 HP & nourishment)' },
    { name: 'Grease', level: 1, classes: ['Sorcerer', 'Wizard'], notes: '60 ft, 10 ft sq, DEX Prone' },
    { name: 'Healing Word', level: 1, classes: ['Bard', 'Cleric', 'Druid'], notes: 'BA, 60 ft, Heal 2d4 + mod' },
    { name: 'Heroism', level: 1, classes: ['Bard', 'Paladin'], notes: 'Touch, C, Immune Frightened + Temp HP' },
    { name: 'Identify', level: 1, classes: ['Bard', 'Wizard'], notes: 'Touch, R, Learn magic properties' },
    { name: 'Jump', level: 1, classes: ['Druid', 'Ranger', 'Sorcerer', 'Wizard'], notes: 'BA, Touch, Jump 30 ft for 10 ft move' },
    { name: 'Longstrider', level: 1, classes: ['Bard', 'Druid', 'Ranger', 'Wizard'], notes: 'Touch, +10 ft Speed (1 hr)' },
    { name: 'Mage Armor', level: 1, classes: ['Sorcerer', 'Wizard'], notes: 'Touch, AC = 13 + DEX (8 hr)' },
    { name: 'Protection from Evil and Good', level: 1, classes: ['Cleric', 'Druid', 'Paladin', 'Warlock', 'Wizard'], notes: 'Touch, C, Disadv. vs extraplanar' },
    { name: 'Sanctuary', level: 1, classes: ['Cleric'], notes: 'BA, 30 ft, WIS Save to attack target' },
    { name: 'Shield', level: 1, classes: ['Sorcerer', 'Wizard'], notes: 'Reaction, +5 AC until next turn' },
    { name: 'Shield of Faith', level: 1, classes: ['Cleric', 'Paladin'], notes: 'BA, 60 ft, C, +2 AC' },
    { name: 'Sleep', level: 1, classes: ['Bard', 'Sorcerer', 'Wizard'], notes: '60 ft, C, WIS Save, Incapacitated/Unconscious' },
    { name: 'Speak with Animals', level: 1, classes: ['Bard', 'Druid', 'Ranger', 'Warlock'], notes: 'Self, R, 10 min' },
    // Level 2
    { name: 'Aid', level: 2, classes: ['Bard', 'Cleric', 'Druid', 'Paladin', 'Ranger'], notes: '30 ft, +5 Max & Current HP (3 allies, 8 hr)' },
    { name: 'Augury', level: 2, classes: ['Cleric', 'Druid', 'Wizard'], notes: 'Self, R, Weal or Woe omen' },
    { name: 'Blur', level: 2, classes: ['Sorcerer', 'Wizard'], notes: 'Self, C, Attacks have Disadvantage' },
    { name: 'Darkness', level: 2, classes: ['Sorcerer', 'Warlock', 'Wizard'], notes: '60 ft, C, 15 ft magical darkness' },
    { name: 'Enhance Ability', level: 2, classes: ['Bard', 'Cleric', 'Druid', 'Ranger', 'Sorcerer', 'Wizard'], notes: 'Touch, C, Adv. on chosen ability checks' },
    { name: 'Find Steed', level: 2, classes: ['Paladin'], notes: '30 ft, Summon Otherworldly Steed' },
    { name: 'Hold Person', level: 2, classes: ['Bard', 'Cleric', 'Druid', 'Sorcerer', 'Warlock', 'Wizard'], notes: '60 ft, C, WIS Save, Paralyzed' },
    { name: 'Invisibility', level: 2, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: 'Touch, C, Invisible (1 hr)' },
    { name: 'Lesser Restoration', level: 2, classes: ['Bard', 'Cleric', 'Druid', 'Paladin', 'Ranger'], notes: 'BA, Touch, End Blinded/Deafened/Paralyzed/Poisoned' },
    { name: 'Mirror Image', level: 2, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: 'Self, 3 illusory duplicates' },
    { name: 'Misty Step', level: 2, classes: ['Sorcerer', 'Warlock', 'Wizard'], notes: 'BA, Teleport 30 ft' },
    { name: 'Pass without Trace', level: 2, classes: ['Druid', 'Ranger'], notes: 'Self, C, +10 Stealth aura (30 ft)' },
    { name: 'Prayer of Healing', level: 2, classes: ['Cleric', 'Paladin'], notes: '10 min, Short Rest benefits + 2d8 HP' },
    { name: 'Silence', level: 2, classes: ['Bard', 'Cleric', 'Ranger'], notes: '120 ft, R, C, 20 ft silent sphere' },
    { name: 'Suggestion', level: 2, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: '30 ft, C, WIS Save, Follow command' },
    { name: 'Web', level: 2, classes: ['Sorcerer', 'Wizard'], notes: '60 ft, C, 20 ft cube, DEX Restrained' },
    // Level 3
    { name: 'Aura of Vitality', level: 3, classes: ['Cleric', 'Druid', 'Paladin'], notes: 'Self, C, BA heal 2d6 (30 ft)' },
    { name: 'Counterspell', level: 3, classes: ['Sorcerer', 'Warlock', 'Wizard'], notes: 'Reaction, 60 ft, CON Save to interrupt spell' },
    { name: 'Dispel Magic', level: 3, classes: ['Bard', 'Cleric', 'Druid', 'Paladin', 'Ranger', 'Sorcerer', 'Warlock', 'Wizard'], notes: '120 ft, End magical effects' },
    { name: 'Fear', level: 3, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: '30 ft cone, C, WIS Save, Frightened/Flee' },
    { name: 'Fly', level: 3, classes: ['Sorcerer', 'Warlock', 'Wizard'], notes: 'Touch, C, 60 ft Fly Speed (10 min)' },
    { name: 'Haste', level: 3, classes: ['Sorcerer', 'Wizard'], notes: '30 ft, C, 2× Speed, +2 AC, extra action' },
    { name: 'Hypnotic Pattern', level: 3, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: '120 ft, C, 30 ft cube, WIS Charmed/Incap.' },
    { name: 'Leomund\'s Tiny Hut', level: 3, classes: ['Bard', 'Wizard'], notes: 'Self, R, 10 ft protective dome (8 hr)' },
    { name: 'Mass Healing Word', level: 3, classes: ['Bard', 'Cleric'], notes: 'BA, 60 ft, Heal 6 allies 2d4 + mod' },
    { name: 'Revivify', level: 3, classes: ['Cleric', 'Druid', 'Paladin', 'Ranger'], notes: 'Touch, Return creature dead <=1 min to 1 HP' },
    { name: 'Slow', level: 3, classes: ['Bard', 'Sorcerer', 'Wizard'], notes: '120 ft, C, 6 targets, WIS -2 AC/halved speed' },
    // Level 4
    { name: 'Aura of Purity', level: 4, classes: ['Cleric', 'Paladin'], notes: 'Self, C, 30 ft Poison res & Adv. vs conditions' },
    { name: 'Banishment', level: 4, classes: ['Cleric', 'Paladin', 'Sorcerer', 'Warlock', 'Wizard'], notes: '30 ft, C, CHA Save, Banish 1 min' },
    { name: 'Death Ward', level: 4, classes: ['Cleric', 'Paladin'], notes: 'Touch, Drop to 1 HP instead of 0 (8 hr)' },
    { name: 'Dimension Door', level: 4, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: 'Teleport 500 ft (+1 willing ally)' },
    { name: 'Freedom of Movement', level: 4, classes: ['Bard', 'Cleric', 'Druid', 'Ranger'], notes: 'Touch, Ignore difficult terrain/restraint (1 hr)' },
    { name: 'Greater Invisibility', level: 4, classes: ['Bard', 'Sorcerer', 'Wizard'], notes: 'Touch, C, Stay invisible while attacking' },
    { name: 'Polymorph', level: 4, classes: ['Bard', 'Druid', 'Sorcerer', 'Wizard'], notes: '60 ft, C, WIS Save, Transform into Beast' },
    // Level 5
    { name: 'Circle of Power', level: 5, classes: ['Cleric', 'Paladin', 'Wizard'], notes: 'Self, C, 30 ft Adv. vs spells & Evasion' },
    { name: 'Greater Restoration', level: 5, classes: ['Bard', 'Cleric', 'Druid', 'Paladin', 'Ranger'], notes: 'Touch, Remove curse/exhaustion/petrification' },
    { name: 'Hold Monster', level: 5, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: '90 ft, C, WIS Save, Paralyze any creature' },
    { name: 'Mass Cure Wounds', level: 5, classes: ['Bard', 'Cleric', 'Druid'], notes: '60 ft, Heal 6 allies 5d8 + mod' },
    { name: 'Raise Dead', level: 5, classes: ['Bard', 'Cleric', 'Paladin'], notes: '1 hr, Return creature dead <=10 days to life' },
    { name: 'Scrying', level: 5, classes: ['Bard', 'Cleric', 'Druid', 'Warlock', 'Wizard'], notes: '10 min, C, Observe distant creature' },
    { name: 'Teleportation Circle', level: 5, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: '1 min, Portal to permanent sigil circle' },
    { name: 'Wall of Force', level: 5, classes: ['Wizard'], notes: '120 ft, C, Indestructible force wall/dome' },
    // Level 6–9
    { name: 'Globe of Invulnerability', level: 6, classes: ['Sorcerer', 'Wizard'], notes: 'Self, C, Block Lv 1–5 spells (10 ft)' },
    { name: 'Heal', level: 6, classes: ['Cleric', 'Druid'], notes: '60 ft, Restore 70 HP + end conditions' },
    { name: 'Heroes\' Feast', level: 6, classes: ['Bard', 'Cleric', 'Druid'], notes: '10 min, Immunity Poison/Frightened + 2d10 Max HP' },
    { name: 'Mass Suggestion', level: 6, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: '60 ft, 12 creatures, WIS Save (24 hr)' },
    { name: 'True Seeing', level: 6, classes: ['Bard', 'Cleric', 'Sorcerer', 'Warlock', 'Wizard'], notes: 'Touch, Truesight 120 ft (1 hr)' },
    { name: 'Forcecage', level: 7, classes: ['Bard', 'Warlock', 'Wizard'], notes: '100 ft, C, 20 ft magical prison' },
    { name: 'Plane Shift', level: 7, classes: ['Cleric', 'Druid', 'Sorcerer', 'Warlock', 'Wizard'], notes: 'Touch, Transport up to 8 to another plane' },
    { name: 'Regenerate', level: 7, classes: ['Bard', 'Cleric', 'Druid'], notes: 'Touch, Heal 4d8+15 + 1 HP/turn (1 hr)' },
    { name: 'Resurrection', level: 7, classes: ['Bard', 'Cleric'], notes: '1 hr, Return creature dead <=100 years' },
    { name: 'Teleport', level: 7, classes: ['Bard', 'Sorcerer', 'Wizard'], notes: '10 ft, Instant travel anywhere on plane' },
    { name: 'Dominate Monster', level: 8, classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'], notes: '60 ft, C, WIS Save, Control creature' },
    { name: 'Holy Aura', level: 8, classes: ['Cleric'], notes: 'Self, C, 30 ft Adv. on saves & Disadv. on foes' },
    { name: 'Maze', level: 8, classes: ['Wizard'], notes: '60 ft, C, Banish to labyrinth (no initial save)' },
    { name: 'Mind Blank', level: 8, classes: ['Bard', 'Wizard'], notes: 'Touch, Immune Psychic/Charmed/divination (24 hr)' },
    { name: 'Foresight', level: 9, classes: ['Bard', 'Druid', 'Warlock', 'Wizard'], notes: 'Touch, 8 hr Adv. on d20 Tests & Disadv. vs you' },
    { name: 'Mass Heal', level: 9, classes: ['Cleric'], notes: '60 ft, Restore 700 HP split among creatures' },
    { name: 'True Polymorph', level: 9, classes: ['Bard', 'Warlock', 'Wizard'], notes: '30 ft, C, Transform creature/object' },
    { name: 'True Resurrection', level: 9, classes: ['Cleric', 'Druid'], notes: '1 hr, Restore creature dead <=200 years' },
    { name: 'Wish', level: 9, classes: ['Sorcerer', 'Wizard'], notes: 'Duplicate any Lv 1–8 spell or reshape reality' }
  ];

  // 2024 PHB Third-Caster Spell Slots (Eldritch Knight / Arcane Trickster, Lv 3–20)
  const THIRD_CASTER_SLOTS = {
    1:[0,0,0,0,0,0,0,0,0], 2:[0,0,0,0,0,0,0,0,0],
    3:[2,0,0,0,0,0,0,0,0], 4:[3,0,0,0,0,0,0,0,0], 5:[3,0,0,0,0,0,0,0,0],
    6:[3,0,0,0,0,0,0,0,0], 7:[4,2,0,0,0,0,0,0,0], 8:[4,2,0,0,0,0,0,0,0],
    9:[4,2,0,0,0,0,0,0,0], 10:[4,3,0,0,0,0,0,0,0], 11:[4,3,0,0,0,0,0,0,0],
    12:[4,3,0,0,0,0,0,0,0], 13:[4,3,2,0,0,0,0,0,0], 14:[4,3,2,0,0,0,0,0,0],
    15:[4,3,2,0,0,0,0,0,0], 16:[4,3,3,0,0,0,0,0,0], 17:[4,3,3,0,0,0,0,0,0],
    18:[4,3,3,0,0,0,0,0,0], 19:[4,3,3,1,0,0,0,0,0], 20:[4,3,3,1,0,0,0,0,0]
  };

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

  const PORTRAIT_ASSETS = {
    speciesBasePath: 'assets/portraits/species/',
    armorBasePath: 'assets/portraits/armor/',
    facialHairBasePath: 'assets/portraits/facial_hair/',
    hairBasePath: 'assets/portraits/hair/',
    headgearBasePath: 'assets/portraits/headgear/',
    speciesFiles: [
      { file: 'ink_species_dwarf.png', label: 'Dwarf', match: ['dwarf'] },
      { file: 'ink_species_elf.png', label: 'Elf', match: ['elf', 'drow'] },
      { file: 'ink_species_gnome.png', label: 'Gnome', match: ['gnome'] },
      { file: 'ink_species_halfling.png', label: 'Halfling', match: ['halfling'] },
      { file: 'ink_species_human.png', label: 'Human', match: ['human'] },
      { file: 'ink_species_orc.png', label: 'Orc', match: ['orc'] }
    ],
    armorFiles: [
      { file: '', label: 'None' },
      { file: 'ink_armor_no_armor.png', label: 'Tunic / Unarmored' },
      { file: 'ink_armor_light_armor.png', label: 'Light Armor' },
      { file: 'ink_armor_medium_armor.png', label: 'Medium Armor' },
      { file: 'ink_armor_medium_shield.png', label: 'Medium Armor + Shield' },
      { file: 'ink_armor_heavy_armor.png', label: 'Heavy Armor' },
      { file: 'ink_armor_heavy_shield.png', label: 'Heavy Armor + Shield' }
    ],
    facialHairFiles: [
      { file: '', label: 'None' },
      { file: 'ink_facial_beard.png', label: 'Beard' },
      { file: 'ink_facial_braided_beard.png', label: 'Braided Beard' },
      { file: 'ink_facial_chin.png', label: 'Chin / Goatee' },
      { file: 'ink_facial_moustache.png', label: 'Moustache' }
    ],
    hairFiles: [
      { file: '', label: 'None' },
      { file: 'ink_hair_braids_dreadlocks.png', label: 'Braids / Dreadlocks' },
      { file: 'ink_hair_curly_afro.png', label: 'Curly / Afro' },
      { file: 'ink_hair_long_straight.png', label: 'Long Straight' },
      { file: 'ink_hair_mohawk_spike.png', label: 'Mohawk / Spike' },
      { file: 'ink_hair_short_crop.png', label: 'Short Crop' },
      { file: 'ink_hair_topknot_bun.png', label: 'Topknot / Bun' }
    ],
    headgearFiles: [
      { file: '', label: 'None' },
      { file: 'ink_head_crown.png', label: 'Crown' },
      { file: 'ink_head_glasses.png', label: 'Glasses' },
      { file: 'ink_head_hat.png', label: 'Hat' },
      { file: 'ink_head_helmet.png', label: 'Helmet' },
      { file: 'ink_head_hooded_cowl.png', label: 'Hooded Cowl' },
      { file: 'ink_head_horned_helmet.png', label: 'Horned Helmet' }
    ]
  };

  function resolveSpeciesPortraitFile(speciesName) {
    const clean = String(speciesName || '').trim().toLowerCase();
    if (!clean) return '';
    for (let i = 0; i < PORTRAIT_ASSETS.speciesFiles.length; i++) {
      const entry = PORTRAIT_ASSETS.speciesFiles[i];
      if (entry.match.some(kw => clean.includes(kw))) {
        return entry.file;
      }
    }
    return '';
  }

  function resolveArmorPortraitFile(equippedArmor, shieldEquipped) {
    const armorDef = getArmorDef(equippedArmor || 'none');
    const shield = Boolean(shieldEquipped);
    if (!armorDef) return '';
    if (armorDef.category === 'heavy') {
      return shield ? 'ink_armor_heavy_shield.png' : 'ink_armor_heavy_armor.png';
    }
    if (armorDef.category === 'medium') {
      return shield ? 'ink_armor_medium_shield.png' : 'ink_armor_medium_armor.png';
    }
    if (armorDef.category === 'light') {
      return 'ink_armor_light_armor.png';
    }
    if (shield) {
      return 'ink_armor_medium_shield.png';
    }
    return '';
  }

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

  function getClassFeaturesForLevel(className, level) {
    const list = CLASS_FEATURES[className];
    if (!Array.isArray(list)) return [];
    const lvl = Math.max(1, Math.min(20, parseInt(level, 10) || 1));
    return list.filter(f => f.level <= lvl);
  }

  function getClassScalingInfo(className, level) {
    const lvl = Math.max(1, Math.min(20, parseInt(level, 10) || 1));
    switch (className) {
      case 'Barbarian': {
        const rages = lvl >= 17 ? 6 : lvl >= 12 ? 5 : lvl >= 6 ? 4 : lvl >= 3 ? 3 : 2;
        const rageDmg = lvl >= 16 ? '+4' : lvl >= 9 ? '+3' : '+2';
        const masteries = lvl >= 10 ? 4 : lvl >= 4 ? 3 : 2;
        return `Rages: ${rages}/LR · Rage Damage: ${rageDmg} · Weapon Masteries: ${masteries}`;
      }
      case 'Bard': {
        const die = lvl >= 15 ? 'd12' : lvl >= 10 ? 'd10' : lvl >= 5 ? 'd8' : 'd6';
        const cantrips = lvl >= 10 ? 4 : lvl >= 4 ? 3 : 2;
        return `Bardic Inspiration: ${die} · Cantrips: ${cantrips}`;
      }
      case 'Cleric': {
        const cd = lvl >= 18 ? 4 : lvl >= 6 ? 3 : lvl >= 2 ? 2 : 0;
        const cantrips = lvl >= 10 ? 5 : lvl >= 4 ? 4 : 3;
        return `Channel Divinity: ${cd} · Cantrips: ${cantrips}`;
      }
      case 'Druid': {
        const ws = lvl >= 17 ? 4 : lvl >= 6 ? 3 : lvl >= 2 ? 2 : 0;
        const cantrips = lvl >= 10 ? 4 : lvl >= 4 ? 3 : 2;
        return `Wild Shapes: ${ws} · Cantrips: ${cantrips}`;
      }
      case 'Fighter': {
        const sw = lvl >= 10 ? 4 : lvl >= 4 ? 3 : 2;
        const masteries = lvl >= 16 ? 6 : lvl >= 10 ? 5 : lvl >= 4 ? 4 : 3;
        const attacks = lvl >= 20 ? 4 : lvl >= 11 ? 3 : lvl >= 5 ? 2 : 1;
        return `Second Winds: ${sw} · Weapon Masteries: ${masteries} · Attacks/Action: ${attacks}`;
      }
      case 'Monk': {
        const die = lvl >= 17 ? 'd12' : lvl >= 11 ? 'd10' : lvl >= 5 ? 'd8' : 'd6';
        const focus = lvl >= 2 ? lvl : 0;
        const move = lvl >= 18 ? '+30 ft' : lvl >= 14 ? '+25 ft' : lvl >= 10 ? '+20 ft' : lvl >= 6 ? '+15 ft' : lvl >= 2 ? '+10 ft' : '+0 ft';
        return `Martial Arts Die: ${die} · Focus Points: ${focus} · Unarmored Movement: ${move}`;
      }
      case 'Paladin': {
        const cd = lvl >= 11 ? 3 : lvl >= 3 ? 2 : 0;
        return `Lay on Hands Pool: ${lvl * 5} HP · Channel Divinity: ${cd} · Weapon Masteries: 2`;
      }
      case 'Ranger': {
        const hm = lvl >= 17 ? 6 : lvl >= 13 ? 5 : lvl >= 9 ? 4 : lvl >= 5 ? 3 : 2;
        return `Free Hunter's Marks: ${hm}/LR · Weapon Masteries: 2`;
      }
      case 'Rogue': {
        const sa = Math.ceil(lvl / 2);
        return `Sneak Attack: ${sa}d6 · Weapon Masteries: 2`;
      }
      case 'Sorcerer': {
        const sp = lvl >= 2 ? lvl : 0;
        const cantrips = lvl >= 10 ? 6 : lvl >= 4 ? 5 : 4;
        return `Sorcery Points: ${sp} · Cantrips: ${cantrips}`;
      }
      case 'Warlock': {
        const inv = lvl >= 18 ? 10 : lvl >= 15 ? 9 : lvl >= 12 ? 8 : lvl >= 9 ? 7 : lvl >= 7 ? 6 : lvl >= 5 ? 5 : lvl >= 2 ? 3 : 1;
        const cantrips = lvl >= 10 ? 4 : lvl >= 4 ? 3 : 2;
        return `Eldritch Invocations: ${inv} · Cantrips: ${cantrips}`;
      }
      case 'Wizard': {
        const cantrips = lvl >= 10 ? 5 : lvl >= 4 ? 4 : 3;
        return `Arcane Recovery: up to ${Math.ceil(lvl / 2)} slot lvls · Cantrips: ${cantrips}`;
      }
      default:
        return '';
    }
  }

  function getClassSlotsForLevel(char) {
    const clsName = (char.identity && char.identity.class) || '';
    const subLower = ((char.identity && char.identity.subclass) || '').toLowerCase();
    const lvl = Math.max(1, Math.min(20, parseInt(char.identity && char.identity.level, 10) || 1));
    const clsDef = CLASSES[clsName];
    const empty = [0, 0, 0, 0, 0, 0, 0, 0, 0];

    if (clsDef && clsDef.casterType === 'full') {
      const slots = (FULL_CASTER_SLOTS[lvl] || empty).slice();
      return { casterType: 'full', slots, pactSlot: null, arcanumLevels: [] };
    }
    if (clsDef && clsDef.casterType === 'half') {
      const slots = (HALF_CASTER_SLOTS[lvl] || empty).slice();
      return { casterType: 'half', slots, pactSlot: null, arcanumLevels: [] };
    }
    if (clsDef && clsDef.casterType === 'pact') {
      const pact = PACT_MAGIC_SLOTS[lvl] || { level: 1, count: 1 };
      const slots = empty.slice();
      slots[pact.level - 1] = pact.count;
      const arcanum = [];
      if (lvl >= 11) arcanum.push(6);
      if (lvl >= 13) arcanum.push(7);
      if (lvl >= 15) arcanum.push(8);
      if (lvl >= 17) arcanum.push(9);
      return { casterType: 'pact', slots, pactSlot: pact, arcanumLevels: arcanum };
    }
    if ((subLower.includes('eldritch knight') || subLower.includes('arcane trickster')) && lvl >= 3) {
      const slots = (THIRD_CASTER_SLOTS[lvl] || empty).slice();
      return { casterType: 'third', slots, pactSlot: null, arcanumLevels: [] };
    }
    return { casterType: 'none', slots: empty, pactSlot: null, arcanumLevels: [] };
  }

  function getAvailableClassSpells(char) {
    const clsName = (char.identity && char.identity.class) || '';
    const subLower = ((char.identity && char.identity.subclass) || '').toLowerCase();
    const lvl = Math.max(1, Math.min(20, parseInt(char.identity && char.identity.level, 10) || 1));
    const clsDef = CLASSES[clsName];
    const originText = ((char.features && char.features.originFeats) || '').toLowerCase();

    const allowed = {};
    const allowClass = (cName, maxLvl, includeCantrips) => {
      if (!allowed[cName]) allowed[cName] = { maxLvl: -1, cantrips: false };
      if (maxLvl > allowed[cName].maxLvl) allowed[cName].maxLvl = maxLvl;
      if (includeCantrips) allowed[cName].cantrips = true;
    };

    if (clsDef) {
      if (clsDef.casterType === 'full') {
        allowClass(clsName, Math.min(9, Math.ceil(lvl / 2)), true);
      } else if (clsDef.casterType === 'half') {
        allowClass(clsName, Math.min(5, Math.ceil(lvl / 4)), false);
      } else if (clsDef.casterType === 'pact') {
        let maxPact = (PACT_MAGIC_SLOTS[lvl] && PACT_MAGIC_SLOTS[lvl].level) || 1;
        if (lvl >= 17) maxPact = 9;
        else if (lvl >= 15) maxPact = 8;
        else if (lvl >= 13) maxPact = 7;
        else if (lvl >= 11) maxPact = 6;
        allowClass(clsName, maxPact, true);
      }
    }

    if ((subLower.includes('eldritch knight') || subLower.includes('arcane trickster')) && lvl >= 3) {
      const thirdSlots = THIRD_CASTER_SLOTS[lvl] || [];
      let thirdMax = 1;
      thirdSlots.forEach((cnt, idx) => { if (cnt > 0) thirdMax = idx + 1; });
      allowClass('Wizard', thirdMax, true);
    }

    if (originText.includes('magic initiate (wizard)')) allowClass('Wizard', 1, true);
    if (originText.includes('magic initiate (cleric)')) allowClass('Cleric', 1, true);
    if (originText.includes('magic initiate (druid)')) allowClass('Druid', 1, true);

    // Merge COMBAT_SPELLS + UTILITY_SPELLS without duplicates
    const seen = new Set();
    const combined = [];
    COMBAT_SPELLS.forEach(sp => {
      if (!seen.has(sp.name)) {
        seen.add(sp.name);
        combined.push({
          name: sp.name,
          level: sp.level,
          classes: sp.classes,
          notes: `${sp.damage} ${sp.damageType} · ${sp.properties}`
        });
      }
    });
    UTILITY_SPELLS.forEach(sp => {
      if (!seen.has(sp.name)) {
        seen.add(sp.name);
        combined.push(sp);
      }
    });

    return combined
      .filter(sp => sp.classes.some(cName => {
        const rule = allowed[cName];
        if (!rule) return false;
        if (sp.level === 0) return rule.cantrips;
        return sp.level <= rule.maxLvl;
      }))
      .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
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
        const thirdSlots = THIRD_CASTER_SLOTS[level] || [];
        let thirdMax = 1;
        thirdSlots.forEach((cnt, idx) => { if (cnt > 0) thirdMax = idx + 1; });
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
        appliedSubclass: '',
        appliedSubclassFeatureLine: '',
        appliedSubclassHpBonus: 0,
        appliedSubclassSpellAbil: false,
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
      },
      portrait: {
        species: '',
        armor: '',
        facialHair: '',
        hair: '',
        headgear: ''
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
        list: Array.isArray(raw.spells && raw.spells.list) ? raw.spells.list.map(s => {
          const sp = {
            name: s.name || '',
            level: Number(s.level) || 0,
            prepared: !!s.prepared,
            notes: s.notes || ''
          };
          if (s.autoSource) sp.autoSource = s.autoSource;
          return sp;
        }) : []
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
      },
      portrait: {
        species: (raw.portrait && typeof raw.portrait.species === 'string')
          ? raw.portrait.species
          : resolveSpeciesPortraitFile(raw.identity && raw.identity.species),
        armor: (raw.portrait && typeof raw.portrait.armor === 'string')
          ? raw.portrait.armor
          : resolveArmorPortraitFile(mergedCombat.equippedArmor, mergedCombat.shieldEquipped),
        facialHair: (raw.portrait && typeof raw.portrait.facialHair === 'string' && raw.portrait.facialHair !== 'ink_facial_none.png')
          ? raw.portrait.facialHair
          : '',
        hair: (raw.portrait && typeof raw.portrait.hair === 'string')
          ? raw.portrait.hair
          : '',
        headgear: (raw.portrait && typeof raw.portrait.headgear === 'string')
          ? raw.portrait.headgear
          : ''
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

    // Normalize casing/whitespace for known 2024 Classes, Species & Backgrounds from older saves
    const matchKey = (dict, val) => {
      const clean = String(val || '').trim();
      if (!clean) return '';
      if (dict[clean]) return clean;
      const found = Object.keys(dict).find(k => k.toLowerCase() === clean.toLowerCase());
      return found || clean;
    };
    merged.identity.class = matchKey(CLASSES, merged.identity.class);
    merged.identity.subclass = matchKey(SUBCLASS_DATA, merged.identity.subclass);
    merged.identity.species = matchKey(SPECIES, merged.identity.species);
    merged.identity.background = matchKey(BACKGROUNDS, merged.identity.background);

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
    CLASS_FEATURES,
    SUBCLASS_DATA,
    SPECIES,
    BACKGROUNDS,
    ORIGIN_FEATS,
    WEAPON_MASTERIES,
    WEAPON_PROPERTIES,
    getWeaponPropertyDescriptions,
    WEAPONS,
    COMBAT_SPELLS,
    UTILITY_SPELLS,
    SHIELD_WEIGHT,
    ARMOR_GROUPS,
    ARMOR_TYPES,
    FULL_CASTER_SLOTS,
    HALF_CASTER_SLOTS,
    THIRD_CASTER_SLOTS,
    PACT_MAGIC_SLOTS,
    ALIGNMENTS,
    PORTRAIT_ASSETS,
    resolveSpeciesPortraitFile,
    resolveArmorPortraitFile,
    calcModifier,
    formatMod,
    calcProficiencyBonus,
    getClassFeaturesForLevel,
    getSubclassFeaturesForLevel,
    getSubclassSpellsForLevel,
    getSpeciesSpellsForLevel,
    getClassScalingInfo,
    getClassSlotsForLevel,
    getAvailableClassSpells,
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
