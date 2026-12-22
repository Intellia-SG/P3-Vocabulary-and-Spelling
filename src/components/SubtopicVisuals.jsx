// Clean flat-vector SVG diagrams for all 12 Vocabulary & Spelling lessons (24 visual slides)
const F = 'Nunito, Andika, sans-serif';

function Box({ x, y, w, h, fill, stroke, r = 14 }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth="2.5" />;
}

function Label({ x, y, text, color = '#1e1b4b', size = 16, weight = 800, anchor = 'middle' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fill={color} fontFamily={F} fontSize={size} fontWeight={weight}>
      {text}
    </text>
  );
}

function Arrow({ x1, y1, x2, y2, color = '#6d28d9' }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="3" strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${x2 - 9},${y2 - 6} ${x2 - 9},${y2 + 6}`} fill={color} />
    </g>
  );
}

export function SubtopicVisual({ id }) {
  const wrap = (label, children) => (
    <svg viewBox="0 0 640 185" width="100%" style={{ maxWidth: 640 }} role="img" aria-label={label}>
      {children}
    </svg>
  );

  switch (id) {
    case 'synonym-pairs':
      return wrap('Synonym pairs with same meaning', (
        <>
          <Box x={24} y={34} w={175} h={116} fill="#eef2ff" stroke="#4f46e5" />
          <Label x={111} y={70} text="PLAIN WORD" color="#4f46e5" size={13} />
          <Label x={111} y={106} text="happy" size={24} />
          <Label x={320} y={98} text="=" color="#6d28d9" size={34} />
          <Box x={440} y={34} w={175} h={116} fill="#ecfdf5" stroke="#059669" />
          <Label x={527} y={70} text="SYNONYMS" color="#059669" size={13} />
          <Label x={527} y={102} text="glad · joyful" size={19} />
          <Label x={527} y={128} text="(Same meaning)" color="#64748b" size={13} weight={700} />
        </>
      ));
    case 'antonym-pairs':
      return wrap('Antonym pairs with opposite meaning', (
        <>
          <Box x={24} y={34} w={185} h={116} fill="#fff7ed" stroke="#ea580c" />
          <Label x={116} y={72} text="HOT" color="#ea580c" size={15} />
          <Label x={116} y={106} text="Warm soup" size={18} />
          <Label x={320} y={96} text="↔" color="#6d28d9" size={32} />
          <Box x={430} y={34} w={185} h={116} fill="#f0f9ff" stroke="#0284c7" />
          <Label x={522} y={72} text="COLD" color="#0284c7" size={15} />
          <Label x={522} y={106} text="Ice cream" size={18} />
        </>
      ));
    case 'homophone-twins':
      return wrap('Sound-alike homophone clues', (
        <>
          <Box x={24} y={30} w={270} h={124} fill="#eff6ff" stroke="#2563eb" />
          <Label x={159} y={66} text="HEAR" color="#2563eb" size={22} />
          <Label x={159} y={98} text='Has "ear" inside!' size={16} />
          <Label x={159} y={126} text="Listen with your ear" color="#64748b" size={13} weight={700} />
          <Box x={346} y={30} w={270} h={124} fill="#f5f3ff" stroke="#7c3aed" />
          <Label x={481} y={66} text="HERE" color="#7c3aed" size={22} />
          <Label x={481} y={98} text="Points to a place" size={16} />
          <Label x={481} y={126} text="Come right here!" color="#64748b" size={13} weight={700} />
        </>
      ));
    case 'homophone-traps':
      return wrap('There, their and they are', (
        <>
          <Box x={18} y={30} w={190} h={124} fill="#eef2ff" stroke="#4f46e5" />
          <Label x={113} y={66} text="THERE" color="#4f46e5" size={18} />
          <Label x={113} y={98} text="A place" size={16} />
          <Label x={113} y={126} text="Over there" color="#64748b" size={13} weight={700} />
          <Box x={225} y={30} w={190} h={124} fill="#ecfdf5" stroke="#059669" />
          <Label x={320} y={66} text="THEIR" color="#059669" size={18} />
          <Label x={320} y={98} text="Belongs to them" size={15} />
          <Label x={320} y={126} text="Their bags" color="#64748b" size={13} weight={700} />
          <Box x={432} y={30} w={190} h={124} fill="#fffbeb" stroke="#d97706" />
          <Label x={527} y={66} text="THEY'RE" color="#b45309" size={18} />
          <Label x={527} y={98} text="They are" size={16} />
          <Label x={527} y={126} text="They're happy" color="#64748b" size={13} weight={700} />
        </>
      ));
    case 'compound-join':
      return wrap('Joining two words into a compound word', (
        <>
          <Box x={20} y={36} w={155} h={112} fill="#fffbeb" stroke="#d97706" />
          <Label x={97} y={84} text="sun" size={24} color="#b45309" />
          <Label x={97} y={118} text="Word 1" size={13} color="#64748b" weight={700} />
          <Label x={198} y={98} text="+" size={28} color="#6d28d9" />
          <Box x={220} y={36} w={155} h={112} fill="#ecfdf5" stroke="#059669" />
          <Label x={297} y={84} text="flower" size={22} color="#059669" />
          <Label x={297} y={118} text="Word 2" size={13} color="#64748b" weight={700} />
          <Arrow x1={382} y1={92} x2={414} y2={92} />
          <Box x={422} y={36} w={198} h={112} fill="#eef2ff" stroke="#4f46e5" />
          <Label x={521} y={84} text="sunflower" size={22} color="#4f46e5" />
          <Label x={521} y={118} text="1 Compound Word" size={13} color="#64748b" weight={700} />
        </>
      ));
    case 'compound-check':
      return wrap('Keep all letters in compound words', (
        <>
          <Box x={40} y={36} w={250} h={112} fill="#f0fdfa" stroke="#0d9488" />
          <Label x={165} y={76} text="cup + board" size={20} color="#0f766e" />
          <Label x={165} y={112} text="= cupboard" size={20} />
          <Box x={350} y={36} w={250} h={112} fill="#f5f3ff" stroke="#7c3aed" />
          <Label x={475} y={76} text="class + room" size={20} color="#6d28d9" />
          <Label x={475} y={112} text="= classroom" size={20} />
        </>
      ));
    case 'prefix-front':
      return wrap('Prefixes attach to the front of a word', (
        <>
          <Box x={30} y={36} w={165} h={112} fill="#fdf2f8" stroke="#db2777" />
          <Label x={112} y={76} text="PREFIX" color="#be185d" size={13} />
          <Label x={112} y={108} text="un- / re-" size={22} />
          <Label x={220} y={98} text="+" size={28} color="#6d28d9" />
          <Box x={245} y={36} w={165} h={112} fill="#eef2ff" stroke="#4f46e5" />
          <Label x={327} y={76} text="ROOT" color="#4f46e5" size={13} />
          <Label x={327} y={108} text="happy" size={22} />
          <Arrow x1={418} y1={92} x2={448} y2={92} />
          <Box x={455} y={36} w={155} h={112} fill="#ecfdf5" stroke="#059669" />
          <Label x={532} y={76} text="NEW WORD" color="#059669" size={13} />
          <Label x={532} y={108} text="unhappy" size={20} />
        </>
      ));
    case 'suffix-back':
      return wrap('Suffixes attach to the back of a word', (
        <>
          <Box x={30} y={36} w={165} h={112} fill="#eef2ff" stroke="#4f46e5" />
          <Label x={112} y={76} text="ROOT" color="#4f46e5" size={13} />
          <Label x={112} y={108} text="care" size={22} />
          <Label x={220} y={98} text="+" size={28} color="#6d28d9" />
          <Box x={245} y={36} w={165} h={112} fill="#fffbeb" stroke="#d97706" />
          <Label x={327} y={76} text="SUFFIX" color="#b45309" size={13} />
          <Label x={327} y={108} text="-ful / -less" size={20} />
          <Arrow x1={418} y1={92} x2={448} y2={92} />
          <Box x={455} y={36} w={155} h={112} fill="#ecfdf5" stroke="#059669" />
          <Label x={532} y={76} text="NEW WORD" color="#059669" size={13} />
          <Label x={532} y={108} text="careful" size={20} />
        </>
      ));
    case 'root-trunk':
      return wrap('Word family growing from one root word', (
        <>
          <Box x={24} y={40} w={170} h={104} fill="#eef2ff" stroke="#4f46e5" />
          <Label x={109} y={78} text="ROOT WORD" color="#4f46e5" size={13} />
          <Label x={109} y={114} text="play" size={26} />
          <Arrow x1={202} y1={92} x2={240} y2={92} />
          <Box x={250} y={24} w={365} h={136} fill="#f0fdf4" stroke="#16a34a" />
          <Label x={432} y={56} text="WORD FAMILY" color="#15803d" size={13} />
          <Label x={432} y={92} text="plays · played · playing" size={19} />
          <Label x={432} y={124} text="player · playful" size={19} color="#0f766e" />
        </>
      ));
    case 'family-fit':
      return wrap('Choosing the right family member', (
        <>
          <Box x={18} y={32} w={190} h={120} fill="#eff6ff" stroke="#2563eb" />
          <Label x={113} y={66} text="PERSON (-er)" color="#2563eb" size={13} />
          <Label x={113} y={104} text="painter" size={21} />
          <Box x={225} y={32} w={190} h={120} fill="#fdf2f8" stroke="#db2777" />
          <Label x={320} y={66} text="DESCRIBING (-ful)" color="#be185d" size={13} />
          <Label x={320} y={104} text="playful" size={21} />
          <Box x={432} y={32} w={190} h={120} fill="#f0fdfa" stroke="#0d9488" />
          <Label x={527} y={66} text="THING (-ness)" color="#0f766e" size={13} />
          <Label x={527} y={104} text="kindness" size={21} />
        </>
      ));
    case 'contraction-pairs':
      return wrap('Two words shortened with an apostrophe', (
        <>
          <Box x={30} y={36} w={210} h={112} fill="#eef2ff" stroke="#4f46e5" />
          <Label x={135} y={76} text="EXPANDED" color="#4f46e5" size={13} />
          <Label x={135} y={110} text="do + not" size={22} />
          <Arrow x1={250} y1={92} x2={370} y2={92} />
          <Label x={310} y={74} text="drop o → '" color="#6d28d9" size={13} />
          <Box x={382} y={36} w={228} h={112} fill="#ecfdf5" stroke="#059669" />
          <Label x={496} y={76} text="CONTRACTION" color="#059669" size={13} />
          <Label x={496} y={110} text="don't" size={26} />
        </>
      ));
    case 'contraction-traps':
      return wrap('Its vs it is', (
        <>
          <Box x={30} y={32} w={270} h={120} fill="#f5f3ff" stroke="#7c3aed" />
          <Label x={165} y={68} text="IT'S = IT IS" color="#6d28d9" size={18} />
          <Label x={165} y={104} text="It's sunny today." size={17} />
          <Box x={340} y={32} w={270} h={120} fill="#fffbeb" stroke="#d97706" />
          <Label x={475} y={68} text="ITS = BELONGING" color="#b45309" size={18} />
          <Label x={475} y={104} text="The dog wagged its tail." size={16} />
        </>
      ));
    case 'context-clues':
      return wrap('Using sentence clues for unfamiliar words', (
        <>
          <Box x={24} y={30} w={592} h={124} fill="#f8fafc" stroke="#cbd5e1" />
          <Label x={320} y={66} text='"After running three laps, Ravi felt exhausted."' size={17} />
          <Box x={64} y={90} w={210} h={46} fill="#fffbeb" stroke="#d97706" r={10} />
          <Label x={169} y={118} text="Clue: running 3 laps" color="#b45309" size={14} />
          <Arrow x1={284} y1={113} x2={342} y2={113} />
          <Box x={352} y={90} w={224} h={46} fill="#ecfdf5" stroke="#059669" r={10} />
          <Label x={464} y={118} text="exhausted = very tired" color="#047857" size={14} />
        </>
      ));
    case 'context-test':
      return wrap('Plug-in and test context check', (
        <>
          <Box x={24} y={36} w={175} h={112} fill="#eef2ff" stroke="#4f46e5" />
          <Label x={111} y={84} text="1. Read All" size={17} color="#4f46e5" />
          <Label x={111} y={112} text="Start to full stop" size={13} color="#64748b" weight={700} />
          <Arrow x1={206} y1={92} x2={232} y2={92} />
          <Box x={240} y={36} w={175} h={112} fill="#f5f3ff" stroke="#7c3aed" />
          <Label x={327} y={84} text="2. Spot Clues" size={17} color="#7c3aed" />
          <Label x={327} y={112} text="Topic & feeling" size={13} color="#64748b" weight={700} />
          <Arrow x1={422} y1={92} x2={448} y2={92} />
          <Box x={456} y={36} w={160} h={112} fill="#ecfdf5" stroke="#059669" />
          <Label x={536} y={84} text="3. Plug In" size={17} color="#059669" />
          <Label x={536} y={112} text="Does it fit?" size={13} color="#64748b" weight={700} />
        </>
      ));
    case 'emotion-wheel':
      return wrap('Upgrading emotion and action words', (
        <>
          <Box x={24} y={32} w={270} h={120} fill="#fdf2f8" stroke="#db2777" />
          <Label x={159} y={66} text="EMOTIONS" color="#be185d" size={14} />
          <Label x={159} y={100} text="thrilled · nervous" size={18} />
          <Label x={159} y={128} text="furious · relieved" size={16} color="#64748b" />
          <Box x={346} y={32} w={270} h={120} fill="#eff6ff" stroke="#2563eb" />
          <Label x={481} y={66} text="EXACT ACTIONS" color="#1d4ed8" size={14} />
          <Label x={481} y={100} text="tiptoed · dashed" size={18} />
          <Label x={481} y={128} text="whispered · beamed" size={16} color="#64748b" />
        </>
      ));
    case 'personality-cards':
      return wrap('Personality trait words', (
        <>
          <Box x={18} y={32} w={190} h={120} fill="#ecfdf5" stroke="#059669" />
          <Label x={113} y={76} text="generous" color="#047857" size={20} />
          <Label x={113} y={112} text="Shares happily" color="#64748b" size={14} weight={700} />
          <Box x={225} y={32} w={190} h={120} fill="#eef2ff" stroke="#4f46e5" />
          <Label x={320} y={76} text="honest" color="#4f46e5" size={20} />
          <Label x={320} y={112} text="Tells the truth" color="#64748b" size={14} weight={700} />
          <Box x={432} y={32} w={190} h={120} fill="#fffbeb" stroke="#d97706" />
          <Label x={527} y={76} text="patient" color="#b45309" size={20} />
          <Label x={527} y={112} text="Waits calmly" color="#64748b" size={14} weight={700} />
        </>
      ));
    case 'five-senses':
      return wrap('Five senses descriptive words', (
        <>
          <Box x={16} y={32} w={190} h={120} fill="#fffbeb" stroke="#d97706" />
          <Label x={111} y={70} text="SIGHT & TOUCH" color="#b45309" size={13} />
          <Label x={111} y={106} text="sparkling · fluffy" size={17} />
          <Box x={224} y={32} w={190} h={120} fill="#f0f9ff" stroke="#0284c7" />
          <Label x={319} y={70} text="SOUND" color="#0284c7" size={13} />
          <Label x={319} y={106} text="chirping · booming" size={17} />
          <Box x={432} y={32} w={190} h={120} fill="#fdf2f8" stroke="#db2777" />
          <Label x={527} y={70} text="SMELL & TASTE" color="#be185d" size={13} />
          <Label x={527} y={106} text="fragrant · juicy" size={17} />
        </>
      ));
    case 'simile-compare':
      return wrap('Simple similes comparing with as or like', (
        <>
          <Box x={30} y={32} w={270} h={120} fill="#f5f3ff" stroke="#7c3aed" />
          <Label x={165} y={72} text="as light as a feather" color="#6d28d9" size={18} />
          <Label x={165} y={110} text="Very easy to lift" color="#64748b" size={14} weight={700} />
          <Box x={340} y={32} w={270} h={120} fill="#ecfdf5" stroke="#059669" />
          <Label x={475} y={72} text="as quiet as a mouse" color="#047857" size={18} />
          <Label x={475} y={110} text="Making no noise" color="#64748b" size={14} weight={700} />
        </>
      ));
    case 'spelling-tricks':
      return wrap('Memory tricks for commonly misspelled words', (
        <>
          <Box x={24} y={32} w={280} h={120} fill="#eef2ff" stroke="#4f46e5" />
          <Label x={164} y={68} text="because" color="#4f46e5" size={22} />
          <Label x={164} y={100} text="Big Elephants Can Always" size={13} />
          <Label x={164} y={122} text="Understand Small Elephants" size={13} />
          <Box x={336} y={32} w={280} h={120} fill="#ecfdf5" stroke="#059669" />
          <Label x={476} y={68} text="friend" color="#047857" size={22} />
          <Label x={476} y={104} text="fri-END to the END!" size={16} />
        </>
      ));
    case 'silent-double':
      return wrap('Silent and double letters', (
        <>
          <Box x={30} y={32} w={270} h={120} fill="#fff7ed" stroke="#ea580c" />
          <Label x={165} y={68} text="SILENT LETTERS" color="#c2410c" size={14} />
          <Label x={165} y={104} text="listen · know · climb" size={18} />
          <Box x={340} y={32} w={270} h={120} fill="#f0f9ff" stroke="#0284c7" />
          <Label x={475} y={68} text="DOUBLE LETTERS" color="#0369a1" size={14} />
          <Label x={475} y={104} text="tomorrow (1m, 2r)" size={18} />
        </>
      ));
    case 'idiom-picture':
      return wrap('Idioms have a special figurative meaning', (
        <>
          <Box x={24} y={36} w={245} h={112} fill="#fffbeb" stroke="#d97706" />
          <Label x={146} y={74} text="IDIOM PHRASE" color="#b45309" size={13} />
          <Label x={146} y={108} text='"a piece of cake"' size={20} />
          <Arrow x1={280} y1={92} x2={342} y2={92} />
          <Box x={352} y={36} w={264} h={112} fill="#ecfdf5" stroke="#059669" />
          <Label x={484} y={74} text="REAL MEANING" color="#059669" size={13} />
          <Label x={484} y={108} text="Very easy to do!" size={20} />
        </>
      ));
    case 'idiom-clues':
      return wrap('More everyday idioms', (
        <>
          <Box x={18} y={32} w={190} h={120} fill="#f5f3ff" stroke="#7c3aed" />
          <Label x={113} y={76} text="all ears" color="#6d28d9" size={19} />
          <Label x={113} y={112} text="Listening closely" color="#64748b" size={13} weight={700} />
          <Box x={225} y={32} w={190} h={120} fill="#eff6ff" stroke="#2563eb" />
          <Label x={320} y={76} text="under the weather" color="#1d4ed8" size={16} />
          <Label x={320} y={112} text="Feeling unwell" color="#64748b" size={13} weight={700} />
          <Box x={432} y={32} w={190} h={120} fill="#fdf2f8" stroke="#db2777" />
          <Label x={527} y={76} text="spill the beans" color="#be185d" size={17} />
          <Label x={527} y={112} text="Tell a secret" color="#64748b" size={13} weight={700} />
        </>
      ));
    case 'place-banks':
      return wrap('Vocabulary for everyday places', (
        <>
          <Box x={18} y={32} w={190} h={120} fill="#eef2ff" stroke="#4f46e5" />
          <Label x={113} y={66} text="LIBRARY" color="#4f46e5" size={14} />
          <Label x={113} y={102} text="borrow · shelf" size={17} />
          <Box x={225} y={32} w={190} h={120} fill="#ecfdf5" stroke="#059669" />
          <Label x={320} y={66} text="MARKET" color="#059669" size={14} />
          <Label x={320} y={102} text="cashier · receipt" size={17} />
          <Box x={432} y={32} w={190} h={120} fill="#fff7ed" stroke="#ea580c" />
          <Label x={527} y={66} text="CLINIC" color="#c2410c" size={14} />
          <Label x={527} y={102} text="nurse · medicine" size={17} />
        </>
      ));
    case 'polite-phrases':
      return wrap('Borrow vs lend', (
        <>
          <Box x={30} y={32} w={270} h={120} fill="#ecfdf5" stroke="#059669" />
          <Label x={165} y={68} text="BORROW (Take to use)" color="#047857" size={15} />
          <Label x={165} y={104} text="Borrow FROM the library" size={16} />
          <Box x={340} y={32} w={270} h={120} fill="#eff6ff" stroke="#2563eb" />
          <Label x={475} y={68} text="LEND (Give to use)" color="#1d4ed8" size={15} />
          <Label x={475} y={104} text="Lend TO a friend" size={16} />
        </>
      ));
    default:
      return null;
  }
}
