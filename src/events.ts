import { ShrineEvent } from './types';
import { getRandomRewardCards, instantiateCard, upgradeCard } from './cards';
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
          if (engine.masterDeck.some((c: any) => c.key === 'wrath_of_god')) {
            engine.playerHero.gold += 80;
            return 'You already know its secret. The monolith pays 80 Gold for your blood (-5 Max HP).';
          }
          engine.masterDeck.push(instantiateCard('wrath_of_god'));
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
          if (engine.masterDeck.some((c: any) => c.key === 'fae_phial')) {
            engine.healHero('player', 8);
            return 'You already carry a phial, so you drank instead (+8 HP).';
          }
          engine.masterDeck.push(instantiateCard('fae_phial'));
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
          engine.playerHero.currentHp -= 6;
          const ring = instantiateCard('ring_of_regeneration');
          if (engine.hasArtifact(ring.passiveEffectId)) {
            engine.playerHero.gold += 60;
            return 'The altar has no ring you lack; it pays you 60 Gold instead (-6 HP).';
          }
          engine.activeArtifacts.push(ring);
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
    narration: 'A silver mirror floating in the mist shows an alternate reflection of yourself, holding spells you never learned.',
    choices: [
      {
        label: 'Reach into the Glass',
        description: 'Trade 6 HP for a random Ensorcelled card you do not own.',
        condition: (engine) => engine.playerHero.currentHp > 6,
        effect: (engine) => {
          const [card] = getRandomRewardCards(1, undefined, engine.masterDeck.map((c: any) => c.key));
          if (!card) return 'Your reflection has nothing you lack.';
          engine.playerHero.currentHp -= 6;
          const upgraded = upgradeCard(card);
          engine.masterDeck.push(upgraded);
          sound.playSpell();
          return `The glass cut deep, but you pulled out [${upgraded.name}] (-6 HP).`;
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
  },
  {
    id: 'fallen_champion',
    title: 'The Fallen Champion',
    icon: '',
    narration: 'A knight lies slumped against the stair, still breathing. Their satchel is heavy and their wounds are deep.',
    choices: [
      {
        label: 'Tend their wounds (Lose 4 HP)',
        description: 'Share your strength. They reward you with +6 Max HP.',
        condition: (engine) => engine.playerHero.currentHp > 4,
        effect: (engine) => {
          engine.playerHero.maxHp += 6;
          engine.playerHero.currentHp -= 4;
          sound.playHeal();
          return 'They press a warm sigil into your palm (+6 Max HP).';
        }
      },
      {
        label: 'Take the satchel',
        description: 'Gain 55 Gold. Something in you hardens: lose 3 Max HP.',
        effect: (engine) => {
          engine.playerHero.gold += 55;
          engine.playerHero.maxHp -= 3;
          engine.playerHero.currentHp = Math.min(engine.playerHero.currentHp, engine.playerHero.maxHp);
          sound.playCoin();
          return 'You do not look back (+55 Gold, -3 Max HP).';
        }
      }
    ]
  },
  {
    id: 'storm_well',
    title: 'The Storm Well',
    icon: '',
    narration: 'Lightning coils inside a dry well. It wants somewhere to go.',
    choices: [
      {
        label: 'Drink the storm',
        description: 'Your Ultimate is fully charged, but lose 5 HP.',
        condition: (engine) => engine.playerHero.currentHp > 5,
        effect: (engine) => {
          engine.playerHero.currentHp -= 5;
          engine.spark = 8;
          sound.playUltimate();
          return 'Your veins crackle. The next battle begins with your Ultimate ready.';
        }
      },
      {
        label: 'Bottle the sparks',
        description: 'Gain +8 Shield in your next battle.',
        effect: (engine) => {
          engine.pendingNextBattleShield += 8;
          sound.playArtifact();
          return 'The bottle hums against your side.';
        }
      }
    ]
  }
];

const unseen: ShrineEvent[] = [];

// Cycle through every shrine before repeating one
export function getRandomShrineEvent(): ShrineEvent {
  if (unseen.length === 0) unseen.push(...SHRINE_EVENTS);
  return unseen.splice(Math.floor(Math.random() * unseen.length), 1)[0];
}
