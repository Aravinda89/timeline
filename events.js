/* Timeline data. To add an event, copy a line and change it; order does not matter.

   Give each event ONE kind of date:
     ago: 66.04e6          years ago (prehistory)
     bce: 563              year BCE
     ce:  1453             year CE
     on:  '1969-07-20'     exact day (Gregorian calendar), gives gaps in years, months and days
   Optional:
     err:  how far off the date could be, in years (gaps are rounded to match)
     trad: true            a traditional date, not one that evidence confirms
   cat is one of the CATS keys below. id must be unique. */

const CATS = {
  earth: 'Earth and climate',
  life: 'Life and extinctions',
  human: 'Human origins',
  faith: 'Religion and culture',
  power: 'Empires, wars and disasters',
  know: 'Discovery and invention'
};

/* c = band colour, i = text colour on it. The first five follow the colours of the
   international geological time chart. */
const BANDS = [
  { name: 'Early Earth', sub: 'The Hadean and Archean: a molten world cools, and life begins', start: { ago: 4.6e9 }, c: '#b3124f', i: '#ffffff' },
  { name: 'Proterozoic', sub: 'Oxygen, complex cells and global ice', start: { ago: 2.5e9 }, c: '#f7647d', i: '#26060d' },
  { name: 'Paleozoic', sub: 'Animals fill the seas and walk ashore', start: { ago: 538.8e6 }, c: '#9cc48f', i: '#0d1f09' },
  { name: 'Mesozoic', sub: 'The age of dinosaurs', start: { ago: 251.902e6 }, c: '#62c3c9', i: '#04211f' },
  { name: 'Cenozoic', sub: 'Mammals take over, and apes stand up', start: { ago: 66.0e6 }, c: '#f3ea45', i: '#211f02' },
  { name: 'Human prehistory', sub: 'Our species, before writing', start: { ago: 400e3 }, c: '#fbd08a', i: '#271803' },
  { name: 'Ancient world', sub: 'Cities, scripture and Rome', start: { bce: 3300 }, c: '#ee8f4e', i: '#260f02' },
  { name: 'Middle Ages', sub: 'New faiths, new empires, plague', start: { ce: 477 }, c: '#a3aeea', i: '#0b1030' },
  { name: 'Modern age', sub: 'Oceans crossed, then space', start: { ce: 1492 }, c: '#2b2e36', i: '#ffffff' }
];

const EVENTS = [
  // Hadean and Archean
  { id: 'earth', name: 'Earth forms', ago: 4.54e9, err: 5e7, cat: 'earth', note: 'Dust and rock left over from the birth of the Sun clump together into a planet.' },
  { id: 'moon', name: 'The Moon forms', ago: 4.5e9, err: 5e7, cat: 'earth', note: 'A Mars-sized body most likely strikes the young Earth, and the debris gathers into the Moon.' },
  { id: 'zircon', name: 'Oldest surviving crystals', ago: 4.4e9, err: 3e7, cat: 'earth', note: 'Zircon grains from Jack Hills in Australia are the oldest known pieces of Earth.' },
  { id: 'firstlife', name: 'First clear signs of life', ago: 3.48e9, err: 1e7, cat: 'life', note: 'Microbes build layered mounds in what is now Western Australia. Claims of older life, 3.7 billion years or more, are disputed.' },

  // Proterozoic
  { id: 'oxygen', name: 'Oxygen fills the air', ago: 2.4e9, err: 1e8, cat: 'earth', note: 'Oxygen released by microbes builds up in the atmosphere for the first time.' },
  { id: 'eukaryote', name: 'Complex cells appear', ago: 1.65e9, err: 1e8, cat: 'life', note: 'The oldest widely accepted fossils of cells with a nucleus, the kind that make up every plant and animal.' },
  { id: 'snowball', name: 'Snowball Earth', ago: 717e6, err: 1e6, cat: 'earth', note: 'Ice spreads from the poles towards the equator and holds for more than 50 million years.' },
  { id: 'ediacaran', name: 'First large organisms', ago: 575e6, err: 5e6, cat: 'life', note: 'Soft, frond-shaped creatures up to a metre or more long live on the deep sea floor.' },

  // Paleozoic
  { id: 'cambrian', name: 'Cambrian explosion', ago: 538.8e6, err: 6e5, cat: 'life', note: 'Most major animal groups appear in the fossil record within a few tens of millions of years.' },
  { id: 'landplants', name: 'Plants move onto land', ago: 470e6, err: 1e7, cat: 'life', note: 'Small moss-like plants spread over bare rock, leaving fossil spores behind.' },
  { id: 'ordovician', name: 'First great mass extinction', ago: 445e6, err: 1e6, cat: 'life', note: 'A sudden ice age at the end of the Ordovician wipes out an estimated 70 to 85% of sea species.' },
  { id: 'tiktaalik', name: 'Fish begin to leave the water', ago: 375e6, err: 3e6, cat: 'life', note: 'Tiktaalik has gills and scales, but also a neck and fins with wrist-like bones.' },
  { id: 'devonian', name: 'Late Devonian extinction', ago: 372e6, err: 1e6, cat: 'life', note: 'Oceans lose oxygen in repeated pulses, and most reef life collapses.' },
  { id: 'pangaea', name: 'Pangaea comes together', ago: 335e6, err: 1e7, cat: 'earth', note: 'The continents join into a single landmass.' },
  { id: 'permian', name: 'The Great Dying', ago: 251.94e6, err: 4e4, cat: 'life', note: 'Huge eruptions in Siberia overheat the planet. More than 80% of sea species vanish, the worst extinction known.' },

  // Mesozoic
  { id: 'dinosaurs', name: 'First dinosaurs', ago: 233e6, err: 3e6, cat: 'life', note: 'The oldest well-dated dinosaurs, found in Argentina and Brazil, are mostly small and walk on two legs.' },
  { id: 'triassic', name: 'End-Triassic extinction', ago: 201.4e6, err: 2e5, cat: 'life', note: 'Eruptions as Pangaea splits clear away rivals, and dinosaurs come to dominate the land.' },
  { id: 'birds', name: 'Archaeopteryx, an early bird', ago: 150e6, err: 2e6, cat: 'life', note: 'A feathered animal with teeth and a long bony tail links dinosaurs to birds.' },
  { id: 'flowers', name: 'First flowering plants', ago: 135e6, err: 5e6, cat: 'life', note: 'The oldest widely accepted flower pollen dates from this time. Flowering plants go on to reshape life on land.' },
  { id: 'trex', name: 'Tyrannosaurus rex appears', ago: 68e6, err: 1e6, cat: 'life', note: 'It lives closer in time to us than to the first dinosaurs.' },
  { id: 'dinoend', name: 'Dinosaurs die out', ago: 66.04e6, err: 1e4, cat: 'life', note: 'An asteroid about 10 km wide hits Chicxulub, Mexico. Around three quarters of species vanish; birds are the dinosaurs that survive.' },

  // Cenozoic
  { id: 'petm', name: 'Sudden global warming', ago: 56e6, err: 1e5, cat: 'earth', note: 'A burst of carbon warms the planet by 5 to 8 °C. The heat lasts about 200,000 years.' },
  { id: 'himalaya', name: 'India collides with Asia', ago: 55e6, err: 5e6, cat: 'earth', note: 'The collision starts to raise the Himalayas, which are still rising. Most estimates of when it began fall between 60 and 50 million years ago.' },
  { id: 'split', name: 'Human and chimp lines split', ago: 6.5e6, err: 1.5e6, cat: 'human', note: 'The last common ancestor of humans and chimpanzees most likely lives in Africa. Recent genetic estimates run from 5.5 to 8 million years ago.' },
  { id: 'tools', name: 'Oldest known stone tools', ago: 3.3e6, err: 1e5, cat: 'human', note: 'Flaked stones at Lomekwi, Kenya, are older than any known member of our own genus.' },
  { id: 'lucy', name: 'Lucy walks upright', ago: 3.18e6, err: 1e4, cat: 'human', note: 'Her skeleton, found in Ethiopia in 1974, shows upright walking came long before big brains.' },
  { id: 'iceage', name: 'The Ice Age begins', ago: 2.58e6, err: 1e4, cat: 'earth', note: 'Ice sheets start to advance and retreat across the northern continents.' },
  { id: 'fire', name: 'Early use of fire', ago: 1.7e6, err: 3e5, cat: 'human', note: 'Burnt bones deep inside Wonderwerk Cave, South Africa, are between 1.07 and 1.79 million years old. Early humans may have carried fire in from natural blazes.' },

  // Human prehistory
  { id: 'sapiens', name: 'Homo sapiens appears', ago: 300e3, err: 3e4, cat: 'human', note: 'The oldest fossils usually assigned to our species come from Jebel Irhoud, Morocco.' },
  { id: 'toba', name: 'Toba supereruption', ago: 74e3, err: 1e3, cat: 'earth', note: 'A volcano on Sumatra produces the largest known explosive eruption of the last 2.5 million years.' },
  { id: 'africa', name: 'Humans spread out of Africa', ago: 60e3, err: 1e4, cat: 'human', note: 'The main migration that populates the rest of the world. Smaller groups had left earlier.' },
  { id: 'neanderthal', name: 'Neanderthals disappear', ago: 40e3, err: 1e3, cat: 'human', note: 'They leave some of their DNA in most people alive today.' },
  { id: 'chauvet', name: 'Chauvet cave is painted', ago: 35e3, err: 2e3, cat: 'human', note: 'Lions, rhinos and horses cover the walls of a cave in southern France. Older cave art is known, including a hand outline in Indonesia at least 67,800 years old.' },
  { id: 'glacialmax', name: 'Ice sheets at their peak', ago: 23e3, err: 3e3, cat: 'earth', note: 'So much water is locked in ice that the sea stands about 125 metres lower than today.' },
  { id: 'holocene', name: 'The last ice age ends', ago: 11700, err: 100, cat: 'earth', note: 'The climate warms and settles into the mild period in which every civilisation has lived.' },
  { id: 'gobekli', name: 'Göbekli Tepe is built', bce: 9500, err: 200, cat: 'faith', note: 'Hunter-gatherers in Turkey raise carved stone pillars, among the oldest monuments known.' },
  { id: 'farming', name: 'Farming begins', bce: 9000, err: 500, cat: 'know', note: 'People in the Fertile Crescent start to grow wheat and barley and settle in villages.' },
  { id: 'wheel', name: 'The wheel', bce: 3500, err: 200, cat: 'know', note: 'Wheeled vehicles appear in Mesopotamia and eastern Europe at about the same time.' },

  // Ancient world
  { id: 'writing', name: 'Writing begins', bce: 3300, err: 100, cat: 'know', note: 'Clerks in Uruk, Sumer, press signs into clay to track goods. Recorded history starts here.' },
  { id: 'egypt', name: 'Egypt is united', bce: 3100, err: 100, cat: 'power', note: 'One king rules the whole Nile valley, starting about 3,000 years of pharaohs.' },
  { id: 'indus', name: 'Indus Valley cities flourish', bce: 2600, err: 50, cat: 'power', note: 'Harappa and Mohenjo-daro have street grids, standard bricks and covered drains.' },
  { id: 'pyramid', name: 'Great Pyramid of Giza', bce: 2570, err: 40, cat: 'power', note: 'Built for the pharaoh Khufu while mammoths are still alive in the Arctic.' },
  { id: 'mammoth', name: 'The last mammoths die', ago: 4000, err: 200, cat: 'life', note: 'The final herd lives on Wrangel Island, off Siberia. Mainland mammoths had gone thousands of years earlier.' },
  { id: 'hammurabi', name: 'Code of Hammurabi', bce: 1754, err: 10, cat: 'power', note: 'The king of Babylon has nearly 300 laws carved in stone.' },
  { id: 'thera', name: 'Thera erupts', bce: 1600, err: 50, cat: 'earth', note: 'One of the largest eruptions of the last few thousand years tears apart the island of Santorini.' },
  { id: 'rigveda', name: 'The Rigveda takes shape', bce: 1250, err: 250, cat: 'faith', note: 'Hymns later sacred to Hinduism are composed and memorised, between about 1500 and 1000 BCE.' },
  { id: 'bronze', name: 'Bronze Age collapse', bce: 1200, err: 25, cat: 'power', note: 'Within a few decades, palaces and kingdoms fall around the eastern Mediterranean.' },
  { id: 'olympics', name: 'First Olympic Games', bce: 776, trad: true, cat: 'faith', note: 'The first recorded winner is Koroibos, a cook who wins a foot race.' },
  { id: 'rome', name: 'Rome is founded', bce: 753, trad: true, cat: 'power', note: 'Legend credits Romulus. Archaeology shows people were living on the site earlier.' },
  { id: 'buddha', name: 'Birth of the Buddha', bce: 563, err: 80, cat: 'faith', note: 'Siddhartha Gautama is born at Lumbini, in today\'s Nepal. Some scholars place his birth up to a century later.' },
  { id: 'confucius', name: 'Birth of Confucius', bce: 551, trad: true, cat: 'faith', note: 'His teaching on duty and good government shapes East Asia for more than 2,000 years.' },
  { id: 'republic', name: 'Roman Republic begins', bce: 509, trad: true, cat: 'power', note: 'Romans drive out their last king and elect two consuls each year.' },
  { id: 'alexander', name: 'Alexander the Great dies', bce: 323, cat: 'power', note: 'He dies in Babylon at 32, with an empire that reaches from Greece to the Indus.' },
  { id: 'ashoka', name: 'Ashoka turns to Buddhism', bce: 261, err: 2, cat: 'faith', note: 'Horrified by his own war in Kalinga, the Indian emperor promotes non-violence across his lands.' },
  { id: 'qin', name: 'China is unified', bce: 221, cat: 'power', note: 'The king of Qin defeats his last rival and becomes the First Emperor.' },
  { id: 'caesar', name: 'Julius Caesar is murdered', bce: 44, cat: 'power', note: 'Senators stab him to save the Republic, and set off the wars that end it.' },
  { id: 'empire', name: 'Roman Empire begins', bce: 27, cat: 'power', note: 'Octavian takes the title Augustus and becomes the first emperor.' },
  { id: 'christ', name: 'Birth of Jesus Christ', bce: 5, err: 1, cat: 'faith', note: 'Most historians say 6 to 4 BCE, because King Herod is usually thought to have died in 4 BCE.' },
  { id: 'crucifixion', name: 'Jesus is crucified', ce: 30, err: 3, cat: 'faith', note: 'Executed in Jerusalem under Pontius Pilate, most likely in 30 or 33 CE.' },
  { id: 'pompeii', name: 'Vesuvius buries Pompeii', ce: 79, cat: 'earth', note: 'Ash and hot gas preserve a Roman town as it was on the day it died.' },
  { id: 'christianrome', name: 'Rome becomes Christian', ce: 380, cat: 'faith', note: 'The Edict of Thessalonica makes Christianity the state religion of the empire.' },
  { id: 'romefall', name: 'Western Rome falls', ce: 476, cat: 'power', note: 'The last western emperor, Romulus Augustulus, is deposed. The eastern half lasts almost 1,000 years more.' },

  // Middle Ages
  { id: 'muhammad', name: 'Birth of Muhammad', ce: 570, err: 1, cat: 'faith', note: 'The Prophet of Islam is born in Mecca, by tradition in about 570.' },
  { id: 'hijra', name: 'The Hijra', ce: 622, cat: 'faith', note: 'Muhammad moves from Mecca to Medina. The Islamic calendar counts from this year.' },
  { id: 'sutra', name: 'Oldest dated printed book', ce: 868, cat: 'know', note: 'A Chinese copy of the Buddhist Diamond Sutra, printed from carved wooden blocks.' },
  { id: 'genghis', name: 'Mongol Empire begins', ce: 1206, cat: 'power', note: 'Genghis Khan unites the steppe tribes. His heirs rule the largest land empire in history.' },
  { id: 'plague', name: 'Black Death reaches Europe', ce: 1347, cat: 'life', note: 'Plague kills an estimated 30 to 60% of Europe\'s people within a few years.' },
  { id: 'constantinople', name: 'Constantinople falls', ce: 1453, cat: 'power', note: 'Ottoman cannon break the walls and end the eastern Roman Empire.' },
  { id: 'gutenberg', name: 'Gutenberg prints the Bible', ce: 1455, err: 1, cat: 'know', note: 'Movable metal type makes books cheap enough to spread ideas across Europe.' },

  // Modern age
  { id: 'columbus', name: 'Columbus reaches the Americas', ce: 1492, cat: 'know', note: 'Lasting contact begins. Disease and conquest go on to kill most of the native population.' },
  { id: 'copernicus', name: 'Copernicus moves the Sun', ce: 1543, cat: 'know', note: 'His book puts the Sun, not Earth, at the centre of the planets.' },
  { id: 'newton', name: 'Newton explains gravity', ce: 1687, cat: 'know', note: 'The Principia describes falling apples and orbiting moons with the same laws.' },
  { id: 'steam', name: 'Watt patents his steam engine', on: '1769-01-05', cat: 'know', note: 'A far more efficient engine helps drive the Industrial Revolution.' },
  { id: 'usa', name: 'American independence', on: '1776-07-04', cat: 'power', note: 'Thirteen colonies declare themselves free of Britain.' },
  { id: 'bastille', name: 'French Revolution', on: '1789-07-14', cat: 'power', note: 'A Paris crowd storms the Bastille prison.' },
  { id: 'tambora', name: 'Tambora erupts', on: '1815-04-10', cat: 'earth', note: 'The deadliest eruption on record. Its haze makes 1816 the year without a summer.' },
  { id: 'darwin', name: 'Darwin publishes on evolution', on: '1859-11-24', cat: 'know', note: 'On the Origin of Species explains how life changes through natural selection.' },
  { id: 'flight', name: 'First powered flight', on: '1903-12-17', cat: 'know', note: 'The Wright brothers\' first hop at Kitty Hawk lasts 12 seconds.' },
  { id: 'ww1', name: 'First World War begins', on: '1914-07-28', cat: 'power', note: 'Austria-Hungary declares war on Serbia, and Europe\'s alliances follow.' },
  { id: 'flu', name: 'Influenza pandemic', ce: 1918, cat: 'life', note: 'It spreads worldwide by 1920. Estimates of the dead run from 17 to 50 million, and possibly more.' },
  { id: 'penicillin', name: 'Penicillin is discovered', ce: 1928, cat: 'know', note: 'Alexander Fleming notices mould killing bacteria in a dish.' },
  { id: 'ww2', name: 'Second World War begins', on: '1939-09-01', cat: 'power', note: 'Germany invades Poland. The deadliest war in history follows.' },
  { id: 'hiroshima', name: 'Atomic bomb on Hiroshima', on: '1945-08-06', cat: 'power', note: 'The first use of a nuclear weapon in war. Nagasaki is bombed three days later.' },
  { id: 'india', name: 'India becomes independent', on: '1947-08-15', cat: 'power', note: 'British rule ends with partition into India and Pakistan, and millions are displaced.' },
  { id: 'dna', name: 'Structure of DNA published', on: '1953-04-25', cat: 'know', note: 'Watson and Crick describe the double helix, relying on X-ray work by Rosalind Franklin and others.' },
  { id: 'gagarin', name: 'First human in space', on: '1961-04-12', cat: 'know', note: 'Yuri Gagarin circles Earth once in 108 minutes.' },
  { id: 'moonlanding', name: 'First Moon landing', on: '1969-07-20', cat: 'know', note: 'Neil Armstrong and Buzz Aldrin land in the Sea of Tranquility.' },
  { id: 'smallpox', name: 'Smallpox is declared gone', on: '1980-05-08', cat: 'life', note: 'The first human disease ever wiped out, thanks to vaccination.' },
  { id: 'chernobyl', name: 'Chernobyl disaster', on: '1986-04-26', cat: 'power', note: 'A reactor explodes in Soviet Ukraine and spreads fallout across Europe.' },
  { id: 'berlin', name: 'Berlin Wall falls', on: '1989-11-09', cat: 'power', note: 'The border opens, and the Soviet Union breaks up two years later.' },
  { id: 'web', name: 'The web goes public', on: '1991-08-06', cat: 'know', note: 'Tim Berners-Lee announces the World Wide Web project to an internet newsgroup.' },
  { id: 'sept11', name: 'September 11 attacks', on: '2001-09-11', cat: 'power', note: 'Hijacked planes kill almost 3,000 people in the United States.' },
  { id: 'tsunami', name: 'Indian Ocean tsunami', on: '2004-12-26', cat: 'earth', note: 'A huge earthquake off Sumatra sends waves that kill about 228,000 people.' },
  { id: 'covid', name: 'COVID-19 pandemic declared', on: '2020-03-11', cat: 'life', note: 'The World Health Organization calls it a pandemic, and much of the world locks down.' },
  { id: 'artemis', name: 'Humans fly round the Moon again', on: '2026-04-06', cat: 'know', note: 'Artemis II carries four astronauts past the far side, the first crew to go there since 1972.' }
];
