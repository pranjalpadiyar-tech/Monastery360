/**
 * Monastery360 Master Heritage & Real-Time Knowledge Base
 * Authentic, verified facts, history, culture, symbols, geography, travel logistics,
 * and Buddhist philosophy for Sikkim and its sacred monasteries.
 */

const MASTER_KNOWLEDGE = [
  // 1. STATE SYMBOLS & IDENTITY
  {
    id: 'sikkim-state-symbols',
    keywords: [
      'state animal', 'rajya pashu', 'rajkiya pashu', 'state bird', 'rajya pakshi', 'rajkiya pakshi',
      'state flower', 'rajya phool', 'state tree', 'rajya ped', 'state fish', 'rajya machhli',
      'prateek', 'symbols', 'national animal of sikkim'
    ],
    patterns: [
      /\b(state|rajya|rajkiya)\s*(animal|pashu|bird|pakshi|flower|phool|tree|ped|vriksh|fish|machhli|prateek|symbols?)\b/i,
      /\b(red\s*panda|blood\s*pheasant|rhododendron\s*niveum|dendrobium\s*nobile|copper\s*mahseer|katley)\b/i
    ],
    answer_hi: `🌿 सिक्किम के आधिकारिक राजकीय प्रतीक (State Symbols of Sikkim):\n\n` +
      `🐾 राजकीय पशु (State Animal): लाल पांडा (Red Panda - Ailurus fulgens)। यह शर्मीला, सुंदर जीव सिक्किम के उच्च पर्वतीय बांस और ओक के जंगलों में पाया जाता है।\n` +
      `🕊️ राजकीय पक्षी (State Bird): चिलिम / ब्लड तीतर (Blood Pheasant - Ithaginis cruentus)।\n` +
      `🌸 राजकीय पुष्प (State Flower): नोबल ऑर्किड (Noble Dendrobium / Dendrobium nobile) — बैंगनी-गुलाबी रंग का दुर्लभ आर्किड।\n` +
      `🌲 राजकीय वृक्ष (State Tree): स्नो रोडोडेंड्रोन (Rhododendron niveum / सफेद बुरांश)।\n` +
      `🐟 राजकीय मछली (State Fish): कतली / कॉपर महसीर (Copper Mahseer / Katley - Neolissochilus hexagonolepis), जिसे 2021 में घोषित किया गया।`,
    answer_en: `🌿 Official State Symbols of Sikkim:\n\n` +
      `🐾 State Animal: Red Panda (Ailurus fulgens), a gentle, tree-dwelling mammal thriving in high-altitude bamboo forests.\n` +
      `🕊️ State Bird: Blood Pheasant (Ithaginis cruentus), native to subalpine coniferous forests.\n` +
      `🌸 State Flower: Noble Orchid (Dendrobium nobile), known for its exquisite violet-white blossoms.\n` +
      `🌲 State Tree: Rhododendron niveum, celebrated for its rich purple-tinted flowers across high ridges.\n` +
      `🐟 State Fish: Copper Mahseer / Katley (Neolissochilus hexagonolepis), designated in 2021.`,
    topic: 'Official State Symbols of Sikkim'
  },

  // 2. HISTORY & INTEGRATION INTO INDIA (1975)
  {
    id: 'sikkim-history-accession-1975',
    keywords: [
      'bharat ka hissa', 'join india', 'accession', '1975', 'statehood', '36th amendment',
      'kab bana bharat', 'kab mila india', 'independent kingdom', 'annexation', 'referendum'
    ],
    patterns: [
      /\b(bharat|india)\s*(ka\s*hissa|me\s*shamil|kab\s*bana|kab\s*mila|me\s*kab\s*aaya|joined?|accession)\b/i,
      /\b(how|when)\s*did\s*sikkim\s*(join|become\s*part\s*of)\s*india\b/i,
      /\b(36th\s*amendment|16\s*may\s*1975|statehood\s*day)\b/i
    ],
    answer_hi: `🇮🇳 सिक्किम का भारत में विलय और राज्य का दर्जा (Integration into India):\n\n` +
      `• तिथि: 16 मई 1975 को सिक्किम आधिकारिक रूप से भारतीय संघ का 22वां राज्य बना।\n` +
      `• संविधान संशोधन: भारतीय संसद द्वारा 36वें संविधान संशोधन अधिनियम (36th Constitutional Amendment Act, 1975) के तहत सिक्किम को पूर्ण राज्य का दर्जा दिया गया।\n` +
      `• पृष्ठभूमि: 1642 से लेकर 1975 तक सिक्किम में नामग्याल वंश (Namgyal Dynasty) के चोग्याल (राजा) का शासन था। 1974 में सिक्किम की जनता ने राजशाही समाप्त करने के पक्ष में भारी मतदान किया (97.5% जनमत संग्रह / Referendum), जिसके बाद लोकतांत्रिक रूप से यह भारत का अभिन्न अंग बना।\n` +
      `• राज्य दिवस (Statehood Day): प्रतिवर्ष 16 मई को पूरे सिक्किम में राजकीय अवकाश और उत्सव मनाया जाता है।`,
    answer_en: `🇮🇳 Sikkim's Accession to India (16 May 1975):\n\n` +
      `• Date: On 16 May 1975, Sikkim formally became the 22nd state of the Republic of India.\n` +
      `• Constitutional Status: Enacted through the 36th Constitutional Amendment Act of 1975.\n` +
      `• Historical Context: Prior to 1975, Sikkim was an independent Himalayan Buddhist kingdom ruled by the Namgyal Dynasty Chogyals for over 333 years (1642–1975). In April 1975, a nationwide public referendum overwhelmingly voted (97.5%) to abolish the monarchy and join the Indian democratic union.\n` +
      `• Statehood Day: Celebrated statewide with pride on May 16th every year.`,
    topic: 'Sikkim Accession & History (1975)'
  },

  // 3. DISTRICTS OF SIKKIM
  {
    id: 'sikkim-districts',
    keywords: [
      'kitne jile', 'districts of sikkim', 'how many districts', 'jila', 'zilla', 'prashasnik', 'gyalshing', 'pakyong', 'soreng'
    ],
    patterns: [
      /\b(kitne|how\s*many)\s*(jile|districts?|zille)\b/i,
      /\b(districts?\s*of\s*sikkim|sikkim\s*ke\s*jile)\b/i
    ],
    answer_hi: `🗺️ सिक्किम के जिले (Districts of Sikkim):\n\n` +
      `दिसंबर 2021 के आधिकारिक पुनर्गठन के बाद सिक्किम में कुल 6 प्रशासनिक जिले (6 Districts) हैं:\n\n` +
      `1. गंगटोक जिला (Gangtok - पूर्व सिक्किम): राज्य की राजधानी और प्रशासनिक केंद्र (1,650 मी.)।\n` +
      `2. मंगन जिला (Mangan - उत्तर सिक्किम): क्षेत्रफल में सबसे बड़ा जिला, गुरुडोंगमार झील, युमथांग और लाचुंग का घर।\n` +
      `3. नामची जिला (Namchi - दक्षिण सिक्किम): चार धाम, समद्रुपत्से और रवंगला बुद्ध पार्क का आध्यात्मिक हब।\n` +
      `4. ग्यालशिंग जिला (Gyalshing - पश्चिम सिक्किम): ऐतिहासिक राजधानी युक्सोम, पेमायांगत्से, ताशीदिंग और दुबदी मठ।\n` +
      `5. पाकयोंग जिला (Pakyong - नवगठित 2021): सिक्किम के ग्रीनफील्ड हवाई अड्डे और रोरथांग का क्षेत्र।\n` +
      `6. सोरेंग जिला (Soreng - नवगठित 2021): पश्चिम सिक्किम से अलग होकर बना नया कृषि व ईको-टूरिज्म जिला।`,
    answer_en: `🗺️ Districts of Sikkim (Administrative Division):\n\n` +
      `Following the landmark December 2021 reorganization, Sikkim comprises 6 administrative districts:\n\n` +
      `1. Gangtok District (formerly East Sikkim): State capital and commercial epicentre.\n` +
      `2. Mangan District (formerly North Sikkim): Largest district by land area, home to Gurudongmar Lake and Yumthang Valley.\n` +
      `3. Namchi District (formerly South Sikkim): Renowned for the Siddhesvara Dhaam (Char Dham) and Ravangla Buddha Park.\n` +
      `4. Gyalshing District (formerly West Sikkim): Spiritual cradle hosting Dubdi, Pemayangtse, Tashiding, and Yuksom coronation throne.\n` +
      `5. Pakyong District (created Dec 2021): Home to Pakyong Airport and silk route transit zones.\n` +
      `6. Soreng District (created Dec 2021): Carved out of West Sikkim, famous for pristine hill valleys.`,
    topic: 'Administrative Districts of Sikkim'
  },

  // 4. CHOGYAL & MONARCHY (NAMGYAL DYNASTY)
  {
    id: 'sikkim-chogyal-monarchy',
    keywords: [
      'chogyal', 'pehla chogyal', 'phuntsog namgyal', 'namgyal dynasty', 'palden thondup', 'raja of sikkim', 'king of sikkim', 'coronation', 'yuksom throne'
    ],
    patterns: [
      /\b(chogyal|namgyal\s*dynasty|pehla\s*raja|first\s*king|king\s*of\s*sikkim|phuntsog\s*namgyal|norbugang)\b/i
    ],
    answer_hi: `👑 चोग्याल और नामग्याल राजवंश (The Chogyals of Sikkim):\n\n` +
      `• चोग्याल का अर्थ: 'धर्मराज' (Spiritual & Temporal King / Rig-kyong Dharma King)।\n` +
      `• प्रथम चोग्याल: फुंतसोग नामग्याल (Phuntsog Namgyal)। 1642 ईस्वी में युक्सोम के नोरबुगांग में तीन महान बौद्ध लामाओं (ल्हात्सुन चेम्पो, कार्तोक कुन्तु झांगपो, और न्गदाक सेम्पा चेम्पो) ने उनका राज्याभिषेक किया था।\n` +
      `• शासन काल: नामग्याल राजवंश ने 1642 से 1975 तक लगातार 333 वर्षों तक सिक्किम पर शासन किया (कुल 12 चोग्याल)।\n` +
      `• अंतिम चोग्याल: पाल्डेन थोंदुप नामग्याल (Palden Thondup Namgyal - 12वें चोग्याल), जिन्होंने 1963 से 1975 तक शासन किया।\n` +
      `• ऐतिहासिक राज्याभिषेक स्थल: युक्सोम का 'नोरबुगांग का राज्याभिषेक पत्थर का सिंहासन' (Norbugang Coronation Stone Throne) आज भी संरक्षित है।`,
    answer_en: `👑 The Chogyals of Sikkim (Namgyal Dynasty 1642–1975):\n\n` +
      `• Meaning: Chogyal translates to 'Dharma King' (righteous ruler upholding both spiritual and temporal laws).\n` +
      `• First King: Phuntsog Namgyal was consecrated in 1642 AD at Norbugang, Yuksom, by three venerated Tibetan lamas (Lhatsun Chempo, Kartok Kuntu Zangpo, and Ngadak Sempa Chempo).\n` +
      `• Dynasty Span: 12 Chogyals governed the Himalayan kingdom uninterrupted for 333 years.\n` +
      `• Final Monarch: Palden Thondup Namgyal (12th Chogyal, ruled 1963–1975).\n` +
      `• Sacred Relic: The stone Coronation Throne at Norbugang (Yuksom) remains an active ASI-protected national pilgrimage site.`,
    topic: 'Namgyal Dynasty & Chogyal Monarchy'
  },

  // 5. GURU PADMASAMBHAVA & BEYUL SIKKIM
  {
    id: 'guru-padmasambhava-beyul',
    keywords: [
      'guru rinpoche', 'padmasambhava', 'beyul', 'demojong', 'sikkim pavitra kyu', 'sacred land'
    ],
    patterns: [
      /\b(guru\s*rinpoche|padmasambhava|beyul|demojong|guru\s*ne\s*kya\s*kiya)\b/i
    ],
    answer_hi: `✨ गुरु पद्मसंभव (गुरु रिनपोछे) और पवित्र बेयुल सिक्किम (Beyul Demojong):\n\n` +
      `• 8वीं शताब्दी में तिब्बती बौद्ध धर्म के संस्थापक गुरु पद्मसंभव (Guru Rinpoche) ने स्वयं सिक्किम की यात्रा की थी।\n` +
      `• बेयुल डेमोजोंग (Beyul Demojong): गुरु रिनपोछे ने सिक्किम को 'चावल की छिपी हुई पावन घाटी' (Hidden Valley of Spiritual Treasures) के रूप में आशीर्वाद दिया था।\n` +
      `• ताशीदिंग और पवित्र गुफाएं: गुरु रिनपोछे ने ताशीदिंग की पहाड़ी पर तीर चलाकर स्थल को सिद्ध किया था और सिक्किम के 4 दिशाओं में 4 पवित्र गुफाओं (ल्हात्सुन गुफा, खांडो सांगफू आदि) में साधना की थी।\n` +
      `• मान्यता: माना जाता है कि कलियुग में संकट के समय शांति और आध्यात्मिक मुक्ति पाने के लिए सिक्किम गुरु रिनपोछे की सुरक्षित शरणस्थली है।`,
    answer_en: `✨ Guru Padmasambhava & the Hidden Realm (Beyul Demojong):\n\n` +
      `• In the 8th century AD, Guru Padmasambhava (Guru Rinpoche) personally traversed the Himalayas and consecrated Sikkim as a 'Beyul' — a sacred hidden sanctuary.\n` +
      `• Beyul Demojong: Translates to 'The Hidden Valley of Abundant Rice and Enlightenment'.\n` +
      `• Four Sacred Caves: Guru Rinpoche meditated in four cardinal caves across Sikkim (Shar-chok Bayphug in the East, Lho Khando Sangphug in the South, Nub Dechenphug in the West, and Jhang Lhari Nyingphug in the North).\n` +
      `• Prophecy: Vajrayana texts state that in times of global spiritual darkness, seekers who enter Beyul Sikkim with pure hearts attain rapid awakening.`,
    topic: 'Guru Padmasambhava & Beyul Sikkim'
  },

  // 6. SACRED FESTIVAL: BHUMCHU (TASHIDING WATER DIVINATION)
  {
    id: 'bhumchu-festival-tashiding',
    keywords: [
      'bhumchu', 'bumchu', 'holy water', 'pani ki bhavishyavani', 'tashiding mela', 'sacred vase'
    ],
    patterns: [
      /\b(bhumchu|bumchu|holy\s*water|tashiding\s*(mela|utsav|festival))\b/i
    ],
    answer_hi: `🏺 पावन भूमचू उत्सव (Bhumchu Festival of Tashiding Monastery):\n\n` +
      `• स्थान: ताशीदिंग मठ, पश्चिम सिक्किम।\n` +
      `• समय: प्रतिवर्ष पहले तिब्बती महीने के 14वें और 15वें दिन (फरवरी/मार्च)।\n` +
      `• भूमचू का अर्थ: 'भूम' (Bhum) = कलश / घड़ा, और 'चू' (Chu) = पवित्र जल।\n` +
      `• जल से भविष्य का संकेत (Water Level Divination):\n` +
      `  - यदि कलश में जल गले तक भरा और साफ हो: पूरे वर्ष शांति, उत्तम फसल और समृद्धि रहेगी।\n` +
      `  - यदि जल का स्तर अधिक बढ़ जाए (छलक जाए): बाढ़ या प्राकृतिक हलचल का संकेत।\n` +
      `  - यदि जल कम हो जाए: सूखा या कठिनाई का संकेत।\n` +
      `• लाखों श्रद्धालु पूरे भारत, भूटान, नेपाल और तिब्बत से इस पवित्र जल की कुछ बूंदें ग्रहण करने ताशीदिंग पहुँचते हैं।`,
    answer_en: `🏺 The Sacred Bhumchu Festival (Tashiding Monastery):\n\n` +
      `• Location: Tashiding Monastery, West Sikkim.\n` +
      `• Timing: 14th and 15th days of the first Tibetan lunar month (February/March).\n` +
      `• Meaning: 'Bhum' = Sacred Vase; 'Chu' = Sanctified Water.\n` +
      `• The Miracle Divination:\n` +
      `  - Plentiful & clear water: Portends a prosperous year with bumper harvest and peace.\n` +
      `  - Water overflowing: Warns of natural disturbances or heavy mountain floods.\n` +
      `  - Water level diminished: Warns of potential drought or economic hardship.\n` +
      `• Consecrated drops are distributed to thousands of pilgrims from across Sikkim, Bhutan, Nepal, and Ladakh.`,
    topic: 'Bhumchu Holy Water Divination Ceremony'
  },

  // 7. SANGTOK PALRI (7-TIERED HEAVENLY PALACE)
  {
    id: 'sangtok-palri-pemayangtse',
    keywords: [
      'sangtok palri', 'zandog palri', 'pemayangtse model', 'wood palace', 'dungzin rinpoche', 'seven tiers'
    ],
    patterns: [
      /\b(sangtok\s*palri|zandog\s*palri|7\s*manjila|wooden\s*palace|dungzin)\b/i
    ],
    answer_hi: `🏰 सांगतोक पालरी (Sangtok Palri - पेमायांगत्से मठ का 7-मंजिला चमत्कार):\n\n` +
      `• सांगतोक पालरी का अर्थ: गुरु पद्मसंभव का 'तांबे के रंग का स्वर्गीय पर्वत महल' (Copper-Colored Celestial Abode of Guru Rinpoche)।\n` +
      `• स्थान: पेमायांगत्से मठ (पेलिंग) की शीर्ष तीसरी मंजिल पर स्थापित।\n` +
      `• निर्माण कथा: इसे दिवंगत लामा डुंगजिन रिनपोछे (Dungzin Rinpoche) ने अपने दिव्य स्वप्न (vision) के आधार पर पूरे 5 वर्षों तक दिन-रात अकेले अपने हाथों से लकड़ी पर तराशा था। इसमें एक भी लोहे की कील का उपयोग नहीं किया गया है!\n` +
      `• संरचना: यह 7-मंजिला मॉडल इंद्रधनुषी रंगों, बोधिसत्वों, देवदूतों, ड्रैगन्स और बुद्ध के दिव्य लोकों को अत्यंत सूक्ष्मता से प्रदर्शित करता है। यह विश्व की सबसे अद्भुत बौद्ध काष्ठ कलाकृतियों में गिनी जाती है।`,
    answer_en: `🏰 Sangtok Palri (The 7-Tiered Celestial Marvel of Pemayangtse):\n\n` +
      `• Meaning: Guru Padmasambhava's heavenly paradise ('The Copper-Colored Mountain Abode').\n` +
      `• Location: Enshrined on the top floor of Pemayangtse Monastery near Pelling.\n` +
      `• Masterpiece Creation: Hand-carved entirely out of Himalayan timber over 5 painstaking years by the late master Dungzin Rinpoche, guided by his meditative visions. Notably assembled without a single modern iron nail!\n` +
      `• Architecture: Seven cascading tiers adorned with intricate rainbow deities, dakinis, winged celestial garudas, and mandalas. Considered one of the crowning triumphs of Himalayan sacred wooden craftsmanship.`,
    topic: 'Sangtok Palri 7-Tiered Wooden Palace'
  },

  // 8. KANCHENJUNGA SACRED TABOO (WHY NO ONE STEPS ON PEAK)
  {
    id: 'kanchenjunga-sacred-peak-taboo',
    keywords: [
      'kanchenjunga chadhna', 'climb kanchenjunga', 'peak par pair', 'why no one climbs', 'kanchenjunga unchai', 'height', 'guardian deity', 'dzo-nga'
    ],
    patterns: [
      /\b(kanchenjunga|khangchendzonga)\s*(chadh|climb|step|summit|choti|peak|unchai|height|ban)\b/i
    ],
    answer_hi: `🏔️ कंचनजंगा पर्वत की ऊँचाई और शिखर पर पैर न रखने की पावन परंपरा:\n\n` +
      `• ऊँचाई: 8,586 मीटर (28,169 फीट) — यह दुनिया की तीसरी सबसे ऊँची पर्वत चोटी है।\n` +
      `• शिखर पर कदम क्यों नहीं रखा जाता (Why No One Steps on the True Summit):\n` +
      `  - सिक्किम के लोग कंचनजंगा को केवल बर्फ का पहाड़ नहीं, बल्कि अपने राज्य का साक्षात रक्षक देवता (Dzonga / Guardian Deity) मानते हैं।\n` +
      `  - 1955 के प्रथम ब्रिटिश पर्वतारोहण अभियान (Joe Brown और George Band) के समय चोग्याल (सिक्किम के राजा) ने उनसे वचन लिया था कि शिखर की पवित्रता भंग नहीं की जाएगी।\n` +
      `  - पर्वतारोही वास्तविक शिखर से 5 से 6 फीट पहले ही रुक जाते हैं ताकि देवता के मुकुट पर पैर न पड़े। सिक्किम की ओर से आज भी कंचनजंगा पर चढ़ना पूर्णतः प्रतिबंधित और संरक्षित है।\n` +
      `• पांग ल्हाबसोल (Pang Lhabsol): कंचनजंगा देवता के सम्मान में पूरे सिक्किम में हर साल ऐतिहासिक युद्ध नृत्य (Warrior Dance) का राजकीय उत्सव मनाया जाता है।`,
    answer_en: `🏔️ Mount Kanchenjunga: Altitude & The Sacred Summit Pact:\n\n` +
      `• Altitude: 8,586 meters (28,169 ft) — 3rd highest peak on planet Earth.\n` +
      `• The Sacred Summit Pact (Why No One Touches the Highest Point):\n` +
      `  - Sikkimese people revere Khangchendzonga as Dzonga, the living protective guardian spirit of the land.\n` +
      `  - During the historic 1955 first ascent by British mountaineers Joe Brown and George Band, Chogyal Tashi Namgyal extracted a sacred promise that the summit itself would never be violated.\n` +
      `  - Mountaineers intentionally stop several paces short of the actual summit crest. Furthermore, scaling from the Sikkim side remains strictly prohibited by law out of deep spiritual reverence.\n` +
      `• Pang Lhabsol Festival: An annual statewide celebration with monastic warrior mask dances commemorating the protective covenant between Mount Kanchenjunga and the Sikkimese nation.`,
    topic: 'Mount Kanchenjunga Elevation & Sacred Summit Protocol'
  },

  // 9. CAPITAL & GEOGRAPHY (GANGTOK)
  {
    id: 'sikkim-capital-geography',
    keywords: [
      'capital of sikkim', 'rajdhani', 'gangtok', 'altitude of gangtok', 'sikkim area', 'population of sikkim'
    ],
    patterns: [
      /\b(capital\s*of\s*sikkim|sikkim\s*ki\s*rajdhani|gangtok\s*altitude|sikkim\s*(area|kshetraphal|population|aabadi))\b/i
    ],
    answer_hi: `🏙️ सिक्किम की राजधानी और भौगोलिक विवरण:\n\n` +
      `• राजधानी: गंगटोक (Gangtok), जो 1,650 मीटर (5,410 फीट) की ऊँचाई पर पूर्वी हिमालय की शिवालिक पहाड़ियों पर स्थित है।\n` +
      `• कुल क्षेत्रफल: 7,096 वर्ग किलोमीटर (भारत का दूसरा सबसे छोटा राज्य)।\n` +
      `• कुल जनसंख्या: लगभग 6.9 लाख (2024 अनुमानित, भारत का सबसे कम जनसंख्या वाला राज्य)।\n` +
      `• प्रमुख नदियाँ: तीस्ता नदी (Teesta River - सिक्किम की जीवनरेखा) और रंगीत नदी (Rangeet River)।\n` +
      `• अंतरराष्ट्रीय सीमाएँ: पूर्व में भूटान, उत्तर-पूर्व में तिब्बत (चीन), और पश्चिम में नेपाल; दक्षिण में केवल एक भारतीय राज्य 'पश्चिम बंगाल' (दार्जिलिंग/कालिम्पोंग) से सीमा लगती है।`,
    answer_en: `🏙️ Sikkim Capital & Geographic Profile:\n\n` +
      `• Capital & Largest City: Gangtok, situated at an altitude of 1,650 meters (5,410 ft) on a cloud-cloaked ridge.\n` +
      `• Total Area: 7,096 sq km (second-smallest state in India by land area).\n` +
      `• Population: Approximately 6.9 lakh citizens (least populous Indian state).\n` +
      `• Major Rivers: The glacier-fed Teesta River (the lifeline of Sikkim) and the Rangeet River.\n` +
      `• International Borders: Borders Bhutan to the east, the Tibet Autonomous Region of China to the north/northeast, and Nepal to the west; southward it borders West Bengal.`,
    topic: 'Capital City & Geographic Profile of Sikkim'
  },

  // 10. ORGANIC FARMING STATE (100% ORGANIC 2016)
  {
    id: 'sikkim-100-percent-organic',
    keywords: [
      'organic state', 'jaivik rajya', 'fertilizer ban', 'un fao award', 'organic certification'
    ],
    patterns: [
      /\b(organic|jaivik)\s*(state|rajya|farming|kheti)\b/i
    ],
    answer_hi: `🌱 100% जैविक राज्य (World's First 100% Organic State):\n\n` +
      `• जनवरी 2016 में सिक्किम को दुनिया का पहला 100% पूर्ण जैविक राज्य (Fully Certified Organic State) घोषित किया गया।\n` +
      `• रासायनिक खादों और कीटनाशकों (Chemical Fertilizers & Pesticides) के उपयोग, बिक्री और प्रवेश पर पूर्ण कानूनी प्रतिबंध है।\n` +
      `• 2018 में संयुक्त राष्ट्र के खाद्य एवं कृषि संगठन (UN FAO) ने सिक्किम को प्रतिष्ठित 'Future Policy Gold Award' (ऑस्कर ऑफ पॉलिसीज) से सम्मानित किया।\n` +
      `• प्रमुख फसलें: बड़ी इलायची (सिक्किम भारत का सबसे बड़ा उत्पादक है), जैविक चाय (टेमी टी गार्डन), अदरक, और डल्ले खुर्सानी (तीखी मिर्च)।`,
    answer_en: `🌱 World's First 100% Organic State:\n\n` +
      `• In January 2016, Sikkim made history as the world's very first certified 100% organic state.\n` +
      `• Chemical fertilizers and synthetic pesticides are completely banned under state law, replaced by bio-compost and indigenous soil enrichment.\n` +
      `• Recognized with the UN Food and Agriculture Organization's (FAO) prestigious Future Policy Gold Award in Rome (2018).\n` +
      `• Signature Crops: Large Black Cardamom (Sikkim is India's highest producer), Temi Organic Tea, and fiery Dalle Khursani peppers.`,
    topic: 'World First 100% Organic State'
  },

  // 11. SACRED LAKES (GURUDONGMAR, TSOMGO, KHECHEOPALRI)
  {
    id: 'sacred-lakes-sikkim',
    keywords: [
      'gurudongmar', 'tsomgo', 'changu lake', 'khecheopalri', 'wish fulfilling lake', 'pavitra jheel'
    ],
    patterns: [
      /\b(gurudongmar|tsomgo|changu|khecheopalri)\s*(lake|jheel|talab)?\b/i
    ],
    answer_hi: `🌊 सिक्किम की 3 पावन और प्रसिद्ध झीलें (Sacred Himalayan Lakes):\n\n` +
      `1. गुरुडोंगमार झील (Gurudongmar Lake - 5,430 मी. / 17,800 फीट, उत्तर सिक्किम):\n` +
      `• विश्व की सबसे ऊँची मीठे पानी की झीलों में से एक। गुरु पद्मसंभव ने सर्दियों में स्थानीय लोगों के पानी की समस्या को दूर करने के लिए झील के एक हिस्से को छुआ था; तब से भीषण ठंड (-20°C) में भी उसका एक हिस्सा कभी नहीं जमता।\n\n` +
      `2. खेचोपलरी इच्छा-पूर्ति झील (Khecheopalri Lake - 1,700 मी., पश्चिम सिक्किम):\n` +
      `• बौद्ध और हिंदू दोनों के लिए अत्यंत पवित्र इच्छा-पूर्ति झील। लोककथा है कि यदि कोई पत्ता पानी की सतह पर गिरता है, तो पक्षी तुरंत उसे उठाकर बाहर फेंक देते हैं, जिससे पानी सदैव कांच की तरह साफ रहता है।\n\n` +
      `3. त्सोमगो / चांगू झील (Tsomgo Lake - 3,753 मी., पूर्व सिक्किम):\n` +
      `• गंगटोक से 40 किमी दूर नाथू ला मार्ग पर स्थित हिमनद झील। सर्दियों में पूरी तरह बर्फ की चादर में जम जाती है, जहाँ याक सफारी लोकप्रिय है।`,
    answer_en: `🌊 Sacred Himalayan Lakes of Sikkim:\n\n` +
      `1. Gurudongmar Lake (5,430 m / 17,800 ft, North Sikkim):\n` +
      `• One of the highest freshwater lakes on Earth. Legend recounts that Guru Padmasambhava blessed a section of the lake during harsh winters; even at -20°C, that blessed portion remarkably never freezes.\n\n` +
      `2. Khecheopalri Wish-Fulfilling Lake (1,700 m, West Sikkim):\n` +
      `• Revered by both Buddhists and Hindus. Shaped like a sacred footprint. Traditional lore says birds diligently retrieve every fallen leaf touching the surface to keep the mirror waters untouched.\n\n` +
      `3. Tsomgo / Changu Lake (3,753 m, East Sikkim):\n` +
      `• Glacial lake 40 km from Gangtok en route to Nathu La. Lamas historically studied water shades to foretell future events. Surrounded by snow peaks and yak safaris.`,
    topic: 'Sacred High-Altitude Lakes of Sikkim'
  },

  // 12. NATHU LA PASS & BORDER TRADE
  {
    id: 'nathu-la-pass',
    keywords: [
      'nathu la', 'nathula pass', 'china border', 'silk route', 'baba mandir', 'indo china border'
    ],
    patterns: [
      /\b(nathu\s*la|nathula|china\s*border|baba\s*mandir|silk\s*route)\b/i
    ],
    answer_hi: `🏔️ नाथू ला दर्रा और भारत-चीन सीमा (Nathu La Pass - 4,310 मी. / 14,140 फीट):\n\n` +
      `• महत्व: प्राचीन ऐतिहासिक रेशम मार्ग (Old Silk Route) की एक प्रमुख शाखा, जो भारत के सिक्किम को तिब्बत की चुम्बी घाटी से जोड़ती है।\n` +
      `• दूरी: गंगटोक से 54 किमी (लगभग 2.5 - 3 घंटे की सुंदर पहाड़ी यात्रा)।\n` +
      `• खुलने के दिन: सामान्यतः बुधवार से रविवार (सोमवार और मंगलवार बंद रहता है)।\n` +
      `• परमिट नियम: केवल भारतीय नागरिकों के लिए अनुमति है। विदेशी नागरिकों का प्रवेश सुरक्षा नियमों के तहत सख्त वर्जित है। इसके लिए एक दिन पहले गंगटोक में Protected Area Permit (PAP) बनवाना अनिवार्य है।\n` +
      `• निकटवर्ती आकर्षण: बाबा हरभजन सिंह मंदिर (Baba Mandir) और त्सोमगो झील।`,
    answer_en: `🏔️ Nathu La Pass & Indo-China Border (4,310 m / 14,140 ft):\n\n` +
      `• Significance: Strategic mountain pass on the Old Silk Route linking India and Tibet's Chumbi Valley.\n` +
      `• Proximity: 54 km from Gangtok (approximately 2.5–3 hours drive).\n` +
      `• Visiting Days: Open to visitors Wednesday through Sunday (closed Monday and Tuesday for military maintenance).\n` +
      `• Travel Permits: Accessible exclusively to Indian nationals with a pre-arranged Protected Area Permit (PAP). Foreign nationals cannot visit Nathu La under defense regulations.\n` +
      `• Adjacent Highlights: Historic Baba Harbhajan Singh Memorial Temple and glacial Lake Tsomgo.`,
    topic: 'Nathu La Pass & Historic Silk Route'
  },

  // 13. INDIGENOUS TRIBES & DEMOGRAPHICS
  {
    id: 'sikkim-tribes-demographics',
    keywords: [
      'lepcha', 'bhutia', 'nepali', 'janjati', 'indigenous tribes', 'rongkup', 'people of sikkim'
    ],
    patterns: [
      /\b(lepcha|bhutia|nepali|janjati|tribes?\s*of\s*sikkim|sikkim\s*ke\s*log)\b/i
    ],
    answer_hi: `👥 सिक्किम के तीन प्रमुख समुदाय और जनजातियाँ:\n\n` +
      `1. लेप्चा (Lepcha / Rongkup - 'मातृभूमि की संतान'):\n` +
      `• सिक्किम के मूल आदिम निवासी (Indigenous Inhabitants)। प्रकृति-पूजक (Shamanist Bon & Mun) और बौद्ध परंपरा को मानते हैं। कंचनजंगा और जंगलों से इनका गहरा आध्यात्मिक नाता है।\n\n` +
      `2. भूटिया (Bhutia / Lhopo):\n` +
      `• 13वीं-16वीं शताब्दी में तिब्बत से आए। इन्होंने सिक्किम में नामग्याल राजशाही की स्थापना की। महायान और वज्रयान बौद्ध धर्म के अनुयायी हैं और मठों के संरक्षक रहे हैं।\n\n` +
      `3. नेपाली (Nepali Community):\n` +
      `• वर्तमान में सिक्किम की बहुसंख्यक आबादी (~75%)। इनमें राय, लिम्बू, तमांग, गुरुंग, नेवार, छेत्री और बाहुन शामिल हैं। नेपाली भाषा सिक्किम की संपर्क भाषा (Lingua Franca) है।`,
    answer_en: `👥 The Tripartite Heritage of Sikkim's People:\n\n` +
      `1. The Lepchas (Rongkup — 'Children of the Peaks'):\n` +
      `• The original indigenous native inhabitants of Sikkim, possessing rich nature-honoring folklore, sacred knowledge of flora, and animist/Buddhist practices.\n\n` +
      `2. The Bhutias (Lhopos — 'Southerners'):\n` +
      `• Descendants from Tibetan nobility who founded the Namgyal Dynasty in 1642. Steered monastic architecture, Vajrayana arts, and Cham dances.\n\n` +
      `3. The Nepalis (Rai, Limbu, Tamang, Gurung, Newar, etc.):\n` +
      `• The demographic majority community (~75%) enriching agricultural terracing, vibrant festivals (Dasain/Tihar), and speaking Nepali as the statewide lingua franca.`,
    topic: 'Indigenous Communities & Tribal Heritage of Sikkim'
  },

  // 14. TRADITIONAL DANCES (SNOW LION, CHAM, YAK)
  {
    id: 'traditional-dances-sikkim',
    keywords: [
      'snow lion dance', 'singhi chham', 'yak dance', 'cham dance', 'mukhota nritya', 'traditional dance of sikkim', 'maruni'
    ],
    patterns: [
      /\b(dance|nritya|cham|singhi\s*chham|snow\s*lion|yak\s*dance|maruni)\b/i
    ],
    answer_hi: `🎭 सिक्किम के प्रसिद्ध पारंपरिक लोक व मुखौटा नृत्य (Traditional Dances):\n\n` +
      `1. सिंही छाम / स्नो लायन डांस (Singhi Chham - Snow Lion Dance):\n` +
      `• सिक्किम का सबसे प्रसिद्ध सांस्कृतिक नृत्य। इसमें दो नर्तक बर्फानी शेर (Snow Lion) का मुखौटा व पोशाक पहनकर कंचनजंगा पर्वत के संरक्षक देवदूत का प्रतिनिधित्व करते हैं।\n\n` +
      `2. लामा छाम नृत्य (Sacred Cham Mask Dance):\n` +
      `• मठों में भिक्षुओं द्वारा रेशमी वस्त्र और भयानक मुखौटे पहनकर ड्रम और तुरही (Dungchen) की थाप पर किया जाने वाला तांत्रिक नृत्य। यह नकारात्मक शक्तियों पर सत्य की विजय का प्रतीक है।\n\n` +
      `3. याक छाम (Yak Dance): चरवाहों और हिमालयी याक के जीवन को दर्शाने वाला लोक नृत्य।\n` +
      `4. मारूनी (Maruni): नेपाली समुदाय का सबसे प्राचीन और उल्लासपूर्ण लोक नृत्य, जो तिहार (दीपावली) में गाया और नाचा जाता है।`,
    answer_en: `🎭 Celebrated Traditional Dances of Sikkim:\n\n` +
      `1. Singhi Chham (Snow Lion Mask Dance):\n` +
      `• The cultural emblem of Sikkim. Performed by two dancers in an elaborate Snow Lion costume celebrating the guardian spirits of Mount Kanchenjunga.\n\n` +
      `2. Sacred Monastic Cham Dances:\n` +
      `• Performed by monks wearing hand-carved wooden masks and heavy silk robes to the resonant sound of long horns (Dungchen) and cymbals, spiritually purifying the surrounding valley.\n\n` +
      `3. Yak Chham: Himalayan pastoral dance portraying high-altitude nomads and their sacred yaks.\n` +
      `4. Maruni: Oldest vibrant folk dance of the Nepali community celebrated with melodious songs during Tihar/Diwali.`,
    topic: 'Traditional & Monastic Mask Dances of Sikkim'
  },

  // 15. WEATHER & SEASONS (AND CLEARING MONSOON AMBIGUITY)
  {
    id: 'sikkim-weather-and-rain-season',
    keywords: [
      'barish me ghumna', 'monsoon travel', 'barish ke mausam me', 'rainy season travel', 'landslide'
    ],
    patterns: [
      /\b(barish|rain|monsoon)\s*(ke\s*mausam|me\s*ghum|me\s*travel|season\s*travel|kaisa\s*rahega)\b/i
    ],
    answer_hi: `🌧️ बारिश / मानसून के मौसम (जुलाई से अगस्त) में सिक्किम की यात्रा कैसी रहती है?\n\n` +
      `• सावधानी: जुलाई और अगस्त में सिक्किम में भारी मानसूनी वर्षा (Heavy Monsoon Rain) होती है।\n` +
      `• भूस्खलन का जोखिम (Landslide Advisory): राष्ट्रीय राजमार्ग NH-10 (सिलिगुड़ी-गंगटोक) और उत्तर सिक्किम की सड़कों पर भूस्खलन की संभावना बढ़ जाती है, जिससे रास्ते घंटों बंद रह सकते हैं।\n` +
      `• क्या इस समय जाना चाहिए? यदि संभव हो, तो मानसून में लंबी दूरी की यात्रा से बचें। हालांकि, हरे-भरे झरने और शांत वातावरण के शौकीन यात्री गंगटोक शहर या पेलिंग तक सीमित रह सकते हैं।\n` +
      `• सर्वोत्तम विकल्प: यात्रा के लिए सबसे उत्तम समय अक्टूबर से दिसंबर (साफ आकाश, कंचनजंगा दृश्य) या मार्च से मई (रोडोडेंड्रोन फूल) माना जाता है।`,
    answer_en: `🌧️ Traveling to Sikkim during Monsoon / Rainy Season (July–August):\n\n` +
      `• Caution: Sikkim receives heavy orographic rainfall throughout July and August.\n` +
      `• Road Hazard Warning: Landslides frequently disrupt highway NH-10 (connecting Siliguri to Gangtok) and remote North Sikkim mountain routes.\n` +
      `• Recommendation: If you are looking for clear views of Mount Kanchenjunga or extensive road circuits, avoid peak monsoon.\n` +
      `• Prime Alternative: Plan your visit between October and December (crystal blue skies and majestic Himalayan vistas) or March to May (flourishing spring blossoms).`,
    topic: 'Monsoon Travel Advisory & Mountain Weather Guidelines'
  }
];

module.exports = {
  MASTER_KNOWLEDGE
};
