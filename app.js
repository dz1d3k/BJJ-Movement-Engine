(() => {
  'use strict';

  const V = (x, y, z) => ({ x, y, z });
  const clone = (pose) => Object.fromEntries(Object.entries(pose).map(([k, p]) => [k, { ...p }]));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const blendPose = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, V(mix(a[k].x, b[k].x, t), mix(a[k].y, b[k].y, t), mix(a[k].z, b[k].z, t))]));
  const patch = (base, changes) => Object.assign(clone(base), changes);
  const offsetPose = (base, x, y, z, changes = {}) => {
    const pose = clone(base);
    for (const point of Object.values(pose)) { point.x += x; point.y += y; point.z += z; }
    return Object.assign(pose, changes);
  };

  const blueBase = {
    pelvis: V(0, .45, .05), chest: V(0, .75, -.14), neck: V(0, .88, -.24), head: V(0, 1.03, -.3),
    shoulderL: V(-.23, .79, -.15), elbowL: V(-.43, .64, .02), handL: V(-.48, .48, .18),
    shoulderR: V(.23, .79, -.15), elbowR: V(.43, .64, .02), handR: V(.48, .48, .18),
    hipL: V(-.16, .43, .09), kneeL: V(-.4, .76, .52), ankleL: V(-.43, .57, .88), footL: V(-.38, .52, .99),
    hipR: V(.16, .43, .09), kneeR: V(.4, .76, .52), ankleR: V(.43, .57, .88), footR: V(.38, .52, .99)
  };
  const redBase = {
    pelvis: V(0, .68, 1.4), chest: V(0, 1.02, 1.23), neck: V(0, 1.15, 1.16), head: V(0, 1.29, 1.12),
    shoulderL: V(-.23, 1.05, 1.22), elbowL: V(-.42, .87, 1.12), handL: V(-.35, .63, .96),
    shoulderR: V(.23, 1.05, 1.22), elbowR: V(.42, .87, 1.12), handR: V(.35, .63, .96),
    hipL: V(-.17, .67, 1.42), kneeL: V(-.42, .15, 1.84), ankleL: V(-.45, .12, 1.48), footL: V(-.45, .1, 1.3),
    hipR: V(.17, .67, 1.42), kneeR: V(.42, .15, 1.84), ankleR: V(.45, .12, 1.48), footR: V(.45, .1, 1.3)
  };

  const moveData = [
    { id: 'guard', name: 'Closed guard', nav: 'Pozycja gardy', icon: '⊙', group: 'POZYCJA', duration: 8, description: 'Pozycja startowa: zawodnik niebieski kontroluje dystans z dołu, oplatając biodra przeciwnika nogami. Czerwony utrzymuje stabilną bazę na kolanach.', tags: ['pozycja bazowa', 'kontrola dystansu'], steps: ['Niebieski leży na plecach i zamyka nogi za biodrami przeciwnika.', 'Czerwony klęczy pomiędzy kolanami, utrzymując równowagę.', 'Obaj zawodnicy pracują rękami, zachowując kontakt i gotowość do ruchu.'], phases: ['Kontakt', 'Kontrola', 'Gotowość'], frames: [
      [blueBase, redBase],
      [patch(blueBase, { handL: V(-.62,.65,.42), handR: V(.62,.65,.42) }), patch(redBase, { handL: V(-.47,.73,.68), handR: V(.47,.73,.68) })],
      [blueBase, redBase]
    ] },
    { id: 'armbar', name: 'Prosta dźwignia', nav: 'Armbar z gardy', icon: '↗', group: 'ATAK · DÓŁ', duration: 9, description: 'Niebieski łamie postawę, kontroluje nadgarstek i biodro, po czym obraca się bokiem i przenosi nogę nad głowę do dźwigni na staw łokciowy.', tags: ['dźwignia', 'kontrola nadgarstka'], steps: ['Przyciągnij przeciwnika do przodu, łapiąc nadgarstek atakowanej ręki.', 'Ustaw biodro pod barkiem i przenieś nogę nad jego głową.', 'Złącz kolana, unieś biodra i kontroluj kciuk skierowany ku górze.'], phases: ['Kontrola ręki', 'Wejście biodrem', 'Dźwignia'], frames: [
      [blueBase, redBase],
      [patch(blueBase,{chest:V(-.12,.77,-.03),pelvis:V(-.08,.46,.12),shoulderR:V(.23,.79,-.08),elbowR:V(.42,.68,.26),handR:V(.49,.59,.65),kneeL:V(-.5,.9,.42),ankleL:V(-.72,.92,.07),footL:V(-.68,.88,-.08),kneeR:V(.23,.91,.26),ankleR:V(.43,1.22,-.12),footR:V(.4,1.28,-.27)}),
       patch(redBase,{pelvis:V(.05,.62,1.35),chest:V(.03,.89,1.1),head:V(.03,1.05,.99),shoulderR:V(.26,.9,1.08),elbowR:V(.39,.76,.72),handR:V(.48,.66,.55),kneeL:V(-.4,.15,1.8),kneeR:V(.45,.17,1.79)})],
      [patch(blueBase,{chest:V(-.16,.65,.03),pelvis:V(-.1,.4,.18),shoulderR:V(.22,.71,.0),elbowR:V(.42,.66,.39),handR:V(.49,.57,.72),kneeL:V(-.48,.93,.35),ankleL:V(-.7,.98,.08),footL:V(-.67,.94,-.06),kneeR:V(.21,.98,.25),ankleR:V(.4,1.26,-.1),footR:V(.39,1.31,-.27)}),
       patch(redBase,{pelvis:V(.05,.56,1.3),chest:V(.03,.77,1.04),head:V(.03,.94,.92),shoulderR:V(.25,.79,1.02),elbowR:V(.39,.69,.66),handR:V(.48,.62,.56),kneeL:V(-.4,.12,1.74),kneeR:V(.45,.14,1.73)})]
    ] },
    { id: 'triangle', name: 'Trójkąt rękami', nav: 'Trójkąt z gardy', icon: '△', group: 'DUSZENIE · DÓŁ', duration: 9, description: 'Niebieski wyciąga jedną rękę przeciwnika przez linię środka i zamyka nogę za kolanem, tworząc trójkąt wokół szyi i barku.', tags: ['duszenie', 'kontrola głowy'], steps: ['Złam postawę i ściągnij głowę przeciwnika do przodu.', 'Unieś biodra; jedną nogę przenieś przez bark.', 'Zamknij trójkąt, przyciągając głowę i ustawiając kąt bioder.'], phases: ['Złamanie postawy', 'Wejście nogą', 'Zamknięcie'], frames: [
      [blueBase, redBase],
      [patch(blueBase,{chest:V(0,.71,-.04),pelvis:V(0,.45,.11),handL:V(-.39,.74,.38),handR:V(.39,.72,.36),kneeL:V(-.42,.9,.47),ankleL:V(-.4,1.12,.65),footL:V(-.32,1.18,.75),kneeR:V(.38,.84,.48),ankleR:V(.32,1.2,.2),footR:V(.27,1.23,.09)}),patch(redBase,{chest:V(0,.91,1.17),head:V(0,1.08,1.08),pelvis:V(0,.65,1.42),elbowL:V(-.37,.82,1.03),handL:V(-.26,.7,.83),kneeL:V(-.43,.14,1.83),kneeR:V(.43,.14,1.83)})],
      [patch(blueBase,{chest:V(0,.72,-.03),pelvis:V(0,.47,.12),handL:V(-.34,.74,.35),handR:V(.35,.73,.34),kneeL:V(-.37,.96,.5),ankleL:V(-.38,1.16,.63),footL:V(-.28,1.21,.74),kneeR:V(.36,.88,.48),ankleR:V(.3,1.18,.19),footR:V(.22,1.21,.1)}),patch(redBase,{chest:V(0,.83,1.12),head:V(0,1.0,1.02),pelvis:V(0,.61,1.4),elbowL:V(-.37,.77,1.01),handL:V(-.25,.68,.82),kneeL:V(-.43,.12,1.78),kneeR:V(.43,.12,1.78)})]
    ] },
    { id: 'sweep', name: 'Przewrót biodrowy', nav: 'Sweep z gardy', icon: '↻', group: 'OBALENIE · DÓŁ', duration: 8, description: 'Niebieski łączy kontrolę ręki z podcięciem nogą, obraca się na bark i przechodzi do pozycji dominującej na górze.', tags: ['zmiana pozycji', 'balans'], steps: ['Przesuń biodra poza linię kolan i złap rękaw lub nadgarstek.', 'Zablokuj kolano przeciwnika stopą, jednocześnie ciągnąc rękę.', 'Obróć się przez bark, podążając za ruchem i lądując stabilnie.'], phases: ['Ustawienie kąta', 'Obrót', 'Stabilizacja'], frames: [
      [blueBase,redBase],
      [patch(blueBase,{pelvis:V(.22,.39,.2),chest:V(.16,.59,.0),head:V(.12,.72,-.22),kneeL:V(-.36,.71,.5),ankleL:V(-.5,.31,.89),footL:V(-.58,.22,1.05),kneeR:V(.58,.8,.58),ankleR:V(.76,.6,.87),footR:V(.84,.5,1.0)}),patch(redBase,{pelvis:V(-.05,.62,1.33),chest:V(-.08,.89,1.17),head:V(-.08,1.04,1.09),kneeL:V(-.46,.13,1.82),kneeR:V(.48,.13,1.8),handL:V(-.36,.6,.8),handR:V(.35,.62,.78)})],
      [patch(blueBase,{pelvis:V(.32,.68,1.18),chest:V(.3,1.0,1.0),head:V(.3,1.18,.92),kneeL:V(-.1,.16,1.62),ankleL:V(-.2,.11,1.31),footL:V(-.2,.08,1.12),kneeR:V(.68,.16,1.62),ankleR:V(.75,.11,1.32),footR:V(.75,.08,1.12),handL:V(.05,.75,1.34),handR:V(.56,.75,1.34)}),patch(redBase,{pelvis:V(-.02,.64,.0),chest:V(-.02,.98,-.2),head:V(-.02,1.15,-.28),kneeL:V(-.45,.14,.42),ankleL:V(-.45,.12,.06),footL:V(-.45,.1,-.12),kneeR:V(.45,.14,.42),ankleR:V(.45,.12,.06),footR:V(.45,.1,-.12),handL:V(-.32,.77,.3),handR:V(.32,.77,.3)})]
    ] },
    { id: 'shrimp', name: 'Shrimp / ucieczka biodrem', nav: 'Shrimp z gardy', icon: '⇠', group: 'RUCH · DÓŁ', duration: 7, description: 'Niebieski odpycha się stopą i barkiem, unosi biodra, przesuwa je w bok i odzyskuje kolano pomiędzy zawodnikami.', tags: ['ucieczka biodrem', 'odbudowa gardy'], steps: ['Ustaw stopę blisko biodra przeciwnika i osłoń twarz przedramieniem.', 'Odepchnij się stopą i barkiem; unieś biodra i przesuń je po skosie.', 'Obróć tułów na bok i wstaw kolano pomiędzy siebie a przeciwnika.'], phases: ['Ustawienie', 'Most i przesunięcie', 'Odzyskanie kolana'], frames: [
      [blueBase, redBase],
      [patch(blueBase,{pelvis:V(-.22,.58,.17),chest:V(-.13,.77,-.12),head:V(-.1,.91,-.22),shoulderL:V(-.34,.78,-.13),elbowL:V(-.46,.65,.02),handL:V(-.48,.49,.18),hipL:V(-.37,.55,.2),kneeL:V(-.54,.79,.53),ankleL:V(-.59,.62,.85),footL:V(-.59,.56,.96),hipR:V(-.06,.57,.17),kneeR:V(.2,.48,.56),ankleR:V(.32,.33,.79),footR:V(.35,.29,.88)}),patch(redBase,{pelvis:V(.04,.7,1.43),chest:V(.03,1.03,1.26),head:V(.03,1.17,1.18),kneeL:V(-.43,.14,1.84),kneeR:V(.43,.14,1.84),handL:V(-.42,.72,.83),handR:V(.4,.72,.82)})],
      [patch(blueBase,{pelvis:V(-.4,.42,.15),chest:V(-.22,.66,-.08),head:V(-.19,.8,-.17),shoulderL:V(-.41,.7,-.08),elbowL:V(-.53,.54,.04),handL:V(-.56,.4,.18),hipL:V(-.54,.43,.18),kneeL:V(-.55,.7,.5),ankleL:V(-.61,.53,.79),footL:V(-.62,.47,.89),hipR:V(-.25,.42,.13),kneeR:V(-.05,.48,.45),ankleR:V(.14,.37,.67),footR:V(.2,.33,.75)}),patch(redBase,{pelvis:V(.05,.69,1.4),chest:V(.03,1.01,1.22),head:V(.03,1.15,1.14),handL:V(-.43,.7,.77),handR:V(.4,.7,.77)})]
    ] },
    { id: 'roll', name: 'Przewrót przez bark', nav: 'Przewrót i rotacja', icon: '⤾', group: 'RUCH · DÓŁ', duration: 8, description: 'Zawodnik niebieski chowa głowę, zaokrągla tułów i prowadzi biodra po łuku, demonstrując kontrolowaną rotację przez bark.', tags: ['rotacja tułowia', 'praca barków'], steps: ['Przyciągnij brodę do klatki i ustaw bark jako punkt podparcia.', 'Unieś biodra i przenieś nogi po łuku nad tułowiem.', 'Wyląduj na boku, osłoń głowę i wróć do gardy.'], phases: ['Przygotowanie', 'Rotacja', 'Powrót do boku'], frames: [
      [blueBase, redBase],
      [patch(blueBase,{pelvis:V(.13,.56,.39),chest:V(.04,.72,.12),neck:V(.02,.81,.04),head:V(.01,.83,.03),shoulderL:V(-.21,.69,.14),elbowL:V(-.43,.53,.22),handL:V(-.53,.42,.28),shoulderR:V(.25,.69,.12),elbowR:V(.44,.55,.2),handR:V(.48,.43,.29),kneeL:V(-.35,1.01,.57),ankleL:V(-.43,1.21,.36),footL:V(-.48,1.24,.25),kneeR:V(.39,1.0,.6),ankleR:V(.5,1.15,.38),footR:V(.52,1.18,.27)}),patch(redBase,{pelvis:V(.02,.68,1.4),chest:V(0,1.0,1.23),head:V(0,1.14,1.15),handL:V(-.4,.73,.85),handR:V(.4,.73,.85)})],
      [patch(blueBase,{pelvis:V(.2,.38,.34),chest:V(.13,.63,.11),neck:V(.08,.72,.04),head:V(.06,.73,.03),shoulderL:V(-.11,.6,.11),elbowL:V(-.34,.47,.2),handL:V(-.48,.39,.3),shoulderR:V(.35,.62,.12),elbowR:V(.54,.47,.21),handR:V(.58,.4,.3),kneeL:V(-.14,.91,.7),ankleL:V(-.22,1.05,.96),footL:V(-.27,1.08,1.08),kneeR:V(.53,.87,.71),ankleR:V(.72,.99,.96),footR:V(.77,1.01,1.07)}),patch(redBase,{pelvis:V(.02,.68,1.4),chest:V(0,1.0,1.23),head:V(0,1.14,1.15)})]
    ] },
    { id: 'pass-knee', name: 'Przejście kolanem', nav: 'Knee cut pass', icon: '⇥', group: 'PRZEJŚCIE · GÓRA', duration: 8, description: 'Czerwony przesuwa ciężar na jedną stronę, wycina kolanem linię ud i omija nogę, kontrolując tułów oraz głowę.', tags: ['kontrola boczna', 'przejście'], steps: ['Złap kołnierz i rękaw, ustaw głowę nisko przy klatce.', 'Przesuń kolano przez udo i odklej stopę przeciwnika.', 'Omiń kolana biodrami i ustabilizuj pozycję boczną.'], phases: ['Kontrola', 'Wycięcie kolanem', 'Boczna'], frames: [
      [blueBase,redBase],
      [patch(blueBase,{kneeR:V(.45,.64,.46),ankleR:V(.52,.38,.76),footR:V(.55,.3,.86),kneeL:V(-.37,.66,.48),ankleL:V(-.43,.42,.78),footL:V(-.45,.35,.9),handL:V(-.4,.72,.36),handR:V(.39,.7,.34)}),patch(redBase,{pelvis:V(.1,.66,1.1),chest:V(.08,1.02,.92),head:V(.08,1.17,.82),kneeL:V(-.12,.15,1.35),ankleL:V(-.17,.12,1.03),footL:V(-.18,.1,.89),kneeR:V(.52,.15,1.85),handL:V(-.28,.78,.62),handR:V(.43,.78,.58)})],
      [patch(blueBase,{pelvis:V(-.1,.39,.1),chest:V(-.1,.69,-.08),head:V(-.1,.85,-.16),kneeR:V(.2,.53,.44),ankleR:V(.42,.32,.61),footR:V(.5,.27,.68),kneeL:V(-.45,.55,.44),ankleL:V(-.65,.32,.62),footL:V(-.7,.27,.68),handL:V(-.42,.67,.3),handR:V(.24,.63,.36)}),patch(redBase,{pelvis:V(.13,.64,.28),chest:V(.12,.96,.08),head:V(.12,1.12,-.01),shoulderL:V(-.12,.98,.09),elbowL:V(-.32,.72,.16),handL:V(-.4,.52,.18),shoulderR:V(.37,.99,.1),elbowR:V(.53,.73,.16),handR:V(.48,.53,.17),kneeL:V(-.1,.12,.48),kneeR:V(.54,.12,.64)})]
    ] },
    { id: 'pass-toreando', name: 'Przejście na zewnątrz', nav: 'Toreando pass', icon: '⇉', group: 'PRZEJŚCIE · GÓRA', duration: 8, description: 'Czerwony odpycha obie nogi na bok, obchodzi biodra szerokim łukiem i ląduje przy tułowiu z kontrolą barku.', tags: ['praca nóg', 'zmiana kąta'], steps: ['Złap oba kolana i utrzymuj wyprostowaną postawę.', 'Przesuń nogi przeciwnika w bok i szybko obejdź stopy.', 'Dociśnij bark i biodro; odbuduj stabilną bazę.'], phases: ['Kontrola stóp', 'Obejście', 'Kontrola boczna'], frames: [
      [blueBase,redBase],
      [patch(blueBase,{kneeL:V(-.52,.68,.49),ankleL:V(-.69,.49,.79),footL:V(-.75,.43,.89),kneeR:V(.52,.68,.49),ankleR:V(.69,.49,.79),footR:V(.75,.43,.89)}),patch(redBase,{pelvis:V(.07,.7,1.53),chest:V(.07,1.03,1.36),head:V(.07,1.17,1.28),handL:V(-.4,.8,1.1),handR:V(.4,.8,1.1),kneeL:V(-.48,.14,1.97),ankleL:V(-.48,.12,1.61),footL:V(-.48,.1,1.43),kneeR:V(.48,.14,1.97),ankleR:V(.48,.12,1.61),footR:V(.48,.1,1.43)})],
      [patch(blueBase,{pelvis:V(-.12,.39,.03),chest:V(-.12,.69,-.14),head:V(-.12,.84,-.23),kneeL:V(-.48,.54,.39),ankleL:V(-.72,.34,.58),footL:V(-.78,.28,.65),kneeR:V(.2,.55,.41),ankleR:V(.42,.34,.61),footR:V(.5,.28,.68)}),patch(redBase,{pelvis:V(.1,.66,.25),chest:V(.08,.98,.08),head:V(.08,1.13,-.01),shoulderL:V(-.15,1.0,.07),elbowL:V(-.38,.75,.19),handL:V(-.42,.55,.23),shoulderR:V(.32,1.0,.06),elbowR:V(.54,.74,.16),handR:V(.48,.55,.22),kneeL:V(-.13,.14,.45),ankleL:V(-.13,.12,.09),footL:V(-.13,.1,-.09),kneeR:V(.52,.14,.67),ankleR:V(.52,.12,.31),footR:V(.52,.1,.13)})]
    ] },
    { id: 'americana', name: 'Americana', nav: 'Americana z góry', icon: '⌁', group: 'DŹWIGNIA · GÓRA', duration: 8, description: 'Czerwony stabilizuje pozycję boczną, unieruchamia nadgarstek i prowadzi łokieć do maty, wykonując rotację barku.', tags: ['kontrola boczna', 'rotacja barku'], steps: ['Utrzymaj ciężar przez klatkę i zablokuj bark.', 'Przyłóż nadgarstek do maty, łokieć zegnij do kąta prostego.', 'Przesuń dłoń w kierunku głowy bez unoszenia łokcia.'], phases: ['Stabilizacja', 'Figura 4', 'Rotacja barku'], frames: [
      [blueBase,redBase],
      [patch(blueBase,{shoulderL:V(-.26,.77,-.12),elbowL:V(-.55,.56,-.02),handL:V(-.65,.36,.06),chest:V(-.03,.72,-.1)}),patch(redBase,{pelvis:V(.08,.66,.32),chest:V(.07,.98,.13),head:V(.07,1.13,.05),shoulderL:V(-.19,1.0,.13),elbowL:V(-.43,.78,.19),handL:V(-.53,.56,.05),shoulderR:V(.3,.99,.12),elbowR:V(.47,.77,.2),handR:V(.42,.55,.3),kneeL:V(-.18,.14,.54),ankleL:V(-.25,.12,.18),footL:V(-.25,.1,0),kneeR:V(.52,.14,.65),ankleR:V(.5,.12,.29),footR:V(.5,.1,.11)})],
      [patch(blueBase,{shoulderL:V(-.27,.75,-.12),elbowL:V(-.53,.55,-.03),handL:V(-.59,.34,.05),chest:V(-.04,.7,-.11)}),patch(redBase,{pelvis:V(.08,.64,.3),chest:V(.07,.95,.1),head:V(.07,1.1,.02),shoulderL:V(-.19,.97,.1),elbowL:V(-.43,.76,.18),handL:V(-.54,.56,.05),shoulderR:V(.29,.97,.1),elbowR:V(.46,.75,.18),handR:V(.4,.53,.3),kneeL:V(-.18,.12,.52),ankleL:V(-.25,.1,.16),footL:V(-.25,.08,-.02),kneeR:V(.52,.12,.63),ankleR:V(.5,.1,.27),footR:V(.5,.08,.09)})]
    ] },
    { id: 'kimura', name: 'Kimura', nav: 'Kimura z dołu', icon: '↶', group: 'DŹWIGNIA · DÓŁ', duration: 8, description: 'Zawodnik z dołu chwyta nadgarstek i przechodzi uchwytem czteropunktowym za plecy, kontrolując bark przeciwnika.', tags: ['dźwignia', 'uchwyt 4'], steps: ['Złap nadgarstek przeciwnika i usiądź pod kątem.', 'Przełóż drugą rękę pod jego ramię i złap własny nadgarstek.', 'Obróć tułów i prowadź dłoń ku górze, kontrolując bark.'], phases: ['Złapanie nadgarstka', 'Uchwyt 4', 'Dźwignia barkowa'], frames: [
      [blueBase,redBase],
      [patch(blueBase,{pelvis:V(-.03,.53,.1),chest:V(-.04,.86,.02),head:V(-.04,1.02,-.05),shoulderR:V(.22,.89,.05),elbowR:V(.45,.8,.35),handR:V(.46,.67,.56),shoulderL:V(-.24,.85,.05),elbowL:V(-.32,.75,.35),handL:V(.39,.68,.57)}),patch(redBase,{shoulderL:V(-.25,1.04,1.18),elbowL:V(-.46,.91,1.1),handL:V(-.45,.7,.88),chest:V(0,1.0,1.21)})],
      [patch(blueBase,{pelvis:V(-.05,.51,.12),chest:V(-.06,.83,.03),head:V(-.06,1.0,-.04),shoulderR:V(.21,.85,.04),elbowR:V(.47,.78,.37),handR:V(.46,.68,.59),shoulderL:V(-.25,.83,.04),elbowL:V(-.32,.72,.36),handL:V(.4,.67,.58),kneeL:V(-.54,.75,.48)}),patch(redBase,{shoulderL:V(-.23,1.01,1.17),elbowL:V(-.44,.88,1.09),handL:V(-.43,.68,.88),pelvis:V(.02,.66,1.4)})]
    ] },
    { id: 'choke', name: 'Duszenie przedramieniem', nav: 'Duszenie z góry', icon: '∿', group: 'DUSZENIE · GÓRA', duration: 8, description: 'Czerwony utrzymuje kontrolę boczną, prowadzi przedramię pod linię żuchwy i stabilizuje głowę oraz bark dla bezpiecznego pokazu mechaniki.', tags: ['kontrola boczna', 'przedramię'], steps: ['Ustaw klatkę prostopadle do tułowia i zablokuj przestrzeń przy barku.', 'Umieść przedramię wzdłuż linii żuchwy, drugą ręką kontroluj głowę.', 'Zbliż łokcie i utrzymaj stabilną pozycję tułowia.'], phases: ['Pozycja boczna', 'Ustawienie ramienia', 'Kontrola'], frames: [
      [blueBase,redBase],
      [patch(blueBase,{head:V(-.1,1.02,-.3),neck:V(-.08,.89,-.23),chest:V(-.05,.74,-.13),shoulderL:V(-.25,.78,-.13),elbowL:V(-.5,.72,-.16),handL:V(-.12,.9,-.26)}),patch(redBase,{pelvis:V(.12,.65,.34),chest:V(.1,.98,.14),head:V(.1,1.12,.06),shoulderL:V(-.1,.99,.12),elbowL:V(-.24,1.07,-.04),handL:V(-.13,1.03,-.21),shoulderR:V(.31,.98,.12),elbowR:V(.48,.79,-.02),handR:V(.26,.95,-.2),kneeL:V(-.2,.13,.55),ankleL:V(-.25,.12,.19),footL:V(-.25,.1,.01),kneeR:V(.5,.13,.61),ankleR:V(.5,.12,.25),footR:V(.5,.1,.07)})],
      [patch(blueBase,{head:V(-.13,1.01,-.3),neck:V(-.1,.88,-.23),chest:V(-.06,.72,-.14),shoulderL:V(-.26,.77,-.14),elbowL:V(-.5,.71,-.16),handL:V(-.12,.9,-.25)}),patch(redBase,{pelvis:V(.11,.64,.32),chest:V(.09,.96,.12),head:V(.1,1.1,.04),shoulderL:V(-.1,.97,.1),elbowL:V(-.24,1.05,-.05),handL:V(-.13,1.02,-.2),shoulderR:V(.3,.96,.1),elbowR:V(.47,.77,-.03),handR:V(.25,.93,-.2),kneeL:V(-.2,.12,.53),ankleL:V(-.25,.1,.17),footL:V(-.25,.08,-.01),kneeR:V(.5,.12,.59),ankleR:V(.5,.1,.23),footR:V(.5,.08,.05)})]
    ] },
    { id: 'sweep-armbar-combo', name: 'Sweep feint → armbar', nav: 'Sweep → armbar', icon: '↗', group: 'KOMBINACJA · DÓŁ', duration: 10, sourceUrl: 'https://www.youtube.com/watch?v=ujwKhBiZiR8', sourceLabel: 'Ricardo Cavalcanti — sweep fake to armbar', description: 'Niebieski grozi sweepem z zamkniętej gardy. Czerwony podpiera się ręką, a niebieski wykorzystuje reakcję: obraca biodra, kontroluje nadgarstek, przenosi nogę nad bark i kończy kontrolowaną dźwignię.', tags: ['closed guard', 'reakcja → atak', 'armbar'], steps: ['Zamknij gardę, złap nadgarstek i ustaw uchwyt na rękawie.', 'Zachwiej czerwonym sweepem; gdy podpiera się dłonią, utrzymaj kontrolę ręki.', 'Otwórz gardę, obróć biodra poza linię barku i przenieś nogę nad głowę.', 'Złącz kolana i zatrzymaj pozycję armbaru bez gwałtownego prostowania łokcia.'], phases: ['Ustawienie', 'Groźba sweepu', 'Reakcja i kąt', 'Wejście nogą', 'Kontrola armbaru'], frames: [
      [blueBase, redBase],
      [patch(blueBase,{pelvis:V(-.12,.47,.12),chest:V(-.08,.76,-.07),shoulderL:V(-.3,.79,-.08),elbowL:V(-.43,.67,.22),handL:V(-.38,.63,.54),shoulderR:V(.23,.79,-.08),elbowR:V(.4,.69,.19),handR:V(.4,.64,.48),hipL:V(-.28,.45,.16),kneeL:V(-.5,.75,.49),ankleL:V(-.62,.55,.83),footL:V(-.58,.5,.94),hipR:V(.04,.44,.16),kneeR:V(.28,.82,.5),ankleR:V(.36,.58,.84),footR:V(.34,.52,.96)}),patch(redBase,{pelvis:V(.04,.66,1.36),chest:V(.03,.94,1.16),neck:V(.03,1.08,1.08),head:V(.03,1.2,1.02),shoulderL:V(-.2,.96,1.15),elbowL:V(-.36,.74,.98),handL:V(-.43,.6,.77),shoulderR:V(.25,.96,1.15),elbowR:V(.42,.79,.96),handR:V(.4,.64,.76),kneeL:V(-.43,.14,1.79),kneeR:V(.43,.14,1.79)})],
      [patch(blueBase,{pelvis:V(-.22,.45,.16),chest:V(-.15,.72,-.03),head:V(-.14,.91,-.14),shoulderL:V(-.37,.74,-.02),elbowL:V(-.5,.65,.25),handL:V(-.43,.62,.56),shoulderR:V(.08,.75,-.02),elbowR:V(.27,.65,.29),handR:V(.34,.6,.57),hipL:V(-.38,.43,.2),kneeL:V(-.58,.81,.48),ankleL:V(-.72,.59,.79),footL:V(-.75,.53,.9),hipR:V(-.06,.43,.17),kneeR:V(.31,.9,.42),ankleR:V(.35,1.16,.16),footR:V(.32,1.2,.04)}),patch(redBase,{pelvis:V(.02,.61,1.28),chest:V(.02,.84,1.08),head:V(.02,.98,.98),shoulderL:V(-.21,.86,1.05),elbowL:V(-.4,.74,.78),handL:V(-.45,.64,.59),shoulderR:V(.25,.86,1.05),elbowR:V(.42,.72,.84),handR:V(.43,.61,.64),kneeL:V(-.43,.14,1.7),kneeR:V(.43,.14,1.7)})],
      [patch(blueBase,{pelvis:V(-.25,.4,.18),chest:V(-.18,.66,.01),head:V(-.16,.82,-.1),shoulderL:V(-.4,.69,.02),elbowL:V(-.48,.55,.28),handL:V(-.39,.53,.55),shoulderR:V(.05,.69,.02),elbowR:V(.28,.59,.3),handR:V(.38,.57,.58),hipL:V(-.41,.4,.22),kneeL:V(-.6,.84,.42),ankleL:V(-.78,1.06,.2),footL:V(-.8,1.11,.1),hipR:V(-.08,.4,.19),kneeR:V(.28,.89,.41),ankleR:V(.37,1.2,.13),footR:V(.34,1.25,.02)}),patch(redBase,{pelvis:V(.02,.59,1.24),chest:V(.01,.8,1.04),head:V(.01,.94,.94),shoulderL:V(-.2,.82,1.01),elbowL:V(-.39,.71,.75),handL:V(-.43,.62,.57),shoulderR:V(.25,.82,1.0),elbowR:V(.42,.69,.79),handR:V(.42,.6,.62),kneeL:V(-.43,.13,1.66),kneeR:V(.43,.13,1.66)})],
      [patch(blueBase,{pelvis:V(-.24,.39,.2),chest:V(-.17,.65,.03),head:V(-.15,.81,-.08),shoulderL:V(-.39,.68,.04),elbowL:V(-.47,.54,.29),handL:V(-.38,.52,.56),shoulderR:V(.06,.68,.04),elbowR:V(.28,.58,.31),handR:V(.39,.56,.59),hipL:V(-.4,.39,.24),kneeL:V(-.59,.84,.43),ankleL:V(-.78,1.06,.21),footL:V(-.8,1.11,.11),hipR:V(-.07,.39,.21),kneeR:V(.29,.9,.42),ankleR:V(.38,1.21,.14),footR:V(.35,1.26,.03)}),patch(redBase,{pelvis:V(.02,.58,1.22),chest:V(.01,.79,1.02),head:V(.01,.93,.92),shoulderL:V(-.2,.81,.99),elbowL:V(-.39,.7,.74),handL:V(-.43,.61,.56),shoulderR:V(.25,.81,.98),elbowR:V(.42,.68,.78),handR:V(.42,.59,.61),kneeL:V(-.43,.13,1.64),kneeR:V(.43,.13,1.64)})]
    ] },
    { id: 'armbar-triangle-combo', name: 'Armbar → trójkąt', nav: 'Armbar → trójkąt', icon: '△', group: 'KOMBINACJA · DÓŁ', duration: 10, sourceUrl: 'https://www.youtube.com/watch?v=6A-5Lvvu7Hg', sourceLabel: 'Houzn BJJ 365 — Armbar to Triangle', description: 'Niebieski atakuje armbar z gardy. Gdy czerwony wycofuje rękę i chowa łokieć, niebieski zachowuje kontrolę nad głową, zmienia kąt bioder i przechodzi do trójkąta nogami.', tags: ['armbar', 'reakcja obronna', 'trójkąt nogami'], steps: ['Złap nadgarstek i unieś biodra do wejścia armbarowego.', 'Gdy przeciwnik cofa rękę, utrzymaj kontakt nogami i kontroluj kark.', 'Obróć biodra o kąt, przenieś goleń przez kark i załóż drugą nogę za kolano.', 'Dociągnij głowę i ustaw nogę w zgięciu kolana; pokaż stabilne zamknięcie.'], phases: ['Ustawienie', 'Wejście armbar', 'Obrona ręką', 'Zmiana kąta', 'Zamknięty trójkąt'], frames: [
      [blueBase,redBase],
      [patch(blueBase,{pelvis:V(-.08,.44,.13),chest:V(-.07,.72,-.02),shoulderR:V(.23,.76,-.02),elbowR:V(.41,.65,.28),handR:V(.42,.61,.58),hipL:V(-.24,.43,.16),kneeL:V(-.48,.84,.47),ankleL:V(-.63,1.1,.2),footL:V(-.66,1.15,.1),hipR:V(.08,.43,.15),kneeR:V(.3,.85,.47),ankleR:V(.38,1.16,.18),footR:V(.36,1.2,.08)}),patch(redBase,{pelvis:V(.03,.62,1.3),chest:V(.02,.86,1.1),head:V(.02,1.0,1.0),shoulderR:V(.25,.88,1.07),elbowR:V(.43,.74,.77),handR:V(.44,.62,.58),kneeL:V(-.43,.13,1.72),kneeR:V(.43,.13,1.72)})],
      [patch(blueBase,{pelvis:V(-.12,.44,.16),chest:V(-.1,.72,.01),head:V(-.08,.9,-.08),shoulderL:V(-.32,.74,.01),elbowL:V(-.43,.65,.28),handL:V(-.4,.6,.56),shoulderR:V(.13,.74,.01),elbowR:V(.32,.65,.3),handR:V(.4,.6,.58),hipL:V(-.28,.43,.19),kneeL:V(-.51,.86,.46),ankleL:V(-.65,1.13,.22),footL:V(-.68,1.18,.12),hipR:V(.04,.43,.18),kneeR:V(.35,.8,.44),ankleR:V(.44,1.08,.17),footR:V(.43,1.13,.07)}),patch(redBase,{pelvis:V(.03,.61,1.28),chest:V(.02,.84,1.08),head:V(.02,.98,.97),shoulderR:V(.25,.85,1.05),elbowR:V(.38,.78,.85),handR:V(.32,.67,.67),shoulderL:V(-.2,.85,1.05),elbowL:V(-.37,.73,.81),handL:V(-.38,.64,.66),kneeL:V(-.43,.13,1.7),kneeR:V(.43,.13,1.7)})],
      [patch(blueBase,{pelvis:V(-.2,.43,.19),chest:V(-.15,.69,.02),head:V(-.12,.86,-.07),shoulderL:V(-.37,.72,.02),elbowL:V(-.46,.63,.3),handL:V(-.39,.59,.57),shoulderR:V(.08,.71,.01),elbowR:V(.27,.61,.29),handR:V(.35,.57,.56),hipL:V(-.37,.42,.22),kneeL:V(-.55,.91,.45),ankleL:V(-.69,1.15,.27),footL:V(-.7,1.2,.17),hipR:V(-.04,.42,.2),kneeR:V(.28,.89,.43),ankleR:V(.39,1.16,.2),footR:V(.4,1.2,.1)}),patch(redBase,{pelvis:V(.02,.59,1.25),chest:V(.01,.82,1.05),head:V(.01,.96,.93),shoulderR:V(.24,.83,1.02),elbowR:V(.39,.76,.81),handR:V(.34,.65,.63),shoulderL:V(-.2,.83,1.02),elbowL:V(-.38,.71,.78),handL:V(-.39,.62,.62),kneeL:V(-.43,.13,1.67),kneeR:V(.43,.13,1.67)})],
      [patch(blueBase,{pelvis:V(-.2,.42,.2),chest:V(-.15,.68,.03),head:V(-.12,.85,-.06),shoulderL:V(-.37,.71,.03),elbowL:V(-.46,.62,.3),handL:V(-.39,.58,.57),shoulderR:V(.08,.7,.02),elbowR:V(.27,.6,.3),handR:V(.35,.56,.57),hipL:V(-.37,.41,.23),kneeL:V(-.55,.91,.46),ankleL:V(-.69,1.16,.28),footL:V(-.7,1.21,.18),hipR:V(-.04,.41,.21),kneeR:V(.28,.9,.44),ankleR:V(.39,1.17,.21),footR:V(.4,1.21,.11)}),patch(redBase,{pelvis:V(.02,.58,1.23),chest:V(.01,.81,1.03),head:V(.01,.95,.91),shoulderR:V(.24,.82,1.0),elbowR:V(.39,.75,.8),handR:V(.34,.64,.62),shoulderL:V(-.2,.82,1.0),elbowL:V(-.38,.7,.77),handL:V(-.39,.61,.61),kneeL:V(-.43,.13,1.65),kneeR:V(.43,.13,1.65)})]
    ] },
    { id: 'toreando-kob', name: 'Toreando → knee-on-belly', nav: 'Toreando → kolano na brzuchu', icon: '⇉', group: 'KOMBINACJA · GÓRA', duration: 10, sourceUrl: 'https://www.youtube.com/watch?v=2_rZPwiwKvc', sourceLabel: 'Carlson Gracie Gainesville — Toreando X pass to knee-on-belly', description: 'Czerwony kontroluje obie nogi niebieskiego, przenosi je na bok i obchodzi biodra krokiem po łuku. Po minięciu gardy zmienia kontrolę, osiada stabilnie w knee-on-belly, a niebieski obraca się i ramuje przedramionami.', tags: ['toreando', 'zmiana kąta', 'knee-on-belly'], steps: ['Złap okolice kostek i skieruj kolana niebieskiego na jedną stronę.', 'Zrób krok po łuku poza stopy, utrzymując biodra poza zasięgiem gardy.', 'Zwolnij nogi dopiero po minięciu kolan; przejdź do kontroli barku i biodra.', 'Postaw kolano poprzecznie na tułowiu, drugą nogę szeroko na macie; niebieski ramuje i chroni łokcie.'], phases: ['Start z gardy', 'Ustawienie', 'Kontrola nóg', 'Odejście po łuku', 'Minięcie bioder', 'Stabilne knee-on-belly'], frames: [
      [blueBase,redBase],
      [patch(blueBase,{pelvis:V(0,.44,.05),chest:V(0,.73,-.13),head:V(0,.91,-.23),shoulderL:V(-.23,.77,-.14),elbowL:V(-.41,.6,.02),handL:V(-.48,.46,.17),shoulderR:V(.23,.77,-.14),elbowR:V(.41,.6,.02),handR:V(.48,.46,.17),kneeL:V(-.5,.69,.47),ankleL:V(-.67,.46,.77),footL:V(-.73,.4,.86),kneeR:V(.5,.69,.47),ankleR:V(.67,.46,.77),footR:V(.73,.4,.86)}),patch(redBase,{pelvis:V(0,.72,1.52),chest:V(0,1.03,1.34),head:V(0,1.17,1.25),shoulderL:V(-.23,1.03,1.34),elbowL:V(-.42,.84,1.18),handL:V(-.4,.65,1.04),shoulderR:V(.23,1.03,1.34),elbowR:V(.42,.84,1.18),handR:V(.4,.65,1.04),kneeL:V(-.48,.14,1.97),kneeR:V(.48,.14,1.97)})],
      [patch(blueBase,{pelvis:V(-.08,.43,.02),chest:V(-.04,.72,-.16),head:V(-.03,.9,-.25),shoulderL:V(-.27,.76,-.16),elbowL:V(-.44,.59,.0),handL:V(-.5,.45,.15),shoulderR:V(.19,.76,-.16),elbowR:V(.37,.59,.0),handR:V(.44,.45,.15),hipL:V(-.24,.42,.07),kneeL:V(-.52,.68,.45),ankleL:V(-.7,.45,.74),footL:V(-.76,.39,.83),hipR:V(.08,.42,.07),kneeR:V(.48,.68,.46),ankleR:V(.65,.45,.75),footR:V(.71,.39,.84)}),patch(redBase,{pelvis:V(.15,.7,1.48),chest:V(.14,1.02,1.3),head:V(.14,1.16,1.21),shoulderL:V(-.08,1.02,1.3),elbowL:V(-.26,.82,1.14),handL:V(-.34,.62,.99),shoulderR:V(.36,1.02,1.3),elbowR:V(.55,.82,1.13),handR:V(.47,.63,.99),kneeL:V(-.3,.14,1.9),kneeR:V(.62,.14,1.9)})],
      [patch(blueBase,{pelvis:V(-.15,.4,.0),chest:V(-.1,.68,-.18),head:V(-.09,.85,-.27),shoulderL:V(-.33,.72,-.18),elbowL:V(-.49,.55,-.03),handL:V(-.54,.42,.11),shoulderR:V(.13,.72,-.18),elbowR:V(.31,.55,-.02),handR:V(.38,.42,.13),hipL:V(-.31,.39,.05),kneeL:V(-.58,.64,.4),ankleL:V(-.74,.41,.68),footL:V(-.8,.35,.77),hipR:V(.01,.39,.05),kneeR:V(.38,.65,.41),ankleR:V(.58,.42,.7),footR:V(.64,.36,.79)}),patch(redBase,{pelvis:V(.28,.65,.55),chest:V(.25,.93,.37),head:V(.25,1.08,.27),shoulderL:V(.02,.93,.36),elbowL:V(-.15,.72,.19),handL:V(-.22,.54,.04),shoulderR:V(.48,.93,.36),elbowR:V(.66,.72,.2),handR:V(.58,.55,.05),kneeL:V(-.15,.15,1.25),ankleL:V(-.16,.12,1.1),footL:V(-.16,.1,.92),kneeR:V(.62,.14,.88),ankleR:V(.68,.12,.52),footR:V(.68,.1,.34)})],
      [patch(blueBase,{pelvis:V(-.12,.4,.0),chest:V(-.08,.68,-.18),head:V(-.07,.85,-.27),shoulderL:V(-.31,.72,-.18),elbowL:V(-.48,.54,-.03),handL:V(-.53,.41,.11),shoulderR:V(.15,.72,-.18),elbowR:V(.33,.54,-.02),handR:V(.4,.41,.13),hipL:V(-.28,.39,.05),kneeL:V(-.56,.64,.4),ankleL:V(-.72,.41,.68),footL:V(-.78,.35,.77),hipR:V(.04,.39,.05),kneeR:V(.4,.65,.41),ankleR:V(.6,.42,.7),footR:V(.66,.36,.79)}),patch(redBase,{pelvis:V(.25,.64,.5),chest:V(.23,.9,.3),head:V(.23,1.05,.2),shoulderL:V(0,.9,.29),elbowL:V(-.16,.7,.13),handL:V(-.22,.52,-.02),shoulderR:V(.46,.9,.29),elbowR:V(.63,.7,.13),handR:V(.56,.52,-.02),kneeL:V(-.05,.35,.42),ankleL:V(.18,.22,.4),footL:V(.29,.16,.25),kneeR:V(.62,.14,.82),ankleR:V(.68,.12,.46),footR:V(.68,.1,.28)})],
      [patch(blueBase,{pelvis:V(-.12,.4,.0),chest:V(-.08,.68,-.18),head:V(-.07,.85,-.27),shoulderL:V(-.31,.72,-.18),elbowL:V(-.48,.54,-.03),handL:V(-.53,.41,.11),shoulderR:V(.15,.72,-.18),elbowR:V(.33,.54,-.02),handR:V(.4,.41,.13),hipL:V(-.28,.39,.05),kneeL:V(-.56,.64,.4),ankleL:V(-.72,.41,.68),footL:V(-.78,.35,.77),hipR:V(.04,.39,.05),kneeR:V(.4,.65,.41),ankleR:V(.6,.42,.7),footR:V(.66,.36,.79)}),patch(redBase,{pelvis:V(.25,.64,.5),chest:V(.23,.9,.3),head:V(.23,1.05,.2),shoulderL:V(0,.9,.29),elbowL:V(-.16,.7,.13),handL:V(-.22,.52,-.02),shoulderR:V(.46,.9,.29),elbowR:V(.63,.7,.13),handR:V(.56,.52,-.02),kneeL:V(-.03,.43,.28),ankleL:V(.28,.24,-.03),footL:V(.38,.18,-.12),kneeR:V(.62,.14,.82),ankleR:V(.68,.12,.46),footR:V(.68,.1,.28)})]
    ] },
    { id: 'john-wayne', name: 'John Wayne sweep · No-Gi', nav: 'John Wayne sweep', icon: '↶', group: 'SWEEP · NO-GI', duration: 9, sourceUrl: 'https://www.youtube.com/watch?v=DB-uT5Yz7vM', sourceLabel: 'Lorenz Sadychow — John Wayne Sweep (No-Gi)', description: 'Niebieski zaczyna z dołu półgardy. Zabezpiecza rękę czerwonego przed podparciem, utrzymuje nogę przeciwnika uwięzioną, buduje most biodrami i prowadzi kolano jak dźwignię. Kończy kontrolowanie na górze.', tags: ['No-Gi', 'półgarda', 'knee lever'], steps: ['Ustaw się na boku w półgardzie i utrzymaj nogę czerwonego między udami.', 'Przyciągnij jego rękę przez linię środka; nie pozwól mu podeprzeć się nią o matę.', 'Oprzyj stopę o matę, unieś biodra i poprowadź wolne kolano po łuku jak dźwignię.', 'Podążaj za przewrotem czerwonego i ustabilizuj pozycję z góry, nie obciążając głowy ani szyi.'], phases: ['Półgarda', 'Kontrola ręki', 'Most i dźwignia', 'Stabilizacja na górze'], frames: [
      [
        offsetPose(blueBase,-.05,-.015,.08,{pelvis:V(-.05,.42,.17),chest:V(-.35,.46,.41),neck:V(-.5,.51,.53),head:V(-.63,.56,.63),shoulderL:V(-.56,.48,.42),elbowL:V(-.45,.45,.26),handL:V(-.32,.48,.25),shoulderR:V(-.12,.48,.42),elbowR:V(-.1,.5,.65),handR:V(-.14,.52,.3),hipL:V(-.21,.4,.18),kneeL:V(-.43,.68,.52),ankleL:V(-.45,.52,.86),footL:V(-.4,.48,.96),hipR:V(.1,.4,.17),kneeR:V(.3,.72,.55),ankleR:V(.4,.55,.86),footR:V(.43,.5,.95)}),
        offsetPose(redBase,.06,-.035,-.66,{pelvis:V(.06,.645,.74),chest:V(.03,.93,.49),neck:V(.02,1.02,.39),head:V(.02,1.14,.33),shoulderL:V(-.2,.94,.48),elbowL:V(-.31,.74,.27),handL:V(-.22,.58,.2),shoulderR:V(.26,.94,.49),elbowR:V(.43,.74,.3),handR:V(.32,.58,.24),hipL:V(-.11,.63,.76),kneeL:V(-.28,.14,1.2),ankleL:V(-.3,.12,.87),footL:V(-.31,.1,.7),hipR:V(.23,.63,.76),kneeR:V(.58,.14,1.43),ankleR:V(.61,.12,1.08),footR:V(.62,.1,.9)})
      ],
      [
        offsetPose(blueBase,-.07,-.005,.09,{pelvis:V(-.07,.43,.18),chest:V(-.37,.47,.42),neck:V(-.52,.52,.54),head:V(-.65,.57,.64),shoulderL:V(-.58,.49,.43),elbowL:V(-.47,.46,.27),handL:V(-.33,.49,.26),shoulderR:V(-.14,.49,.43),elbowR:V(-.11,.51,.66),handR:V(-.15,.53,.31),hipL:V(-.23,.41,.19),kneeL:V(-.46,.69,.53),ankleL:V(-.46,.53,.87),footL:V(-.41,.49,.97),hipR:V(.08,.41,.18),kneeR:V(.32,.79,.48),ankleR:V(.4,.61,.78),footR:V(.43,.56,.87)}),
        offsetPose(redBase,.06,-.03,-.69,{pelvis:V(.06,.65,.71),chest:V(.02,.92,.47),neck:V(.01,1.01,.37),head:V(.01,1.13,.31),shoulderL:V(-.21,.93,.46),elbowL:V(-.32,.72,.25),handL:V(-.2,.57,.18),shoulderR:V(.25,.93,.47),elbowR:V(.42,.73,.28),handR:V(.31,.57,.22),hipL:V(-.11,.635,.73),kneeL:V(-.28,.14,1.17),ankleL:V(-.3,.12,.84),footL:V(-.31,.1,.67),hipR:V(.23,.635,.73),kneeR:V(.59,.14,1.4),ankleR:V(.62,.12,1.05),footR:V(.63,.1,.87)})
      ],
      [
        offsetPose(blueBase,.02,.08,.04,{pelvis:V(.02,.53,.13),chest:V(-.24,.57,.37),neck:V(-.39,.62,.49),head:V(-.52,.67,.59),shoulderL:V(-.47,.59,.38),elbowL:V(-.55,.52,.21),handL:V(-.42,.49,.18),shoulderR:V(-.01,.59,.38),elbowR:V(.03,.56,.61),handR:V(-.17,.55,.3),hipL:V(-.14,.51,.14),kneeL:V(-.4,.77,.48),ankleL:V(-.43,.57,.82),footL:V(-.39,.53,.92),hipR:V(.18,.51,.14),kneeR:V(.42,.91,.48),ankleR:V(.55,.7,.72),footR:V(.6,.65,.8)}),
        offsetPose(redBase,.16,.01,-.63,{pelvis:V(.16,.68,.77),chest:V(.24,.91,.52),neck:V(.26,1.0,.42),head:V(.28,1.1,.36),shoulderL:V(.01,.92,.5),elbowL:V(-.12,.72,.29),handL:V(-.16,.57,.2),shoulderR:V(.47,.91,.51),elbowR:V(.61,.72,.34),handR:V(.53,.58,.26),hipL:V(-.01,.665,.79),kneeL:V(-.22,.15,1.22),ankleL:V(-.25,.12,.88),footL:V(-.25,.1,.71),hipR:V(.33,.665,.79),kneeR:V(.7,.14,1.38),ankleR:V(.78,.12,1.08),footR:V(.82,.1,.91)})
      ],
      [
        offsetPose(blueBase,.1,.13,-.02,{pelvis:V(.1,.58,.07),chest:V(.12,.89,-.06),neck:V(.13,1.0,-.13),head:V(.13,1.13,-.2),shoulderL:V(-.11,.91,-.07),elbowL:V(-.29,.72,.1),handL:V(-.32,.58,.24),shoulderR:V(.35,.91,-.07),elbowR:V(.5,.75,.12),handR:V(.31,.61,.28),hipL:V(-.06,.56,.08),kneeL:V(-.4,.17,.48),ankleL:V(-.43,.12,.13),footL:V(-.44,.1,-.05),hipR:V(.26,.56,.08),kneeR:V(.55,.2,.48),ankleR:V(.67,.13,.16),footR:V(.72,.1,-.02)}),
        offsetPose(redBase,.12,-.15,-.72,{pelvis:V(.12,.52,.68),chest:V(.08,.76,.45),neck:V(.06,.84,.35),head:V(.04,.95,.29),shoulderL:V(-.16,.77,.43),elbowL:V(-.31,.59,.25),handL:V(-.28,.46,.12),shoulderR:V(.3,.77,.43),elbowR:V(.44,.59,.27),handR:V(.42,.46,.15),hipL:V(-.05,.5,.7),kneeL:V(-.3,.16,1.08),ankleL:V(-.35,.12,.73),footL:V(-.36,.1,.55),hipR:V(.29,.5,.7),kneeR:V(.55,.16,1.13),ankleR:V(.61,.12,.78),footR:V(.63,.1,.6)})
      ]
    ] }
  ];

  const canvas = document.querySelector('#scene');
  const ctx = canvas.getContext('2d');
  const list = document.querySelector('#move-list');
  const state = { move: 0, time: 0, playing: true, speed: 1, range: 1, yaw: .68, pitch: .55, zoom: 1, fitScale: 1, offsetX: 0, offsetY: 0, dragging: false, labels: true, last: performance.now(), width: 0, height: 0, dpr: 1 };
  const segments = [['pelvis','chest','torso'],['chest','neck','neck'],['neck','head','head'],['chest','shoulderL','limb'],['shoulderL','elbowL','limb'],['elbowL','handL','hand'],['chest','shoulderR','limb'],['shoulderR','elbowR','limb'],['elbowR','handR','hand'],['pelvis','hipL','limb'],['hipL','kneeL','leg'],['kneeL','ankleL','leg'],['ankleL','footL','foot'],['pelvis','hipR','limb'],['hipR','kneeR','leg'],['kneeR','ankleR','leg'],['ankleR','footR','foot']];
  const rigBones = segments.map(([parent, child]) => [parent, child]);
  const bendChains = [['shoulderL','elbowL','handL'],['shoulderR','elbowR','handR'],['hipL','kneeL','ankleL'],['hipR','kneeR','ankleR']];

  function rotateVector(vector, axis, angle) {
    const cosine = Math.cos(angle), sine = Math.sin(angle);
    const dot = axis.x*vector.x + axis.y*vector.y + axis.z*vector.z;
    return V(
      vector.x*cosine + (axis.y*vector.z-axis.z*vector.y)*sine + axis.x*dot*(1-cosine),
      vector.y*cosine + (axis.z*vector.x-axis.x*vector.z)*sine + axis.y*dot*(1-cosine),
      vector.z*cosine + (axis.x*vector.y-axis.y*vector.x)*sine + axis.z*dot*(1-cosine)
    );
  }

  function constrainPose(target, base) {
    const result = clone(target);
    for (const [parent, child] of rigBones) {
      let dx = target[child].x - target[parent].x;
      let dy = target[child].y - target[parent].y;
      let dz = target[child].z - target[parent].z;
      let length = Math.hypot(dx, dy, dz);
      if (length < 1e-6) {
        dx = base[child].x - base[parent].x;
        dy = base[child].y - base[parent].y;
        dz = base[child].z - base[parent].z;
        length = Math.hypot(dx, dy, dz);
      }
      const baseLength = Math.hypot(base[child].x-base[parent].x, base[child].y-base[parent].y, base[child].z-base[parent].z);
      result[child] = V(result[parent].x + dx / length * baseLength, result[parent].y + dy / length * baseLength, result[parent].z + dz / length * baseLength);
    }
    for (const [parent,joint,child] of bendChains) {
      const pivot = result[joint], parentPoint = result[parent], childPoint = result[child];
      const incoming = V(parentPoint.x-pivot.x,parentPoint.y-pivot.y,parentPoint.z-pivot.z);
      const outgoing = V(childPoint.x-pivot.x,childPoint.y-pivot.y,childPoint.z-pivot.z);
      const incomingLength = Math.hypot(incoming.x,incoming.y,incoming.z), outgoingLength = Math.hypot(outgoing.x,outgoing.y,outgoing.z);
      const cosine = (incoming.x*outgoing.x+incoming.y*outgoing.y+incoming.z*outgoing.z)/(incomingLength*outgoingLength);
      const angle = Math.acos(Math.max(-1,Math.min(1,cosine)));
      const minAngle = 15*Math.PI/180, maxAngle = 175*Math.PI/180;
      const limitedAngle = Math.max(minAngle,Math.min(maxAngle,angle));
      if (limitedAngle !== angle) {
        let axis = V(incoming.y*outgoing.z-incoming.z*outgoing.y,incoming.z*outgoing.x-incoming.x*outgoing.z,incoming.x*outgoing.y-incoming.y*outgoing.x);
        let axisLength = Math.hypot(axis.x,axis.y,axis.z);
        if (axisLength < 1e-6) {
          const helper = Math.abs(incoming.y/incomingLength)<.9 ? V(0,1,0) : V(1,0,0);
          axis = V(incoming.y*helper.z-incoming.z*helper.y,incoming.z*helper.x-incoming.x*helper.z,incoming.x*helper.y-incoming.y*helper.x);
          axisLength = Math.hypot(axis.x,axis.y,axis.z);
        }
        axis = V(axis.x/axisLength,axis.y/axisLength,axis.z/axisLength);
        const adjustment = limitedAngle-angle;
        const corrected = rotateVector(outgoing,axis,adjustment);
        result[child] = V(pivot.x+corrected.x,pivot.y+corrected.y,pivot.z+corrected.z);
        if (child.startsWith('ankle')) {
          const footName = child === 'ankleL' ? 'footL' : 'footR';
          const foot = result[footName];
          const footDirection = V(foot.x-childPoint.x,foot.y-childPoint.y,foot.z-childPoint.z);
          const rotatedFoot = rotateVector(footDirection,axis,adjustment);
          result[footName] = V(result[child].x+rotatedFoot.x,result[child].y+rotatedFoot.y,result[child].z+rotatedFoot.z);
        }
      }
    }
    return result;
  }
  function keepPairAboveFloor(poses) {
    const lowest = Math.min(...poses.flatMap((pose) => Object.values(pose).map((point) => point.y)));
    const lift = Math.max(0, .02 - lowest);
    if (lift) for (const pose of poses) for (const point of Object.values(pose)) point.y += lift;
    return poses;
  }
  function keepPairInContact(poses) {
    let nearest = { distance: Infinity, blue: null, red: null };
    for (const blue of Object.values(poses[0])) for (const red of Object.values(poses[1])) {
      const distance = Math.hypot(red.x-blue.x, red.y-blue.y, red.z-blue.z);
      if (distance < nearest.distance) nearest = { distance, blue, red };
    }
    const contactDistance = .25;
    if (nearest.distance > contactDistance) {
      const correction = (nearest.distance-contactDistance)/2;
      const dx = (nearest.red.x-nearest.blue.x)/nearest.distance;
      const dy = (nearest.red.y-nearest.blue.y)/nearest.distance;
      const dz = (nearest.red.z-nearest.blue.z)/nearest.distance;
      for (const point of Object.values(poses[0])) { point.x += dx*correction; point.y += dy*correction; point.z += dz*correction; }
      for (const point of Object.values(poses[1])) { point.x -= dx*correction; point.y -= dy*correction; point.z -= dz*correction; }
    }
    return poses;
  }

  moveData.forEach((move, index) => {
    const button = document.createElement('button'); button.className = `move-item${index === 0 ? ' active' : ''}`; button.dataset.index = String(index);
    button.innerHTML = `<span class="move-icon">${move.icon}</span><span><b>${move.nav}</b><small>${move.group}</small></span>`;
    button.addEventListener('click', () => selectMove(index)); list.append(button);
  });
  document.querySelector('#move-count').textContent = String(moveData.length).padStart(2, '0');

  function interpolateSequence(frames, t) {
    const pos = Math.max(0, Math.min(1, t)) * (frames.length - 1);
    const index = Math.min(frames.length - 2, Math.floor(pos));
    const progress = smooth(pos - index);
    return [0,1].map((athlete) => {
      const start = frames[index][athlete], end = frames[index + 1][athlete], base = athlete === 0 ? blueBase : redBase;
      const pose = clone(start);
      pose.pelvis = V(mix(start.pelvis.x,end.pelvis.x,progress),mix(start.pelvis.y,end.pelvis.y,progress),mix(start.pelvis.z,end.pelvis.z,progress));
      for (const [parent,child] of rigBones) {
        const from = V(start[child].x-start[parent].x,start[child].y-start[parent].y,start[child].z-start[parent].z);
        const to = V(end[child].x-end[parent].x,end[child].y-end[parent].y,end[child].z-end[parent].z);
        const direction = interpolateDirection(from,to,progress);
        const length = Math.hypot(base[child].x-base[parent].x,base[child].y-base[parent].y,base[child].z-base[parent].z);
        pose[child] = V(pose[parent].x+direction.x*length,pose[parent].y+direction.y*length,pose[parent].z+direction.z*length);
      }
      return pose;
    });
  }
  function interpolateDirection(from,to,t) {
    const fromLength=Math.hypot(from.x,from.y,from.z),toLength=Math.hypot(to.x,to.y,to.z);
    const a=V(from.x/fromLength,from.y/fromLength,from.z/fromLength),b=V(to.x/toLength,to.y/toLength,to.z/toLength);
    const dot=Math.max(-1,Math.min(1,a.x*b.x+a.y*b.y+a.z*b.z));
    if(dot>.9995){
      const mixed=V(mix(a.x,b.x,t),mix(a.y,b.y,t),mix(a.z,b.z,t)),length=Math.hypot(mixed.x,mixed.y,mixed.z);
      return V(mixed.x/length,mixed.y/length,mixed.z/length);
    }
    if(dot<-.9995){
      const helper=Math.abs(a.y)<.9?V(0,1,0):V(1,0,0);
      let axis=V(a.y*helper.z-a.z*helper.y,a.z*helper.x-a.x*helper.z,a.x*helper.y-a.y*helper.x);
      const length=Math.hypot(axis.x,axis.y,axis.z);axis=V(axis.x/length,axis.y/length,axis.z/length);
      return rotateVector(a,axis,Math.PI*t);
    }
    const angle=Math.acos(dot),sine=Math.sin(angle),left=Math.sin((1-t)*angle)/sine,right=Math.sin(t*angle)/sine;
    return V(a.x*left+b.x*right,a.y*left+b.y*right,a.z*left+b.z*right);
  }
  function currentPose() {
    return resolvePose(state.move, state.time / moveData[state.move].duration, state.range);
  }
  function resolveRawPose(moveIndex, progress, range = 1) {
    const [blue, red] = interpolateSequence(moveData[moveIndex].frames, progress);
    const rangedBlue = range !== 1 ? blendPose(blueBase, blue, range) : blue;
    const rangedRed = range !== 1 ? blendPose(redBase, red, range) : red;
    // Keep the guard pair close at setup and restore the sweep's final role reversal.
    const isSweep = moveData[moveIndex].id === 'sweep';
    const isJohnWayne = moveData[moveIndex].id === 'john-wayne';
    const blueOffset = isSweep ? -.4 * smooth(progress) : 0;
    const redOffset = isSweep ? -.4 * (1 - smooth(progress)) : isJohnWayne ? 0 : -.4;
    for (const point of Object.values(rangedBlue)) point.z += blueOffset;
    for (const point of Object.values(rangedRed)) point.z += redOffset;
    return [constrainPose(rangedBlue, blueBase), constrainPose(rangedRed, redBase)];
  }
  function resolvePose(moveIndex, progress, range = 1) { return keepPairAboveFloor(keepPairInContact(resolveRawPose(moveIndex, progress, range))); }
  function selectMove(index) {
    state.move = index; state.time = 0; state.playing = true; updateMoveUI();
  }
  function updateMoveUI() {
    const move = moveData[state.move];
    list.querySelectorAll('.move-item').forEach((el, i) => el.classList.toggle('active', i === state.move));
    document.querySelector('#move-title').textContent = move.name;
    document.querySelector('#move-description').textContent = move.description;
    const source = document.querySelector('#move-source');
    source.hidden = !move.sourceUrl;
    if (move.sourceUrl) { source.href = move.sourceUrl; source.textContent = `Źródło ruchu: ${move.sourceLabel} ↗`; }
    document.querySelector('#current-move').textContent = move.id === 'guard' ? 'Otwarcie — closed guard' : move.nav;
    document.querySelector('#move-tags').innerHTML = move.tags.map((tag) => `<span class="tag">${tag}</span>`).join('');
    document.querySelector('#move-steps').innerHTML = move.steps.map((step) => `<li>${step}</li>`).join('');
    document.querySelector('#phase-track').innerHTML = move.phases.map(() => '<span></span>').join('');
    document.querySelector('#scrubber').value = '0';
    setPlayButton(); updateReadout(); refreshFraming();
  }
  function setPlayButton() { const btn = document.querySelector('#play-button'); btn.textContent = state.playing ? 'Ⅱ' : '▶'; btn.setAttribute('aria-label', state.playing ? 'Wstrzymaj' : 'Odtwórz'); }
  function updateReadout() {
    const move = moveData[state.move], total = move.duration;
    const format = (seconds) => `00:${String(Math.floor(seconds)).padStart(2, '0')}`;
    document.querySelector('#time-readout').innerHTML = `${format(state.time)} <span>/ ${format(total)}</span>`;
    document.querySelector('#scrubber').value = String(Math.round(state.time / total * 1000));
    const segment = Math.min(move.phases.length - 1, Math.floor(state.time / total * move.phases.length));
    document.querySelectorAll('#phase-track span').forEach((el, i) => el.classList.toggle('done', i <= segment));
  }

  function resize() {
    const rect = canvas.getBoundingClientRect(); state.dpr = Math.min(2, window.devicePixelRatio || 1);
    state.width = rect.width; state.height = rect.height; canvas.width = Math.round(rect.width * state.dpr); canvas.height = Math.round(rect.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    refreshFraming();
  }
  function projectRaw(p, zoom = state.zoom) {
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw), cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    const x = p.x * cy - p.z * sy, z = p.x * sy + p.z * cy;
    const y = p.y * cp - z * sp, depth = p.y * sp + z * cp;
    const focal = Math.min(state.width, state.height) * .83 * zoom;
    const perspective = focal / (focal + depth * 65);
    return { x: state.width * .5 + x * focal * .72 * perspective, y: state.height * .54 - y * focal * .8 * perspective, scale: perspective };
  }
  function project(p) {
    const raw = projectRaw(p);
    return {
      x: (raw.x - state.width * .5) * state.fitScale + state.width * .5 + state.offsetX,
      y: (raw.y - state.height * .5) * state.fitScale + state.height * .5 + state.offsetY,
      scale: raw.scale * state.fitScale
    };
  }
  function refreshFraming() {
    if (state.width <= 0 || state.height <= 0) return;
    const bounds = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
    for (let sample = 0; sample <= 20; sample++) {
      for (const pose of resolvePose(state.move, sample / 20, state.range)) {
        for (const point of Object.values(pose)) {
          const screen = projectRaw(point, 1);
          bounds.minX = Math.min(bounds.minX, screen.x); bounds.maxX = Math.max(bounds.maxX, screen.x);
          bounds.minY = Math.min(bounds.minY, screen.y); bounds.maxY = Math.max(bounds.maxY, screen.y);
        }
      }
    }
    const margin = 44;
    const scaleX = (state.width - margin * 2) / Math.max(1, bounds.maxX - bounds.minX);
    const scaleY = (state.height - margin * 2) / Math.max(1, bounds.maxY - bounds.minY);
    state.fitScale = Math.max(.2, Math.min(1, scaleX, scaleY));
    state.offsetX = state.width * .5 - ((bounds.minX + bounds.maxX) * .5 * state.fitScale + state.width * .5 * (1 - state.fitScale));
    state.offsetY = state.height * .5 - ((bounds.minY + bounds.maxY) * .5 * state.fitScale + state.height * .5 * (1 - state.fitScale));
  }
  function viewDepth(p) {
    const horizontalDepth = p.x * Math.sin(state.yaw) + p.z * Math.cos(state.yaw);
    return p.y * Math.sin(state.pitch) + horizontalDepth * Math.cos(state.pitch);
  }
  function orderDrawablesByDepth(items) { return items.sort((a, b) => b.depth - a.depth); }
  function gradientLine(a,b,colorA,colorB,width) {
    const pa=project(a),pb=project(b); const g=ctx.createLinearGradient(pa.x,pa.y,pb.x,pb.y);g.addColorStop(0,colorA);g.addColorStop(1,colorB);
    ctx.strokeStyle=g;ctx.lineWidth=width*(pa.scale+pb.scale)*.5;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(pa.x,pa.y);ctx.lineTo(pb.x,pb.y);ctx.stroke();
  }
  function drawGrid() {
    const floorY=project(V(0,0,0)).y;
    const wash=ctx.createLinearGradient(0,floorY-100,0,state.height);wash.addColorStop(0,'#1c2829');wash.addColorStop(1,'#151e21');ctx.fillStyle=wash;ctx.fillRect(0,floorY-65,state.width,state.height-floorY+65);
    for(let i=-6;i<=6;i++){
      const a=project(V(i*.42,.015,-3.3)),b=project(V(i*.42,.015,4.4));ctx.strokeStyle=i===0?'#39464655':'#5d6c6d19';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      const c=project(V(-3,.015,i*.42)),d=project(V(3,.015,i*.42));ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.stroke();
    }
    const center=project(V(0,.02,1));ctx.strokeStyle='#82958a24';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(center.x,center.y,Math.min(state.width,state.height)*.26,Math.min(state.width,state.height)*.075,-.12,0,Math.PI*2);ctx.stroke();
  }
  function drawShadow(pose,color) {
    const p=project(V(pose.pelvis.x,0.015,pose.pelvis.z));const spread=project(V(pose.pelvis.x+.7,0,pose.pelvis.z+.35));
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(p.x,p.y,Math.abs(spread.x-p.x),Math.max(7,Math.abs(spread.y-p.y)*.45),-.15,0,Math.PI*2);ctx.fill();
  }
  function drawSegment(segment) {
    const { pose, palette, from, to, type } = segment;
    const core=type==='torso'?18:type==='neck'?8:type==='head'?10:type==='hand'?8:type==='foot'?8:type==='leg'?10:9;
    const hi=palette.highlight,base=palette.base,dark=palette.dark;
    gradientLine(pose[from],pose[to],dark,hi,core+3);gradientLine(pose[from],pose[to],base,hi,core);
    const p=project(pose[to]);ctx.fillStyle=hi;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2,core*.43*p.scale),0,Math.PI*2);ctx.fill();
  }
  function drawHead(pose,palette) {
    const head=project(pose.head),r=15*head.scale;
    const hg=ctx.createRadialGradient(head.x-r*.3,head.y-r*.42,r*.08,head.x,head.y,r);hg.addColorStop(0,palette.skinLight);hg.addColorStop(1,palette.skin);ctx.fillStyle=hg;ctx.beginPath();ctx.ellipse(head.x,head.y,r*.78,r,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=palette.dark;ctx.beginPath();ctx.ellipse(head.x,head.y-r*.55,r*.74,r*.43,0,Math.PI,Math.PI*2);ctx.fill();
  }
  function drawJoint(pose,palette,name) {
    const p=project(pose[name]);ctx.fillStyle=palette.joint;ctx.strokeStyle='#152022';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.x,p.y,2.7*p.scale,0,Math.PI*2);ctx.fill();ctx.stroke();
  }
  function buildDrawables(athletes) {
    const drawables=[];
    for (const { pose, palette } of athletes) {
      for (const [from,to,type] of segments) drawables.push({ kind:'segment',pose,palette,from,to,type,depth:(viewDepth(pose[from])+viewDepth(pose[to]))*.5 });
      drawables.push({ kind:'head',pose,palette,depth:viewDepth(pose.head) });
      if (state.labels) for (const name of ['shoulderL','elbowL','handL','shoulderR','elbowR','handR','hipL','kneeL','ankleL','hipR','kneeR','ankleR']) {
        drawables.push({ kind:'joint',pose,palette,name,depth:viewDepth(pose[name]) });
      }
    }
    return orderDrawablesByDepth(drawables);
  }
  function render(now) {
    const dt=Math.min(.05,(now-state.last)/1000);state.last=now;
    if(state.playing){state.time+=dt*state.speed;const duration=moveData[state.move].duration;if(state.time>=duration)state.time=0;updateReadout();}
    if(state.width<=0||state.height<=0){requestAnimationFrame(render);return;}
    ctx.clearRect(0,0,state.width,state.height);
    const bg=ctx.createLinearGradient(0,0,0,state.height);bg.addColorStop(0,'#182225');bg.addColorStop(.58,'#172124');bg.addColorStop(1,'#121a1d');ctx.fillStyle=bg;ctx.fillRect(0,0,state.width,state.height);
    drawGrid();const [blue,red]=currentPose();
    const athletes=[
      {pose:blue,palette:{base:'#2685ad',highlight:'#66c8e8',dark:'#12506e',joint:'#b2e8f4',skin:'#bd927e',skinLight:'#e2b9a2',shadow:'#0810124c'}},
      {pose:red,palette:{base:'#ae4a3e',highlight:'#f38a73',dark:'#682d2b',joint:'#ffd0c4',skin:'#c28c76',skinLight:'#e5b39a',shadow:'#080f114e'}}
    ];
    athletes.forEach(({pose,palette})=>drawShadow(pose,palette.shadow));
    for (const item of buildDrawables(athletes)) {
      if (item.kind==='segment') drawSegment(item);
      else if (item.kind==='head') drawHead(item.pose,item.palette);
      else drawJoint(item.pose,item.palette,item.name);
    }
    requestAnimationFrame(render);
  }

  document.querySelector('#play-button').addEventListener('click',()=>{state.playing=!state.playing;setPlayButton();});
  document.querySelector('#scrubber').addEventListener('input',(event)=>{state.time=Number(event.target.value)/1000*moveData[state.move].duration;state.playing=false;setPlayButton();updateReadout();});
  document.querySelector('#speed').addEventListener('change',(event)=>{state.speed=Number(event.target.value);});
  document.querySelector('#range-control').addEventListener('input',(event)=>{state.range=Number(event.target.value)/100;document.querySelector('#range-value').textContent=`${event.target.value}%`;refreshFraming();});
  document.querySelector('#return-guard').addEventListener('click',()=>selectMove(0));
  document.querySelector('#toggle-labels').addEventListener('click',()=>{state.labels=!state.labels;});
  document.querySelector('#camera-home').addEventListener('click',()=>{state.yaw=.68;state.pitch=.55;state.zoom=1;refreshFraming();});
  document.querySelector('#reset-view').addEventListener('click',()=>{state.yaw=.68;state.pitch=.55;state.zoom=1;state.time=0;updateReadout();refreshFraming();});
  canvas.addEventListener('pointerdown',(event)=>{state.dragging=true;state.pointerX=event.clientX;state.pointerY=event.clientY;canvas.setPointerCapture(event.pointerId);});
  canvas.addEventListener('pointermove',(event)=>{if(!state.dragging)return;state.yaw+=(event.clientX-state.pointerX)*.009;state.pitch=Math.max(.12,Math.min(1.25,state.pitch+(event.clientY-state.pointerY)*.007));state.pointerX=event.clientX;state.pointerY=event.clientY;refreshFraming();});
  canvas.addEventListener('pointerup',()=>{state.dragging=false;});canvas.addEventListener('pointercancel',()=>{state.dragging=false;});
  canvas.addEventListener('wheel',(event)=>{event.preventDefault();state.zoom=Math.max(.7,Math.min(1.5,state.zoom*(event.deltaY>0?.94:1.06)));refreshFraming();},{passive:false});
  window.addEventListener('resize',resize);
  updateMoveUI();resize();requestAnimationFrame(render);
})();







