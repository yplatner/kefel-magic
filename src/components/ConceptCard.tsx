import React from 'react';

interface ConceptInfo {
  title: string;
  body: string;
  diagram: React.ReactNode;
}

const SolarPanelDiagram = () => (
  <svg viewBox="0 0 260 110" width="100%" style={{ maxWidth: 280, display: 'block', margin: '0 auto' }}>
    <rect width="260" height="110" rx="16" fill="#132242" />
    {/* Sun */}
    <circle cx="38" cy="34" r="18" fill="#FFD147" />
    <g stroke="#FFD147" strokeWidth="3" strokeLinecap="round">
      <line x1="60" y1="34" x2="94" y2="48" strokeDasharray="5 4" />
      <line x1="56" y1="48" x2="92" y2="62" strokeDasharray="5 4" />
    </g>
    {/* Left Solar Panel */}
    <rect x="96" y="34" width="46" height="42" rx="4" fill="#1E88E5" stroke="#90CAF9" strokeWidth="2.5" />
    <line x1="111" y1="34" x2="111" y2="76" stroke="#90CAF9" strokeWidth="1.5" />
    <line x1="126" y1="34" x2="126" y2="76" stroke="#90CAF9" strokeWidth="1.5" />
    <line x1="96" y1="55" x2="142" y2="55" stroke="#90CAF9" strokeWidth="1.5" />
    {/* Station Core */}
    <rect x="148" y="42" width="32" height="26" rx="8" fill="#EEF4FA" stroke="#B0C4DE" strokeWidth="2" />
    <circle cx="164" cy="55" r="6" fill="#38E5BD" />
    {/* Right Solar Panel */}
    <rect x="186" y="34" width="46" height="42" rx="4" fill="#1E88E5" stroke="#90CAF9" strokeWidth="2.5" />
    <line x1="201" y1="34" x2="201" y2="76" stroke="#90CAF9" strokeWidth="1.5" />
    <line x1="216" y1="34" x2="216" y2="76" stroke="#90CAF9" strokeWidth="1.5" />
    <line x1="186" y1="55" x2="232" y2="55" stroke="#90CAF9" strokeWidth="1.5" />
    {/* Labels */}
    <text x="38" y="96" fill="#FFE169" fontSize="11" fontWeight="bold" textAnchor="middle">☀️ שֶׁמֶשׁ</text>
    <text x="164" y="96" fill="#A8F0EA" fontSize="11" fontWeight="bold" textAnchor="middle">⚡ פָּנֶלִים = חַשְׁמַל!</text>
  </svg>
);

const RocketDiagram = () => (
  <svg viewBox="0 0 260 110" width="100%" style={{ maxWidth: 280, display: 'block', margin: '0 auto' }}>
    <rect width="260" height="110" rx="16" fill="#151B38" />
    <circle cx="40" cy="24" r="2" fill="#FFE169" />
    <circle cx="220" cy="28" r="2.5" fill="#FFFFFF" />
    <circle cx="190" cy="78" r="2" fill="#FFE169" />
    {/* Rocket horizontal */}
    <path d="M90 55 Q130 28 182 55 Q130 82 90 55 Z" fill="#FFFFFF" stroke="#B5C7E8" strokeWidth="2.5" />
    <polygon points="182,55 204,55 178,42 178,68" fill="#EF4D56" />
    <circle cx="152" cy="55" r="8" fill="#4FC3F7" stroke="#24212E" strokeWidth="2" />
    <circle cx="128" cy="55" r="7" fill="#4FC3F7" stroke="#24212E" strokeWidth="2" />
    {/* Fuel flame */}
    <path d="M90 48 Q56 55 90 62 Z" fill="#FF9F1C" />
    <path d="M90 51 Q70 55 90 59 Z" fill="#FFE066" />
    <text x="64" y="94" fill="#FFD166" fontSize="11" fontWeight="bold" textAnchor="middle">🔥 דֶּלֶק דּוֹחֵף</text>
    <text x="184" y="94" fill="#B9E6FF" fontSize="11" fontWeight="bold" textAnchor="middle">🚀 טָס קָדִימָה!</text>
  </svg>
);

const RainCloudDiagram = () => (
  <svg viewBox="0 0 260 110" width="100%" style={{ maxWidth: 280, display: 'block', margin: '0 auto' }}>
    <rect width="260" height="110" rx="16" fill="#BCE8FF" />
    <circle cx="42" cy="30" r="15" fill="#FFD147" />
    {/* Cloud */}
    <g fill="#FFFFFF" stroke="#74C6F2" strokeWidth="2">
      <ellipse cx="145" cy="42" rx="44" ry="20" />
      <ellipse cx="125" cy="36" rx="22" ry="16" />
      <ellipse cx="165" cy="36" rx="22" ry="16" />
    </g>
    {/* Raindrops */}
    <text x="145" y="78" fontSize="17" textAnchor="middle">💧 💧 💧 💧</text>
    <text x="130" y="100" fill="#13456E" fontSize="11" fontWeight="bold" textAnchor="middle">טִפּוֹת מִתְחַבְּרוֹת בֶּעָנָן וְיוֹרֵד גֶּשֶׁם!</text>
  </svg>
);

const HotAirBalloonDiagram = () => (
  <svg viewBox="0 0 260 110" width="100%" style={{ maxWidth: 280, display: 'block', margin: '0 auto' }}>
    <rect width="260" height="110" rx="16" fill="#9EE0FF" />
    {/* Balloon */}
    <ellipse cx="130" cy="40" rx="30" ry="28" fill="#EF4D56" />
    <ellipse cx="130" cy="40" rx="16" ry="28" fill="#FFD147" />
    <ellipse cx="130" cy="40" rx="6" ry="28" fill="#3CC5F0" />
    {/* Flame */}
    <text x="130" y="75" fontSize="13" textAnchor="middle">🔥</text>
    {/* Basket */}
    <rect x="118" y="76" width="24" height="14" rx="4" fill="#9C6644" />
    {/* Up arrows */}
    <text x="72" y="48" fill="#144E7A" fontSize="12" fontWeight="bold">⬆️ אֲוִיר חַם</text>
    <text x="195" y="48" fill="#144E7A" fontSize="12" fontWeight="bold">עוֹלֶה לְמַעְלָה!</text>
  </svg>
);

const ButterflyDiagram = () => (
  <svg viewBox="0 0 260 110" width="100%" style={{ maxWidth: 280, display: 'block', margin: '0 auto' }}>
    <rect width="260" height="110" rx="16" fill="#E9FAEE" />
    <ellipse cx="102" cy="45" rx="28" ry="20" fill="#FF7EB3" stroke="#D6336C" strokeWidth="2.5" />
    <ellipse cx="158" cy="45" rx="28" ry="20" fill="#FF7EB3" stroke="#D6336C" strokeWidth="2.5" />
    <ellipse cx="108" cy="68" rx="18" ry="14" fill="#FFD166" stroke="#D6336C" strokeWidth="2" />
    <ellipse cx="152" cy="68" rx="18" ry="14" fill="#FFD166" stroke="#D6336C" strokeWidth="2" />
    <rect x="126" y="34" width="8" height="44" rx="4" fill="#24212E" />
    <line x1="130" y1="20" x2="130" y2="90" stroke="#1C75BC" strokeWidth="2" strokeDasharray="4 4" />
    <text x="130" y="102" fill="#165C37" fontSize="11" fontWeight="bold" textAnchor="middle">כָּנָף יָמִין = כָּנָף שְׂמֹאל (סִימֶטְרִיָּה!)</text>
  </svg>
);

const OctopusDiagram = () => (
  <svg viewBox="0 0 260 110" width="100%" style={{ maxWidth: 280, display: 'block', margin: '0 auto' }}>
    <rect width="260" height="110" rx="16" fill="#1E8CB8" />
    <text x="130" y="64" fontSize="48" textAnchor="middle">🐙</text>
    <text x="52" y="38" fill="#FFF3B0" fontSize="11" fontWeight="bold" textAnchor="middle">❤️❤️❤️ 3 לְבָבוֹת!</text>
    <text x="206" y="38" fill="#FFF3B0" fontSize="11" fontWeight="bold" textAnchor="middle">8 זְרוֹעוֹת גְּמִישׁוֹת</text>
    <text x="130" y="98" fill="#E0FAFF" fontSize="11" fontWeight="bold" textAnchor="middle">לִתְמָנוּן יֵשׁ כַּפְתּוֹרֵי הַצְמָדָה לִתְפֹּס צְדָפוֹת!</text>
  </svg>
);

const PearlDiagram = () => (
  <svg viewBox="0 0 260 110" width="100%" style={{ maxWidth: 280, display: 'block', margin: '0 auto' }}>
    <rect width="260" height="110" rx="16" fill="#1A759F" />
    <ellipse cx="130" cy="58" rx="46" ry="26" fill="#FFB5C2" stroke="#FFFFFF" strokeWidth="2.5" />
    <circle cx="130" cy="56" r="14" fill="#FFFDF7" stroke="#FFE066" strokeWidth="3" />
    <circle cx="126" cy="52" r="4" fill="#FFFFFF" />
    <text x="130" y="99" fill="#FFF8DC" fontSize="11" fontWeight="bold" textAnchor="middle">גַּרְגִּיר חוֹל קָטָן מִתְעַטֵּף וְהוֹפֵךְ לִפְנִינָה! ✨</text>
  </svg>
);

const CircusDiagram = () => (
  <svg viewBox="0 0 260 110" width="100%" style={{ maxWidth: 280, display: 'block', margin: '0 auto' }}>
    <rect width="260" height="110" rx="16" fill="#2A3663" />
    <polygon points="30,80 130,18 230,80" fill="#EF4D56" stroke="#FFD147" strokeWidth="3" />
    <polygon points="85,80 130,18 175,80" fill="#FFF4CC" />
    <text x="130" y="70" fontSize="24" textAnchor="middle">🎪</text>
    <text x="130" y="99" fill="#FFE8A3" fontSize="11" fontWeight="bold" textAnchor="middle">בַּקִּרְקָס מִתְאַמְּנִים עַל שִׁוּוּי מִשְׁקָל וְעֲבוֹדַת צֶוֶת!</text>
  </svg>
);

const ForestDiagram = () => (
  <svg viewBox="0 0 260 110" width="100%" style={{ maxWidth: 280, display: 'block', margin: '0 auto' }}>
    <rect width="260" height="110" rx="16" fill="#D2F7D2" />
    <text x="64" y="58" fontSize="34" textAnchor="middle">☘️</text>
    <text x="130" y="58" fontSize="34" textAnchor="middle">🪺</text>
    <text x="196" y="58" fontSize="34" textAnchor="middle">🐿️</text>
    <text x="130" y="96" fill="#1A5928" fontSize="11" fontWeight="bold" textAnchor="middle">בַּטֶּבַע יֵשׁ הֲמוֹן תַּבְנִיּוֹת שֶׁל קְבוּצוֹת שָׁווֹת!</text>
  </svg>
);

const CastleDiagram = () => (
  <svg viewBox="0 0 260 110" width="100%" style={{ maxWidth: 280, display: 'block', margin: '0 auto' }}>
    <rect width="260" height="110" rx="16" fill="#FFE3F1" />
    <text x="68" y="60" fontSize="32" textAnchor="middle">🏰</text>
    <text x="130" y="60" fontSize="34" textAnchor="middle">💎</text>
    <text x="192" y="60" fontSize="32" textAnchor="middle">🌈</text>
    <text x="130" y="96" fill="#7A1D4B" fontSize="11" fontWeight="bold" textAnchor="middle">יַהֲלוֹמִים מַחְזִירִים אוֹר וְיוֹצְרִים קֶשֶׁת נוֹצֶצֶת!</text>
  </svg>
);

const GroupingDiagram = () => (
  <svg viewBox="0 0 260 110" width="100%" style={{ maxWidth: 280, display: 'block', margin: '0 auto' }}>
    <rect width="260" height="110" rx="16" fill="#FFF7E6" stroke="#F0D5B1" strokeWidth="2" />
    <rect x="20" y="20" width="64" height="46" rx="12" fill="#FFFFFF" stroke="#EF4D56" strokeWidth="2.5" />
    <rect x="98" y="20" width="64" height="46" rx="12" fill="#FFFFFF" stroke="#EF4D56" strokeWidth="2.5" />
    <rect x="176" y="20" width="64" height="46" rx="12" fill="#FFFFFF" stroke="#EF4D56" strokeWidth="2.5" />
    <text x="52" y="50" fontSize="17" textAnchor="middle">🍎🍎🍎</text>
    <text x="130" y="50" fontSize="17" textAnchor="middle">🍎🍎🍎</text>
    <text x="208" y="50" fontSize="17" textAnchor="middle">🍎🍎🍎</text>
    <text x="130" y="94" fill="#6E4414" fontSize="11" fontWeight="bold" textAnchor="middle">סִדּוּר בִּקְבוּצוֹת שָׁווֹת עוֹזֵר לָרֹאשׁ לִרְאוֹת מַהֵר!</text>
  </svg>
);

export function getConceptForRiddle(riddleId: string): ConceptInfo {
  if (riddleId === 'w6-1' || riddleId === 'w6-2') {
    return {
      title: '🛰️ מָה זֶה פָּנֶל סוֹלָארִי בְּתַחֲנַת חָלָל?',
      body: 'בֶּחָלָל אֵין שֶׁקַע חַשְׁמַל בַּקִּיר! לָכֵן לְתַחֲנַת הֶחָלָל יֵשׁ "כְּנָפַיִם" כְּחֻלּוֹת גְּדוֹלוֹת שֶׁקּוֹלְטוֹת אֶת אוֹר הַשֶּׁמֶשׁ וְהוֹפְכוֹת אוֹתוֹ לְחַשְׁמַל עֲבוּר הָאַסְטְרוֹנָאוּטִים!',
      diagram: <SolarPanelDiagram />,
    };
  }
  if (riddleId.startsWith('w5-') || riddleId.startsWith('w6-')) {
    return {
      title: '🚀 אֵיךְ חֲלָלִית טָסָה לֶחָלָל הַחִיצוֹן?',
      body: 'הַמָּנוֹעַ שׁוֹרֵף דֶּלֶק מְיֻחָד שֶׁדּוֹחֵף בְּעָצְמָה אֶשׁ לְאָחוֹר — וְהַדְּחִיפָה הַזֹּאת מְזַנֶּקֶת אֶת הַחֲלָלִית קָדִימָה אֶל הַכּוֹכָבִים!',
      diagram: <RocketDiagram />,
    };
  }
  if (riddleId === 'w2-1') {
    return {
      title: '☁️ אֵיךְ נוֹצָר גֶּשֶׁם מֵעָנָן?',
      body: 'עָנָן עָשׂוּי מִמִּילְיוֹנֵי טִפּוֹת מַיִם זְעִירוֹת. כְּשֶׁהֵן מִתְחַבְּרוֹת לְטִפּוֹת כְּבֵדוֹת יוֹתֵר, הֵן יוֹרְדוֹת אֵלֵינוּ כְּגֶשֶׁם!',
      diagram: <RainCloudDiagram />,
    };
  }
  if (riddleId === 'w2-2') {
    return {
      title: '🦋 סוֹד הַכְּנָפַיִם שֶׁל הַפַּרְפַּר!',
      body: 'כַּנְפֵי הַפַּרְפַּר הֵן תָּמִיד בְּזוּג שָׁוֶה וְסִימֶטְרִי — צַד יָמִין וְצַד שְׂמֹאל נִרְאִים בְּדִיּוּק אוֹתוֹ דָּבָר, כְּמוֹ בְּמַרְאָה!',
      diagram: <ButterflyDiagram />,
    };
  }
  if (riddleId === 'w2-3' || riddleId.startsWith('w2-')) {
    return {
      title: '🎈 אֵיךְ כַּדּוּר פּוֹרֵחַ עָף בַּשָּׁמַיִם?',
      body: 'מְחַמְּמִים אֶת הָאֲוִיר בְּתוֹךְ הַכַּדּוּר! אֲוִיר חַם קַל יוֹתֵר מֵאֲוִיר קַר, לָכֵן הוּא מֵרִים אֶת הַכַּדּוּר וְאֶת הַסַּל גָּבוֹהַּ לַשָּׁמַיִם!',
      diagram: <HotAirBalloonDiagram />,
    };
  }
  if (riddleId === 'w78-2') {
    return {
      title: '🐚 אֵיךְ נוֹצֶרֶת פְּנִינָה בְּתוֹךְ צִדְפָה?',
      body: 'כְּשֶׁגַּרְגִּיר חוֹל קָטָן נִכְנָס לַצִּדְפָה, הִיא עוֹטֶפֶת אוֹתוֹ בִּשְׁכָבוֹת מַבְרִיקוֹת עַד שֶׁנּוֹצֶרֶת פְּנִינָה עֲגֻלָּה וְיָפָה!',
      diagram: <PearlDiagram />,
    };
  }
  if (riddleId.startsWith('w78-')) {
    return {
      title: '🐙 הֲיָדַעְתְּ עַל הַתְּמָנוּן?',
      body: 'לַתְּמָנוּן יֵשׁ 8 זְרוֹעוֹת גְּמִישׁוֹת, 3 לְבָבוֹת, וְהוּא אֲפִלּוּ יוֹדֵעַ לְשַׁנּוֹת אֶת הַצֶּבַע שֶׁלּוֹ כְּדֵי לְהִסְתַּתֵּר בַּיָּם!',
      diagram: <OctopusDiagram />,
    };
  }
  if (riddleId.startsWith('w4-')) {
    return {
      title: '🎪 מָה מְיֻחָד בְּאַקְרוֹבָּטִים וּמוֹפְעֵי קִרְקָס?',
      body: 'אַקְרוֹבָּטִים וְלֵיצָנִים מִתְאַמְּנִים כָּל יוֹם עַל שִׁוּוּי מִשְׁקָל, קְפִיצוֹת וְתִזְמוּן מְדֻיָּק כְּדֵי לְשַׂמֵּחַ אֶת הַקָּהָל!',
      diagram: <CircusDiagram />,
    };
  }
  if (riddleId.startsWith('w3-')) {
    return {
      title: '☘️ תַּבְנִיּוֹת שֶׁל שְׁלָשׁוֹת בַּטֶּבַע!',
      body: 'לְתִלְתָּן יֵשׁ 3 עָלִים שֶׁקּוֹלְטִים שֶׁמֶשׁ, וְצִפּוֹרִים שׁוֹזְרוֹת קִנִּים חֲמִימִים מֵעֲנָפִים כְּדֵי לִשְׁמֹר עַל הַבֵּיצִים!',
      diagram: <ForestDiagram />,
    };
  }
  if (riddleId.startsWith('w9-')) {
    return {
      title: '💎 מָה גּוֹרֵם לְיַהֲלוֹמִים לִנְצֹץ?',
      body: 'לְיַהֲלוֹם מְלֻטָּשׁ יֵשׁ הֲמוֹן פֵּאוֹת קְטַנּוֹת שֶׁמַּחְזִירוֹת אֶת הָאוֹר כְּמוֹ מַרְאוֹת זְעִירוֹת וְיוֹצְרוֹת נִצְנוּץ צִבְעוֹנִי!',
      diagram: <CastleDiagram />,
    };
  }
  return {
    title: '🧺 לָמָּה כָּל כָּךְ חָכָם לְסַדֵּר בִּקְבוּצוֹת?',
    body: 'כְּשֶׁמְּסַדְּרִים חֲפָצִים בְּסַלְסִלּוֹת שָׁווֹת, הַמֹּחַ שֶׁלָּנוּ יָכוֹל לְחַשֵּׁב כַּמָּה יֵשׁ בְּרֶגַע — בְּלִי לִסְפֹּר אֶחָד-אֶחָד!',
    diagram: <GroupingDiagram />,
  };
}

export const RiddleConceptCard: React.FC<{ riddleId: string }> = ({ riddleId }) => {
  const info = getConceptForRiddle(riddleId);
  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #F0F9FF 0%, #FFF8EE 100%)',
        border: '3px solid #6CC7F5',
        borderRadius: 22,
        padding: 14,
        textAlign: 'center',
      }}
    >
      <div style={{ fontWeight: 900, fontSize: '1.08rem', color: '#14588F', marginBottom: 8 }}>{info.title}</div>
      {info.diagram}
      <p style={{ margin: '10px 0 0', fontSize: '0.96rem', fontWeight: 700, color: '#26384D', lineHeight: 1.5 }}>
        {info.body}
      </p>
    </div>
  );
};
