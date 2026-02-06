import { Metadata } from 'next';
import Script from 'next/script';

// ALL character card images for the entire character forge flow
const allCharacterImages = [
  // === RACE CARDS ===
  // Dragonborn
  '/images/cards/characters/dragonborn/race/dragonborn-race-card.png',
  // Dwarf
  '/images/cards/characters/dwarf/race/dwarf-race-card-layer1.png',
  '/images/cards/characters/dwarf/race/dwarf-race-card-layer2.png',
  '/images/cards/characters/dwarf/race/dwarf-race-card-layer3.png',
  // Elf
  '/images/cards/characters/elf/race/elf-race-card.png',
  '/images/cards/characters/elf/race/half-elf-race-card.png',
  // Gnome
  '/images/cards/characters/gnome/race/gnome-race-card-layer1.png',
  '/images/cards/characters/gnome/race/gnome-race-card-layer2.png',
  '/images/cards/characters/gnome/race/gnome-race-card-layer3.png',
  // Goliath
  '/images/cards/characters/goliath/race/goliath-race-card-layer1.png',
  '/images/cards/characters/goliath/race/goliath-race-card-layer2.png',
  '/images/cards/characters/goliath/race/goliath-race-card-layer3.png',
  // Halfling
  '/images/cards/characters/halfling/race/halfling-race-card-layer1.png',
  '/images/cards/characters/halfling/race/halfling-race-card-layer2.png',
  '/images/cards/characters/halfling/race/halfling-race-card-layer3.png',
  // Human
  '/images/cards/characters/human/race/human-race-card.png',
  // Orc
  '/images/cards/characters/orc/race/orc-race-card.png',
  '/images/cards/characters/orc/race/half-orc-race-card.png',
  // Tiefling
  '/images/cards/characters/tiefling/race/tiefling-race-card-layer1.png',
  '/images/cards/characters/tiefling/race/tiefling-race-card-layer2.png',
  '/images/cards/characters/tiefling/race/tiefling-race-card-layer3.png',
  
  // === SUBRACE/BLOODLINE CARDS (Tiefling) ===
  '/images/cards/characters/tiefling/race/subrace/abyssal-tiefling-subrace-card.png',
  '/images/cards/characters/tiefling/race/subrace/chthonic-tiefling-subrace-card.png',
  '/images/cards/characters/tiefling/race/subrace/custom-tiefling-subrace-card.png',
  '/images/cards/characters/tiefling/race/subrace/infernal-tiefling-subrace-card-layer1.png',
  '/images/cards/characters/tiefling/race/subrace/infernal-tiefling-subrace-card-layer2.png',
  '/images/cards/characters/tiefling/race/subrace/infernal-tiefling-subrace-card-layer3.png',
  
  // === GENDER CARDS (Tiefling Infernal) ===
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female-infernal-tiefling-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/male-infernal-tiefling-card.png',
  
  // === CLASS CARDS (Tiefling Infernal Female) ===
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/barbarian-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/bard-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/cleric-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/druid-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/fighter-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/monk-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/paladin-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/ranger-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/rogue-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/sorcerer-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/warlock-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/wizard-card.png',
  '/images/cards/characters/tiefling/race/subrace/sex/infernal-tiefling/female/subclasses/sorcerer-black-draconic-card.png',
];

// === ABILITY CARDS (Passives, Cantrips, Spells) ===
const abilityCards = [
  // Passives
  '/images/cards/abilities/passives/darkvision-card-layer1.png',
  '/images/cards/abilities/passives/darkvision-card-layer2.png',
  '/images/cards/abilities/passives/darkvision-card-layer3.png',
  '/images/cards/abilities/passives/hellish-resistance-card.png',
  
  // Cantrips
  '/images/cards/abilities/cantrips/acid-splash-card.png',
  '/images/cards/abilities/cantrips/chill-touch-card.png',
  '/images/cards/abilities/cantrips/dancing-lights-card.png',
  '/images/cards/abilities/cantrips/eldritch-blast-card.png',
  '/images/cards/abilities/cantrips/fire-bolt-card.png',
  '/images/cards/abilities/cantrips/friends-card.png',
  '/images/cards/abilities/cantrips/guidance-card.png',
  '/images/cards/abilities/cantrips/light-card.png',
  '/images/cards/abilities/cantrips/mage-hand-card.png',
  '/images/cards/abilities/cantrips/mending-card.png',
  '/images/cards/abilities/cantrips/minor-illusion-card.png',
  '/images/cards/abilities/cantrips/poison-spray-card.png',
  '/images/cards/abilities/cantrips/prestidigitation-card.png',
  '/images/cards/abilities/cantrips/produce-flame-card.png',
  '/images/cards/abilities/cantrips/ray-of-frost-card.png',
  '/images/cards/abilities/cantrips/sacred-flame-card.png',
  '/images/cards/abilities/cantrips/shocking-grasp-card.png',
  '/images/cards/abilities/cantrips/spare-the-dying-card.png',
  '/images/cards/abilities/cantrips/thaumaturgy-card.png',
  '/images/cards/abilities/cantrips/true-strike-card.png',
  
  // Spells
  '/images/cards/abilities/spells/darkness-card.png',
  '/images/cards/abilities/spells/disguise-self-card.png',
  '/images/cards/abilities/spells/false-life-card.png',
  '/images/cards/abilities/spells/hellish-rebuke-card.png',
  '/images/cards/abilities/spells/hold-person-card.png',
  '/images/cards/abilities/spells/ray-of-enfeeblement-card.png',
  '/images/cards/abilities/spells/ray-of-sickness-card.png',
];

// === BACKGROUND CARDS ===
const backgroundCards = [
  '/images/cards/backgrounds/acolyte-card.png',
  '/images/cards/backgrounds/charlatan-card.png',
  '/images/cards/backgrounds/criminal-card.png',
  '/images/cards/backgrounds/entertainer-card.png',
  '/images/cards/backgrounds/folk-hero-card.png',
  '/images/cards/backgrounds/guild-artisan-card.png',
  '/images/cards/backgrounds/hermit-card.png',
  '/images/cards/backgrounds/noble-card.png',
  '/images/cards/backgrounds/outlander-card.png',
  '/images/cards/backgrounds/sage-card.png',
  '/images/cards/backgrounds/sailor-card.png',
  '/images/cards/backgrounds/soldier-card.png',
  '/images/cards/backgrounds/urchin-card.png',
];

// === LANGUAGE CARDS ===
const languageCards = [
  '/images/cards/languages/abyssal-card.png',
  '/images/cards/languages/celestial-card.png',
  '/images/cards/languages/common-card.png',
  '/images/cards/languages/draconic-card.png',
  '/images/cards/languages/dwarvish-card.png',
  '/images/cards/languages/elvish-card.png',
  '/images/cards/languages/giant-card.png',
  '/images/cards/languages/gnomish-card.png',
  '/images/cards/languages/goblin-card.png',
  '/images/cards/languages/halfling-card.png',
  '/images/cards/languages/orc-card.png',
  '/images/cards/languages/sign-card.png',
];

// Background images
const backgroundImages = [
  '/images/backgrounds/dragonborn-race-bg.png',
  '/images/backgrounds/dwarf-race-bg.png',
  '/images/backgrounds/elf-race-bg.png',
  '/images/backgrounds/gnome-race-bg.png',
  '/images/backgrounds/goliath-race-bg.png',
  '/images/backgrounds/halfling-race-bg.png',
  '/images/backgrounds/human-race-bg.png',
  '/images/backgrounds/orc-race-bg.png',
  '/images/backgrounds/tiefling-race-bg.png',
  '/images/backgrounds/class-bg.png',
];

// Passive icons
const iconImages = [
  '/images/icons/passives/darkvision.png',
  '/images/icons/passives/dwarven-resilience.png',
  '/images/icons/passives/hellish-resistance.png',
  '/images/icons/passives/stonecunning.png',
];

// Combine all images - only preload race/character images initially
// Other images will load on-demand when their sections are visited
const allImages = [
  ...allCharacterImages,
  ...backgroundImages,
  ...iconImages,
  // NOTE: abilityCards, backgroundCards, languageCards are NOT preloaded
  // They will load when user reaches those sections
];

// Generate the preload script that runs immediately
const preloadScript = `
(function() {
  // Create a global cache that ImageWithFade can access
  window.__preloadedImages = window.__preloadedImages || new Set();
  window.__failedImages = window.__failedImages || new Set();
  
  var images = ${JSON.stringify(allImages)};
  var criticalCount = 35; // First 35 images load immediately (race cards only)
  
  function loadImage(src) {
    var img = new Image();
    img.onload = function() {
      window.__preloadedImages.add(src);
    };
    img.onerror = function() {
      window.__failedImages.add(src);
    };
    img.src = src;
    // If already cached, mark immediately
    if (img.complete && img.naturalHeight > 0) {
      window.__preloadedImages.add(src);
    }
  }
  
  images.forEach(function(src, index) {
    if (index < criticalCount) {
      // Load critical images immediately
      loadImage(src);
    } else {
      // Load rest during idle time
      if ('requestIdleCallback' in window) {
        requestIdleCallback(function() { loadImage(src); });
      } else {
        setTimeout(function() { loadImage(src); }, 100 + ((index - criticalCount) * 30));
      }
    }
  });
})();
`;

export const metadata: Metadata = {
  title: 'Character Forge - Tables & Tops',
  description: 'Create your D&D character',
};

export default function CharacterForgeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Preload script runs immediately before React hydrates */}
      <Script
        id="preload-images"
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{ __html: preloadScript }}
      />
      {children}
    </>
  );
}
