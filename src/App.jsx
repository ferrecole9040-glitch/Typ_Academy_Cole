import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import extraLessons from "./extraLessons.js";
import longTypingTexts from "./typingTexts.js";
import AcademyPro, { recordTypingErrors, recordTypingAttempt, recordCompletedLesson } from "./AcademyPro.jsx";

const supabaseUrl = String(import.meta.env.VITE_SUPABASE_URL || "").trim().replace(/\/$/, "");
const supabaseKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();
const validSupabaseUrl = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(supabaseUrl);
const supabaseConfigError = !supabaseUrl || !supabaseKey
  ? "De online accountverbinding is nog niet volledig ingesteld."
  : !validSupabaseUrl
    ? "De Supabase Project URL is ongeldig. Gebruik de Project URL die eindigt op .supabase.co (niet de dashboardlink)."
    : "";
const supabase = validSupabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const starterLessons = [
  { id: 1, chapter: "Hoofdstuk 1 · De basis", title: "De basisrij", level: "Beginner", text: "fff jjj fff jjj fj fj jf jf", explain: "Plaats je linker wijsvinger op F en je rechter wijsvinger op J. Voel de kleine streepjes op beide toetsen. Laat je vingers na elke aanslag terugkeren naar de basisrij." },
  { id: 2, chapter: "Hoofdstuk 1 · De basis", title: "Alle vingers op de basisrij", level: "Beginner", text: "asdf jkl; asdf jkl; alsk dalk fall", explain: "Plaats je vingers op A S D F en J K L ;. Je duimen rusten boven de spatiebalk. Houd je polsen ontspannen." },
  { id: 3, chapter: "Hoofdstuk 1 · De basis", title: "Korte woorden", level: "Beginner", text: "als dak jas kaas fall sla", explain: "Typ korte woorden zonder naar je toetsenbord te kijken. Kijk naar het scherm en gebruik de juiste vingers." },
  { id: 4, chapter: "Hoofdstuk 2 · Nieuwe toetsen", title: "De bovenste rij", level: "Starter", text: "qwer uiop twee roep wie weet", explain: "Reik vanuit de basisrij naar de bovenste rij. Breng je vingers na iedere toets terug naar hun rustpositie." },
  { id: 5, chapter: "Hoofdstuk 2 · Nieuwe toetsen", title: "De onderste rij", level: "Starter", text: "zxcv nm,./ zacht mens van zee", explain: "Beweeg je vingers naar de onderste rij zonder je handen te verplaatsen. Oefen rustig en nauwkeurig." },
  { id: 6, chapter: "Hoofdstuk 3 · Vlot typen", title: "Zinnen typen", level: "Gevorderd", text: "De zon schijnt vandaag. Ik typ rustig en precies.", explain: "Combineer alle rijen in volledige zinnen. Let op hoofdletters, spaties en leestekens." },
  { id: 7, chapter: "Hoofdstuk 3 · Vlot typen", title: "Tempo en ritme", level: "Gevorderd", text: "Rustig typen helpt je om steeds sneller en nauwkeuriger te worden.", explain: "Zoek een gelijkmatig ritme. Snelheid komt vanzelf wanneer je bewegingen zekerder worden." }
];

// Individuele lesfiches: elke les krijgt een eigen leerdoel, uitleg en aandachtspunt.
const lessonUpgrades = {
  1:{title:"De basisrij: F en J vinden",goal:"De twee herkenningspunten van de basisrij voelen en je wijsvingers correct plaatsen.",explain:"Leg je linkerwijsvinger op F en je rechterwijsvinger op J. De kleine voelbare streepjes helpen je de juiste positie te vinden zonder naar je toetsenbord te kijken. Laat de andere vingers ontspannen naast je wijsvingers rusten. Na elke aanslag keer je terug naar deze beginpositie.",mistake:"Je hele hand verplaatsen in plaats van alleen de aangewezen vinger.",focus:"F en J herkennen en terugkeren naar de basispositie."},
  2:{title:"Alle vingers op de basisrij",goal:"Alle acht vingers op hun eigen basis toetsen plaatsen en daar gecontroleerd laten starten en eindigen.",explain:"Plaats links je vingers op A, S, D en F en rechts op J, K, L en de toets rechts daarvan. Je wijsvingers staan bij F en J. Houd je handen ontspannen en laat je duimen comfortabel boven de spatiebalk rusten. Beweeg per aanslag vooral de bedoelde vinger.",mistake:"Vingers optillen of verschuiven die niet nodig zijn voor de toets.",focus:"Vingerplaatsing en onafhankelijke vingerbeweging."},
  3:{title:"Eerste woorden vanaf de basisrij",goal:"Korte herkenbare woorden typen terwijl je vingers zo veel mogelijk vanuit de basisrij bewegen.",explain:"Gebruik de basisrij als vertrekpunt. Kijk naar het voorbeeldwoord, zoek de letters met je vingers en kijk daarna weer naar het scherm. Neem tussen woorden een korte, gelijkmatige spatie. Het doel is niet snelheid, maar een correcte beweging bij iedere letter.",mistake:"Naar het toetsenbord kijken na elke letter en daardoor je ritme verliezen.",focus:"Korte woorden, spaties en terugkeren naar de basisrij."},
  4:{title:"De bovenste rij ontdekken",goal:"Vanuit de basisrij gecontroleerd naar de bovenste rij reiken en terugkeren.",explain:"De bovenste rij ligt net boven de basisrij. Reik met de vinger die bij de toets hoort, houd de rest van je hand rustig en keer na de aanslag terug naar de basispositie. Oefen eerst langzaam zodat je de afstand en richting leert voelen.",mistake:"De volledige hand naar boven schuiven in plaats van één vinger te laten reiken.",focus:"Gerichte reikbewegingen naar de bovenste rij."},
  5:{title:"De onderste rij ontdekken",goal:"De onderste rij bereiken zonder je handpositie kwijt te raken.",explain:"Beweeg de juiste vinger vanuit de basisrij naar beneden en breng hem daarna terug. Houd je polsen ontspannen en vermijd grote handbewegingen. Let extra op toetsen die dicht bij elkaar liggen: nauwkeurige plaatsing is belangrijker dan tempo.",mistake:"Je hand laten zakken of draaien waardoor je startpositie verdwijnt.",focus:"Gecontroleerd reiken naar de onderste rij."},
  6:{title:"Volledige zinnen typen",goal:"De drie toetsenbordrijen combineren in korte zinnen met hoofdletters en leestekens.",explain:"Een zin vraagt meer dan losse letters: je wisselt tussen woorden, spaties en leestekens. Lees de zin eerst kort door. Gebruik Shift voor de hoofdletter en blijf na elke beweging naar het scherm kijken. Houd een gelijkmatig ritme aan.",mistake:"Te snel beginnen en spaties of leestekens overslaan.",focus:"Letterrijen combineren, spaties en interpunctie."},
  7:{title:"Een gelijkmatig typetempo",goal:"Een comfortabel ritme vinden en nauwkeurigheid behouden terwijl je tempo geleidelijk stabieler wordt.",explain:"Probeer niet zo snel mogelijk te typen. Kies een tempo waarbij je elke toets bewust en correct raakt. Als je een fout maakt, herstel rustig en hervat je ritme. Een gelijkmatige aanslag is een betere basis voor snelheid dan gehaaste bewegingen.",mistake:"Versnellen zodra je een bekende reeks ziet en daardoor fouten maken.",focus:"Ritme, controle en nauwkeurigheid."},
  8:{title:"Basisrijpatroon: links en rechts afwisselen",goal:"De linker- en rechterhand afwisselend gebruiken zonder de basispositie te verliezen.",explain:"Deze oefening wisselt patronen aan beide kanten van de basisrij af. Houd je wijsvingers bij de herkenningsstreepjes en beweeg alleen de vinger die nodig is. Na elke toets keer je terug naar je startpositie. Probeer het patroon als groepjes te herkennen.",mistake:"De vingers laten zweven of de handen van hun vaste plek laten glijden.",focus:"Afwisseling tussen linker- en rechterhand."},
  9:{title:"Basisrijpatroon: gecontroleerd terugtypen",goal:"Bekende basisrijcombinaties in beide richtingen typen met een vaste vingerverdeling.",explain:"Je oefent dezelfde lettergroepen vooruit en achteruit. Dat helpt je niet alleen toetsen te vinden, maar ook de terugweg gecontroleerd uit te voeren. Houd de beweging klein en laat elke vinger zijn eigen toetsen bedienen.",mistake:"Een reeks uit het hoofd typen met één of twee vingers.",focus:"Vingerverdeling en omgekeerde patronen."},
  10:{title:"Basisrij combineren tot korte woorden",goal:"Losse basisrijletters verbinden tot herkenbare combinaties en korte woorden.",explain:"Nu staan de letters niet meer alleen in vaste rijtjes. Je schakelt tussen verschillende vingers om kleine woordvormen te typen. Denk aan de volgende letter, maar houd je blik op het scherm. Keer na een reikbeweging terug naar de basisrij.",mistake:"De hele hand verschuiven wanneer twee opeenvolgende letters verder uit elkaar staan.",focus:"Overgangen tussen basisrijtoetsen."},
  11:{title:"Vlottere basisrijcombinaties",goal:"Verschillende lettervolgordes op de basisrij nauwkeurig uitvoeren.",explain:"De lettergroepen veranderen telkens. Lees een klein stukje vooruit en bereid de volgende vingerbeweging voor zonder je handen te verplaatsen. Houd je aanslagen licht en gelijkmatig. Als een combinatie lastig voelt, vertraag dan en herhaal de beweging correct.",mistake:"Letters gokken op basis van het woordbeeld in plaats van de juiste vinger te gebruiken.",focus:"Wisselende lettercombinaties en handstabiliteit."},
  12:{title:"Basisrij automatiseren",goal:"De basisrijtoetsen vlotter vinden en met minder bewuste zoekbewegingen typen.",explain:"Je herhaalt nu bekende toetsen in afwisselende volgordes. Herhaling helpt je vingers de afstanden beter te onthouden. Blijf wel bewust de juiste vinger gebruiken; automatiseren betekent niet dat je slordig typt. Neem korte pauzes als je handen gespannen raken.",mistake:"De herhaling op snelheid uitvoeren terwijl de vingerplaatsing niet klopt.",focus:"Consistente vingerkeuze en spiergeheugen."},
  13:{title:"Bovenste rij: eerste reikbewegingen",goal:"De toetsen van de bovenste rij met de juiste vinger bereiken en daarna terugkeren.",explain:"Je oefent de bovenste rij in kleine groepen. Vertrek telkens vanuit de basisrij, reik met één vinger naar de doeltoets en keer terug. De wijsvingers bedienen meerdere toetsen; gebruik daarom de kleurengids als je twijfelt welke vinger hoort bij een toets.",mistake:"Een toets met de dichtstbijzijnde vinger aanslaan in plaats van met de toegewezen vinger.",focus:"Bovenste rij en correcte vinger-toetskoppeling."},
  14:{title:"Bovenste rij: woorden vormen",goal:"De bovenste rij combineren met bekende letters tot herkenbare woordpatronen.",explain:"De oefening bevat lettercombinaties die je in woorden tegenkomt. Denk niet aan elke letter als een aparte opdracht: herken kleine groepen, maar blijf de juiste vinger gebruiken. Na elke reikbeweging keer je terug naar de basisrij.",mistake:"De hand naar voren schuiven bij meerdere bovenste-rijletters na elkaar.",focus:"Bovenste rij in woordcombinaties."},
  15:{title:"Bovenste rij: afwisselende combinaties",goal:"Vlot wisselen tussen toetsen op de bovenste rij en de basisrij.",explain:"Je combineert nu bovenste-rijtoetsen met vertrouwde basisrijletters. Houd je polsen rustig en laat je vingers afzonderlijk bewegen. Kijk naar de tekst en gebruik de voelbare markeringen op F en J om je basispositie terug te vinden.",mistake:"Na een bovenste-rijtoets vergeten terug te keren naar de basispositie.",focus:"Rijwissels met behoud van de basispositie."},
  16:{title:"Bovenste rij: letterreeksen uitbreiden",goal:"De bovenste rij in verschillende volgordes aanslaan en steeds naar de basisrij terugkeren.",explain:"Je oefent bovenste-rijtoetsen in wisselende combinaties. Vertrek vanuit je basispositie en gebruik de vinger die bij elke toets hoort. Neem na een reeks even de tijd om te voelen of je handen nog goed staan.",mistake:"Meerdere toetsen na elkaar met één vinger proberen te bereiken.",focus:"Bovenste rij en vaste vingerverdeling."},
  17:{title:"Bovenste rij toepassen in een zin",goal:"De bovenste rij gebruiken in een korte zin en tegelijk je blik op het scherm houden.",explain:"Je past de bovenste rij toe in gewone tekst. Lees de zin eerst, typ daarna in een rustig tempo en let op de spaties. Gebruik de kleurengids als je twijfelt welke vinger een toets bedient.",mistake:"Bij het typen van een woord terugvallen op tweevinger-typen.",focus:"Bovenste rij in doorlopende tekst."},
  18:{title:"Onderste rij: eerste bewegingen",goal:"De onderste rij bereiken met kleine, gecontroleerde vingerbewegingen.",explain:"De onderste rij ligt onder je basispositie. Beweeg alleen de benodigde vinger naar beneden en keer daarna terug. Houd je hand ontspannen en laat je pols niet meebewegen met elke aanslag.",mistake:"Je hand naar beneden trekken in plaats van de vinger afzonderlijk te bewegen.",focus:"Onderste rij en terugkeer naar de basis."},
  19:{title:"Onderste rij: korte woordpatronen",goal:"De onderste rij herkennen in korte woorden en de juiste vinger kiezen.",explain:"Zoek eerst de letters in elk woord. Gebruik de toegewezen vinger en houd je andere vingers dicht bij hun rustpositie. Typ de woorden in een gelijkmatig ritme en controleer vooral de overgangen tussen letters.",mistake:"De dichtstbijzijnde vinger gebruiken wanneer een toets verder weg ligt.",focus:"Letterherkenning en vingerkeuze op de onderste rij."},
  20:{title:"Onderste rij: langere combinaties",goal:"Meerdere onderste-rijletters combineren met basisrijletters.",explain:"Je wisselt tussen de onderste en de basisrij. Maak elke beweging bewust: reik, sla aan en keer terug. Probeer niet met je hele hand te schuiven wanneer twee letters na elkaar op verschillende rijen staan.",mistake:"Je basispositie verliezen na een reeks onderste-rijletters.",focus:"Wisselen tussen onderste rij en basisrij."},
  21:{title:"Onderste rij: woorden nauwkeurig typen",goal:"Woorden met verschillende onderste-rijletters nauwkeurig typen.",explain:"De woorden vragen om verschillende vingerbewegingen. Kijk naar het woord op het scherm en laat je vingers de toetsen vinden. Houd je aanslagen licht en maak de spatie tussen woorden duidelijk.",mistake:"Te veel spanning in je handen zetten bij minder vertrouwde letters.",focus:"Nauwkeurige woordvorming en ontspannen handen."},
  22:{title:"Onderste rij: toepassen in tekst",goal:"De onderste rij vlot toepassen in een volledige zin.",explain:"Je gebruikt de onderste rij nu in een natuurlijke zin. Denk aan de juiste vinger, maar probeer niet elke letter apart te analyseren. Werk in kleine woordgroepen en houd een comfortabel ritme aan.",mistake:"Snelheid forceren wanneer een woord lastig wordt.",focus:"Onderste rij in doorlopende zinnen."},
  23:{title:"Veelgebruikte woorden: basiswoorden",goal:"Veelvoorkomende korte woorden als herkenbare gehelen leren typen.",explain:"Woorden zoals lidwoorden en persoonlijke voornaamwoorden komen vaak voor. Herken het woordbeeld, maar blijf de juiste vingers gebruiken. Typ elk woord volledig en plaats daarna één duidelijke spatie.",mistake:"Letters overslaan omdat het woord zo bekend lijkt.",focus:"Korte functiewoorden en spaties."},
  24:{title:"Veelgebruikte woorden: vlot schakelen",goal:"Snel en nauwkeurig wisselen tussen veelvoorkomende korte woorden.",explain:"Je oefent woorden die vaak naast elkaar in zinnen staan. Probeer de woorden als aparte eenheden te herkennen. Houd je ritme gelijk en laat je vingers na elke aanslag hun normale positie terugvinden.",mistake:"Woorden aan elkaar typen zonder duidelijke spatie.",focus:"Woordherkenning en gelijkmatige spaties."},
  25:{title:"Veelgebruikte woorden: voorzetsels",goal:"Veelvoorkomende verbindingswoorden correct typen.",explain:"Voorzetsels verbinden woorden en geven relaties aan. Ze zijn vaak kort, maar bevatten verschillende vingerwissels. Lees het woord kort vooruit en typ het zonder je blik naar het toetsenbord te verplaatsen.",mistake:"Kleine woorden onnauwkeurig typen omdat je ze te eenvoudig vindt.",focus:"Korte woorden met gevarieerde lettercombinaties."},
  26:{title:"Veelgebruikte woorden: langere woordvormen",goal:"Langere veelvoorkomende woorden met een stabiel ritme typen.",explain:"Deze woorden bevatten meer letterwissels. Verdeel ze in herkenbare klank- of lettergroepen en typ rustig door. Probeer elke aanslag even gecontroleerd te houden, ook aan het einde van een langer woord.",mistake:"Het begin van een woord nauwkeurig typen en het einde afraffelen.",focus:"Langere woorden en gelijkmatig ritme."},
  27:{title:"Veelgebruikte woorden: tijd en volgorde",goal:"Woorden over tijd en volgorde vlot herkennen en typen.",explain:"Je oefent woorden die vaak in dagelijkse teksten voorkomen. Herken de volledige woordvorm en let op de juiste volgorde van letters. Neem bij twijfel een rustiger tempo in plaats van te gokken.",mistake:"Letters verwisselen in woorden met vergelijkbare letterpatronen.",focus:"Woordvolgorde en nauwkeurige letterreeksen."},
  28:{title:"Hoofdletters: Shift met de juiste hand",goal:"Hoofdletters typen door Shift met de tegenovergestelde hand te bedienen.",explain:"Voor een hoofdletter houd je Shift ingedrukt terwijl je de letter met de andere hand aanslaat. Zo hoeven twee vingers van dezelfde hand niet tegelijk twee toetsen te bedienen. Laat Shift los zodra de hoofdletter is getypt.",mistake:"Shift en de letter met dezelfde hand tegelijk proberen in te drukken.",focus:"Tweehandige coördinatie bij Shift."},
  29:{title:"Hoofdletters aan het begin van zinnen",goal:"Elke zin correct met een hoofdletter beginnen.",explain:"Een nieuwe zin begint met een hoofdletter. Gebruik Shift voor de eerste letter en typ de rest van de zin normaal. Let ook op de punt aan het einde, zodat je de volledige zin correct overneemt.",mistake:"De hoofdletter vergeten na een punt of Shift te lang ingedrukt houden.",focus:"Hoofdletters aan het begin van zinnen."},
  30:{title:"Hoofdletters in namen en plaatsen",goal:"Hoofdletters correct gebruiken bij eigennamen en plaatsnamen.",explain:"Namen van personen, steden en landen beginnen met een hoofdletter. Zoek de hoofdletter op de juiste plaats in het woord en gebruik Shift met de tegenovergestelde hand. Let op dat de rest van het woord kleine letters blijft.",mistake:"Een hoofdletter op de verkeerde letter zetten of onnodig meerdere hoofdletters typen.",focus:"Eigennamen en hoofdlettergebruik."},
  31:{title:"Hoofdletters in volledige zinnen",goal:"Hoofdletters combineren met gewone tekst zonder je typetempo te verliezen.",explain:"Je gebruikt Shift op het juiste moment en gaat daarna meteen terug naar normaal typen. Houd je vingers dicht bij de basisrij en bereid de volgende letter voor terwijl je de tekst blijft volgen.",mistake:"Na het gebruik van Shift je handpositie verliezen.",focus:"Hoofdletters combineren met vloeiende zinnen."},
  32:{title:"Hoofdletters automatiseren",goal:"Hoofdletters op een natuurlijke en consistente manier typen.",explain:"Je herhaalt hoofdletters in verschillende zinscontexten. Probeer de Shift-beweging steeds op dezelfde ontspannen manier uit te voeren. Controleer achteraf of iedere zin en naam de juiste hoofdletter heeft.",mistake:"Shift onnodig lang vasthouden waardoor volgende letters ook hoofdletters worden.",focus:"Consistent en ontspannen Shift-gebruik."},
  33:{title:"Leestekens: komma en vraagteken",goal:"Komma's en vraagtekens op de juiste plaats typen.",explain:"Een komma geeft vaak een korte pauze in een zin. Een vraagteken sluit een rechtstreekse vraag af. Lees de zin eerst en let op de plaats van het leesteken. De toetscombinatie kan verschillen per toetsenbordindeling.",mistake:"Het leesteken vergeten of op de verkeerde plaats zetten.",focus:"Komma's en vraagtekens."},
  34:{title:"Leestekens: dubbele punt",goal:"Een dubbele punt correct gebruiken en typen.",explain:"Een dubbele punt kondigt vaak een uitleg, opsomming of citaat aan. Typ de woorden vóór en na het teken nauwkeurig. Gebruik de juiste toetscombinatie voor jouw toetsenbordindeling en controleer de spatie erna.",mistake:"Een dubbele punt verwarren met een puntkomma of de spatie vergeten.",focus:"Dubbele punten en spaties."},
  35:{title:"Leestekens: volgorde in zinnen",goal:"Meerdere leestekens in een logische volgorde typen.",explain:"In een volledige zin kunnen komma's en punten samen voorkomen. Volg de tekst precies en laat elk leesteken op zijn eigen plaats staan. Neem extra tijd bij overgangen van letters naar leestekens.",mistake:"Leestekens vervangen door een ander teken dat op het toetsenbord in de buurt zit.",focus:"Interpunctie in volledige zinnen."},
  36:{title:"Leestekens: vragen en uitroepen",goal:"Vraagtekens en uitroeptekens juist toepassen in korte tekst.",explain:"Een vraag eindigt met een vraagteken; een uitroep kan met een uitroepteken eindigen. Let op het verschil en typ het teken pas nadat je de volledige zin hebt gelezen.",mistake:"Een vraagteken en uitroepteken verwisselen of beide vergeten.",focus:"Verschillende zinsafsluitingen."},
  37:{title:"Leestekens: punten en tekstcontrole",goal:"Zinnen correct afsluiten met een punt en de volledige tekst nakijken.",explain:"Een punt sluit een gewone mededelende zin af. Na de punt volgt meestal een spatie en daarna begint een nieuwe zin met een hoofdletter. Controleer bij het overtypen zowel de tekens als de spaties.",mistake:"Een punt direct tegen het volgende woord typen of de hoofdletter vergeten.",focus:"Punten, spaties en nieuwe zinnen."},
  38:{title:"Cijfers: de cijferreeks verkennen",goal:"Cijfers in de juiste volgorde typen en de cijferpositie op het toetsenbord leren vinden.",explain:"Oefen eerst de cijferreeks in kleine groepjes. De cijfers staan boven de letterrij, maar de precieze aanslag kan afhangen van je toetsenbordindeling en Shift-toets. Kijk naar het scherm en houd je handen ontspannen.",mistake:"De verkeerde cijferpositie aanslaan doordat je te ver naar links of rechts schuift.",focus:"Cijferherkenning en vaste handpositie."},
  39:{title:"Cijfers in een eenvoudige code",goal:"Cijfers en letters afwisselen zonder de volgorde te verliezen.",explain:"Deze oefening combineert cijfers met letters. Lees de volledige combinatie eerst door en typ daarna stap voor stap. Let erop dat je na een cijfer weer vlot naar de lettertoetsen terugkeert.",mistake:"Een cijfer overslaan of een letter op de verkeerde plaats zetten.",focus:"Wisselen tussen cijfers en letters."},
  40:{title:"Cijfers in datums",goal:"Een datum met cijfers en letters nauwkeurig overtypen.",explain:"Datums bevatten cijfers, spaties en vaak een maandnaam. Controleer de volgorde van dag en maand en let op de spatie tussen de onderdelen. Typ elk onderdeel volledig voordat je verdergaat.",mistake:"Cijfers omwisselen of een spatie tussen datumonderdelen vergeten.",focus:"Datums en gemengde tekst."},
  41:{title:"Cijfers in rekenzinnen",goal:"Cijfers en rekentekens correct in een korte zin verwerken.",explain:"Je oefent getallen samen met woorden en rekensymbolen. Volg de tekst precies; probeer de berekening niet uit je hoofd te verbeteren. Het gaat om het nauwkeurig overtypen van alle tekens.",mistake:"Een rekenteken vervangen door een ander teken of een spatie vergeten.",focus:"Cijfers, rekentekens en spaties."},
  42:{title:"Cijfers: langere reeksen",goal:"Een langere reeks getallen stabiel en zonder verwisselingen typen.",explain:"Bij langere reeksen kan je gemakkelijk een cijfer overslaan. Werk in kleine groepjes en houd je ogen op de voorbeeldtekst. Controleer na afloop de volgorde van elk getal.",mistake:"Een cijfer dubbel typen of een reeks te snel proberen af te werken.",focus:"Cijferreeksen en foutcontrole."},
  43:{title:"Lettercombinaties met sch",goal:"Veelvoorkomende lettergroepen zoals sch herkennen en vloeiend typen.",explain:"In het Nederlands komen vaste lettergroepen vaak samen voor. Herken de combinatie als een patroon, maar gebruik voor iedere letter de juiste vinger. Oefen rustig tot de overgang natuurlijker aanvoelt.",mistake:"Letters in een bekende combinatie overslaan omdat je het woord al herkent.",focus:"Veelvoorkomende lettergroepen en nauwkeurige overgangen."},
  44:{title:"Lettercombinaties met str en spr",goal:"Overgangen tussen medeklinkers in langere woorden beheersen.",explain:"Combinaties met meerdere medeklinkers vragen nauwkeurige vingerwissels. Verdeel het woord in kleine delen en houd een gelijkmatig ritme aan. Laat je vingers niet op het toetsenbord rusten terwijl je de volgende toets zoekt.",mistake:"De medeklinkers in de combinatie verwisselen.",focus:"Medeklinkerclusters en vingercoördinatie."},
  45:{title:"Lettercombinaties in langere woorden",goal:"Langere woorden met verschillende letterwissels correct typen.",explain:"Lange woorden worden makkelijker wanneer je ze in herkenbare stukken leest. Typ elk deel nauwkeurig en verbind de delen zonder extra spaties. Kijk vooruit naar de volgende letters, maar behoud je comfortabele tempo.",mistake:"Een lettergroep overslaan wanneer je van het ene woorddeel naar het andere gaat.",focus:"Woorddelen en vloeiende overgangen."},
  46:{title:"Lettercombinaties en klanken",goal:"Verschillende klankgroepen in woorden herkennen en foutloos overtypen.",explain:"Letters werken samen om klanken te vormen. Let op de volgorde van de letters en op combinaties die op elkaar lijken. Gebruik je vingers bewust en controleer vooral de middelste letters van langere woorden.",mistake:"Een letter verwisselen met een andere letter uit een vergelijkbare klankgroep.",focus:"Lettervolgorde en klankgroepen."},
  47:{title:"Lettercombinaties toepassen",goal:"Geleerde letterpatronen in een natuurlijke zin gebruiken.",explain:"Je brengt verschillende lettercombinaties samen in een zin. Lees de zin eerst globaal en typ daarna woord voor woord. Houd de spaties gelijk en laat je handen terugkeren naar de basispositie.",mistake:"Alle aandacht op moeilijke woorden richten en gewone woorden onnauwkeurig typen.",focus:"Combinaties toepassen in doorlopende tekst."},
  48:{title:"Lange zinnen: rustig beginnen",goal:"Een volledige zin typen met een gelijkmatig tempo en correcte spaties.",explain:"Lees de hele zin voordat je begint. Verdeel hem daarna in korte woordgroepen. Na elke komma of punt kun je heel even vooruitkijken naar het volgende deel. Probeer niet te versnellen wanneer je de zin herkent.",mistake:"De laatste woorden sneller typen en daardoor fouten maken.",focus:"Zinsritme en woordgroepen."},
  49:{title:"Lange zinnen: comfortabel typen",goal:"Een langere zin typen met een ontspannen houding en stabiele vingerbewegingen.",explain:"Bij langere zinnen is comfort belangrijk. Houd je schouders los, polsen neutraal en vingers dicht bij het toetsenbord. Neem indien nodig een korte pauze voordat je verdergaat.",mistake:"Je polsen laten rusten op een scherpe rand of je schouders optrekken.",focus:"Comfortabele houding tijdens langere tekst."},
  50:{title:"Lange zinnen: blik op het scherm",goal:"De tekst blijven volgen zonder naar het toetsenbord te kijken.",explain:"Gebruik de voelbare markeringen op F en J om je basispositie terug te vinden. Lees steeds een klein stukje vooruit en typ dat stukje. Als je een fout maakt, herstel rustig en hervat je aandacht op de tekst.",mistake:"Steeds naar je handen kijken en daardoor de plaats in de zin verliezen.",focus:"Visuele aandacht en blind typen."},
  51:{title:"Lange zinnen: nauwkeurigheid eerst",goal:"Een zin nauwkeurig overtypen zonder snelheid boven controle te plaatsen.",explain:"Nauwkeurigheid is de basis van efficiënt typen. Kies een tempo waarbij je hoofdletters, spaties en leestekens correct kunt aanslaan. Je kunt later geleidelijk versnellen wanneer de bewegingen betrouwbaar zijn.",mistake:"Snelheid als enige maatstaf gebruiken.",focus:"Nauwkeurigheid en volledige zinscontrole."},
  52:{title:"Lange zinnen: zelfstandig toepassen",goal:"Een langere zin zelfstandig en met een constante techniek afronden.",explain:"Gebruik alles wat je eerder hebt geoefend: basispositie, vingerverdeling, spaties en leestekens. Lees vooruit in korte stukken en houd je ritme tot het einde vast.",mistake:"Je techniek vergeten zodra de zin langer wordt.",focus:"Zelfstandige toepassing van de typtechniek."},
  53:{title:"Ritme: een rustig tikpatroon",goal:"Een regelmatig aanslagritme ontwikkelen met korte herhalende patronen.",explain:"Een goed ritme voelt gelijkmatig aan. Probeer de toetsen niet harder of sneller aan te slaan dan nodig. Houd de tussenruimte tussen aanslagen zo constant mogelijk en blijf ontspannen.",mistake:"Het ritme versnellen bij bekende patronen en vertragen bij onbekende letters.",focus:"Gelijkmatige aanslagen."},
  54:{title:"Ritme: soepel schakelen",goal:"Verschillende woorden verbinden zonder onnodige stops.",explain:"Soepel typen betekent dat je vingers vlot van de ene toets naar de andere gaan. Kijk een paar letters vooruit en houd je bewegingen klein. Een korte denkpauze is prima; forceer geen snelheid.",mistake:"Te veel spanning opbouwen om de tekst sneller af te werken.",focus:"Vloeiende overgangen tussen woorden."},
  55:{title:"Ritme: tempo vasthouden",goal:"Een comfortabel tempo van begin tot einde van een oefening aanhouden.",explain:"Begin op een tempo dat je goed beheerst. Probeer dat tempo vast te houden in plaats van telkens te versnellen. Als een moeilijk woord verschijnt, blijf rustig en hervat daarna je normale ritme.",mistake:"Te snel starten en halverwege sterk vertragen.",focus:"Tempoverdeling over de volledige oefening."},
  56:{title:"Ritme: nauwkeurigheid vóór snelheid",goal:"Een vlotter tempo opbouwen zonder de nauwkeurigheid te laten dalen.",explain:"Snelheid groeit wanneer je correcte bewegingen herhaalt. Meet je vooruitgang samen met je nauwkeurigheid. Als je meer fouten maakt, verlaag dan tijdelijk je tempo en herstel de juiste techniek.",mistake:"Een hoger WPM-resultaat nastreven terwijl het aantal fouten stijgt.",focus:"Balans tussen snelheid en nauwkeurigheid."},
  57:{title:"Ritme: een sterke afsluiting",goal:"Een oefening met controle en een gelijkmatig ritme voltooien.",explain:"Houd je aandacht bij de volledige tekst, niet alleen bij de volgende letter. Adem rustig, houd je handen ontspannen en typ de laatste woorden met dezelfde zorg als de eerste.",mistake:"Aan het einde van een oefening verslappen en de laatste woorden slordig typen.",focus:"Constante kwaliteit tot de laatste aanslag."},
  58:{title:"Precisie: moeilijke woorden controleren",goal:"Lange en minder vertrouwde woorden letter voor letter nauwkeurig typen.",explain:"Bij moeilijke woorden helpt het om eerst de volledige woordvorm te bekijken. Let op de volgorde van de letters en typ zonder te gokken. Een rustig tempo maakt het makkelijker om elke aanslag te controleren.",mistake:"Een woord op basis van klank typen en letters overslaan.",focus:"Spellingpatronen en nauwkeurige lettervolgorde."},
  59:{title:"Precisie: techniek en ontspanning",goal:"De juiste toetsen aanslaan zonder onnodige spanning in handen en polsen.",explain:"Nauwkeurig typen vraagt controle, niet kracht. Houd je handen ontspannen en maak kleine bewegingen. Laat je vingers na elke aanslag terugkeren naar hun natuurlijke positie.",mistake:"Toetsen harder indrukken wanneer je extra precies probeert te zijn.",focus:"Lichte aanslag en ontspannen techniek."},
  60:{title:"Precisie: langzaam is soms beter",goal:"Bewust vertragen wanneer een tekst moeilijk is en zo fouten voorkomen.",explain:"Een correcte langzame poging levert meer op dan een snelle reeks met veel fouten. Lees eerst het woord, bepaal de lettervolgorde en typ daarna. Wanneer het goed gaat, kun je later je tempo voorzichtig verhogen.",mistake:"Een moeilijk woord forceren in plaats van het rustig op te bouwen.",focus:"Bewuste controle bij lastige woorden."},
  61:{title:"Precisie: alle vingers samenwerken",goal:"De volledige vingerverdeling gebruiken bij afwisselende toetsen.",explain:"Je handen werken samen, maar elke vinger heeft een eigen taak. Laat de juiste vinger naar de toets bewegen en houd de andere vingers klaar bij de basisrij. Gebruik de kleurengids om de verdeling opnieuw te controleren.",mistake:"Terugvallen op één favoriete vinger voor meerdere toetsen.",focus:"Volledige vingerverdeling."},
  62:{title:"Precisie: kwaliteit als vaste gewoonte",goal:"Een betrouwbare typtechniek combineren met aandacht en herhaling.",explain:"Kwaliteit ontstaat door herhaalde correcte bewegingen. Lees de tekst zorgvuldig, houd je houding ontspannen en controleer na afloop waar fouten ontstonden. Herhaal vooral de patronen die nog onzeker voelen.",mistake:"Een oefening afronden zonder te bekijken welke fouten terugkomen.",focus:"Zelfcontrole en gerichte herhaling."},
  63:{title:"Meesterschap: techniek en ritme combineren",goal:"De basisvaardigheden combineren in een vloeiende typopdracht.",explain:"Je combineert vingerplaatsing, rijwissels, spaties en ritme. Lees de tekst vooruit en werk in korte woordgroepen. Houd je tempo comfortabel en behoud dezelfde techniek van begin tot einde.",mistake:"Een onderdeel van de techniek loslaten wanneer je op ritme let.",focus:"Gecombineerde typtechniek."},
  64:{title:"Meesterschap: rustig bij moeilijke woorden",goal:"Ook bij complexe woorden een beheerste en nauwkeurige aanpak behouden.",explain:"Een ervaren typist blijft rustig wanneer een woord lastig wordt. Kijk naar de lettervolgorde, gebruik de juiste vingers en hervat je ritme na het moeilijke woord. Een korte vertraging is geen probleem.",mistake:"In paniek versnellen of meerdere toetsen tegelijk proberen te corrigeren.",focus:"Zelfcontrole bij moeilijke woorden."},
  65:{title:"Meesterschap: variatie in teksten",goal:"Je techniek toepassen op verschillende soorten woorden en zinnen.",explain:"Verschillende teksten vragen verschillende bewegingen. Blijf de basisregels gebruiken, ook wanneer de woorden minder vertrouwd zijn. Let op hoofdletters, leestekens en spaties.",mistake:"Alleen goed kunnen typen wanneer de tekst bekende woorden bevat.",focus:"Veelzijdigheid en aanpassing."},
  66:{title:"Meesterschap: vooruitgang herkennen",goal:"Een langere oefening opdelen in haalbare stukken en consistent blijven.",explain:"Vooruitgang bestaat uit kleine verbeteringen. Richt je tijdens het typen op het volgende tekstdeel en houd je tempo gelijk. Vergelijk je resultaten pas na de oefening en kijk naar zowel snelheid als nauwkeurigheid.",mistake:"Je aandacht verliezen door tijdens het typen voortdurend je score te willen controleren.",focus:"Concentratie en consistente uitvoering."},
  67:{title:"Meesterschap: de basis afronden",goal:"Alle eerder geoefende vaardigheden zelfstandig toepassen.",explain:"Deze les brengt je eerdere technieken samen. Gebruik je vaste vingerverdeling, houd je handen ontspannen en typ zorgvuldig. Na afloop kun je bekijken welke onderdelen al vertrouwd zijn en welke extra oefening verdienen.",mistake:"Denken dat een afgeronde reeks betekent dat oefenen niet meer nodig is.",focus:"Zelfstandig toepassen en reflecteren."},
  68:{title:"Vingercontrole: vaste startpositie",goal:"De vingers bewust op de basisrij plaatsen voordat je begint.",explain:"Controleer eerst of je linker- en rechterhand op de juiste toetsen staan. Gebruik de markeringen op F en J en laat je andere vingers op hun basispositie rusten. Begin pas wanneer je handen ontspannen staan.",mistake:"Beginnen met je handen op een willekeurige plek.",focus:"Startpositie en vingerbewustzijn."},
  69:{title:"Vingercontrole: herhaalpatronen",goal:"Herhalende basisrijpatronen uitvoeren met dezelfde vingerverdeling.",explain:"Herhaling maakt de beweging herkenbaar. Houd elke vinger bij zijn eigen toetsen en keer steeds terug naar de basispositie. Probeer niet met je handen te schuiven om een patroon makkelijker te maken.",mistake:"Dezelfde letter met wisselende vingers typen.",focus:"Consistente vingerkeuze."},
  70:{title:"Vingercontrole: terug naar de basis",goal:"Na iedere reikbeweging de juiste basispositie terugvinden.",explain:"De basisrij is je vaste vertrekpunt. Na een toets op een andere rij keer je terug zonder naar je handen te kijken. Gebruik de voelbare markeringen als oriëntatie en houd je polsen rustig.",mistake:"Verder typen vanuit een verschoven handpositie.",focus:"Terugkeren naar de basisrij."},
  71:{title:"Vingercontrole: bewuste aanslagen",goal:"Elke letter met de aangewezen vinger aanslaan en onnodige bewegingen vermijden.",explain:"Kijk naar de kleur van de toets in de vingerbegeleiding als geheugensteun. Beweeg alleen de vinger die nodig is. Houd de rest van je hand ontspannen en laat je vingers niet onnodig hoog boven de toetsen zweven.",mistake:"Meerdere vingers tegelijk optillen terwijl slechts één nodig is.",focus:"Onafhankelijke vingerbeweging."},
  72:{title:"Vingercontrole: eigen houding nakijken",goal:"Je handpositie en ontspanning tijdens het typen zelfstandig controleren.",explain:"Stop na een korte reeks even en controleer of je vingers nog op hun plek staan. Houd je schouders laag, polsen neutraal en handen ontspannen. Herstel je positie voordat je verdergaat.",mistake:"Spanning of een verschoven handpositie negeren.",focus:"Zelfcontrole van houding en handpositie."},
  73:{title:"Lastige overgangen: links en rechts",goal:"Tussen ver uit elkaar liggende toetsen wisselen zonder je handen te verplaatsen.",explain:"Sommige woorden laten je vingers van de ene kant van het toetsenbord naar de andere bewegen. Laat de juiste vinger reiken en houd je hand als geheel stabiel. Keer terug naar de basispositie wanneer dat nodig is.",mistake:"De volledige hand naar de andere kant schuiven.",focus:"Reikbewegingen en stabiele handen."},
  74:{title:"Lastige overgangen: woorden combineren",goal:"Wisselende lettercombinaties in gewone woorden vlot uitvoeren.",explain:"Lees elk woord in kleine delen en bereid de volgende beweging voor. Laat je vingers afzonderlijk werken en houd je tempo gelijk. Wanneer een overgang moeilijk voelt, vertraag dan alleen dat deel.",mistake:"De lettervolgorde veranderen om een makkelijker beweging te maken.",focus:"Vingerwissels in woordpatronen."},
  75:{title:"Lastige overgangen: korte reeksen",goal:"Korte letterreeksen met verschillende vingerbewegingen gecontroleerd typen.",explain:"Korte reeksen zijn ideaal om de overgang tussen toetsen te oefenen. Herhaal ze met dezelfde techniek en let erop dat je na elke beweging je basispositie terugvindt.",mistake:"Een reeks steeds sneller typen zonder op de vingerverdeling te letten.",focus:"Korte patronen en herhaalbare bewegingen."},
  76:{title:"Lastige overgangen: verschillende woordvormen",goal:"Wisselen tussen verschillende vingerbewegingen in langere woorden.",explain:"Elk woord heeft zijn eigen lettervolgorde. Kijk een paar letters vooruit en houd je vingers dicht bij de toetsen. Verplaats alleen wat nodig is en houd je polsen ontspannen.",mistake:"Je vingers te ver spreiden of je polsen te draaien.",focus:"Woordvormen en efficiënte vingerbeweging."},
  77:{title:"Lastige overgangen: ontspannen blijven",goal:"Moeilijke overgangen uitvoeren zonder extra spanning op te bouwen.",explain:"Wanneer toetsen snel na elkaar wisselen, blijf je handen licht en ontspannen. Vertraag kort als dat nodig is. Correcte bewegingen zijn belangrijker dan een geforceerd tempo.",mistake:"De handen verkrampen wanneer een overgang lastig wordt.",focus:"Ontspanning bij complexe overgangen."},
  78:{title:"Shift: hoofdletters met twee handen",goal:"Shift en de letter met tegenovergestelde handen combineren.",explain:"Gebruik de linker Shift wanneer je met rechts een letter typt en de rechter Shift wanneer je met links een letter typt. Zo blijft de beweging efficiënt. Oefen beide kanten en houd je polsen recht.",mistake:"Dezelfde hand gebruiken voor Shift en de letter terwijl de andere hand vrij is.",focus:"Tweehandige Shift-coördinatie."},
  79:{title:"Shift: namen en zinsbegin",goal:"Hoofdletters op de juiste plaats in namen en zinnen typen.",explain:"Eigennamen en het begin van een zin krijgen een hoofdletter. Bereid de Shift-toets voor vlak vóór de letter en laat hem daarna los. Controleer of alleen de bedoelde letter een hoofdletter is.",mistake:"Shift te vroeg of te lang ingedrukt houden.",focus:"Hoofdletter op de juiste positie."},
  80:{title:"Shift: hoofdletters in merknamen",goal:"Hoofdletters in namen en merknamen nauwkeurig overtypen.",explain:"Sommige namen hebben een vaste schrijfwijze. Volg het voorbeeld precies en let op hoofdletters midden in een naam. Gebruik Shift met de tegenovergestelde hand en typ de overige letters normaal.",mistake:"Een naam automatisch aanpassen in plaats van exact overtypen.",focus:"Vaste schrijfwijzen en hoofdletters."},
  81:{title:"Shift: hoofdletters en leestekens",goal:"Hoofdletters en leestekens in dezelfde oefening combineren.",explain:"Je schakelt tussen Shift, gewone letters en leestekens. Lees de zin vooruit en bereid elke speciale aanslag voor. De toetscombinatie voor symbolen kan per indeling verschillen.",mistake:"Na een hoofdletter de Shift-toets niet loslaten.",focus:"Schakelen tussen hoofdletters en leestekens."},
  82:{title:"Shift: beide handen oefenen",goal:"Links en rechts Shift afwisselend gebruiken op een comfortabele manier.",explain:"Oefen beide Shift-toetsen zodat je niet afhankelijk wordt van één hand. Kies bij elke hoofdletter de Shift-toets aan de andere kant. Houd je handen dicht bij de basisrij en voorkom spanning.",mistake:"Altijd dezelfde Shift-toets gebruiken, ook wanneer dat een onhandige beweging geeft.",focus:"Flexibel en ontspannen Shift-gebruik."},
  83:{title:"Cijfers en symbolen: cijferreeksen",goal:"Cijfers op de bovenste rij in verschillende volgordes typen.",explain:"Zoek de cijfers op je eigen toetsenbordindeling. Bij sommige indelingen zijn Shift of AltGr nodig voor symbolen. Oefen eerst de cijfers afzonderlijk en typ daarna de volledige reeks.",mistake:"Aannemen dat iedere toetsenbordindeling dezelfde cijfer- en symbooltoetsen heeft.",focus:"Cijfers vinden op jouw indeling."},
  84:{title:"Cijfers en symbolen: rekentekens",goal:"Plus- en mintekens combineren met getallen en spaties.",explain:"Rekentaal bevat cijfers, spaties en symbolen. Neem de volledige uitdrukking over zoals ze verschijnt. Let op de volgorde en op de spaties rond de tekens.",mistake:"Een rekenteken overslaan of cijfers omwisselen.",focus:"Rekentekens en cijfernauwkeurigheid."},
  85:{title:"Cijfers en symbolen: bedragen",goal:"Een bedrag met valutateken, cijfers en decimaalteken nauwkeurig typen.",explain:"Bedragen vragen extra aandacht voor het valutateken en het decimaalteken. In België wordt vaak een komma als decimaalteken gebruikt. Volg de getoonde tekst exact en controleer alle cijfers.",mistake:"De komma en punt verwisselen of het valutateken vergeten.",focus:"Valutatekens en decimale notatie."},
  86:{title:"Cijfers en symbolen: versienummers",goal:"Punten en cijfers in versienummers correct overtypen.",explain:"Een versienummer bestaat uit cijfergroepen die door punten gescheiden zijn. Typ elk deel in de juiste volgorde en laat de punten op hun plaats. Verander de notatie niet.",mistake:"Een punt vergeten waardoor het versienummer verandert.",focus:"Cijfers, punten en exacte notatie."},
  87:{title:"Cijfers en symbolen: gemengde tekst",goal:"Cijfers en symbolen in een gewone zin toepassen.",explain:"Je combineert cijfer- en symbooltoetsen met gewone tekst. Bereid speciale tekens voor en keer daarna terug naar je normale vingerpositie. Raadpleeg de vingerbegeleiding als je de toetsverdeling wilt herhalen.",mistake:"Na een speciaal teken met een verkeerde vinger verder typen.",focus:"Schakelen tussen tekst en symbolen."},
  88:{title:"Leestekens: vraag en antwoord",goal:"Een vraagteken en de daaropvolgende zin correct typen.",explain:"Een vraagteken sluit een vraag af. Daarna begint een nieuwe zin met een hoofdletter. Let op de spatie na het vraagteken en typ beide zinnen als één geheel over.",mistake:"Een vraagteken gebruiken zonder de spatie of hoofdletter erna.",focus:"Vraagtekens en zinsgrenzen."},
  89:{title:"Leestekens: aanhalingstekens",goal:"Een korte uitspraak met dubbele aanhalingstekens nauwkeurig overtypen.",explain:"Aanhalingstekens tonen welke woorden letterlijk worden gezegd of geciteerd. Let op het begin en einde van het citaat. De plaats van de aanhalingstekens kan per toetsenbordindeling een andere toetscombinatie vragen.",mistake:"Een aanhalingsteken vergeten of het citaat niet correct afsluiten.",focus:"Citaattekens en exacte tekenvolgorde."},
  90:{title:"Leestekens: puntkomma",goal:"Een puntkomma herkennen en correct in een zin overnemen.",explain:"Een puntkomma verbindt twee nauw samenhangende zinsdelen. Ze is sterker dan een komma, maar minder afsluitend dan een punt. Typ het teken precies zoals het voorbeeld toont.",mistake:"Een puntkomma vervangen door een komma of dubbele punt.",focus:"Puntkomma en interpunctie."},
  91:{title:"Leestekens: tekst helder structureren",goal:"Leestekens gebruiken om een volledige zin overzichtelijk te houden.",explain:"Leestekens helpen de lezer de structuur van een tekst te begrijpen. Volg de interpunctie precies en let op de spaties eromheen. Typ de inhoud zoals ze verschijnt, zonder zelf zinnen te herschrijven.",mistake:"Een leesteken verplaatsen omdat je de zin anders zou formuleren.",focus:"Tekststructuur en nauwkeurig kopiëren."},
  92:{title:"Leestekens: haakjes en komma's",goal:"Haakjes, komma's en punten in één passage correct typen.",explain:"Haakjes plaatsen extra informatie binnen een zin. Let op zowel het openings- als het sluitingshaakje. Controleer daarna de komma's en punten rond de haakjes.",mistake:"Een haakje openen maar niet sluiten.",focus:"Haakjes en gecombineerde interpunctie."},
  93:{title:"Nauwkeurigheid: tempo onder controle",goal:"Een betrouwbaar tempo behouden wanneer de tekst uitdagender wordt.",explain:"Bij moeilijkere tekst is het belangrijk om de kwaliteit te behouden. Kies een tempo waarbij je elke letter kunt controleren. Wanneer je fouten ziet toenemen, vertraag dan en herstel je techniek.",mistake:"Je tempo blijven verhogen ondanks herhaalde fouten.",focus:"Nauwkeurigheid bij uitdagende tekst."},
  94:{title:"Nauwkeurigheid: lange woorden",goal:"Lange woorden met meerdere lettergrepen correct typen.",explain:"Lange woorden kun je mentaal opdelen in kleinere lettergroepen. Typ elke groep nauwkeurig en verbind ze zonder extra spaties. Kijk vooruit zodat je niet bij elke letter hoeft te stoppen.",mistake:"Een lettergreep overslaan of letters van plaats verwisselen.",focus:"Lange woorden en lettergreeppatronen."},
  95:{title:"Nauwkeurigheid: technische woorden",goal:"Technische en minder alledaagse woorden exact overtypen.",explain:"Technische woorden bevatten soms ongebruikelijke lettercombinaties. Lees de spelling aandachtig en typ de letters in de juiste volgorde. Ga niet af op hoe je denkt dat het woord geschreven wordt.",mistake:"Een onbekend woord automatisch vervangen door een bekender woord.",focus:"Exacte spelling van technische termen."},
  96:{title:"Nauwkeurigheid: efficiënte bewegingen",goal:"Onnodige vinger- en handbewegingen verminderen.",explain:"Een consistente techniek maakt typen efficiënter. Gebruik de toegewezen vinger, houd je handen dicht bij het toetsenbord en keer terug naar de basispositie. Maak bewegingen klein en gecontroleerd.",mistake:"De hand verplaatsen voor toetsen die met één vinger bereikbaar zijn.",focus:"Efficiënte vingerbewegingen."},
  97:{title:"Nauwkeurigheid: eerst lezen, dan typen",goal:"Een volledige zin vooraf bekijken en daarna correct overtypen.",explain:"Lees de zin eerst zodat je weet waar hoofdletters, moeilijke woorden en leestekens staan. Typ vervolgens in korte woordgroepen. Controleer na afloop of niets ontbreekt.",mistake:"Beginnen zonder de tekst te bekijken en daardoor woorden missen.",focus:"Vooruit lezen en foutcontrole."},
  98:{title:"Lange teksten: aandacht verdelen",goal:"Een langere passage typen en aandacht verdelen tussen tekst, ritme en techniek.",explain:"Bij langere teksten hoef je niet elke letter afzonderlijk te plannen. Lees vooruit in korte stukken, houd je vingers bij de juiste toetsen en bewaak je ritme. Blijf nauwkeurig, ook wanneer de passage langer wordt.",mistake:"Alle aandacht op snelheid richten en de inhoud uit het oog verliezen.",focus:"Aandacht verdelen over tekst, ritme en techniek."},
  99:{title:"Lange teksten: ergonomie vasthouden",goal:"Een langere passage typen met een comfortabele en neutrale houding.",explain:"Houd je schouders ontspannen, je polsen recht en je handen licht boven het toetsenbord. Neem een korte pauze wanneer je vermoeid raakt. Comfort helpt je om de techniek gedurende langere tijd goed uit te voeren.",mistake:"Te lang doorgaan terwijl je handen of schouders gespannen aanvoelen.",focus:"Ergonomie en comfortabel tekstwerk."},
  100:{title:"Lange teksten: moeilijke woorden voorbereiden",goal:"Moeilijke woorden herkennen en daarna de volledige passage zonder naar je handen te kijken typen.",explain:"Bekijk vooraf welke woorden lastig kunnen zijn. Let op de lettervolgorde en de vingerbewegingen. Typ daarna de passage in haar geheel en houd je blik op het scherm.",mistake:"Tijdens het typen stoppen om naar het toetsenbord te kijken.",focus:"Voorbereiding en blind typen."},
  101:{title:"Lange teksten: snelheid en leesbaarheid",goal:"Een vlot tempo combineren met een nauwkeurige en leesbare tekst.",explain:"Snelheid is pas nuttig als de tekst correct blijft. Houd je tempo comfortabel en let op elke letter, spatie en punt. Als de nauwkeurigheid daalt, vertraag dan om de techniek te herstellen.",mistake:"Een hoog tempo verwarren met goed typwerk.",focus:"Leesbaarheid en nauwkeurigheid bij langere tekst."},
  102:{title:"Lange teksten: efficiënt werken",goal:"Een langere tekst efficiënt typen met bewuste vingerbewegingen.",explain:"Efficiënt typen betekent dat je weinig onnodige bewegingen maakt. Gebruik de juiste vingers, kijk vooruit en houd je polsen neutraal. Werk in alinea's of korte tekstblokken en neem tussendoor indien nodig pauze.",mistake:"Je handen te ver van de basisrij laten afdwalen.",focus:"Efficiënte techniek tijdens langere passages."},
  103:{title:"Professionele teksten: formele aanhef",goal:"Een formele zakelijke aanhef correct typen met hoofdletters en leestekens.",explain:"Zakelijke teksten vragen een verzorgde schrijfwijze. Let op de aanhef, hoofdletters en komma's. Volg de tekst precies en houd een rustig ritme aan, ook bij langere woorden.",mistake:"De aanhef of aanspreekvorm aanpassen in plaats van exact overtypen.",focus:"Formele tekst en correcte interpunctie."},
  104:{title:"Professionele teksten: statusoverzicht",goal:"Een zakelijke statusregel met dubbele punten en puntkomma's nauwkeurig overnemen.",explain:"Statusoverzichten bevatten vaak korte labels en meerdere leestekens. Let op de volgorde van de onderdelen en typ elk teken op de juiste plaats. Controleer vooral de scheiding tussen de statusdelen.",mistake:"Puntkomma's en komma's door elkaar halen.",focus:"Zakelijke structuur en interpunctie."},
  105:{title:"Professionele teksten: technische beschrijving",goal:"Een technische beschrijving nauwkeurig typen met aandacht voor werkwoorden en details.",explain:"Technische tekst moet duidelijk en precies zijn. Lees de volledige zin en let op de volgorde van handelingen. Typ de woorden exact zoals ze verschijnen en controleer de werkwoordsvormen.",mistake:"Een woord overslaan omdat de zin inhoudelijk al duidelijk lijkt.",focus:"Technische woordkeuze en exacte tekstovername."},
  106:{title:"Professionele teksten: samenvatten in stappen",goal:"Een gestructureerde zin met meerdere onderdelen foutloos overtypen.",explain:"Een samenvatting bevat vaak een vaste volgorde, zoals doel, aanpak en resultaat. Houd de volgorde aan en let op komma's. Lees vooruit zodat je de overgang tussen de onderdelen vlot kunt typen.",mistake:"Onderdelen omwisselen of een verbindingswoord vergeten.",focus:"Structuur en volgorde in informatieve tekst."},
  107:{title:"Professionele teksten: details controleren",goal:"Namen, getallen, datums en leestekens zorgvuldig overnemen.",explain:"In professionele teksten kunnen kleine typfouten grote verwarring veroorzaken. Controleer namen, cijfers en datums extra goed. Typ niet op basis van aannames, maar volg de zichtbare tekst exact.",mistake:"Een getal of naam automatisch corrigeren zonder dat dit in de voorbeeldtekst staat.",focus:"Detailcontrole en foutloos overtypen."},
  108:{title:"Tempo en duur: constant tempo",goal:"Een comfortabel en gelijkmatig tempo aanhouden gedurende een langere oefening.",explain:"Een constant tempo is vaak beter vol te houden dan korte snelle uitbarstingen. Begin rustig, behoud je ritme en forceer je vingers niet. Nauwkeurigheid en comfort blijven belangrijker dan een tijdelijk snel resultaat.",mistake:"Te snel starten en daarna het ritme verliezen.",focus:"Tempoverdeling en comfort."},
  109:{title:"Tempo en duur: oefenen in blokken",goal:"Een langere oefening verdelen in comfortabele werkblokken.",explain:"Werk in overzichtelijke stukken en neem korte pauzes wanneer je aandacht of handen vermoeid raken. Na de pauze controleer je je basispositie en hervat je op een rustig tempo.",mistake:"Doorgaan terwijl vermoeidheid je nauwkeurigheid duidelijk vermindert.",focus:"Werkblokken, pauzes en herstel."},
  110:{title:"Tempo en duur: feedback gebruiken",goal:"Resultaten gebruiken om gericht aan je techniek te werken.",explain:"Bekijk na een oefening zowel je snelheid als je nauwkeurigheid. Zoek terugkerende foutpatronen en oefen die apart. Kleine gerichte verbeteringen helpen meer dan alleen proberen sneller te typen.",mistake:"Alleen naar WPM kijken en fouten niet analyseren.",focus:"Resultaten interpreteren en gericht verbeteren."},
  111:{title:"Tempo en duur: blik op het scherm",goal:"Tijdens langere oefening de blik op het scherm houden en je vingers vertrouwen.",explain:"Gebruik de basisrij en voelbare markeringen als oriëntatie. Kijk naar de tekst en laat je vingers de toetsen vinden. Als je de positie kwijt bent, herstel rustig via F en J.",mistake:"Bij elke moeilijke letter naar je handen kijken.",focus:"Blind typen tijdens langere passages."},
  112:{title:"Tempo en duur: snelheid eerlijk meten",goal:"Typesnelheid samen met nauwkeurigheid beoordelen.",explain:"Een WPM-score vertelt niet het hele verhaal. Vergelijk je snelheid met je nauwkeurigheid en het aantal fouten. Een iets lager tempo met veel minder fouten kan een betere prestatie zijn.",mistake:"Een snel resultaat als verbetering zien terwijl de nauwkeurigheid sterk daalt.",focus:"Evenwichtige voortgangsmeting."},
  113:{title:"Professionele eindproef: techniek en ritme",goal:"Techniek, ritme en inhoud combineren in een professionele tekst.",explain:"Deze eindproef vraagt om een betrouwbare basispositie, vloeiende overgangen en aandacht voor de inhoud. Lees vooruit, typ in woordgroepen en behoud je techniek tot de laatste regel.",mistake:"Je techniek aanpassen aan snelheid in plaats van aan nauwkeurigheid.",focus:"Gecombineerde professionele typvaardigheid."},
  114:{title:"Professionele eindproef: eindcontrole",goal:"Een tekst met spelling, hoofdletters, cijfers en leestekens exact overnemen.",explain:"Controleer de verschillende onderdelen afzonderlijk: spelling, hoofdletters, cijfers, leestekens en spaties. Typ de tekst zoals hij wordt weergegeven en voer geen eigen wijzigingen door.",mistake:"Een leesteken of cijfer overslaan omdat je vooral op woorden let.",focus:"Volledige tekstcontrole."},
  115:{title:"Professionele eindproef: tempo aanpassen",goal:"Je tempo aanpassen aan de moeilijkheid van de tekst zonder controle te verliezen.",explain:"Niet elke passage vraagt hetzelfde tempo. Bij eenvoudige woorden kun je vlot doorwerken; bij cijfers of lastige termen vertraag je bewust. Zo behoud je controle over elke aanslag.",mistake:"Voor elke passage hetzelfde tempo proberen aan te houden.",focus:"Flexibel tempo en gecontroleerde aanslagen."},
  116:{title:"Professionele eindproef: ergonomie en herstel",goal:"Een professionele typtechniek combineren met een comfortabele houding en voldoende pauzes.",explain:"Een goede typtechniek moet comfortabel blijven. Houd je polsen neutraal, schouders ontspannen en vingers licht. Neem pauzes wanneer je vermoeid raakt en hervat pas wanneer je houding weer ontspannen is.",mistake:"Spanning negeren om de oefening zo snel mogelijk af te maken.",focus:"Ergonomie en duurzaam typen."},
  117:{title:"Professionele eindproef: nauwkeurig en efficiënt",goal:"Alle geleerde vaardigheden zelfstandig toepassen in een volledige eindopdracht.",explain:"Je sluit de reeks af door snelheid, nauwkeurigheid, techniek en comfort samen te gebruiken. Lees vooruit, kies een passend tempo en controleer de volledige tekst. Efficiënt typen betekent vooral dat je betrouwbaar en ontspannen werkt.",mistake:"Alleen snelheid nastreven en het belang van comfort en nauwkeurigheid vergeten.",focus:"Zelfstandige eindprestatie en reflectie."},
};
const baseLessons = [...starterLessons, ...extraLessons];
function buildFallbackLessonProfile(lesson) {
  const title = lesson.title.replace(/\s*·\s*Deel\s+\d+$/, "");
  const sample = (lesson.text || "").replace(/\s+/g, " ").trim();
  return {
    goal: "De vaardigheid uit “" + title + "” nauwkeurig toepassen in de aangeboden oefentekst.",
    explain: lesson.explain || "In deze les staat “" + title + "” centraal. Werk vanuit een ontspannen houding, gebruik de juiste vingers en houd je blik op het scherm. Lees de opdracht eerst kort door en typ daarna in een gelijkmatig tempo. Controleer na afloop de lettervolgorde, spaties en leestekens.",
    mistake: "De tekst op snelheid willen afwerken en daardoor letters, spaties of leestekens overslaan.",
    focus: "Nauwkeurige uitvoering van “" + title + "”, met aandacht voor een stabiele vingerkeuze en een gelijkmatig ritme."
  };
}
const lessons = baseLessons.map(lesson => ({
  ...lesson,
  ...(lessonUpgrades[lesson.id] || buildFallbackLessonProfile(lesson))
}));

function buildLessonExercises(item) {
  const clean = (item.text || "").replace(/\s+/g, " ").trim();
  const tokens = clean.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) || ["typen", "oefenen", "leren"];
  const unique = [...new Set(tokens.map(word => word.toLocaleLowerCase("nl")))];
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const firstWords = tokens.slice(0, Math.min(5, tokens.length));
  const shortPattern = firstWords.join(" ");
  const wordDrill = [...unique.slice(0, 10), ...unique.slice(0, 5)].join(" ");
  const sentenceDrill = sentences.length > 1
    ? [...sentences.slice(0, Math.min(3, sentences.length)), ...sentences.slice(0, Math.min(2, sentences.length))].join(" ")
    : [clean, clean].filter(Boolean).join(" ");
  const sourceText = clean || "Typ rustig en nauwkeurig.";
  const advanced = ["Gevorderd", "Amateur", "Intermediate", "Advanced", "Expert", "Professional"].includes(item.level || "");
  return [
    {
      title: "Techniek activeren",
      kind: "Gerichte start",
      instruction: "Lees het patroon eerst. Typ het daarna drie keer rustig achter elkaar. Gebruik de toegewezen vingers en keer na iedere aanslag terug naar een ontspannen uitgangspositie.",
      focus: item.focus || "Vingerplaatsing, aanslagcontrole en een stabiele basispositie.",
      text: Array(3).fill(shortPattern || "typ rustig").join(" ")
    },
    {
      title: "Woordcontrole",
      kind: "Gerichte woordtraining",
      instruction: "Typ de woorden in de aangegeven volgorde. Let op iedere letter, maak tussen woorden één spatie en herstel een fout voordat je verdergaat.",
      focus: "Correcte lettervolgorde, woordherkenning en spatiegebruik.",
      text: wordDrill || sourceText
    },
    {
      title: "Ritme en samenhang",
      kind: "Zinstraining",
      instruction: "Lees de volledige zin of zinnen vooraf. Typ in korte woordgroepen en houd het tempo gelijk. Laat leestekens en hoofdletters niet weg.",
      focus: "Vloeiende overgangen, leestekens en gelijkmatige aanslagen.",
      text: sentenceDrill || sourceText
    },
    {
      title: "Toepassing in context",
      kind: "Praktijkopdracht",
      instruction: "Pas de techniek toe in de volledige lesopdracht. Kijk naar het scherm, houd je handen ontspannen en geef nauwkeurigheid voorrang op snelheid.",
      focus: item.goal || "De lesvaardigheid zelfstandig toepassen in doorlopende tekst.",
      text: sourceText
    },
    {
      title: "Beheersingsproef",
      kind: "Zelfstandige eindopdracht",
      instruction: advanced
        ? "Voer de volledige opdracht zelfstandig uit. Behoud je techniek bij langere of complexere combinaties en controleer na afloop je nauwkeurigheid."
        : "Voer de opdracht zelfstandig uit zonder de eerdere oefenstappen te bekijken. Behoud je vingertechniek en controleer na afloop je nauwkeurigheid.",
      focus: "Zelfstandig aantonen dat je het centrale leerdoel beheerst.",
      text: sourceText
    }
  ];
}

function buildLessonOutcomes(item) {
  const focus = item.focus || "een stabiele vingertechniek";
  return [
    item.goal || "De techniek van “" + item.title + "” correct uitvoeren.",
    "Het aandachtspunt toepassen: " + focus.charAt(0).toLowerCase() + focus.slice(1),
    "Een gelijkmatig tempo behouden en de nauwkeurigheid achteraf beoordelen."
  ];
}


const starterTextExercises = [
  { id: 1, title: "Een nieuwe dag", category: "Dagelijks leven", level: "Kort", duration: "1–2 min", text: "De ochtend begint rustig. De zon komt langzaam boven de daken uit en de straten worden wakker. In de keuken staat een kop thee klaar. Vandaag is er weer een nieuwe kans om iets bij te leren. Met een beetje oefening wordt typen elke dag gemakkelijker." },
  { id: 2, title: "Op avontuur in het bos", category: "Natuur", level: "Gemiddeld", duration: "2–3 min", text: "Achter het dorp ligt een groot bos. Smalle paadjes slingeren tussen hoge bomen en groene struiken. Vogels fluiten in de takken en ergens tikt een specht tegen een boomstam. Na een korte wandeling kom je bij een helder meer. Het water is zo stil dat de wolken erin weerspiegeld worden. Wie goed kijkt, ontdekt overal kleine details." },
  { id: 3, title: "De wereld van technologie", category: "Technologie", level: "Gemiddeld", duration: "2–3 min", text: "Technologie verandert voortdurend. Computers helpen mensen om informatie te zoeken, muziek te maken en nieuwe ideeën uit te werken. Toch blijft het belangrijk om zelf kritisch na te denken. Een slim hulpmiddel neemt niet elke beslissing voor je. Wie technologie goed gebruikt, kan er veel mee bereiken. Nieuwsgierigheid en oefenen zijn daarbij belangrijk." },
  { id: 4, title: "Een spannende finale", category: "Sport", level: "Lang", duration: "3–4 min", text: "Het publiek wacht vol spanning op het begin van de finale. Beide teams hebben hard getraind en willen laten zien wat ze kunnen. De eerste minuten verlopen rustig, maar daarna stijgt het tempo. Een mooie samenwerking zorgt voor een grote kans. Iedereen houdt de adem in wanneer de bal richting doel gaat. Sport draait niet alleen om winnen, maar ook om inzet, respect en samenwerken." },
  { id: 5, title: "Reis door de ruimte", category: "Wetenschap", level: "Lang", duration: "3–4 min", text: "De ruimte is enorm en zit vol mysteries. Rond onze zon draaien planeten, manen en kleine rotsachtige objecten. Sommige planeten hebben ringen, terwijl andere bedekt zijn met dikke wolken. Wetenschappers gebruiken telescopen en ruimtesondes om meer te ontdekken. Elke nieuwe meting kan een vraag beantwoorden en tegelijk nieuwe vragen oproepen. Misschien ontdekken toekomstige onderzoekers nog werelden die we ons vandaag nauwelijks kunnen voorstellen." },
  { id: 6, title: "Het geheim van oude kastelen", category: "Geschiedenis", level: "Lang", duration: "3–4 min", text: "Hoog op een heuvel staat een oud kasteel. De dikke muren vertellen verhalen over ridders, handelaren en reizigers. Binnen vind je smalle trappen, grote zalen en verborgen doorgangen. Eeuwen geleden was het kasteel een plek om mensen te beschermen. Vandaag bezoeken nieuwsgierige mensen de ruïnes om meer te leren over het verleden. Elk voorwerp en elke steen kan een stukje geschiedenis onthullen." },
  { id: 7, title: "Een gezonde digitale balans", category: "Dagelijks leven", level: "Gemiddeld", duration: "2–3 min", text: "Digitale apparaten zijn handig en leuk, maar afwisseling blijft belangrijk. Na een tijdje achter een scherm is het goed om even recht te staan. Je kunt naar buiten gaan, iets drinken of een korte wandeling maken. Daarna kun je met frisse aandacht verder werken. Een goede planning geeft ruimte aan leren, ontspanning, beweging en slaap." },
  { id: 8, title: "De kracht van nauwkeurig typen", category: "Typvaardigheid", level: "Lang", duration: "3–4 min", text: "Goed leren typen vraagt tijd en aandacht. Begin met een rustig tempo en probeer iedere toets met de juiste vinger aan te slaan. Kijk naar de tekst op het scherm in plaats van naar je handen. Wanneer je een fout maakt, verbeter die dan rustig en ga verder. Nauwkeurigheid vormt de basis voor snelheid. Door regelmatig korte teksten te oefenen, bouw je vertrouwen en een gelijkmatig ritme op." }
];
const textExercises = [...starterTextExercises, ...longTypingTexts];

const words = ["toetsenbord","oefenen","snelheid","nauwkeurig","vingers","computer","schrijven","academie","scherm","ritme","leren","resultaat","blauw","toekomst","ontdekken","bliksem","raket","pixel","kracht","wereld","muziek","avontuur","fantasie","energie","kampioen","ruimte","planeet","mysterie","vlieger","robot"];
const shortWords = ["zon","maan","kat","vis","boek","boom","fiets","ster","lamp","huis","peer","muis","jas","deur","tafel"];
const sentences = ["Vandaag typ ik sneller dan gisteren.","Mijn vingers bewegen vlot over het toetsenbord.","Oefenen maakt mijn typevaardigheid steeds beter.","Welkom bij Type Academy Cole!","Blijf rustig en typ ieder woord nauwkeurig."];
const emptyStats = { completed: [], attempts: 0, errors: 0, bestWpm: 0, games: 0, words: 0, bestAccuracy: 0 };
const keyboardOptions = ["AZERTY (Belgisch)", "AZERTY (Frans)", "QWERTY", "QWERTZ (Duits)"];
const computerOptions = [
  {value:"hp-desktop",label:"HP desktopcomputer · volledig toetsenbord"},
  {value:"dell-desktop",label:"Dell desktopcomputer · volledig toetsenbord"},
  {value:"hp-laptop",label:"HP laptop · compact toetsenbord"},
  {value:"thinkpad",label:"Lenovo ThinkPad · laptoptoetsenbord"},
  {value:"chromebook",label:"Chromebook · compact toetsenbord"}
];
const computerDescriptions = {
  "hp-desktop":"Volledig ISO-toetsenbord met navigatieblok, pijltjestoetsen en numeriek klavier. De vorm is een algemene HP-desktopweergave; toetsen kunnen per model verschillen.",
  "dell-desktop":"Volledig ISO-toetsenbord met apart navigatieblok en numeriek klavier, zoals bij veel Dell-desktoptoetsenborden.",
  "hp-laptop":"Compact laptoptoetsenbord zonder apart numeriek blok. Functietoetsen en navigatietoetsen zitten dichter bij elkaar.",
  thinkpad:"Compact ThinkPad-laptoptoetsenbord met Fn/Ctrl-indeling en geïntegreerde navigatietoetsen.",
  chromebook:"Chromebook-toetsenbord met een speciale bovenste rij voor Terug, Vernieuwen, volledig scherm, vensteroverzicht en schermhelderheid. De Caps Lock-toets is vervangen door de Launcher-/Zoektoets. De indeling van letters en cijfers volgt je gekozen taal."
};
const keyboardMaps = {
  "AZERTY (Belgisch)": { number:["²","&","é",'"',"'","(","§","è","!","ç","à",")","-","=","Backspace"], top: ["A","Z","E","R","T","Y","U","I","O","P"], home: ["Q","S","D","F","G","H","J","K","L","M"], bottom: ["W","X","C","V","B","N",",","; ",":","!"] },
  "AZERTY (Frans)": { number:["²","&","é",'"',"'","(","-","è","_","ç","à",")","=","+","Backspace"], top: ["A","Z","E","R","T","Y","U","I","O","P"], home: ["Q","S","D","F","G","H","J","K","L","M"], bottom: ["W","X","C","V","B","N",",","; ",":","!"] },
  "QWERTY": { number:["`","1","2","3","4","5","6","7","8","9","0","-","=","\\","Backspace"], top: ["Q","W","E","R","T","Y","U","I","O","P"], home: ["A","S","D","F","G","H","J","K","L",";"], bottom: ["Z","X","C","V","B","N","M",",",".","/"] },
  "QWERTZ (Duits)": { number:["°","1","2","3","4","5","6","7","8","9","0","ß","´","=","Backspace"], top: ["Q","W","E","R","T","Z","U","I","O","P"], home: ["A","S","D","F","G","H","J","K","L","Ö"], bottom: ["Y","X","C","V","B","N","M",",",".","-"] }
};
const uiText = {
  nl: { dashboard:"Dashboard", lessons:"Typelessen", fingers:"Vingerbegeleiding", games:"Typteksten", progress:"Mijn voortgang", account:"Instellingen", settingsTitle:"Instellingen", settingsDesc:"Pas de taal en toetsenbordindeling aan. Je keuze wordt aan je account gekoppeld.", language:"Taal van de website", keyboard:"Toetsenbordindeling", save:"Instellingen opslaan", saved:"Je instellingen zijn opgeslagen.", loginKeyboard:"Kies je toetsenbordindeling", loginLanguage:"Kies de taal van de website" },
  en: { dashboard:"Dashboard", lessons:"Typing lessons", fingers:"Finger guidance", games:"Typing texts", progress:"My progress", account:"Settings", settingsTitle:"Settings", settingsDesc:"Change the website language and keyboard layout. Your choices are saved to your account.", language:"Website language", keyboard:"Keyboard layout", save:"Save settings", saved:"Your settings have been saved.", loginKeyboard:"Choose your keyboard layout", loginLanguage:"Choose the website language" },
  fr: { dashboard:"Accueil", lessons:"Leçons de frappe", fingers:"Guide des doigts", games:"Textes à taper", progress:"Ma progression", account:"Paramètres", settingsTitle:"Paramètres", settingsDesc:"Modifiez la langue du site et la disposition du clavier. Vos choix sont enregistrés dans votre compte.", language:"Langue du site", keyboard:"Disposition du clavier", save:"Enregistrer", saved:"Vos paramètres sont enregistrés.", loginKeyboard:"Choisissez votre clavier", loginLanguage:"Choisissez la langue du site" },
  de: { dashboard:"Übersicht", lessons:"Tippkurse", fingers:"Fingerführung", games:"Abschreibtexte", progress:"Mein Fortschritt", account:"Einstellungen", settingsTitle:"Einstellungen", settingsDesc:"Ändere die Sprache der Website und das Tastaturlayout. Deine Auswahl wird gespeichert.", language:"Website-Sprache", keyboard:"Tastaturlayout", save:"Einstellungen speichern", saved:"Deine Einstellungen wurden gespeichert.", loginKeyboard:"Wähle dein Tastaturlayout", loginLanguage:"Wähle die Sprache der Website" }
};

function readLocal() {
  try { return JSON.parse(localStorage.getItem("tac-progress") || "{}"); } catch { return {}; }
}
function calcWpm(chars, seconds) { return seconds > 0 ? Math.round((chars / 5) / (seconds / 60)) : 0; }

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [lessonParticipantCount, setLessonParticipantCount] = useState(null);
  const [streakCount, setStreakCount] = useState(0);
  const [freezeCount, setFreezeCount] = useState(0);
  const [streakMessage, setStreakMessage] = useState("");
  const [stats, setStats] = useState(emptyStats);
  const [authMode, setAuthMode] = useState("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [textSearch, setTextSearch] = useState("");
  const [textCategory, setTextCategory] = useState("Alles");
  const [textLevel, setTextLevel] = useState("Alle niveaus");
  const [keyboardLayout, setKeyboardLayout] = useState("AZERTY (Belgisch)");
  const [computerModel, setComputerModel] = useState("hp-desktop");
  const [language, setLanguage] = useState("nl");
  const [settingsMessage, setSettingsMessage] = useState("");
  const [tourOpen, setTourOpen] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [tourDoNotShowAgain, setTourDoNotShowAgain] = useState(false);
  const [authResolved, setAuthResolved] = useState(!supabase);
  const [proNotice, setProNotice] = useState(() => localStorage.getItem("tac-pro-notice-seen") !== new Date().toLocaleDateString("en-CA"));
  const t = (key) => uiText[language]?.[key] || uiText.nl[key] || key;
  const [lesson, setLesson] = useState(lessons[0]);
  const [typed, setTyped] = useState("");
  const [lessonExerciseIndex, setLessonExerciseIndex] = useState(0);
  const [lessonTheoryRead, setLessonTheoryRead] = useState(false);
  const [lessonFingerGuideOpen, setLessonFingerGuideOpen] = useState(false);
  const [started, setStarted] = useState(0);
  const [finished, setFinished] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [gameInput, setGameInput] = useState("");
  const [gameWord, setGameWord] = useState(words[0]);
  const [gameTime, setGameTime] = useState(45);
  const [gameScore, setGameScore] = useState(0);
  const [gameErrors, setGameErrors] = useState(0);
  const [gameWords, setGameWords] = useState(0);
  const [gameCombo, setGameCombo] = useState(0);
  const [gameRunning, setGameRunning] = useState(false);
  const [gameType, setGameType] = useState("catcher");
  const [raceProgress, setRaceProgress] = useState(0);
  const [playerLane, setPlayerLane] = useState(1);
  const [worldItems, setWorldItems] = useState([]);
  const [gameLives, setGameLives] = useState(3);
  const [gameTicks, setGameTicks] = useState(0);
  const [selectedText, setSelectedText] = useState(null);
  const [textValue, setTextValue] = useState("");
  const [textStarted, setTextStarted] = useState(0);
  const [textFinished, setTextFinished] = useState(false);
  const [textMistakes, setTextMistakes] = useState(0);
  const [textKeystrokes, setTextKeystrokes] = useState(0);
  const [textLastResult, setTextLastResult] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");
  const inputRef = useRef(null);
  const isGame = page === "catcher" || page === "race";
  const lessonExercises = buildLessonExercises(lesson);
  const currentExercise = lessonExercises[lessonExerciseIndex] || lessonExercises[0];
  const lessonOutcomes = buildLessonOutcomes(lesson);

  useEffect(() => {
    if (!supabase) {
      const local = readLocal();
      setStats({ ...emptyStats, ...(local.stats || {}) });
      setProfile(local.profile || null);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
      setAuthResolved(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null);
      setAuthResolved(true);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!authResolved) return;
    const optedOut = user
      ? user.user_metadata?.tac_tour_never_show === true
      : localStorage.getItem("tac-tour-never-show") === "1";
    if (!optedOut) {
      setTourStep(0);
      setTourDoNotShowAgain(false);
      setTourOpen(true);
      setPage("dashboard");
    }
  }, [authResolved, user?.id]);

  useEffect(() => {
    if (user?.user_metadata?.keyboard_layout) setKeyboardLayout(user.user_metadata.keyboard_layout);
    if (user?.user_metadata?.computer_model && computerOptions.some(option=>option.value===user.user_metadata.computer_model)) setComputerModel(user.user_metadata.computer_model);
    if (user?.user_metadata?.preferred_language) setLanguage(user.user_metadata.preferred_language);
  }, [user]);

  useEffect(() => {
    if (!user || !supabase || user.email?.toLowerCase() !== "ferrecole9040@gmail.com") return;
    let active = true;
    supabase.rpc("get_lesson_participant_count").then(({ data, error }) => {
      if (active && !error) setLessonParticipantCount(Number(data));
    });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!user || !supabase) return;
    let active = true;
    async function load() {
      const [{ data: p }, { data: s }, { data: streak }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("progress").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.from("typing_streaks").select("streak_count, freeze_count, last_lesson_date").eq("user_id", user.id).maybeSingle()
      ]);
      if (!active) return;
      setProfile(p || { display_name: user.email?.split("@")[0] || "Typist" });
      setStreakCount(streak?.streak_count || 0);
      setFreezeCount(streak?.freeze_count || 0);
      if (s) setStats({ ...emptyStats, completed: s.completed_lessons || [], attempts: s.attempts || 0, errors: s.errors || 0, bestWpm: s.best_wpm || 0, games: s.games || 0, words: s.words_typed || 0, bestAccuracy: s.best_accuracy || 0 });
    }
    load();
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!gameRunning) return;
    if (gameTime <= 0) { setGameRunning(false); return; }
    const timer = setTimeout(() => setGameTime(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [gameRunning, gameTime]);

  useEffect(() => {
    if (gameRunning && gameType === "race" && raceProgress >= 100) setGameRunning(false);
  }, [raceProgress, gameRunning, gameType]);


  useEffect(() => {
    if (!gameRunning || gameType !== "catcher") return;
    const timer = setInterval(() => {
      setGameTicks(t => t + 1);
      setWorldItems(items => {
        const moved = items.map(item => ({ ...item, y: item.y + 5 })).filter(item => item.y < 86);
        const reached = items.filter(item => item.y >= 81);
        reached.forEach(item => {
          if (item.lane === playerLane) {
            if (item.kind === "gem") { setGameScore(score => score + 25); setGameWords(words => words + 1); }
            else { setGameLives(lives => Math.max(0, lives - 1)); setGameErrors(errors => errors + 1); }
          }
        });
        if (Math.random() < 0.34) moved.push({ id: Date.now() + Math.random(), lane: Math.floor(Math.random()*3), y: 0, kind: Math.random() < 0.72 ? "gem" : "rock" });
        return moved;
      });
    }, 180);
    return () => clearInterval(timer);
  }, [gameRunning, gameType, playerLane]);

  useEffect(() => {
    if (gameRunning && gameType === "catcher" && gameLives <= 0) setGameRunning(false);
  }, [gameRunning, gameType, gameLives]);

  useEffect(() => {
    if (!gameRunning || gameType !== "catcher") return;
    const handleMove = event => {
      if (["ArrowLeft","a","A"].includes(event.key)) { event.preventDefault(); setPlayerLane(lane => Math.max(0,lane-1)); }
      if (["ArrowRight","d","D"].includes(event.key)) { event.preventDefault(); setPlayerLane(lane => Math.min(2,lane+1)); }
    };
    window.addEventListener("keydown", handleMove);
    return () => window.removeEventListener("keydown", handleMove);
  }, [gameRunning, gameType]);

  const level = Math.floor(stats.completed.length / 2) + 1;
  const accuracy = lastResult?.accuracy ?? 0;
  const progressPercent = Math.round((stats.completed.length / lessons.length) * 100);

  async function persist(next) {
    setStats(next);
    setSaveMessage("");
    if (!supabase) {
      try {
        localStorage.setItem("tac-progress", JSON.stringify({ stats: next, profile }));
        setSaveMessage("Je voortgang is op dit toestel opgeslagen.");
      } catch {
        setSaveMessage("Opslaan op dit toestel is mislukt. Controleer de beschikbare browseropslag.");
      }
      return;
    }
    if (!user) {
      setSaveMessage("Log in om je voortgang veilig online te bewaren.");
      return;
    }
    const { error } = await supabase.from("progress").upsert({
      user_id: user.id, completed_lessons: next.completed, attempts: next.attempts, errors: next.errors,
      best_wpm: next.bestWpm, games: next.games, words_typed: next.words, best_accuracy: next.bestAccuracy,
      updated_at: new Date().toISOString()
    }, { onConflict: "user_id" });
    if (error) {
      console.error("Voortgang opslaan mislukt:", error.message);
      setSaveMessage("Je resultaat is zichtbaar, maar online opslaan is mislukt. Probeer opnieuw in te loggen.");
    } else {
      setSaveMessage("Je voortgang is veilig opgeslagen.");
    }
  }

  async function authenticate(e) {
    e.preventDefault();
    if (authLoading) return;
    setAuthMessage("");
    if (!supabase) {
      setAuthMessage(supabaseConfigError || "Online accounts zijn momenteel niet beschikbaar.");
      return;
    }
    setAuthLoading(true);
    try {
      const email = authEmail.trim().toLowerCase();
      if (authMode === "register") localStorage.setItem("tac-tour-pending-email", email);
      const result = authMode === "register"
        ? await supabase.auth.signUp({
            email,
            password: authPassword,
            options: {
              data: { display_name: authName.trim(), keyboard_layout: keyboardLayout, computer_model: computerModel, preferred_language: language },
              emailRedirectTo: window.location.origin + window.location.pathname
            }
          })
        : await supabase.auth.signInWithPassword({ email, password: authPassword });
      if (result.error) {
        if (authMode === "register") localStorage.removeItem("tac-tour-pending-email");
        const message = result.error.message || "Er ging iets mis.";
        if (/invalid path specified in request url/i.test(message)) {
          setAuthMessage("De Supabase Project URL in GitHub is niet juist. Controleer of VITE_SUPABASE_URL exact de Project URL is die eindigt op .supabase.co.");
        } else if (/invalid login credentials/i.test(message)) {
          setAuthMessage("Dit e-mailadres en wachtwoord zijn niet gevonden. Controleer je gegevens of maak eerst een account.");
        } else if (/already registered|user already exists/i.test(message)) {
          setAuthMessage("Er bestaat al een account met dit e-mailadres. Kies Inloggen.");
        } else if (/password should be at least/i.test(message)) {
          setAuthMessage("Je wachtwoord is te kort. Gebruik een langer wachtwoord.");
        } else if (/over_email_send_rate_limit|email rate limit exceeded|too many requests/i.test(message)) {
          setAuthMessage("Er zijn te veel bevestigingsmails aangevraagd. Wacht even voordat je opnieuw registreert of een bevestigingsmail aanvraagt.");
        } else if (/email not confirmed/i.test(message)) {
          setAuthMessage("Bevestig eerst je e-mailadres via de e-mail van Type Academy Cole. Kijk ook in je spammap.");
        } else {
          setAuthMessage(message);
        }
        return;
      }
      if (authMode === "register") {
        if (result.data.session) {
          setPage("dashboard");
          setAuthMessage("Je account is aangemaakt en je bent ingelogd. Veel typeplezier!");
          if (!localStorage.getItem("tac-tour-completed-" + result.data.session.user.id)) {
            localStorage.removeItem("tac-tour-pending-email");
            setTourStep(0);
            setTourOpen(true);
          }
        } else {
          setAuthMessage("Je account is aangemaakt. Controleer je e-mail en bevestig je adres voordat je inlogt. Na het inloggen start je rondleiding automatisch.");
        }
      } else {
        const updated = await supabase.auth.updateUser({ data: { keyboard_layout: keyboardLayout, preferred_language: language } });
        setPage("dashboard");
        setAuthMessage(updated.error ? "Je bent ingelogd. Je voorkeuren konden niet worden bijgewerkt." : "Je bent succesvol ingelogd. Welkom terug!");
      }
    } catch (error) {
      setAuthMessage(error?.message || "De verbinding is mislukt. Controleer je internetverbinding en probeer opnieuw.");
    } finally {
      setAuthLoading(false);
    }
  }

  const tourSteps = [
    { title: "Welkom bij Type Academy Cole!", text: "Leuk dat je erbij bent! We ontdekken samen het platform. Je kunt op elk moment stoppen en de rondleiding later opnieuw openen.", page: "dashboard", label: "Welkom" },
    { title: "1. Jouw dashboard", text: "Dit is je startpunt. Bovenaan zie je je belangrijkste resultaten. Daaronder vind je je leerroute en snelle links naar je trainingen. Kijk rustig rond; klik daarna links op Typelessen.", page: "dashboard", label: "Dashboard" },
    { title: "2. Typelessen", text: "Hier staat je volledige leerroute. Open een les om eerst de uitleg te lezen en daarna de oefeningen te maken. Klik op een les als je wilt zien hoe een les is opgebouwd.", page: "lessons", label: "Typelessen" },
    { title: "3. Vingerbegeleiding", text: "Hier ontdek je welke vinger bij welke toets hoort. De kleuren helpen je de juiste vinger te kiezen. Je toetsenbordindeling kun je aanpassen bij Instellingen.", page: "fingers", label: "Vingerbegeleiding" },
    { title: "4. Typteksten en games", text: "Hier oefen je met langere teksten en verschillende typgames. Je traint je ritme, nauwkeurigheid en snelheid. Kies gerust een oefening om te ontdekken hoe die werkt.", page: "games", label: "Typteksten" },
    { title: "5. Type Academy Pro", text: "In Pro vind je XP, levels, badges, dagelijkse uitdagingen, foutenanalyse, persoonlijke records en je certificaatdoelen. Je kunt alles gebruiken vanuit je account.", page: "pro", label: "Type Academy Pro" },
    { title: "6. Mijn voortgang", text: "Hier bekijk je je resultaten: voltooide lessen, typesnelheid, oefenpogingen en nauwkeurigheid. Zo zie je wat al goed gaat en wat je verder kunt oefenen.", page: "progress", label: "Mijn voortgang" },
    { title: "7. Account en instellingen", text: "Hier beheer je je account, taal en toetsenbordindeling. Je vindt bovenaan ook altijd de knop Rondleiding om deze uitleg opnieuw te starten.", page: "account", label: "Account" },
    { title: "Je bent klaar om te starten!", text: "Je hebt de belangrijkste onderdelen ontdekt. Je kunt nu zelf aan de slag. Veel succes bij Type Academy Cole!", page: "dashboard", label: "Klaar" }
  ];

  // Keep the explanation in sync even when a user opens a section from a dashboard shortcut.
  useEffect(() => {
    if (!tourActive || tourStep === tourSteps.length - 1) return;
    const stepIndex = tourSteps.findIndex((step,index) => index > 0 && index < tourSteps.length - 1 && step.page === page);
    if (stepIndex > 0 && stepIndex !== tourStep) setTourStep(stepIndex);
  }, [page, tourActive, tourStep]);

  function startTour() {
    setTourOpen(false);
    setTourActive(true);
    setTourStep(1);
    setPage("dashboard");
  }
  async function closeTour() {
    if (tourDoNotShowAgain) {
      if (user && supabase) {
        const { error } = await supabase.auth.updateUser({
          data: { ...(user.user_metadata || {}), tac_tour_never_show: true }
        });
        if (error) {
          setAuthMessage("We konden je keuze niet opslaan. Probeer het opnieuw.");
          return;
        }
        setUser(current => current ? {
          ...current,
          user_metadata: { ...(current.user_metadata || {}), tac_tour_never_show: true }
        } : current);
      } else {
        localStorage.setItem("tac-tour-never-show", "1");
      }
    }
    setTourOpen(false);
    setTourActive(false);
    setTourStep(0);
    setPage("dashboard");
  }
  function changeTourStep(next) {
    const safeStep = Math.max(1, Math.min(tourSteps.length - 1, next));
    setTourStep(safeStep);
    setPage(tourSteps[safeStep].page);
  }
  function finishTour() {
    setTourActive(false);
    setTourStep(0);
    setPage("dashboard");
  }

  async function savePreferences() {
    setSettingsMessage("");
    if (!user || !supabase) { setSettingsMessage("Log in om je instellingen aan je account te bewaren."); return; }
    const { error } = await supabase.auth.updateUser({ data: { keyboard_layout: keyboardLayout, computer_model: computerModel, preferred_language: language } });
    if (error) setSettingsMessage(error.message);
    else { setSettingsMessage(uiText[language].saved); setUser(current => current ? { ...current, user_metadata: { ...current.user_metadata, keyboard_layout: keyboardLayout, computer_model: computerModel, preferred_language: language } } : current); }
  }

  async function logout() {
    if (supabase) await supabase.auth.signOut();
    setUser(null); setPage("dashboard");
  }

  function beginLesson(item) {
    if (!user || !supabase) {
      setAuthMode("login");
      setAuthMessage("Maak eerst gratis een account aan of log in om typelessen te volgen. Ook de eigenaar kan gewoon lessen volgen.");
      setPage("account");
      return;
    }
    supabase.rpc("record_typing_lesson").then(({ data, error }) => {
      if (error) {
        setStreakMessage("Je les start, maar de streak kon niet worden bijgewerkt. Voer eerst de nieuwe Supabase-streakupdate uit.");
        console.error("Streak bijwerken mislukt:", error.message);
      } else if (data) {
        setStreakCount(Number(data.streak_count || 0));
        setFreezeCount(Number(data.freeze_count || 0));
        if (data.freeze_used) setStreakMessage("Je streakbevriezer is gebruikt om één gemiste dag op te vangen.");
        else if (data.freeze_earned) setStreakMessage("Geweldig! Je hebt een streakbevriezer verdiend.");
        else setStreakMessage("Je streak is bijgewerkt.");
      }
    });
    supabase.rpc("record_lesson_participant").then(({ error }) => {
      if (error) console.error("Lesdeelnemer registreren mislukt:", error.message);
      if (user.email?.toLowerCase() === "ferrecole9040@gmail.com") {
        supabase.rpc("get_lesson_participant_count").then(({ data, error: countError }) => {
          if (!countError) setLessonParticipantCount(Number(data));
        });
      }
    });
    setLesson(item); setTyped(""); setLessonExerciseIndex(0); setLessonTheoryRead(false); setStarted(0); setFinished(false); setLastResult(null); setPage("lesson");
    setTimeout(() => inputRef.current?.focus(), 100);
  }

  function typeLesson(value) {
    if (finished) return;
    if (!started) setStarted(Date.now());
    // Vergelijk Unicode-tekens na normalisatie, zodat accenten en samengestelde
    // tekens niet voor verschoven posities of foutieve rode markeringen zorgen.
    const targetChars = Array.from(currentExercise.text.normalize("NFC"));
    const previousChars = Array.from(typed.normalize("NFC"));
    const nextChars = Array.from(value.normalize("NFC")).slice(0, targetChars.length);
    const next = nextChars.join("");
    setTyped(next);
    recordTypingErrors(
      user?.id || "guest",
      targetChars.slice(previousChars.length, nextChars.length).join(""),
      nextChars.slice(previousChars.length).join("")
    );
    if (nextChars.length >= targetChars.length) {
      const elapsed = Math.max(1, (Date.now() - (started || Date.now())) / 1000);
      const errors = nextChars.filter((char, index) => char !== targetChars[index]).length;
      const correct = nextChars.length - errors;
      const result = {
        wpm: calcWpm(correct, elapsed),
        accuracy: Math.round((correct / targetChars.length) * 100),
        errors,
        seconds: Math.round(elapsed)
      };
      recordTypingAttempt(user?.id || "guest", result.accuracy);
      setLastResult(result);
      setFinished(true);
      if (lessonExerciseIndex === lessonExercises.length - 1) {
        recordCompletedLesson(user?.id || "guest");
        const completed = [...new Set([...stats.completed, lesson.id])];
        persist({
          ...stats,
          completed,
          attempts: stats.attempts + 1,
          errors: stats.errors + errors,
          bestWpm: Math.max(stats.bestWpm, result.wpm),
          bestAccuracy: Math.max(stats.bestAccuracy, result.accuracy)
        });
      }
    }
  }
  function continueToLessonExercises(){
    setLessonTheoryRead(true);
    setTimeout(()=>inputRef.current?.focus(),100);
  }
  function nextLessonExercise(){
    if(lessonExerciseIndex>=lessonExercises.length-1)return;
    setLessonExerciseIndex(index=>index+1);
    setTyped("");setStarted(0);setFinished(false);setLastResult(null);
    setTimeout(()=>inputRef.current?.focus(),100);
  }

  function startTextPractice(item) {
    setSelectedText(item);
    setTextValue("");
    setTextStarted(0);
    setTextMistakes(0);
    setTextKeystrokes(0);
    setTextLastResult(null);
    setTextFinished(false);
  }

  function resetTextPractice() {
    setTextValue("");
    setTextStarted(0);
    setTextMistakes(0);
    setTextKeystrokes(0);
    setTextLastResult(null);
    setTextFinished(false);
  }

  function updateTextValue(value) {
    if (!selectedText || textFinished) return;
    const now = Date.now();
    const startedAt = textStarted || now;
    if (!textStarted) setTextStarted(now);
    const added = Math.max(0, value.length - textValue.length);
    let addedErrors = 0;
    for (let i = textValue.length; i < value.length; i += 1) {
      if (value[i] !== selectedText.text[i]) addedErrors += 1;
    }
    const nextMistakes = textMistakes + addedErrors;
    const nextKeystrokes = textKeystrokes + added;
    setTextMistakes(nextMistakes);
    setTextKeystrokes(nextKeystrokes);
    setTextValue(value);
    if (added > 0) recordTypingErrors(user?.id || "guest", selectedText.text.slice(textValue.length, value.length), value.slice(textValue.length));

    if (value === selectedText.text) {
      const elapsed = Math.max(1, (now - startedAt) / 1000);
      const wpm = calcWpm(value.length, elapsed);
      const accuracy = nextKeystrokes ? Math.max(0, Math.round(((nextKeystrokes - nextMistakes) / nextKeystrokes) * 100)) : 100;
      const result = { wpm, accuracy, errors: nextMistakes, seconds: Math.round(elapsed) };
      recordTypingAttempt(user?.id || "guest", accuracy);
      setTextLastResult(result);
      setTextFinished(true);
      persist({
        ...stats,
        attempts: stats.attempts + 1,
        errors: stats.errors + nextMistakes,
        bestWpm: Math.max(stats.bestWpm, wpm),
        bestAccuracy: Math.max(stats.bestAccuracy, accuracy)
      });
    }
  }


  function startGame(type) {
    setGameType(type); setGameInput(""); setGameWord(type === "sentence" ? sentences[Math.floor(Math.random()*sentences.length)] : type === "letters" ? shortWords[Math.floor(Math.random()*shortWords.length)] : words[Math.floor(Math.random() * words.length)]);
    setGameTime(({catcher:45,race:90,blitz:60,precision:30,combo:45,sentence:90,letters:40,marathon:120})[type] || 60); setGameScore(0); setGameErrors(0); setGameWords(0); setGameCombo(0); setRaceProgress(0);
    setPlayerLane(1); setWorldItems([]); setGameLives(3); setGameTicks(0); setGameRunning(true); setPage(type === "catcher" ? "catcher" : type === "race" ? "race" : "arcade");
    setTimeout(() => document.getElementById("game-input")?.focus(), 100);
  }

  function submitGameWord(e) {
    e.preventDefault();
    if (!gameRunning || !gameInput.trim()) return;
    if (gameInput.trim().toLowerCase() === gameWord.toLowerCase()) {
      setGameScore(s => s + (gameType === "combo" ? 15 + Math.min(gameCombo, 10) * 5 : gameType === "precision" ? 20 : gameType === "sentence" ? 30 : gameType === "letters" ? 15 : 10));
      setGameWords(w => w + 1); setGameCombo(c => c + 1); setRaceProgress(p => Math.min(100, p + (gameType === "race" ? 10 : 0)));
      setGameWord(gameType === "sentence" ? sentences[Math.floor(Math.random()*sentences.length)] : gameType === "letters" ? shortWords[Math.floor(Math.random()*shortWords.length)] : words[Math.floor(Math.random() * words.length)]);
    } else { setGameErrors(n => n + 1); setGameCombo(0); if (gameType === "precision") setGameScore(s => Math.max(0, s - 5)); }
    setGameInput("");
  }

  async function finishGame() {
    setGameRunning(false);
    const next = { ...stats, games: stats.games + 1, words: stats.words + gameWords, errors: stats.errors + gameErrors };
    await persist(next);
  }

  const nav = [
    ["dashboard","⌂",t("dashboard")],["lessons","▤",t("lessons")],["fingers","⌨",t("fingers")],
    ["games","Aa",t("games")],["pro","✦","Type Academy Pro"],["progress","◷",t("progress")],["account","⚙",t("account")],
    ...(user?.email?.toLowerCase() === "ferrecole9040@gmail.com" ? [["admin","◆","Beheer"]] : [])
  ];
  const activeKeys = keyboardMaps[keyboardLayout] || keyboardMaps["AZERTY (Belgisch)"];
  const fingerRows = [
    ["linkerpink",activeKeys.home[0],activeKeys.top[0],activeKeys.bottom[0]],
    ["linkerringvinger",activeKeys.home[1],activeKeys.top[1],activeKeys.bottom[1]],
    ["linkermiddelvinger",activeKeys.home[2],activeKeys.top[2],activeKeys.bottom[2]],
    ["linkerwijsvinger",activeKeys.home[3]+" "+activeKeys.home[4],activeKeys.top[3]+" "+activeKeys.top[4],activeKeys.bottom[3]+" "+activeKeys.bottom[4]],
    ["rechterwijsvinger",activeKeys.home[5]+" "+activeKeys.home[6],activeKeys.top[5]+" "+activeKeys.top[6],activeKeys.bottom[5]+" "+activeKeys.bottom[6]],
    ["rechtermiddelvinger",activeKeys.home[7],activeKeys.top[7],activeKeys.bottom[7]],
    ["rechterringvinger",activeKeys.home[8],activeKeys.top[8],activeKeys.bottom[8]],
    ["rechterpink",activeKeys.home[9],activeKeys.top[9],activeKeys.bottom[9]]
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><img className="brand-mark-img" src={`${import.meta.env.BASE_URL}favicon.svg`} alt="Type Academy Cole-logo" /><div className="brand-wordmark"><strong>COLE FERRE</strong><small>TYPE ACADEMY</small></div></div>
      <div className="nav-label">MENU</div>
      <nav>{nav.map(([id, icon, label]) => <button key={id} className={["nav-item",page === id ? "active" : "",tourActive && tourSteps[tourStep]?.page === id ? "tour-focus" : ""].filter(Boolean).join(" ")} onClick={() => { setPage(id); if (tourActive) { const stepIndex = tourSteps.findIndex((step,index) => index > 0 && index < tourSteps.length - 1 && step.page === id); if (stepIndex >= 0) setTourStep(stepIndex); } if (id === "pro") { localStorage.setItem("tac-pro-notice-seen", new Date().toLocaleDateString("en-CA")); setProNotice(false); } }}><span>{icon}</span>{label}{id === "lessons" && <b>{stats.completed.length}/{lessons.length}</b>}{id === "pro" && proNotice && <i className="nav-notification-dot" title="Nieuwe dagelijkse uitdaging" aria-label="Nieuwe dagelijkse uitdaging" />}</button>)}</nav>
      <div className="sidebar-bottom"><div className="mini-avatar">{(profile?.display_name || user?.email || "T").slice(0,1).toUpperCase()}</div><div className="user-mini"><strong>{profile?.display_name || user?.email?.split("@")[0] || "Gastgebruiker"}</strong><small>{user ? "Online account" : "Oefenmodus"}</small></div><button className={"icon-btn" + (tourActive && tourSteps[tourStep]?.page === "account" ? " tour-focus" : "")} title="Account" onClick={() => {setPage("account");if(tourActive)setTourStep(7);}}>⚙</button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="crumb">Type Academy Cole <span>/</span> {nav.find(n => n[0] === page)?.[2] || (page === "lesson" ? "Les oefenen" : page === "catcher" ? "Woordenvanger" : "Autorace")}</div><div className="top-actions"><span className="level-pill">✦ Level {level}</span><button className="small-btn" onClick={()=>{setTourDoNotShowAgain(false);setTourOpen(true);setTourActive(false);setTourStep(0);}}>Rondleiding</button>{user ? <button className="small-btn" onClick={logout}>Uitloggen</button> : <button className="small-btn" onClick={() => {setAuthMode("login");setPage("account");}}>Inloggen</button>}</div></header>
      <div className="content">
        {tourActive && <section className="tour-guide-panel" aria-live="polite">
          <div className="tour-guide-heading"><span className="tour-guide-icon">🧭</span><div><small>INTERACTIEVE RONDLEIDING · STAP {Math.min(7,tourStep)} VAN 7</small><h2>{page === "lesson" ? "Zo werkt een typeles" : tourSteps[tourStep]?.title || "Ontdek Type Academy"}</h2></div></div>
          <div className="tour-progress-track"><span style={{width:(Math.min(7,Math.max(1,tourStep))/7*100)+"%"}} /></div>
          <p>{page === "lesson" ? "Je bent nu in een typeles. Lees eerst de theorie en doorloop daarna de vijf oefeningen. De vingerbegeleiding kun je tijdens de les openklappen." : tourSteps[tourStep]?.text || "Klik op een onderdeel in het menu om meer uitleg te krijgen."}</p>
          <div className="tour-guide-footer"><span>{tourStep === 7 ? "Je hebt bijna alle onderdelen ontdekt." : "Klik op een onderdeel links om het zelf te bekijken. De uitleg past zich automatisch aan."}</span><div className="tour-guide-controls">{tourStep > 1 && <button type="button" className="tour-guide-secondary" onClick={()=>changeTourStep(tourStep-1)}>← Vorige</button>}<button type="button" className="tour-guide-primary" onClick={()=>tourStep >= tourSteps.length-1 ? finishTour() : changeTourStep(tourStep+1)}>{tourStep >= tourSteps.length-1 ? "Rondleiding afronden ✓" : "Volgende →"}</button><button type="button" className="tour-guide-end" onClick={finishTour}>Stoppen</button></div></div>
        </section>}
        {page === "dashboard" && <><div className="welcome-row"><div><div className="eyebrow">VAN EERSTE TOETS TOT VLOT TYPEN</div><h1>Typ met vertrouwen<span>.</span></h1><p className="muted">Leer stap voor stap blind typen, bouw ritme op en volg je vooruitgang.</p></div><div className="date-chip">✦ JOUW TYPREIS</div></div>
          <section className="hero-card"><div className="hero-copy"><div className="hero-tag">JOUW VOLGENDE STAP BEGINT HIER</div><h2>Leer de techniek.<br/><em>Beheers het toetsenbord.</em></h2><p>Van de basisrij tot volledige teksten: oefen met duidelijke lessen, vijf opdrachten per les en gerichte feedback.</p><button className="primary-btn" onClick={() => beginLesson(lessons.find(l => !stats.completed.includes(l.id)) || lessons[0])}>Verder oefenen <span>→</span></button></div><div className="hero-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="keyboard-art">⌨</div><div className="float-chip chip-a">WPM <b>{stats.bestWpm}</b></div><div className="float-chip chip-b">ACCURACY <b>{stats.bestAccuracy}%</b></div></div></section>
          <div className="section-heading"><div><h2>Jouw leerresultaten</h2><p>Bekijk wat je al hebt bereikt en waar je naartoe werkt.</p></div><button className="text-btn" onClick={() => setPage("progress")}>Alle statistieken →</button></div>
          <div className="stats-grid"><Stat icon="◈" label="Voltooide lessen" value={stats.completed.length+"/"+lessons.length} note="Blijf oefenen" /><Stat icon="⌁" label="Beste snelheid" value={stats.bestWpm+" WPM"} note="Woorden per minuut" /><Stat icon="◎" label="Oefenpogingen" value={stats.attempts} note="Elke poging telt" /><Stat icon="✳" label="Gemaakte fouten" value={stats.errors} note="Leer uit elke fout" /></div>
          <section className="learning-method">
             <div className="learning-method-heading"><span className="eyebrow">DE TYPE ACADEMY-METHODE</span><h2>Drie stappen. Echte vooruitgang.</h2><p>Je leert niet door zomaar snel te typen. Je bouwt eerst een goede techniek op.</p></div>
             <div className="learning-method-grid">
               <article><span className="method-number">01</span><div className="method-icon">📘</div><h3>Begrijp</h3><p>Lees de theorie en bekijk de vingerbegeleiding voordat je begint.</p></article>
               <article><span className="method-number">02</span><div className="method-icon">⌨️</div><h3>Oefen</h3><p>Doorloop vijf oefeningen in volgorde en werk aan je nauwkeurigheid.</p></article>
               <article><span className="method-number">03</span><div className="method-icon">📈</div><h3>Verbeter</h3><p>Bekijk je resultaten, leer uit fouten en herhaal wat nog moeilijk is.</p></article>
             </div>
           </section>
           {saveMessage&&<p className="settings-note" role="status">{saveMessage}</p>}<section className="streak-card"><div className="streak-flame">🔥</div><div className="streak-copy"><strong>{streakCount} dagen streak</strong><span>Volg elke dag minstens één les om je reeks te behouden.</span>{streakMessage&&<small>{streakMessage}</small>}</div><div className="freeze-pill">❄ {freezeCount} bevriezers</div></section>
          <div className="lower-grid"><section className="panel"><div className="panel-title"><div><h3>Jouw leerroute</h3><p>Elke afgeronde les brengt je een stap verder.</p></div><strong>{progressPercent}%</strong></div><div className="progress-track"><div style={{width:progressPercent+"%"}}></div></div><div className="progress-caption"><span>{stats.completed.length} van {lessons.length} lessen afgerond</span><span>Level {level}</span></div><div className="next-lesson"><div className="lesson-icon">⌨</div><div><b>{lessons.find(l => !stats.completed.includes(l.id))?.title || "Alle lessen afgerond!"}</b><small>{lessons.find(l => !stats.completed.includes(l.id))?.chapter || "Fantastisch werk"}</small></div><button className="round-arrow" onClick={() => beginLesson(lessons.find(l => !stats.completed.includes(l.id)) || lessons[0])}>→</button></div></section>
          <section className="panel quick-panel"><div className="panel-title"><div><h3>Kies jouw training</h3><p>Kies je training.</p></div><span className="sparkle">✧</span></div><button className="quick-action" onClick={() => setPage("lessons")}><span className="quick-icon purple">▤</span><span><b>Typelessen</b><small>Leer stap voor stap</small></span><i>→</i></button><button className="quick-action" onClick={() => setPage("games")}><span className="quick-icon blue">Aa</span><span><b>Typteksten</b><small>Oefen met teksten en onderwerpen</small></span><i>→</i></button><button className="quick-action" onClick={() => setPage("pro")}><span className="quick-icon teal">✦</span><span><b>Type Academy Pro</b><small>Bekijk je XP, badges en uitdagingen</small></span><i>→</i></button></section></div>
        </>}
        {page === "lessons" && <><PageTitle eyebrow="DE TYPEOPLEIDING" title="Typelessen" desc="Een duidelijke leerroute met theorie, vijf opeenvolgende oefeningen en herhaling wanneer jij dat nodig hebt."/><div className="lesson-list">{lessons.map((l,i)=><div className="lesson-card" key={l.id}><div className={"lesson-number "+(stats.completed.includes(l.id)?"done":"")}>{stats.completed.includes(l.id)?"✓":String(i+1).padStart(2,"0")}</div><div className="lesson-info"><small>{l.chapter}</small><h3>{l.title}</h3><span>{l.level} · 3–5 minuten</span></div><span className={"status "+(stats.completed.includes(l.id)?"status-done":"")}>{stats.completed.includes(l.id)?"Voltooid":"Te oefenen"}</span><button className="outline-btn" onClick={() => beginLesson(l)}>{stats.completed.includes(l.id)?"Opnieuw":"Start les"} →</button></div>)}</div></>}
        {page === "lesson" && <><PageTitle eyebrow={lesson.chapter} title={lesson.title} desc="Volg de les stap voor stap. Rond elke oefening af om de volgende vrij te spelen."/>
          <section className="lesson-overview panel">
            <div className="lesson-overview-top"><div><span className="eyebrow">JOUW LESROUTE</span><h2>Van theorie naar uitdaging</h2><p>Je doorloopt de vijf oefeningen in de juiste volgorde.</p></div><div className="lesson-count"><strong>{lessonExerciseIndex + (finished ? 1 : 0)}</strong><span>van 5 klaar</span></div></div>
            <div className="lesson-stepper" aria-label="Voortgang van de vijf oefeningen">
              {lessonExercises.map((exercise,index)=><div key={index} className={`lesson-step ${index<lessonExerciseIndex||(finished&&index===lessonExerciseIndex)?"is-done":index===lessonExerciseIndex?"is-current":"is-locked"}`}>
                <span className="lesson-step-number">{index<lessonExerciseIndex||(finished&&index===lessonExerciseIndex)?"✓":index+1}</span><span className="lesson-step-name">{exercise.title}</span><small>{index<lessonExerciseIndex||(finished&&index===lessonExerciseIndex)?"Afgerond":index===lessonExerciseIndex?"Nu bezig":"Nog vergrendeld"}</small>
              </div>)}
            </div>
            <div className="lesson-progress-line"><div style={{width:((lessonExerciseIndex+(finished?1:0))/5*100)+"%"}}/></div>
            <div className="lesson-progress-caption"><span>Lesvoortgang</span><strong>{Math.round((lessonExerciseIndex+(finished?1:0))/5*100)}%</strong></div>
          </section>
          <section className="lesson-theory-panel panel">
            <div className="lesson-section-label"><span>01</span><div><span className="eyebrow">EERST BEGRIJPEN</span><h2>Theorie van deze les</h2></div></div>
            <p>{lesson.explain}</p>
            {lesson.goal&&<div className="lesson-individual-goal"><strong>🎯 Centraal leerdoel</strong><span>{lesson.goal}</span></div>}
            <div className="lesson-outcomes">
              <div className="lesson-outcomes-heading"><span>LEERRESULTATEN</span><b>Na deze les kun je</b></div>
              {lessonOutcomes.map((outcome,index)=><div className="lesson-outcome" key={index}><i>{String(index+1).padStart(2,"0")}</i><span>{outcome}</span></div>)}
            </div>
            {lesson.mistake&&<div className="lesson-common-mistake"><strong>⚠ Veelvoorkomende fout</strong><span>{lesson.mistake}</span></div>}
            <div className="lesson-theory-tip"><strong>Professionele trainingsfocus</strong><span>{lesson.focus||"Werk rustig en nauwkeurig. Houd je polsen ontspannen, gebruik de juiste vingers en kijk naar het scherm. Snelheid komt pas nadat je de bewegingen goed beheerst."}</span></div>
          </section>
          <section className="lesson-finger-reference panel">
            <div className="lesson-finger-reference-head">
              <div><span className="eyebrow">SNEL EVEN HERHALEN</span><h2>Vingerbegeleiding</h2><p>Weet je niet meer welke vinger je moet gebruiken? Bekijk hier opnieuw de kleurengids.</p></div>
              <button type="button" className="outline-btn" aria-expanded={lessonFingerGuideOpen} onClick={()=>setLessonFingerGuideOpen(open=>!open)}>{lessonFingerGuideOpen?"Verbergen":"Vingerbegeleiding tonen"} {lessonFingerGuideOpen?"↑":"↓"}</button>
            </div>
            {lessonFingerGuideOpen&&<div className="lesson-finger-reference-content">
              <div className="computer-picker lesson-computer-picker">
                <label htmlFor="lesson-computer-model">Kies jouw computer of Chromebook</label>
                <select id="lesson-computer-model" value={computerModel} onChange={event=>setComputerModel(event.target.value)}>
                  {computerOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <p>{computerDescriptions[computerModel]}</p>
              </div>
              <KeyboardPreview layout={keyboardLayout} model={computerModel} />
              <div className="finger-thumb-guide"><span>🟠</span><b>DUIMEN</b><small>Spatiebalk</small></div>
              <div className="lesson-finger-mini-legend">
                {[["lp","Linkerpink"],["lr","Linkerringvinger"],["lm","Linkermiddelvinger"],["li","Linkerwijsvinger"],["ri","Rechterwijsvinger"],["rm","Rechtermiddelvinger"],["rr","Rechterringvinger"],["rp","Rechterpink"]].map(([color,label])=><span key={color}><i className={`finger-color-swatch finger-${color}`}></i>{label}</span>)}
                <span><i className="finger-color-swatch finger-thumb-swatch"></i>Duimen: spatiebalk</span>
              </div>
              <p className="lesson-finger-reminder">Gebruik dezelfde kleur als de toets: die kleur vertelt welke vinger je nodig hebt. Je toetsenbordindeling is {keyboardLayout}.</p>
            </div>}
          </section>
          {!lessonTheoryRead ? <section className="lesson-theory-gate panel">
            <div className="lesson-theory-gate-icon">📖</div>
            <span className="eyebrow">EERST DE THEORIE LEZEN</span>
            <h2>Neem even de tijd om dit te begrijpen</h2>
            <p>Lees de theorie hierboven aandachtig. Wanneer je klaar bent, klik je op de knop hieronder. Daarna wordt oefening 1 vrijgespeeld.</p>
            <button className="primary-btn lesson-next-button" onClick={continueToLessonExercises}>Ik heb de theorie gelezen – doorgaan →</button>
          </section> : <section className="lesson-exercise-card">
            <div className="lesson-exercise-card-head"><div><span className="eyebrow">OEFENING {lessonExerciseIndex+1} VAN 5 · {currentExercise.kind.toUpperCase()}</span><h2>{currentExercise.title}</h2><p>{finished?"Goed gedaan! Deze oefening is afgerond.":currentExercise.instruction}</p><small className="lesson-focus-line">Trainingsfocus: {currentExercise.focus}</small></div><span className={finished?"lesson-state complete":"lesson-state"}>{finished?"✓ Afgerond":"● Actief"}</span></div>
            <div className="lesson-exercise-meta"><span>LES {lesson.id} / {lessons.length}</span><span>{Array.from(typed.normalize("NFC")).length} van {Array.from(currentExercise.text.normalize("NFC")).length} tekens</span></div>
            <div className="lesson-character-progress"><div style={{width:(Array.from(typed.normalize("NFC")).length/Array.from(currentExercise.text.normalize("NFC")).length*100)+"%"}}/></div>
            <div className="typing-text lesson-typing-text">{Array.from(currentExercise.text.normalize("NFC")).map((c,i)=>{const typedChar=Array.from(typed.normalize("NFC"))[i];return <span key={i} className={i<Array.from(typed.normalize("NFC")).length?(typedChar===c?"correct-char":"wrong-char"):(i===Array.from(typed.normalize("NFC")).length?"current-char":"")}>{c}</span>;})}</div>
            <input ref={inputRef} className="typing-input" value={typed} onChange={e=>typeLesson(e.target.value)} disabled={finished} placeholder="Klik hier en begin te typen…" autoComplete="off" autoCorrect="off" spellCheck="false"/>
            <div className="lesson-input-help">⌨ Gebruik je toetsenbord. Typ de tekst volledig om verder te gaan.</div>
            {finished&&<div className="lesson-completion-panel"><div className="lesson-completion-title"><span>✓</span><div><strong>{lessonExerciseIndex===4?"Alle vijf oefeningen voltooid!":"Oefening succesvol afgerond!"}</strong><p>{lessonExerciseIndex===4?"Je hebt de volledige les afgerond. Knap gewerkt!":"De volgende oefening is nu vrijgespeeld."}</p></div></div><div className="result-stats"><Stat label="Typesnelheid" value={lastResult.wpm+" WPM"}/><Stat label="Nauwkeurigheid" value={lastResult.accuracy+"%"}/><Stat label="Fouten" value={lastResult.errors}/></div>{lessonExerciseIndex<4?<button className="primary-btn lesson-next-button" onClick={nextLessonExercise}>Start oefening {lessonExerciseIndex+2} →</button>:<button className="primary-btn lesson-next-button" onClick={()=>setPage("lessons")}>Les afronden en terug naar de lessen →</button>}</div>}
          </section>}
          <div className="tip-card"><b>💡 Typetip</b><p>Houd je schouders ontspannen, kijk naar het scherm en probeer iedere toets met de juiste vinger aan te slaan.</p></div></>}
        {page === "fingers" && <>
          <PageTitle eyebrow="TECHNIEK & HOUDING" title="Vingerbegeleiding" desc="Elke vinger heeft een eigen kleur. Volg de kleuren op het toetsenbord en ontdek precies welke vinger je voor elke toets gebruikt."/>
          <section className="finger-intro panel">
            <div className="finger-intro-icon">🎨</div>
            <div><h3>Leer typen met kleurcodes</h3><p>Een kleur staat altijd voor dezelfde vinger. Zoek de toets met die kleur en gebruik die vinger. Je handen keren na elke beweging terug naar de basisrij.</p></div>
          </section>
          <div className="finger-layout">
            <section className="panel finger-keyboard-panel">
              <div className="finger-panel-heading"><div><span className="finger-kicker">JOUW INDELING</span><h3>Jouw kleurentoetsenbord</h3></div><span className="finger-layout-pill">{keyboardLayout} · {computerOptions.find(option=>option.value===computerModel)?.label}</span></div>
              <div className="computer-picker">
                <label htmlFor="computer-model">Kies de computer die op jouw bureau staat</label>
                <select id="computer-model" value={computerModel} onChange={event=>setComputerModel(event.target.value)}>
                  {computerOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <p>{computerDescriptions[computerModel]}</p>
              </div>
              <KeyboardPreview layout={keyboardLayout} model={computerModel} />
              <div className="finger-thumb-guide"><span>🟠</span><b>DUIMEN</b><small>Spatiebalk</small></div>
              <p className="finger-keyboard-note">Tip: kijk naar het scherm en gebruik de kleur als geheugensteun.</p>
            </section>
            <section className="panel finger-legend-panel">
              <div className="finger-panel-heading"><div><span className="finger-kicker">KLEURENGIDS</span><h3>Welke vinger gebruik je?</h3></div></div>
              <div className="finger-hand-label">LINKERHAND</div>
              <div className="finger-color-list">
                {[
                  ["lp","Pink","linkerpink"],["lr","Ringvinger","linkerringvinger"],["lm","Middelvinger","linkermiddelvinger"],["li","Wijsvinger","linkerwijsvinger"],
                  ["ri","Wijsvinger","rechterwijsvinger"],["rm","Middelvinger","rechtermiddelvinger"],["rr","Ringvinger","rechterringvinger"],["rp","Pink","rechterpink"]
                ].map(([color,label,side],i)=><div className="finger-color-item" key={color}><span className={`finger-color-swatch finger-${color}`}></span><div><b>{side}</b><small>{i<4?"Linkerhand":"Rechterhand"} · {label}</small></div><span className="finger-color-keys">{fingerRows[i].slice(1).join(" · ")}</span></div>)}
              </div>
              <div className="finger-hand-label right-hand-label">RECHTERHAND</div>
              <div className="finger-thumb-card"><span>🟠</span><div><b>Beide duimen</b><small>Gebruik een duim voor de spatiebalk.</small></div></div>
            </section>
          </div>
          <section className="panel posture finger-posture-panel">
            <div className="finger-panel-heading"><div><span className="finger-kicker">GOEDE GEWOONTES</span><h3>Zo houd je je handen goed</h3></div></div>
            <div className="posture-grid">
              <div><span className="posture-emoji">🪑</span><b>Rechtop zitten</b><small>Rug ondersteund en voeten op de grond.</small></div>
              <div><span className="posture-emoji">🤲</span><b>Ontspannen handen</b><small>Polsen recht en vingers licht gebogen.</small></div>
              <div><span className="posture-emoji">👀</span><b>Kijk naar het scherm</b><small>Gebruik de kleuren om je vingers te vinden.</small></div>
              <div><span className="posture-emoji">🌿</span><b>Neem pauzes</b><small>Ontspan regelmatig je handen en schouders.</small></div>
            </div>
          </section>
        </>}
        {page === "games" && <><PageTitle eyebrow="JOUW TYPEBIBLIOTHEEK" title="Typteksten" desc="Oefen met zorgvuldig gekozen teksten over natuur, technologie, sport en meer. Train nauwkeurigheid, ritme en uithouding op je eigen tempo."/>
          {!selectedText ? <><div className="text-library-hero"><div><span className="text-hero-kicker">TYPE ACADEMY · LEES & TYP</span><h2>Elke tekst maakt je <em>sterker.</em></h2><p>Train je vingers met verhalen, weetjes en uitdagingen. Rustig beginnen mag, sneller worden komt vanzelf.</p></div><div className="text-hero-art" aria-hidden="true"><span> Aa </span><b>⌨</b><i>✦</i></div></div><div className="text-library-summary"><div><strong>{textExercises.length}</strong><span>Oefenteksten</span></div><div><strong>{new Set(textExercises.map(item=>item.level)).size}</strong><span>Tekstniveaus</span></div><div><strong>{stats.attempts}</strong><span>Oefenpogingen</span></div><div><strong>{stats.bestWpm}</strong><span>Beste WPM</span></div></div><div className="text-library-toolbar"><div className="text-search-wrap"><span>⌕</span><input aria-label="Zoek een typtekst" value={textSearch} onChange={e=>setTextSearch(e.target.value)} placeholder="Zoek een onderwerp of tekst..."/></div><select className="text-level-filter" aria-label="Filter op niveau" value={textLevel} onChange={e=>setTextLevel(e.target.value)}><option>Alle niveaus</option>{[...new Set(textExercises.map(item=>item.level))].map(level=><option key={level}>{level}</option>)}</select><div className="text-category-filters">{["Alles",...new Set(textExercises.map(item=>item.category))].map(category=><button key={category} className={textCategory===category?"active":""} onClick={()=>setTextCategory(category)}>{category}</button>)}</div></div><div className="text-library-grid">{textExercises.filter(item=>(textCategory==="Alles"||item.category===textCategory)&&(textLevel==="Alle niveaus"||item.level===textLevel)&&((item.title+" "+item.category+" "+item.text).toLowerCase().includes(textSearch.toLowerCase()))).map((item,index)=><button className="text-library-card" key={item.id} onClick={()=>startTextPractice(item)}><div className="text-card-top"><span className="text-card-number">{String(index+1).padStart(2,"0")}</span><span>{item.category}</span><b>{item.level}</b></div><h3>{item.title}</h3><p>{item.text.slice(0,180)}…</p><div className="text-card-bottom"><span>◷ {item.duration} · {item.text.length.toLocaleString("nl-BE")} tekens</span><strong>Tekst openen <span>→</span></strong></div></button>)}</div>{textExercises.filter(item=>(textCategory==="Alles"||item.category===textCategory)&&(textLevel==="Alle niveaus"||item.level===textLevel)&&((item.title+" "+item.category+" "+item.text).toLowerCase().includes(textSearch.toLowerCase()))).length===0&&<div className="text-empty-state">Geen teksten gevonden. Probeer een andere zoekterm of filter.</div>}</> :
          <section className="panel text-practice-panel"><div className="text-practice-header"><div><span className="eyebrow">{selectedText.category} · {selectedText.level}</span><h2>{selectedText.title}</h2><p>{selectedText.duration} geschatte oefentijd</p></div><button className="outline-btn" onClick={()=>setSelectedText(null)}>← Alle teksten</button></div><div className="text-progress-track"><div style={{width:Math.min(100,textValue.length/selectedText.text.length*100)+"%"}}></div></div><div className="text-reference">{selectedText.text.split("").map((char,index)=><span key={index} className={index<textValue.length?(textValue[index]===char?"text-correct":"text-incorrect"):""}>{char}</span>)}</div><label className="text-input-label" htmlFor="typing-text-input">Jouw typvak</label><textarea id="typing-text-input" className="typing-text-input" value={textValue} onChange={e=>updateTextValue(e.target.value)} placeholder="Klik hier en begin de tekst over te typen..." spellCheck="false" disabled={textFinished}/><div className="text-live-stats"><div><small>VOORTGANG</small><b>{Math.min(100,Math.round(textValue.length/selectedText.text.length*100))}%</b></div><div><small>GETYPT</small><b>{textValue.length}/{selectedText.text.length}</b></div><div><small>FOUTEN</small><b>{textMistakes}</b></div><div><small>NAUWKEURIGHEID</small><b>{textKeystrokes?Math.max(0,Math.round((textKeystrokes-textMistakes)/textKeystrokes*100)):100}%</b></div><div><small>TEMPO</small><b>{textStarted&&textValue.length?calcWpm(Math.max(0,textKeystrokes-textMistakes),Math.max(1,(Date.now()-textStarted)/1000)):"0"} WPM</b></div></div>{textFinished?<div className="text-finished"><h3>🎉 Tekst voltooid!</h3><p>Je hebt deze tekst afgerond. Bekijk je resultaat:</p><div className="text-result-grid"><div><small>SNELHEID</small><b>{textLastResult?.wpm ?? 0} WPM</b></div><div><small>NAUWKEURIGHEID</small><b>{textLastResult?.accuracy ?? 0}%</b></div><div><small>FOUTE AANSLAGEN</small><b>{textLastResult?.errors ?? 0}</b></div><div><small>TIJD</small><b>{textLastResult?.seconds ?? 0}s</b></div></div><button className="primary-btn" onClick={resetTextPractice}>Opnieuw oefenen</button><button className="outline-btn" onClick={()=>{setSelectedText(null);setTextCategory("Alles");setTextLevel("Alle niveaus");}}>Andere tekst kiezen</button></div>:<div className="text-practice-actions"><button className="outline-btn" onClick={resetTextPractice}>Opnieuw beginnen</button><span>Typ nauwkeurig. De letters kleuren groen bij een juiste aanslag. Je voortgang wordt live bijgewerkt.</span></div>}</section>}
        </>}
        {(page === "catcher" || page === "race" || page === "arcade") && <><PageTitle eyebrow={"GAME MODE · "+gameType.toUpperCase()} title={({catcher:"Word Rush",race:"Turbo Race",blitz:"Blitz Mode",precision:"Perfect Type",combo:"Combo Master",sentence:"Sentence Sprint",letters:"Letter Lab",marathon:"Typing Marathon"})[gameType]} desc={({catcher:"Typ woorden en scoor zoveel mogelijk punten.",race:"Ieder juist woord brengt je racewagen dichter bij de finish.",blitz:"Een supersnelle typ-sprint van 60 seconden.",precision:"Nauwkeurigheid is alles. Typ zorgvuldig en verzamel punten.",combo:"Blijf juist typen om je score steeds verder te verhogen.",sentence:"Neem volledige zinnen over en train je typecontrole.",letters:"Korte woorden en snelle reacties: klaar voor de test?",marathon:"Houd je tempo vast tijdens deze lange typuitdaging."})[gameType]}/><section className="game-stage game-stage-modern"><div className="game-hud"><div><small>SCORE</small><b>{gameScore}</b></div><div><small>TIJD</small><b>{gameTime}s</b></div><div><small>GOED GETYPT</small><b>{gameWords}</b></div><div><small>FOUTEN</small><b>{gameErrors}</b></div>{gameType==="combo"&&<div><small>COMBO</small><b>{gameCombo}×</b></div>}</div>{gameType==="catcher" ? <div className="crystal-game">
          <div className="crystal-game-top"><span>💎 VANG KRISTALLEN</span><span>❤️ {gameLives} LEVENS</span><span>+25 PER KRISTAL</span></div>
          <div className="crystal-lanes">
            {[0,1,2].map(lane=><div className="crystal-lane" key={lane}>
              {worldItems.filter(item=>item.lane===lane).map(item=><div key={item.id} className={"falling-item "+item.kind} style={{top:item.y+"%"}}>{item.kind==="gem"?"💎":"🪨"}</div>)}
              <button className={"fox-player "+(playerLane===lane?"selected":"")} onClick={()=>setPlayerLane(lane)} aria-label={"Ga naar baan "+(lane+1)}>{playerLane===lane?"🦊":""}</button>
            </div>)}
          </div>
          <div className="crystal-controls"><button onClick={()=>setPlayerLane(l=>Math.max(0,l-1))}>⬅ Links</button><span>Gebruik ← → of A / D</span><button onClick={()=>setPlayerLane(l=>Math.min(2,l+1))}>Rechts ➜</button></div>
          <p className="crystal-instructions">Verplaats de vos naar de vallende kristallen. Ontwijk de rotsblokken en probeer zo lang mogelijk te overleven!</p>
        </div> : null}<div className={"game-world world-"+gameType}>
          <div className="world-sky"><span className="world-sun"></span><span className="world-cloud cloud-one"></span><span className="world-cloud cloud-two"></span><span className="world-star star-one">✦</span><span className="world-star star-two">✧</span></div>
          <div className="world-island"><div className="island-side"></div><div className="island-top"></div><div className="world-platform platform-back"></div><div className="world-platform platform-front"></div>
            <div className="world-crystal">{({catcher:"💎",race:"🏎️",blitz:"⚡",precision:"🎯",combo:"🔥",sentence:"📜",letters:"🔠",marathon:"🏆"})[gameType]}</div>
            <div className="world-character">{({catcher:"🦊",race:"🏎️",blitz:"🚀",precision:"🤖",combo:"🐲",sentence:"🧙",letters:"👾",marathon:"🏃"})[gameType]}</div>
            <div className="world-coin coin-one">✦</div><div className="world-coin coin-two">✦</div><div className="world-coin coin-three">✧</div>
          </div>
          <div className="world-caption">{({catcher:"KRISTALENEILAND",race:"TURBO CIRCUIT",blitz:"BLIKSEMSPRINT",precision:"PRECISIEPLANEET",combo:"COMBOKASTEEL",sentence:"VERHALENWERELD",letters:"PIXELPARK",marathon:"KAMPIOENENBERG"})[gameType]}</div>
          {gameType==="race"&&<div className="race-progress world-race-progress"><div style={{width:raceProgress+"%"}}></div></div>}
        </div>{gameRunning && gameType!=="catcher"?<><div className="target-word">{gameWord}</div><form className="game-form" onSubmit={submitGameWord}><input id="game-input" value={gameInput} onChange={e=>setGameInput(e.target.value)} placeholder={gameType==="sentence"?"Typ de volledige zin...":"Typ hier..."} autoComplete="off" spellCheck="false" autoFocus/><button className="primary-btn">Verstuur ↵</button></form><p className="typing-hint">Tip: typ nauwkeurig. Je score wordt bijgewerkt na ieder juist woord.</p></>:!gameRunning?<div className="game-over"><h2>{gameTime===0?"Tijd is om!":"Uitstekend gespeeld!"}</h2><p>Je typte {gameWords} opdrachten goed en behaalde {gameScore} punten.</p><p className="game-result-detail">Fouten: {gameErrors} · Gemiddelde score per opdracht: {gameWords?Math.round(gameScore/gameWords):0}</p><button className="primary-btn" onClick={()=>startGame(gameType)}>Opnieuw spelen ↻</button><button className="outline-btn" onClick={()=>{finishGame();setPage("games");}}>Resultaat bewaren</button></div>:null}</section></>}
        {page === "pro" && <AcademyPro stats={stats} lessons={lessons} user={user} onStartLesson={() => beginLesson(lessons.find(l => !stats.completed.includes(l.id)) || lessons[0])}/>}
        {page === "progress" && <><PageTitle eyebrow="JOUW RESULTATEN" title="Mijn voortgang" desc="Bekijk hoe je groeit met iedere les en ieder spel."/><section className="streak-card"><div className="streak-flame">🔥</div><div className="streak-copy"><strong>{streakCount} dagen streak</strong><span>Elke dag minstens één les volgen houdt je streak actief.</span>{streakMessage&&<small>{streakMessage}</small>}</div><div className="freeze-pill">❄ {freezeCount} bevriezers</div></section><div className="stats-grid"><Stat icon="▤" label="Voltooide lessen" value={stats.completed.length+"/"+lessons.length}/><Stat icon="⌁" label="Beste snelheid" value={stats.bestWpm+" WPM"}/><Stat icon="◎" label="Oefenpogingen" value={stats.attempts}/><Stat icon="✳" label="Gemaakte fouten" value={stats.errors}/></div><section className="panel progress-detail"><div className="panel-title"><div><h3>Opleiding</h3><p>Je huidige level is Level {level}.</p></div><strong>{progressPercent}%</strong></div><div className="progress-track"><div style={{width:progressPercent+"%"}}></div></div><div className="progress-caption"><span>{stats.completed.length} lessen voltooid</span><span>{lessons.length-stats.completed.length} te gaan</span></div></section><div className="stats-grid extra-stats"><Stat label="Typteksten-sessies" value={stats.games}/><Stat label="Woorden in oefeningen" value={stats.words}/><Stat label="Beste nauwkeurigheid" value={stats.bestAccuracy+"%"}/><Stat label="Huidig level" value={level}/></div></>}
        {page === "admin" && user?.email?.toLowerCase() === "ferrecole9040@gmail.com" && <><PageTitle eyebrow="ALLEEN VOOR DE EIGENAAR" title="Beheerdersoverzicht" desc="Aantal unieke accounts dat minstens één typeles heeft gestart."/><section className="panel admin-panel"><div className="eyebrow">UNIEKE LESVOLGERS</div><strong className="admin-count">{lessonParticipantCount === null ? "—" : lessonParticipantCount}</strong><p>Iedere geregistreerde gebruiker telt één keer, ook als die persoon meerdere lessen volgt. Jij telt zelf ook mee wanneer je een les start.</p><button className="outline-btn" onClick={() => supabase.rpc("get_lesson_participant_count").then(({data,error}) => {if(!error)setLessonParticipantCount(Number(data));})}>Teller vernieuwen ↻</button></section></>}
        {page === "account" && <><PageTitle eyebrow="PERSOONLIJKE INSTELLINGEN" title={t("settingsTitle")} desc={t("settingsDesc")}/><section className="panel account-panel"><div className="account-avatar">{(user?.email||"T").slice(0,1).toUpperCase()}</div><div><h3>{profile?.display_name || user?.email?.split("@")[0] || "Welkom, typist!"}</h3><p>{user?.email || "Je oefent momenteel zonder online account."}</p><span className="status status-done">{user?"Online account":"Lokale oefenmodus"}</span></div></section><section className="panel auth-panel"><h3>{user?"Account actief":"Inloggen of gratis registreren"}</h3>{!user&&<><div className="auth-tabs"><button className={authMode==="login"?"selected":""} onClick={()=>{setAuthMode("login");setAuthMessage("");}}>Inloggen</button><button className={authMode==="register"?"selected":""} onClick={()=>{setAuthMode("register");setAuthMessage("");}}>Account maken</button></div><form onSubmit={authenticate} className="auth-form">{authMode==="register"&&<label>Naam<input value={authName} onChange={e=>setAuthName(e.target.value)} required placeholder="Jouw naam"/></label>}<label>{t("loginLanguage")}<select value={language} onChange={e=>setLanguage(e.target.value)}><option value="nl">Nederlands</option><option value="en">English</option><option value="fr">Français</option><option value="de">Deutsch</option></select></label><label>{t("loginKeyboard")}<select value={keyboardLayout} onChange={e=>setKeyboardLayout(e.target.value)}>{keyboardOptions.map(option=><option key={option} value={option}>{option}</option>)}</select></label><label>E-mailadres<input type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} required placeholder="naam@voorbeeld.be"/></label><label>Wachtwoord<input type="password" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} minLength="6" required placeholder="Minstens 6 tekens"/></label><button className="primary-btn auth-submit" disabled={authLoading||!supabase}>{authLoading?"Even geduld...":authMode==="register"?"Gratis account aanmaken":"Inloggen"} →</button></form>{authMessage&&<p className="auth-message">{authMessage}</p>}{!supabase&&<p className="setup-note">{supabaseConfigError} {supabaseUrl&&!validSupabaseUrl?"Ga in Supabase naar Project Settings → API en kopieer de Project URL.": "Controleer in GitHub bij Settings → Secrets and variables → Actions of VITE_SUPABASE_URL en VITE_SUPABASE_ANON_KEY juist zijn ingevuld."}</p>}</>}{user&&<section className="panel settings-panel"><h3>{t("settingsTitle")}</h3><div className="settings-fields"><label>{t("language")}<select value={language} onChange={e=>{setLanguage(e.target.value);setSettingsMessage("");}}><option value="nl">Nederlands</option><option value="en">English</option><option value="fr">Français</option><option value="de">Deutsch</option></select></label><label>{t("keyboard")}<select value={keyboardLayout} onChange={e=>{setKeyboardLayout(e.target.value);setSettingsMessage("");}}>{keyboardOptions.map(option=><option key={option} value={option}>{option}</option>)}</select></label></div><label className="settings-computer-choice">Computer / toetsenbord<select value={computerModel} onChange={e=>{setComputerModel(e.target.value);setSettingsMessage("");}}>{computerOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label><p className="settings-note">Je kunt de computer en toetsenbordindeling later altijd aanpassen. De vingerbegeleiding toont daarna het gekozen type toetsenbord.</p><button className="primary-btn" onClick={savePreferences}>{t("save")}</button>{settingsMessage&&<p className="auth-message">{settingsMessage}</p>}</section>}{user&&<button className="outline-btn" onClick={logout}>Uitloggen</button>}</section></>}
      </div>
    </main>
    {tourOpen && <div className="tour-backdrop" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      <section className="tour-card">
        <div className="tour-topline"><span>TYPE ACADEMY COLE · RONDLEIDING</span><button type="button" onClick={closeTour} aria-label="Rondleiding sluiten">×</button></div>
        <div className="tour-illustration">🧭</div>
        <div className="tour-step-label">ONTDEK HET PLATFORM</div>
        <h2 id="tour-title">Kijk zelf eens rond!</h2>
        <p>Welkom bij Type Academy. Tijdens deze rondleiding blijf jij zelf aan het roer: klik op de onderdelen in het menu en telkens verschijnt er uitleg over wat je daar kunt doen. Je kunt alles rustig bekijken en op elk moment stoppen.</p>
        <label className="tour-no-show">
          <input type="checkbox" checked={tourDoNotShowAgain} onChange={event=>setTourDoNotShowAgain(event.target.checked)} />
          <span>Toon dit niet meer</span>
        </label>
        <div className="tour-actions">
          <button type="button" className="tour-skip" onClick={closeTour}>Overslaan</button>
          <div className="tour-nav"><button type="button" className="tour-next" onClick={startTour}>Rondleiding starten →</button></div>
        </div>
      </section>
    </div>}
  </div>;
}

function KeyboardPreview({layout,model}) {
  const keys=keyboardMaps[layout]||keyboardMaps["AZERTY (Belgisch)"];
  const chromebook=model==="chromebook";
  const laptop=model==="hp-laptop"||model==="thinkpad"||chromebook;
  const modifier=chromebook?["Ctrl","Launcher","Alt","SPATIEBALK","Alt Gr","Ctrl"]:model==="thinkpad"?["Ctrl","Fn","⊞","Alt","SPATIEBALK","Alt","PrtSc","Ctrl"]:["Ctrl","Fn","⊞","Alt","SPATIEBALK","Alt Gr","⊞","Menu","Ctrl"];
  const rows=[
    {label:"Cijferrij",keys:keys.number||["²","&","é",'"',"'","(","§","è","!","ç","à",")","-","=","Backspace"],f:["lp","lp","lr","lm","li","li","li","ri","ri","ri","rm","rr","rp","rp","rp"]},
    {label:"Bovenste rij",keys:["Tab",...keys.top,"^","¨","Enter"],f:["lp","lp","lr","lm","li","li","li","ri","ri","ri","rm","rr","rp"]},
    {label:"Basisrij",keys:[chromebook?"Launcher":"Caps",...keys.home,"ù","*","Enter"],f:["lp","lp","lr","lm","li","li","ri","ri","rm","rr","rp","rp","rp"]},
    {label:"Onderste rij",keys:["Shift",...(chromebook?[]:["<"]),...keys.bottom,"Shift"],f:["lp","lp","lr","lm","li","li","ri","ri","rm","rr","rp","rp","rp"]}
  ];
  return <div className={`computer-shell ${laptop?"laptop-shell":"desktop-shell"} ${model}`}>
    <div className="computer-screen-hint"><span>{chromebook?"CHROMEBOOK":model==="thinkpad"?"LENOVO THINKPAD":model==="dell-desktop"?"DELL DESKTOP":model==="hp-laptop"?"HP LAPTOP":"HP DESKTOP"}</span><small>{chromebook?"CHROMEBOOK KEYBOARD":laptop?"COMPACT LAPTOP":"FULL-SIZE ISO 105"}</small></div>
    <div className="computer-keyboard-body">
      <div className="computer-main-keys">
        <div className="computer-function-row">{(chromebook?["Terug","Vernieuwen","Volledig scherm","Vensters","Helderheid −","Helderheid +","Geluid dempen","Volume −","Volume +","Aan/uit"]:["Esc","F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","F12",...(laptop?["PrtSc","Home","End"]:["PrtSc","ScrLk","Pause"])]).map(key=><span className="hp-key hp-neutral-key" key={key}>{key}</span>)}</div>
        {rows.map((row,ri)=><div className={`hp-keyboard-row hp-row-${ri}`} key={row.label}>{row.keys.map((key,i)=><span key={i} className={`hp-key ${row.f[i]?`finger-${row.f[i]}`:"hp-neutral-key"} ${ri===2&&(i===4||i===7)?"finger-home-key":""}`}>{key}</span>)}</div>)}
        <div className="computer-modifier-row">{modifier.map((key,i)=><span key={i} className={`hp-key ${key==="SPATIEBALK"?"hp-space-key hp-neutral-key":"hp-neutral-key"}`}>{key}</span>)}</div>
      </div>
      {!laptop&&<div className="computer-extra-keys">
        <div className="hp-navigation-cluster"><b>NAVIGATIE</b><div className="hp-nav-row">{["Insert","Home","PgUp"].map(k=><span className="hp-key hp-neutral-key" key={k}>{k}</span>)}</div><div className="hp-nav-row">{["Delete","End","PgDn"].map(k=><span className="hp-key hp-neutral-key" key={k}>{k}</span>)}</div><div className="hp-arrow-pad"><i></i><span className="hp-key hp-neutral-key">↑</span><i></i><span className="hp-key hp-neutral-key">←</span><span className="hp-key hp-neutral-key">↓</span><span className="hp-key hp-neutral-key">→</span></div></div>
        <div className="hp-numpad"><b>NUMERIEK BLOK</b>{[["Num","/","*","-"],["7","8","9","+"],["4","5","6","+"],["1","2","3","Enter"],["0",",","." ]].map((row,i)=><div className="hp-numpad-row" key={i}>{row.map((key,j)=><span className="hp-key hp-neutral-key" key={j}>{key}</span>)}</div>)}</div>
      </div>}
      {laptop&&<div className="laptop-arrow-keys">{["Home","↑","PgUp","←","↓","→","End","PgDn"].map(key=><span className="hp-key hp-neutral-key" key={key}>{key}</span>)}</div>}
    </div>
    <div className="computer-footnote">{chromebook?"Chromebooks hebben geen standaard F1–F12-rij: de bovenste rij bevat speciale ChromeOS-functietoetsen. De precieze symbolen verschillen per Chromebook.":"Schematische weergave van een echte toetsenbordindeling. De exacte toetsen kunnen per computermodel verschillen."}</div>
  </div>;
}

function Stat({icon,label,value,note}) { return <div className="stat-card"><div className="stat-top"><span>{icon||"✧"}</span><small>{label}</small></div><strong>{value}</strong>{note&&<p>{note}</p>}</div>; }
function PageTitle({eyebrow,title,desc}) { return <div className="page-title"><div className="eyebrow">{eyebrow}</div><h1>{title}<span>.</span></h1><p>{desc}</p></div>; }
function GameCard({icon,color,title,desc,tag,onClick}) { return <button className="game-card" onClick={onClick}><div className={"game-icon "+color}>{icon}</div><span className="game-tag">{tag}</span><h2>{title}</h2><p>{desc}</p><strong>Spelen <span>→</span></strong></button>; }
