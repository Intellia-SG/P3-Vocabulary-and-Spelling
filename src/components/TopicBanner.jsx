// Bespoke, zero-crop vector/UI banners tailored to each of the 12 Module B topics (V-01 to V-12)
const FONT = 'Nunito, Andika, sans-serif';

function Pill({ x, y, w, h, fill, stroke, text, textColor = '#1e1b4b', size = 15 }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth="2.5" />
      <text
        x={x + w / 2}
        y={y + h / 2 + size * 0.35}
        textAnchor="middle"
        fill={textColor}
        fontFamily={FONT}
        fontSize={size}
        fontWeight="800"
      >
        {text}
      </text>
    </g>
  );
}

function Card({ x, y, w, h, fill = '#ffffff', stroke = '#e2e8f0', r = 16 }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth="2.5" />;
}

function Txt({ x, y, text, color = '#1e1b4b', size = 15, weight = 800, anchor = 'middle' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fill={color} fontFamily={FONT} fontSize={size} fontWeight={weight}>
      {text}
    </text>
  );
}

export function TopicBanner({ topicId, compact = false }) {
  const wrap = (bg1, bg2, label, children) => (
    <svg
      viewBox="0 0 480 220"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={label}
      style={{
        display: 'block',
        width: '100%',
        height: compact ? 165 : '100%',
        background: `linear-gradient(135deg, ${bg1}, ${bg2})`,
        borderRadius: compact ? 14 : 0,
      }}
    >
      <circle cx="430" cy="36" r="52" fill="rgba(255,255,255,0.35)" />
      <circle cx="48" cy="188" r="40" fill="rgba(255,255,255,0.28)" />
      {children}
    </svg>
  );

  switch (topicId) {
    case 'synonyms-antonyms':
      return wrap('#eef2ff', '#ddd6fe', 'Synonyms and Antonyms banner', (
        <>
          <Card x={32} y={32} w={416} h={68} stroke="#a5b4fc" />
          <Txt x={66} y={71} text="SAME (=)" color="#4f46e5" size={13} anchor="start" />
          <Pill x={156} y={47} w={116} h={38} fill="#eef2ff" stroke="#6366f1" text="cautious" textColor="#3730a3" />
          <Txt x={294} y={73} text="=" color="#4f46e5" size={24} />
          <Pill x={316} y={47} w={112} h={38} fill="#ecfdf5" stroke="#10b981" text="careful" textColor="#047857" />

          <Card x={32} y={118} w={416} h={68} stroke="#fed7aa" />
          <Txt x={54} y={157} text="OPPOSITE (↔)" color="#c2410c" size={13} anchor="start" />
          <Pill x={156} y={133} w={116} h={38} fill="#fff7ed" stroke="#f97316" text="generous" textColor="#c2410c" />
          <Txt x={294} y={159} text="↔" color="#ea580c" size={22} />
          <Pill x={316} y={133} w={112} h={38} fill="#fef2f2" stroke="#ef4444" text="selfish" textColor="#b91c1c" />
        </>
      ));

    case 'homophones-confused':
      return wrap('#eff6ff', '#bae6fd', 'Homophones and Confused Words banner', (
        <>
          <Card x={28} y={34} w={196} h={152} stroke="#93c5fd" />
          <Txt x={126} y={72} text="👀  see" color="#1d4ed8" size={22} />
          <Txt x={126} y={102} text="Look with your eyes" color="#64748b" size={12} weight={700} />
          <Pill x={56} y={124} w={140} h={38} fill="#eff6ff" stroke="#3b82f6" text="I see a ship!" textColor="#1e40af" size={14} />

          <Txt x={240} y={116} text="vs" color="#0284c7" size={20} />

          <Card x={256} y={34} w={196} h={152} stroke="#7dd3fc" />
          <Txt x={354} y={72} text="🌊  sea" color="#0369a1" size={22} />
          <Txt x={354} y={102} text="Deep blue ocean" color="#64748b" size={12} weight={700} />
          <Pill x={284} y={124} w={140} h={38} fill="#f0f9ff" stroke="#0ea5e9" text="Blue sea!" textColor="#0c4a6e" size={14} />
        </>
      ));

    case 'compound-words':
      return wrap('#f5f3ff', '#fde68a', 'Compound Words banner', (
        <>
          <Card x={24} y={48} w={120} h={120} stroke="#f59e0b" fill="#fffbeb" />
          <Txt x={84} y={96} text="☀️" size={32} />
          <Txt x={84} y={138} text="sun" color="#b45309" size={20} />

          <Txt x={162} y={116} text="+" color="#7c3aed" size={30} />

          <Card x={180} y={48} w={120} h={120} stroke="#ec4899" fill="#fdf2f8" />
          <Txt x={240} y={96} text="🌸" size={32} />
          <Txt x={240} y={138} text="flower" color="#be185d" size={19} />

          <Txt x={318} y={116} text="=" color="#7c3aed" size={30} />

          <Card x={336} y={48} w={122} h={120} stroke="#10b981" fill="#ecfdf5" />
          <Txt x={397} y={96} text="🌻" size={32} />
          <Txt x={397} y={138} text="sunflower" color="#047857" size={17} />
        </>
      ));

    case 'prefixes-suffixes':
      return wrap('#f0f9ff', '#ddd6fe', 'Prefixes and Suffixes banner', (
        <>
          <Card x={32} y={34} w={416} h={68} stroke="#f472b6" />
          <Pill x={48} y={49} w={92} h={38} fill="#fdf2f8" stroke="#ec4899" text="im-" textColor="#be185d" size={17} />
          <Txt x={156} y={74} text="+" color="#64748b" size={20} />
          <Pill x={172} y={49} w={118} h={38} fill="#eef2ff" stroke="#6366f1" text="possible" textColor="#3730a3" size={15} />
          <Txt x={306} y={74} text="→" color="#6d28d9" size={20} />
          <Pill x={322} y={49} w={112} h={38} fill="#ecfdf5" stroke="#10b981" text="impossible" textColor="#047857" size={14} />

          <Card x={32} y={118} w={416} h={68} stroke="#fbbf24" />
          <Pill x={48} y={133} w={102} h={38} fill="#eef2ff" stroke="#6366f1" text="fear" textColor="#3730a3" size={16} />
          <Txt x={164} y={158} text="+" color="#64748b" size={20} />
          <Pill x={180} y={133} w={96} h={38} fill="#fffbeb" stroke="#f59e0b" text="-less" textColor="#b45309" size={16} />
          <Txt x={294} y={158} text="→" color="#6d28d9" size={20} />
          <Pill x={312} y={133} w={122} h={38} fill="#ecfdf5" stroke="#10b981" text="fearless" textColor="#047857" size={15} />
        </>
      ));

    case 'word-families-roots':
      return wrap('#fffbeb', '#dcfce7', 'Word Families and Root Words banner', (
        <>
          <Card x={36} y={66} w={132} h={88} fill="#eef2ff" stroke="#4f46e5" />
          <Txt x={102} y={96} text="ROOT" color="#4f46e5" size={12} />
          <Txt x={102} y={128} text="kind" color="#1e1b4b" size={26} />

          <Txt x={190} y={116} text="→" color="#16a34a" size={28} />

          <Card x={212} y={28} w={236} h={164} fill="#ffffff" stroke="#86efac" />
          <Pill x={230} y={44} w={96} h={36} fill="#ecfdf5" stroke="#10b981" text="kinder" textColor="#047857" size={14} />
          <Pill x={336} y={44} w={96} h={36} fill="#ecfdf5" stroke="#10b981" text="kindly" textColor="#047857" size={14} />
          <Pill x={230} y={92} w={106} h={36} fill="#f0fdf4" stroke="#16a34a" text="kindness" textColor="#15803d" size={14} />
          <Pill x={346} y={92} w={86} h={36} fill="#fdf2f8" stroke="#ec4899" text="unkind" textColor="#be185d" size={14} />
          <Txt x={330} y={162} text="Same Root, Shared Family!" color="#15803d" size={13} />
        </>
      ));

    case 'contractions-expanded':
      return wrap('#f0fdfa', '#ccfbf1', 'Contractions and Expanded Forms banner', (
        <>
          <Card x={32} y={46} w={164} h={128} stroke="#99f6e4" />
          <Txt x={114} y={84} text="EXPANDED" color="#0f766e" size={12} />
          <Txt x={114} y={118} text="do + not" color="#1e1b4b" size={22} />
          <Txt x={114} y={148} text="will + not" color="#64748b" size={15} weight={700} />

          <Pill x={208} y={90} w={64} h={40} fill="#fef3c7" stroke="#f59e0b" text="'" textColor="#b45309" size={26} />

          <Card x={284} y={46} w={164} h={128} fill="#ecfdf5" stroke="#10b981" />
          <Txt x={366} y={84} text="SHORTENED" color="#047857" size={12} />
          <Txt x={366} y={118} text="don't" color="#047857" size={24} />
          <Txt x={366} y={148} text="won't" color="#0f766e" size={17} />
        </>
      ));

    case 'contextual-vocabulary':
      return wrap('#fdf2f8', '#fbcfe8', 'Contextual Vocabulary banner', (
        <>
          <Card x={28} y={32} w={424} h={156} stroke="#f472b6" />
          <Txt x={240} y={68} text="🔍  Context Clues" color="#be185d" size={16} />
          <Txt x={240} y={102} text='"The glass vase is fragile, so hold it gently."' color="#1e1b4b" size={15} />
          <Pill x={56} y={124} w={172} h={38} fill="#fffbeb" stroke="#f59e0b" text="Clue: hold it gently" textColor="#b45309" size={13} />
          <Txt x={244} y={149} text="→" color="#be185d" size={20} />
          <Pill x={262} y={124} w={162} h={38} fill="#ecfdf5" stroke="#10b981" text="easily broken!" textColor="#047857" size={14} />
        </>
      ));

    case 'emotions-actions-personalities':
      return wrap('#eef2ff', '#c7d2fe', 'Emotions, Actions and Personalities banner', (
        <>
          <Card x={24} y={38} w={134} h={144} stroke="#f472b6" fill="#fdf2f8" />
          <Txt x={91} y={84} text="🤩" size={34} />
          <Txt x={91} y={118} text="EMOTION" color="#be185d" size={11} />
          <Txt x={91} y={146} text="thrilled" color="#1e1b4b" size={17} />

          <Card x={173} y={38} w={134} h={144} stroke="#60a5fa" fill="#eff6ff" />
          <Txt x={240} y={84} text="🤫" size={34} />
          <Txt x={240} y={118} text="ACTION" color="#1d4ed8" size={11} />
          <Txt x={240} y={146} text="tiptoed" color="#1e1b4b" size={17} />

          <Card x={322} y={38} w={134} h={144} stroke="#34d399" fill="#ecfdf5" />
          <Txt x={389} y={84} text="🤝" size={34} />
          <Txt x={389} y={118} text="TRAIT" color="#047857" size={11} />
          <Txt x={389} y={146} text="generous" color="#1e1b4b" size={17} />
        </>
      ));

    case 'descriptive-words-expressions':
      return wrap('#ecfdf5', '#a7f3d0', 'Descriptive Words and Expressions banner', (
        <>
          <Card x={28} y={32} w={424} h={156} stroke="#34d399" />
          <Txt x={240} y={66} text="✨  Five-Sense Details & Similes" color="#047857" size={15} />
          <Pill x={46} y={84} w={120} h={36} fill="#fffbeb" stroke="#f59e0b" text="👀 sparkling" textColor="#b45309" size={13} />
          <Pill x={180} y={84} w={120} h={36} fill="#f0f9ff" stroke="#0ea5e9" text="👂 crunching" textColor="#0369a1" size={13} />
          <Pill x={314} y={84} w={120} h={36} fill="#fdf2f8" stroke="#ec4899" text="👃 fragrant" textColor="#be185d" size={13} />
          <Pill x={100} y={134} w={280} h={36} fill="#f5f3ff" stroke="#8b5cf6" text='Simile: "as light as a feather"' textColor="#5b21b6" size={14} />
        </>
      ));

    case 'commonly-misspelled':
      return wrap('#fff7ed', '#fed7aa', 'Commonly Misspelled Words banner', (
        <>
          <Card x={28} y={32} w={424} h={156} stroke="#fb923c" />
          <Txt x={240} y={66} text="🛠️  Spelling Trap Fixer" color="#c2410c" size={16} />
          <Pill x={52} y={84} w={172} h={38} fill="#fef2f2" stroke="#ef4444" text="✗ seperate" textColor="#b91c1c" size={15} />
          <Txt x={240} y={109} text="→" color="#c2410c" size={22} />
          <Pill x={256} y={84} w={172} h={38} fill="#ecfdf5" stroke="#10b981" text="✓ separate" textColor="#047857" size={15} />
          <Txt x={240} y={156} text='Trick: There is "A RAT" in sep-A-RAT-e!' color="#9a3412" size={14} />
        </>
      ));

    case 'idioms-expressions':
      return wrap('#f5f3ff', '#ddd6fe', 'Idioms and Simple Expressions banner', (
        <>
          <Card x={28} y={34} w={194} h={152} fill="#fffbeb" stroke="#fbbf24" />
          <Txt x={125} y={76} text="🍰" size={32} />
          <Txt x={125} y={114} text='"a piece of cake"' color="#b45309" size={15} />
          <Txt x={125} y={142} text="= Very easy!" color="#047857" size={15} />

          <Card x={258} y={34} w={194} h={152} fill="#eff6ff" stroke="#93c5fd" />
          <Txt x={355} y={76} text="👂" size={32} />
          <Txt x={355} y={114} text='"all ears"' color="#1d4ed8" size={16} />
          <Txt x={355} y={142} text="= Listening closely!" color="#047857" size={14} />
        </>
      ));

    case 'everyday-vocabulary':
      return wrap('#f0f9ff', '#bae6fd', 'Vocabulary for Everyday Situations banner', (
        <>
          <Card x={24} y={38} w={134} h={144} stroke="#6366f1" fill="#eef2ff" />
          <Txt x={91} y={82} text="📚" size={32} />
          <Txt x={91} y={116} text="LIBRARY" color="#4338ca" size={12} />
          <Txt x={91} y={144} text="borrow · shelf" color="#1e1b4b" size={13} />

          <Card x={173} y={38} w={134} h={144} stroke="#10b981" fill="#ecfdf5" />
          <Txt x={240} y={82} text="🛒" size={32} />
          <Txt x={240} y={116} text="MARKET" color="#047857" size={12} />
          <Txt x={240} y={144} text="cashier · receipt" color="#1e1b4b" size={13} />

          <Card x={322} y={38} w={134} h={144} stroke="#f97316" fill="#fff7ed" />
          <Txt x={389} y={82} text="🩺" size={32} />
          <Txt x={389} y={116} text="CLINIC" color="#c2410c" size={12} />
          <Txt x={389} y={144} text="nurse · queue" color="#1e1b4b" size={13} />
        </>
      ));

    default:
      return null;
  }
}
