import { ShrineEvent } from './types';
import { instantiateCard, upgradeCard } from './cards';
import { sound } from './sound';

export const SHRINE_EVENTS: ShrineEvent[] = [
  {
    id: 'cursed_obelisk',
    title: 'The Cursed Obelisk',
    icon: '🗿',
    narration: 'You stumble upon a towering obsidian monolith humming with forbidden ancient inscriptions. Eerie whispers tempt you with forgotten cataclysmic magic at a dark cost.',
    choices: [
      {
        label: 'Inscribe Forbidden Knowledge',
        description: 'Sacrifice 5 Max HP to gain a Mythic "Wrath of the Spire" card.',
        effect: (engine) => {
          engine.playerHero.maxHp = Math.max(5, engine.playerHero.maxHp - 5);
          engine.playerHero.currentHp = Math.min(engine.playerHero.currentHp, engine.playerHero.maxHp);
          const mythic = instantiateCard('wrath_of_god');
          engine.masterDeck.push(mythic);
          sound.playSpell();
          return 'You bled upon the monolith. Your grimoire absorbed the Wrath of the Spire, but your vitality has permanently waned (-5 Max HP).';
        }
      },
      {
        label: 'Shatter the Runes',
        description: 'Smash the monolith to salvage 45 Gold Coins.',
        effect: (engine) => {
          engine.playerHero.gold += 45;
          sound.playCoin();
          return 'Your strike shattered the arcane seal! 45 gleaming Gold Coins spilled across the stones.';
        }
      },
      {
        label: 'Pass Reverently',
        description: 'Heal 6 HP from ambient meditation and move on.',
        effect: (engine) => {
          engine.healHero('player', 6);
          sound.playArtifact();
          return 'You bowed your head in silent contemplation, soothing your wounds (+6 HP).';
        }
      }
    ]
  },
  {
    id: 'goblin_casino',
    title: 'Grimzod the Vagrant Gambler',
    icon: '🎲',
    narration: 'A grinning goblin draped in silk scraps rattles a pair of bone dice over a velvet cloth. "Roll the bones, traveler! Double your purse or leave empty-handed!"',
    choices: [
      {
        label: 'Roll the Bone Dice (25 Gold)',
        description: '55% chance to win 65 Gold Coins; 45% chance to lose the 25 Gold wager.',
        condition: (engine) => engine.playerHero.gold >= 25,
        effect: (engine) => {
          if (engine.playerHero.gold < 25) return 'Not enough Gold to wager!';
          engine.playerHero.gold -= 25;
          const won = Math.random() < 0.55;
          if (won) {
            engine.playerHero.gold += 65;
            sound.playCoin();
            return 'The bones landed on lucky skulls! Grimzod grumbled and handed over 65 Gold Coins!';
          } else {
            sound.playAttack();
            return 'Snake eyes! Grimzod cackled and scooped your 25 Gold into his pouch.';
          }
        }
      },
      {
        label: 'Trade a Card for a Mystery Pouch',
        description: 'Remove a random card from your deck and receive 20 Gold.',
        condition: (engine) => engine.masterDeck.length > 5,
        effect: (engine) => {
          if (engine.masterDeck.length <= 5) return 'Your deck is too lean to trade!';
          const idx = Math.floor(Math.random() * engine.masterDeck.length);
          const removed = engine.masterDeck.splice(idx, 1)[0];
          engine.playerHero.gold += 20;
          sound.playCoin();
          return `You bartered [${removed.name}] to Grimzod for 20 Gold! (Deck thinned).`;
        }
      },
      {
        label: 'Decline and Walk Away',
        description: 'Avoid the gamble safely.',
        effect: () => 'You politely declined the gamble and continued your ascent.'
      }
    ]
  },
  {
    id: 'fae_spring',
    title: 'The Glimmering Fae Spring',
    icon: '🧚‍♀️',
    narration: 'Beneath weeping luminous willow branches lies a pool of ethereal azure water. Tiny fae spirits circle the surface, offering mystical blessings.',
    choices: [
      {
        label: 'Bathe in the Celestial Waters',
        description: 'Restore 16 HP immediately.',
        effect: (engine) => {
          engine.healHero('player', 16);
          sound.playArtifact();
          return 'The soothing spring waters washed away your weariness (+16 HP).';
        }
      },
      {
        label: 'Toss 35 Gold Coins to the Fae',
        description: 'Permanently increase your permanent Max Mana capacity by +1!',
        condition: (engine) => engine.playerHero.gold >= 35,
        effect: (engine) => {
          if (engine.playerHero.gold < 35) return 'Not enough Gold!';
          engine.playerHero.gold -= 35;
          engine.playerHero.bonusMaxMana += 1;
          sound.playSpell();
          return 'The fae danced joyfully around your coins, expanding your permanent leyline capacity by +1 Max Mana!';
        }
      },
      {
        label: 'Collect a Phial of Spring Water',
        description: 'Add an "Elixir of Vitality" (0-mana, heal 6 HP) to your grimoire.',
        effect: (engine) => {
          const elixir = instantiateCard('mana_crystal');
          elixir.name = 'Fae Phial';
          elixir.description = 'Channel the Fae: Gain +1 Mana and heal 5 HP.';
          elixir.onPlay = (_t, ctx) => {
            sound.playArtifact();
            ctx.addManaToHero('player', 1);
            ctx.healHero('player', 5);
            ctx.log('Drank Fae Phial: +1 Mana and restored 5 HP!');
          };
          engine.masterDeck.push(elixir);
          sound.playArtifact();
          return 'You scooped the luminous nectar into a crystal phial and stored it in your grimoire.';
        }
      }
    ]
  },
  {
    id: 'ancient_forge',
    title: 'Vulcanus Anvil of the Titans',
    icon: '🔨',
    narration: 'A blazing forge unattended by mortals burns with eternal cyan fire. Runes of craftsmanship pulse across the giant anvil.',
    choices: [
      {
        label: 'Forge an Ensorcelled Card',
        description: 'Randomly upgrade one card in your deck to its "+" version.',
        effect: (engine) => {
          const upgradeable = engine.masterDeck.filter((c: any) => !c.isUpgraded);
          if (upgradeable.length === 0) return 'All cards in your deck are already Ensorcelled!';
          const target = upgradeable[Math.floor(Math.random() * upgradeable.length)];
          const idx = engine.masterDeck.indexOf(target);
          engine.masterDeck[idx] = upgradeCard(target);
          sound.playSpell();
          return `The sacred hammer struck true! [${target.name}] has been forged into [${engine.masterDeck[idx].name}]!`;
        }
      },
      {
        label: 'Scavenge Titan Armor Scrap',
        description: 'Gain +12 Shield barrier for your next battle and 25 Gold.',
        effect: (engine) => {
          engine.pendingNextBattleShield = (engine.pendingNextBattleShield || 0) + 12;
          engine.playerHero.gold += 25;
          sound.playCoin();
          return 'You scavenged reinforced titan plates (+12 Shield next combat) and 25 Gold Coins from the forge!';
        }
      }
    ]
  },
  {
    id: 'blood_altar',
    title: 'The Blood-Stained Altar',
    icon: '🩸',
    narration: 'A sacrificial altar carved from petrified dragon bone sits in crimson twilight. An aura of dark power promises great relics in exchange for living blood.',
    choices: [
      {
        label: 'Spill Vital Blood (Suffer 6 Damage)',
        description: 'Sacrifice 6 HP to acquire the "Ring of Regeneration" relic.',
        condition: (engine) => engine.playerHero.currentHp > 6,
        effect: (engine) => {
          engine.damageHero('player', 6);
          const ring = instantiateCard('ring_of_regeneration');
          engine.activeArtifacts.push(ring);
          engine.masterDeck.push(ring);
          sound.playArtifact();
          return 'Crimson drops seeped into the altar. An Emerald Ring of Regeneration materialized before you (-6 HP, Gained Relic)!';
        }
      },
      {
        label: 'Desecrate the Altar for Gold',
        description: 'Pry out blood rubies to gain 50 Gold Coins.',
        effect: (engine) => {
          engine.playerHero.gold += 50;
          sound.playCoin();
          return 'You pried out 50 Gold worth of blood gems from the ancient altar.';
        }
      },
      {
        label: 'Purify with Light',
        description: 'Channel holy magic to heal 8 HP.',
        effect: (engine) => {
          engine.healHero('player', 8);
          sound.playSpell();
          return 'Holy light cleansed the profane stone, revitalizing your spirits (+8 HP).';
        }
      }
    ]
  },
  {
    id: 'mirror_of_duality',
    title: 'The Mirror of Arcane Duality',
    icon: '🪞',
    narration: 'A silver mirror floating in the mist shows an alternate reflection of yourself, holding a duplicated spellbook.',
    choices: [
      {
        label: 'Reach into the Glass (Duplicate a Card)',
        description: 'Create an exact duplicate of a random card in your deck.',
        effect: (engine) => {
          if (engine.masterDeck.length === 0) return 'Your deck is empty!';
          const picked = engine.masterDeck[Math.floor(Math.random() * engine.masterDeck.length)];
          const copy = { ...picked, id: `${picked.id}_dup_${Date.now()}` };
          engine.masterDeck.push(copy);
          sound.playSpell();
          return `Your hands breached the glass! You pulled out an exact copy of [${copy.name}]!`;
        }
      },
      {
        label: 'Shatter the Illusion',
        description: 'Gain 30 Gold from the silver mirror glass.',
        effect: (engine) => {
          engine.playerHero.gold += 30;
          sound.playCoin();
          return 'You smashed the mirror and pocketed 30 Gold of silver shards.';
        }
      }
    ]
  }
];

export function getRandomShrineEvent(): ShrineEvent {
  const idx = Math.floor(Math.random() * SHRINE_EVENTS.length);
  return SHRINE_EVENTS[idx];
}
