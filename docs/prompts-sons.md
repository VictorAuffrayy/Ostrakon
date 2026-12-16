# Sons d'Ostrakon : descriptions pour les remplacer

Les sons actuels sont synthétisés par `tools/generer-sons.py` (lyre, cloches, tambour). Ils
suffisent pour tester. Pour de meilleurs sons, générez-les (ElevenLabs Sound Effects, Suno,
Stable Audio…) et remplacez les fichiers de `app/assets/sons/` **en gardant les mêmes noms**,
au format MP3.

Style commun : Grèce antique mythique, instruments acoustiques (lyre, aulos, cymbales à doigts,
tambour sur cadre, cloches de bronze), pas de synthétiseur moderne, pas de voix.

## Effets

| Fichier | Durée | Description (en anglais, pour l'outil) |
|---|---|---|
| `tap.mp3` | 0,1 s | Soft wooden click, small clay tile tapped, very short, UI button |
| `pieces.mp3` | 0,6 s | A few ancient bronze coins clinking into a bowl, bright and pleasant, reward |
| `niveau.mp3` | 0,9 s | Quick rising lyre arpeggio, four notes, warm and triumphant, level up |
| `autel.mp3` | 2 s | Low temple rumble, incense whoosh, shimmering bronze bells rising, magic summoning begins |
| `rare3.mp3` | 1 s | Gentle lyre chord, calm, common item revealed |
| `rare4.mp3` | 1,5 s | Sparkling purple magic chime, crystal bells, rare item revealed |
| `rare5.mp3` | 3 s | Thunder crack then a majestic choir-less bell chord with deep drum, legendary reveal, epic |
| `victoire.mp3` | 2,5 s | Short ancient Greek victory fanfare on lyre and frame drum, bright ending |
| `defaite.mp3` | 2 s | Slow descending lyre notes, minor key, muted drum, defeat |
| `ultime.mp3` | 1 s | Powerful magic whoosh and impact, divine strike |
| `coup.mp3` | 0,3 s | Short dull hit, monster defeated, not gory |
| `refus.mp3` | 0,3 s | Two low muted plucks, gentle "not possible" UI sound |

## Musiques (boucles sans coupure)

| Fichier | Durée | Description |
|---|---|---|
| `musique-temple.mp3` | 1 à 2 min | Calm ancient Greek ambient loop, solo lyre in Dorian mode over a soft drone, peaceful temple at dusk, seamless loop, no vocals |
| `musique-combat.mp3` | 1 à 2 min | Energetic ancient Greek battle loop, frame drums, lyre ostinato, aulos melody, 110 BPM, heroic, seamless loop, no vocals |

Volume conseillé : effets normalisés vers −6 dB crête, musiques vers −14 LUFS (le jeu les joue à 30 %).
