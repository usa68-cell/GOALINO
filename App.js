import React, { useEffect, useState, useCallback } from "react";
import {
  SafeAreaView,
  StatusBar,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl
} from "react-native";

// =============================================
// GOALINO - CONFIG
// =============================================

const API_BASE_URL = "https://v3.football.api-sports.io";
const API_KEY = "84e4e4619fa9f38495d1f26adbaf1008";

const C = {
  bg: "#080D0A",
  surface: "#101914",
  panel: "#142019",
  panel2: "#1B2B21",
  green: "#22C55E",
  greenDark: "#126B38",
  white: "#F4F8F5",
  muted: "#91A197",
  border: "#26372C",
  red: "#F05252",
  yellow: "#F5C542",
  blue: "#4299E1"
};

const apiKeyReady = () =>
  API_KEY.trim().length > 0 &&
  API_KEY !== "ضع_مفتاحك_هنا";

async function apiRequest(endpoint) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: { "x-apisports-key": API_KEY }
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  const json = await response.json();

  if (json.errors && Object.keys(json.errors).length) {
    throw new Error("تحقق من مفتاح API أو صلاحيات الحساب");
  }

  return json.response || [];
}

// =============================================
// SAMPLE DATA
// =============================================

const TEAMS = [
  { id: 1, name: "Manchester City", country: "إنجلترا", logo: "https://media.api-sports.io/football/teams/50.png", played: 20, won: 15, drawn: 3, lost: 2, gf: 48, ga: 18, points: 48 },
  { id: 2, name: "Arsenal", country: "إنجلترا", logo: "https://media.api-sports.io/football/teams/42.png", played: 20, won: 14, drawn: 4, lost: 2, gf: 44, ga: 16, points: 46 },
  { id: 3, name: "Liverpool", country: "إنجلترا", logo: "https://media.api-sports.io/football/teams/40.png", played: 20, won: 13, drawn: 5, lost: 2, gf: 43, ga: 19, points: 44 },
  { id: 4, name: "Manchester United", country: "إنجلترا", logo: "https://media.api-sports.io/football/teams/33.png", played: 20, won: 10, drawn: 3, lost: 7, gf: 28, ga: 28, points: 33 },
  { id: 5, name: "Chelsea", country: "إنجلترا", logo: "https://media.api-sports.io/football/teams/49.png", played: 20, won: 8, drawn: 5, lost: 7, gf: 34, ga: 31, points: 29 },
  { id: 6, name: "Tottenham", country: "إنجلترا", logo: "https://media.api-sports.io/football/teams/47.png", played: 20, won: 11, drawn: 3, lost: 6, gf: 42, ga: 30, points: 36 },
  { id: 7, name: "Real Madrid", country: "إسبانيا", logo: "https://media.api-sports.io/football/teams/541.png", played: 20, won: 16, drawn: 2, lost: 2, gf: 45, ga: 15, points: 50 },
  { id: 8, name: "Barcelona", country: "إسبانيا", logo: "https://media.api-sports.io/football/teams/529.png", played: 20, won: 13, drawn: 4, lost: 3, gf: 41, ga: 22, points: 43 },
  { id: 9, name: "Bayern Munich", country: "ألمانيا", logo: "https://media.api-sports.io/football/teams/157.png", played: 20, won: 15, drawn: 3, lost: 2, gf: 55, ga: 18, points: 48 },
  { id: 10, name: "Paris Saint-Germain", country: "فرنسا", logo: "https://media.api-sports.io/football/teams/85.png", played: 20, won: 14, drawn: 4, lost: 2, gf: 46, ga: 17, points: 46 }
];

const LEAGUES = [
  { id: 39, name: "الدوري الإنجليزي", country: "إنجلترا", logo: "https://media.api-sports.io/football/leagues/39.png" },
  { id: 140, name: "الدوري الإسباني", country: "إسبانيا", logo: "https://media.api-sports.io/football/leagues/140.png" },
  { id: 78, name: "الدوري الألماني", country: "ألمانيا", logo: "https://media.api-sports.io/football/leagues/78.png" },
  { id: 61, name: "الدوري الفرنسي", country: "فرنسا", logo: "https://media.api-sports.io/football/leagues/61.png" },
  { id: 135, name: "الدوري الإيطالي", country: "إيطاليا", logo: "https://media.api-sports.io/football/leagues/135.png" },
  { id: 2, name: "دوري أبطال أوروبا", country: "أوروبا", logo: "https://media.api-sports.io/football/leagues/2.png" },
  { id: 3, name: "الدوري الأوروبي", country: "أوروبا", logo: "https://media.api-sports.io/football/leagues/3.png" }
];

const PLAYERS = [
  { id: 1, name: "محمد صلاح", club: "Liverpool", teamId: 3, position: "جناح", number: 11, age: 32, height: "175 سم", weight: "71 كغم", apps: 20, goals: 14, assists: 8, yellow: 2, red: 0, minutes: 1650, rating: 8.1, photo: "https://media.api-sports.io/football/players/306.png" },
  { id: 2, name: "إيرلينغ هالاند", club: "Manchester City", teamId: 1, position: "مهاجم", number: 9, age: 24, height: "194 سم", weight: "88 كغم", apps: 19, goals: 18, assists: 4, yellow: 1, red: 0, minutes: 1600, rating: 8.4, photo: "https://media.api-sports.io/football/players/1100.png" },
  { id: 3, name: "بوكايو ساكا", club: "Arsenal", teamId: 2, position: "جناح", number: 7, age: 23, height: "178 سم", weight: "72 كغم", apps: 20, goals: 10, assists: 7, yellow: 3, red: 0, minutes: 1700, rating: 8.0, photo: "https://media.api-sports.io/football/players/1460.png" },
  { id: 4, name: "كيفن دي بروين", club: "Manchester City", teamId: 1, position: "وسط", number: 17, age: 33, height: "181 سم", weight: "70 كغم", apps: 15, goals: 5, assists: 9, yellow: 1, red: 0, minutes: 1100, rating: 8.2, photo: "https://media.api-sports.io/football/players/629.png" }
];

const SAMPLE_MATCHES = [
  { id: "m1", apiLeagueId: 39, league: "الدوري الإنجليزي", leagueCountry: "إنجلترا", home: TEAMS[0], away: TEAMS[1], homeGoals: 2, awayGoals: 1, status: "LIVE", elapsed: 78, date: new Date().toISOString(), venue: "ملعب الاتحاد" },
  { id: "m2", apiLeagueId: 39, league: "الدوري الإنجليزي", leagueCountry: "إنجلترا", home: TEAMS[2], away: TEAMS[3], homeGoals: 0, awayGoals: 0, status: "NS", date: new Date(Date.now() + 86400000).toISOString(), venue: "أنفيلد" },
  { id: "m3", apiLeagueId: 39, league: "الدوري الإنجليزي", leagueCountry: "إنجلترا", home: TEAMS[1], away: TEAMS[4], homeGoals: 3, awayGoals: 0, status: "FT", date: new Date(Date.now() - 86400000).toISOString(), venue: "الإمارات" },
  { id: "m4", apiLeagueId: 140, league: "الدوري الإسباني", leagueCountry: "إسبانيا", home: TEAMS[6], away: TEAMS[7], homeGoals: 2, awayGoals: 2, status: "FT", date: new Date(Date.now() - 172800000).toISOString(), venue: "سانتياغو برنابيو" },
  { id: "m5", apiLeagueId: 78, league: "الدوري الألماني", leagueCountry: "ألمانيا", home: TEAMS[8], away: TEAMS[0], homeGoals: 0, awayGoals: 0, status: "NS", date: new Date(Date.now() + 172800000).toISOString(), venue: "أليانز أرينا" }
];

// =============================================
// HELPERS
// =============================================

const fmtDate = value => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("ar-IQ", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const fmtTime = value => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleTimeString("ar-IQ", {
    hour: "2-digit",
    minute: "2-digit"
  });
};

function convertFixture(item) {
  const f = item.fixture || {};
  const league = item.league || {};
  const home = item.teams?.home || {};
  const away = item.teams?.away || {};
  const goals = item.goals || {};
  const statusCode = f.status?.short || "NS";

  const findTeam = (id, source) =>
    TEAMS.find(t => String(t.id) === String(id)) || {
      id,
      name: source.name || "فريق",
      logo: source.logo || ""
    };

  return {
    id: String(f.id),
    apiLeagueId: league.id,
    league: league.name || "بطولة",
    leagueCountry: league.country || "",
    home: findTeam(home.id, home),
    away: findTeam(away.id, away),
    homeGoals: goals.home,
    awayGoals: goals.away,
    status: ["1H", "2H", "HT", "ET", "P", "LIVE"].includes(statusCode)
      ? "LIVE"
      : statusCode === "FT" || statusCode === "AET" || statusCode === "PEN"
        ? "FT"
        : "NS",
    elapsed: f.status?.elapsed || "",
    date: f.date,
    venue: f.venue?.name || "غير محدد",
    referee: f.referee || ""
  };
}

// =============================================
// REUSABLE COMPONENTS
// =============================================

const T = ({ children, style, numberOfLines }) => (
  <Text
    numberOfLines={numberOfLines}
    style={[styles.text, style]}
  >
    {children}
  </Text>
);

const Panel = ({ children, style }) => (
  <View style={[styles.panel, style]}>
    {children}
  </View>
);

const Crest = ({ uri, size = 34 }) => (
  <View style={[styles.crestBox, { width: size, height: size }]}>
    {uri ? (
      <Image
        source={{ uri }}
        style={{ width: size * 0.86, height: size * 0.86 }}
        resizeMode="contain"
      />
    ) : (
      <T style={{ fontSize: size * 0.45 }}>⚽</T>
    )}
  </View>
);

const Star = ({ active, onPress }) => (
  <TouchableOpacity onPress={onPress} style={styles.starButton}>
    <T style={{ color: active ? C.yellow : C.muted, fontSize: 23 }}>
      {active ? "★" : "☆"}
    </T>
  </TouchableOpacity>
);

const Pill = ({ label, active, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    style={[styles.pill, active && styles.pillActive]}
  >
    <T style={{ color: active ? C.bg : C.muted, fontSize: 12, fontWeight: "800" }}>
      {label}
    </T>
  </TouchableOpacity>
);

const Header = ({ title, subtitle, onBack }) => (
  <View style={styles.pageHeader}>
    <TouchableOpacity onPress={onBack} style={styles.backButton}>
      <T style={{ color: C.green, fontSize: 24 }}>‹</T>
    </TouchableOpacity>
    <View style={{ flex: 1 }}>
      <T style={styles.headerTitle}>{title}</T>
      {!!subtitle && <T style={styles.headerSubtitle}>{subtitle}</T>}
    </View>
  </View>
);

const Section = ({ title, right }) => (
  <View style={styles.sectionHeader}>
    <T style={styles.sectionTitle}>{title}</T>
    {right}
  </View>
);

const Empty = ({ text }) => (
  <Panel style={{ alignItems: "center", padding: 22 }}>
    <T style={{ color: C.muted, textAlign: "center", fontSize: 12 }}>
      {text}
    </T>
  </Panel>
);

const MatchCard = ({ match, onPress }) => {
  const live = match.status === "LIVE";
  const upcoming = match.status === "NS";

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <Panel style={styles.matchCard}>
        <View style={styles.matchTop}>
          <T style={{ color: C.muted, fontSize: 10 }}>
            {match.league}
          </T>
          <T style={{
            color: live ? C.red : match.status === "FT" ? C.muted : C.green,
            fontSize: 10,
            fontWeight: "900"
          }}>
            {live ? `مباشر ${match.elapsed || ""}′` : upcoming ? "لم تبدأ" : "انتهت"}
          </T>
        </View>

        <View style={styles.matchTeams}>
          <View style={styles.matchTeam}>
            <Crest uri={match.home.logo} size={36}/>
            <T style={styles.teamName} numberOfLines={1}>{match.home.name}</T>
          </View>

          <View style={styles.scoreBox}>
            <T style={styles.scoreText}>
              {upcoming
                ? "VS"
                : `${match.homeGoals ?? 0} - ${match.awayGoals ?? 0}`}
            </T>
            <T style={{ color: C.muted, fontSize: 9 }}>
              {upcoming ? fmtTime(match.date) : fmtDate(match.date)}
            </T>
          </View>

          <View style={styles.matchTeam}>
            <Crest uri={match.away.logo} size={36}/>
            <T style={styles.teamName} numberOfLines={1}>{match.away.name}</T>
          </View>
        </View>
      </Panel>
    </TouchableOpacity>
  );
};

// =============================================
// MAIN APP
// =============================================

export default function App() {
  const [tab, setTab] = useState("home");
  const [screen, setScreen] = useState("home");
  const [settingPage, setSettingPage] = useState("");
  const [search, setSearch] = useState("");

  const [matches, setMatches] = useState(SAMPLE_MATCHES);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [usingApi, setUsingApi] = useState(false);

  const [league, setLeague] = useState(LEAGUES[0]);
  const [leagueSection, setLeagueSection] = useState("matches");
  const [match, setMatch] = useState(SAMPLE_MATCHES[0]);
  const [matchSection, setMatchSection] = useState("events");
  const [team, setTeam] = useState(TEAMS[0]);
  const [teamSection, setTeamSection] = useState("matches");
  const [player, setPlayer] = useState(PLAYERS[0]);
  const [playerSection, setPlayerSection] = useState("details");

  const [favoriteTeams, setFavoriteTeams] = useState([]);
  const [favoritePlayers, setFavoritePlayers] = useState([]);
  const [favoriteLeagues, setFavoriteLeagues] = useState([]);

  const [language, setLanguage] = useState("العربية");
  const [darkMode, setDarkMode] = useState(true);
  const [country, setCountry] = useState("العراق");
  const [timezone, setTimezone] = useState("توقيت بغداد");
  const [dataSaver, setDataSaver] = useState(false);

  const [notifications, setNotifications] = useState({
    start: true,
    goals: true,
    end: true,
    lineup: false
  });

  const [accountName, setAccountName] = useState("");
  const [accountEmail, setAccountEmail] = useState("");

  const back = () => {
    if (screen === "settingDetail") {
      setScreen("settings");
      setSettingPage("");
    } else {
      setScreen(tab);
    }
  };

  const toggle = (list, setter, id) => {
    setter(old =>
      old.includes(id)
        ? old.filter(x => x !== id)
        : [...old, id]
    );
  };

  const openLeague = item => {
    setLeague(item);
    setLeagueSection("matches");
    setScreen("league");
  };

  const openMatch = item => {
    setMatch(item);
    setMatchSection("events");
    setScreen("match");
  };

  const openTeam = item => {
    setTeam(item);
    setTeamSection("matches");
    setScreen("team");
  };

  const openPlayer = item => {
    setPlayer(item);
    setPlayerSection("details");
    setScreen("player");
  };

  const openSetting = key => {
    setSettingPage(key);
    setScreen("settingDetail");
  };

  const loadFixtures = useCallback(async () => {
    if (!apiKeyReady()) {
      setApiError("أضف مفتاح API-Football لجلب المباريات الحقيقية.");
      setUsingApi(false);
      return;
    }

    setApiLoading(true);
    setApiError("");

    try {
      const results = await Promise.allSettled([
        apiRequest("/fixtures?live=all"),
        apiRequest("/fixtures?next=20"),
        apiRequest("/fixtures?last=20")
      ]);

      const all = [];
      results.forEach(result => {
        if (result.status === "fulfilled") {
          all.push(...result.value);
        }
      });

      const unique = Array.from(
        new Map(all.map(item => [item.fixture?.id, item])).values()
      );

      if (!unique.length) {
        throw new Error("لم تصل مباريات من خدمة البيانات.");
      }

      setMatches(unique.map(convertFixture));
      setUsingApi(true);
    } catch (error) {
      setApiError(error.message || "تعذر تحميل المباريات.");
      setUsingApi(false);
    } finally {
      setApiLoading(false);
    }
  }, []);

  useEffect(() => {
    if (apiKeyReady()) loadFixtures();
  }, [loadFixtures]);

  const liveMatches = matches.filter(m => m.status === "LIVE");
  const upcomingMatches = matches.filter(m => m.status === "NS");
  const finishedMatches = matches.filter(m => m.status === "FT");

  const filteredMatches = matches.filter(m =>
    `${m.home.name} ${m.away.name} ${m.league}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredLeagues = LEAGUES.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    l.country.toLowerCase().includes(search.toLowerCase())
  );

  const standings = () => {
    const sorted = [...TEAMS].sort((a, b) => b.points - a.points);

    return (
      <Panel>
        <T style={{ fontWeight: "900", marginBottom: 12 }}>
          جدول الترتيب
        </T>
        <View style={styles.tableHeader}>
          <T style={styles.tableRank}>#</T>
          <T style={styles.tableTeam}>الفريق</T>
          <T style={styles.tableNumber}>لعب</T>
          <T style={styles.tableNumber}>فارق</T>
          <T style={styles.tableNumber}>نقاط</T>
        </View>
        {sorted.map((x, i) => (
          <TouchableOpacity
            key={x.id}
            style={styles.tableRow}
            onPress={() => openTeam(x)}
          >
            <T style={styles.tableRank}>{i + 1}</T>
            <View style={styles.tableTeamRow}>
              <Crest uri={x.logo} size={24}/>
              <T numberOfLines={1} style={{ fontSize: 11, flex: 1 }}>
                {x.name}
              </T>
            </View>
            <T style={styles.tableNumber}>{x.played}</T>
            <T style={styles.tableNumber}>{x.gf - x.ga}</T>
            <T style={[styles.tableNumber, { color: C.green, fontWeight: "900" }]}>
              {x.points}
            </T>
          </TouchableOpacity>
        ))}
      </Panel>
    );
  };

  const calendar = () => (
    <Panel>
      <Section title="تقويم المباريات"/>
      <View style={styles.calendarDays}>
        {["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"].map((d, i) => (
          <View key={d} style={styles.calendarDay}>
            <T style={{ color: C.muted, fontSize: 9 }}>{d}</T>
            <T style={{ color: C.green, fontWeight: "900" }}>{i + 7}</T>
          </View>
        ))}
      </View>
      <T style={{ color: C.muted, fontSize: 10, marginTop: 8 }}>
        يعرض التقويم مباريات الأيام المتاحة ضمن البيانات المحمّلة.
      </T>
    </Panel>
  );

  // =============================================
  // HOME PAGE
  // =============================================

  const renderHome = () => (
    <>
      <View style={styles.searchBox}>
        <T style={{ color: C.green, fontSize: 17 }}>⌕</T>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="ابحث..."
          placeholderTextColor={C.muted}
          style={styles.searchInput}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <T style={{ color: C.muted }}>✕</T>
          </TouchableOpacity>
        )}
      </View>

      {apiLoading && (
        <Panel style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <ActivityIndicator color={C.green}/>
          <T style={{ color: C.muted }}>جاري تحديث المباريات...</T>
        </Panel>
      )}

      {!!apiError && (
        <Panel>
          <T style={{ color: C.yellow, fontSize: 11 }}>{apiError}</T>
          <TouchableOpacity onPress={loadFixtures}>
            <T style={{ color: C.green, marginTop: 8 }}>إعادة المحاولة</T>
          </TouchableOpacity>
        </Panel>
      )}

      <Section
        title="المباريات المباشرة"
        right={<T style={{ color: C.red, fontSize: 10 }}>● مباشر</T>}
      />
      {liveMatches.filter(m =>
        `${m.home.name} ${m.away.name} ${m.league}`.toLowerCase().includes(search.toLowerCase())
      ).length
        ? liveMatches.filter(m =>
            `${m.home.name} ${m.away.name} ${m.league}`.toLowerCase().includes(search.toLowerCase())
          ).map(m => <MatchCard key={m.id} match={m} onPress={() => openMatch(m)}/>)
        : <Empty text="لا توجد مباريات مباشرة حالياً"/>}

      <Section title="المباريات القادمة"/>
      {upcomingMatches.filter(m =>
        `${m.home.name} ${m.away.name} ${m.league}`.toLowerCase().includes(search.toLowerCase())
      ).length
        ? upcomingMatches.filter(m =>
            `${m.home.name} ${m.away.name} ${m.league}`.toLowerCase().includes(search.toLowerCase())
          ).map(m => <MatchCard key={m.id} match={m} onPress={() => openMatch(m)}/>)
        : <Empty text="لا توجد مباريات قادمة ضمن النتائج المحمّلة"/>}

      <Section title="المباريات المنتهية"/>
      {finishedMatches.filter(m =>
        `${m.home.name} ${m.away.name} ${m.league}`.toLowerCase().includes(search.toLowerCase())
      ).length
        ? finishedMatches.filter(m =>
            `${m.home.name} ${m.away.name} ${m.league}`.toLowerCase().includes(search.toLowerCase())
          ).map(m => <MatchCard key={m.id} match={m} onPress={() => openMatch(m)}/>)
        : <Empty text="لا توجد مباريات منتهية ضمن النتائج المحمّلة"/>}

      {calendar()}
    </>
  );

  // =============================================
  // FAVORITES
  // =============================================

  const renderFavorites = () => (
    <>
      <Section title="الفرق المفضلة"/>
      {TEAMS.filter(t => favoriteTeams.includes(t.id)).map(t => (
        <TouchableOpacity key={t.id} style={styles.simpleRow} onPress={() => openTeam(t)}>
          <Crest uri={t.logo}/>
          <T style={{ flex: 1, marginHorizontal: 10 }}>{t.name}</T>
          <T style={{ color: C.green }}>‹</T>
        </TouchableOpacity>
      ))}
      {!favoriteTeams.length && <Empty text="لم تضف أي فريق إلى المفضلة بعد"/>}

      <Section title="البطولات المفضلة"/>
      {LEAGUES.filter(l => favoriteLeagues.includes(l.id)).map(l => (
        <TouchableOpacity key={l.id} style={styles.simpleRow} onPress={() => openLeague(l)}>
          <Crest uri={l.logo}/>
          <T style={{ flex: 1, marginHorizontal: 10 }}>{l.name}</T>
          <T style={{ color: C.green }}>‹</T>
        </TouchableOpacity>
      ))}
      {!favoriteLeagues.length && <Empty text="لم تضف أي بطولة إلى المفضلة بعد"/>}

      <Section title="اللاعبون المفضلون"/>
      {PLAYERS.filter(p => favoritePlayers.includes(p.id)).map(p => (
        <TouchableOpacity key={p.id} style={styles.simpleRow} onPress={() => openPlayer(p)}>
          <Crest uri={p.photo}/>
          <T style={{ flex: 1, marginHorizontal: 10 }}>{p.name}</T>
          <T style={{ color: C.green }}>‹</T>
        </TouchableOpacity>
      ))}
      {!favoritePlayers.length && <Empty text="لم تضف أي لاعب إلى المفضلة بعد"/>}
    </>
  );

  // =============================================
  // LEAGUE PAGE
  // =============================================

  const renderLeague = () => {
    const tabs = [
      ["matches", "المباريات"],
      ["standings", "الترتيب"],
      ["teams", "الأندية"],
      ["scorers", "الهدافون"],
      ["assists", "صنّاع اللعب"]
    ];

    const leagueMatches = matches.filter(m => m.apiLeagueId === league.id);
    const leagueLive = leagueMatches.filter(m => m.status === "LIVE");
    const leagueUpcoming = leagueMatches.filter(m => m.status === "NS");
    const leagueFinished = leagueMatches.filter(m => m.status === "FT");

    return (
      <>
        <Header title={league.name} subtitle={`${league.country} · بيانات المباريات`} onBack={back}/>
        <Panel style={{ flexDirection: "row", alignItems: "center" }}>
          <Crest uri={league.logo} size={55}/>
          <View style={{ flex: 1, marginHorizontal: 12 }}>
            <T style={{ fontSize: 16, fontWeight: "900" }}>{league.name}</T>
            <T style={{ color: C.muted, fontSize: 11 }}>{league.country}</T>
          </View>
          <Star
            active={favoriteLeagues.includes(league.id)}
            onPress={() => toggle(favoriteLeagues, setFavoriteLeagues, league.id)}
          />
        </Panel>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalTabs}>
          {tabs.map(([k, v]) => (
            <Pill key={k} label={v} active={leagueSection === k} onPress={() => setLeagueSection(k)}/>
          ))}
        </ScrollView>

        {leagueSection === "matches" && (
          <>
            {calendar()}
            <Section title="المباريات المباشرة"/>
            {leagueLive.length
              ? leagueLive.map(m => <MatchCard key={m.id} match={m} onPress={() => openMatch(m)}/>)
              : <Empty text="لا توجد مباريات مباشرة لهذه البطولة ضمن النتائج المحمّلة"/>}
            <Section title="المباريات القادمة"/>
            {leagueUpcoming.length
              ? leagueUpcoming.map(m => <MatchCard key={m.id} match={m} onPress={() => openMatch(m)}/>)
              : <Empty text="لا توجد مباريات قادمة محمّلة لهذه البطولة"/>}
            <Section title="المباريات المنتهية"/>
            {leagueFinished.length
              ? leagueFinished.map(m => <MatchCard key={m.id} match={m} onPress={() => openMatch(m)}/>)
              : <Empty text="لا توجد مباريات منتهية محمّلة لهذه البطولة"/>}
          </>
        )}

        {leagueSection === "standings" && standings()}

        {leagueSection === "teams" && TEAMS.map(x => (
          <TouchableOpacity key={x.id} style={styles.simpleRow} onPress={() => openTeam(x)}>
            <Crest uri={x.logo}/>
            <T style={{ flex: 1, marginHorizontal: 10 }}>{x.name}</T>
            <T style={{ color: C.muted }}>‹</T>
          </TouchableOpacity>
        ))}

        {(leagueSection === "scorers" || leagueSection === "assists") && (
          <Panel>
            <T style={{ fontWeight: "900", marginBottom: 10 }}>
              {leagueSection === "scorers" ? "أفضل الهدافين" : "صنّاع اللعب"}
            </T>
            {[...PLAYERS].sort((a, b) =>
              leagueSection === "scorers" ? b.goals - a.goals : b.assists - a.assists
            ).map((p, i) => (
              <TouchableOpacity key={p.id} onPress={() => openPlayer(p)} style={styles.playerRow}>
                <T style={{ color: C.green, width: 22 }}>{i + 1}</T>
                <Crest uri={p.photo} size={38}/>
                <View style={{ flex: 1, marginHorizontal: 8 }}>
                  <T style={{ fontWeight: "800" }}>{p.name}</T>
                  <T style={{ color: C.muted, fontSize: 10 }}>{p.club}</T>
                </View>
                <T style={{ color: C.green, fontSize: 18, fontWeight: "900" }}>
                  {leagueSection === "scorers" ? p.goals : p.assists}
                </T>
              </TouchableOpacity>
            ))}
            <T style={{ color: C.muted, fontSize: 10, marginTop: 10 }}>
              إحصائيات اللاعبين المعروضة تجريبية.
            </T>
          </Panel>
        )}
      </>
    );
  };

  // =============================================
  // MATCH DETAILS
  // =============================================

  const renderMatch = () => {
    const tabs = [
      ["events", "الأحداث"],
      ["stats", "الإحصائيات"],
      ["lineup", "التشكيلة"],
      ["table", "الترتيب"],
      ["info", "معلومات"]
    ];

    const events = [
      { minute: "78′", icon: "⚽", name: "محمد صلاح", detail: "هدف", side: "home" },
      { minute: "65′", icon: "🟨", name: "ديكلان رايس", detail: "بطاقة صفراء", side: "away" },
      { minute: "52′", icon: "⚽", name: "بوكايو ساكا", detail: "هدف", side: "home" },
      { minute: "45′", icon: "—", name: "نهاية الشوط الأول", detail: "فاصل", side: "center", half: true }
    ];

    return (
      <>
        <Header title="تفاصيل المباراة" subtitle={match.league} onBack={back}/>

        <Panel style={{ alignItems: "center", paddingVertical: 18 }}>
          <T style={{ color: C.muted, fontSize: 11 }}>{match.league}</T>
          <View style={{ flexDirection: "row", alignItems: "center", width: "100%", marginTop: 15 }}>
            <TouchableOpacity
              style={styles.matchTeam}
              onPress={() => openTeam(TEAMS.find(t => t.id === match.home.id) || match.home)}
            >
              <Crest uri={match.home.logo} size={52}/>
              <T style={styles.teamName}>{match.home.name}</T>
            </TouchableOpacity>

            <View style={{ alignItems: "center", minWidth: 90 }}>
              <T style={{ fontSize: 29, fontWeight: "900" }}>
                {match.status === "NS" ? "VS" : `${match.homeGoals ?? 0} - ${match.awayGoals ?? 0}`}
              </T>
              <T style={{ fontSize: 10, color: match.status === "LIVE" ? C.red : C.muted }}>
                {match.status === "LIVE"
                  ? `مباشر ${match.elapsed || ""}′`
                  : match.status === "FT"
                    ? "انتهت"
                    : `${fmtDate(match.date)} · ${fmtTime(match.date)}`}
              </T>
              <T style={{ fontSize: 10, color: C.muted, marginTop: 5 }}>{match.venue}</T>
            </View>

            <TouchableOpacity
              style={styles.matchTeam}
              onPress={() => openTeam(TEAMS.find(t => t.id === match.away.id) || match.away)}
            >
              <Crest uri={match.away.logo} size={52}/>
              <T style={styles.teamName}>{match.away.name}</T>
            </TouchableOpacity>
          </View>
        </Panel>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalTabs}>
          {tabs.map(([k, v]) => (
            <Pill key={k} label={v} active={matchSection === k} onPress={() => setMatchSection(k)}/>
          ))}
        </ScrollView>

        {matchSection === "events" && (
          <Panel style={{ paddingHorizontal: 12 }}>
            <T style={{ fontWeight: "900", marginBottom: 20, textAlign: "center" }}>أحداث المباراة</T>
            <View style={styles.eventsContainer}>
              {events.map((e, i) => (
                <View key={i} style={styles.eventRow}>
                  {e.half ? (
                    <View style={styles.halfBreak}>
                      <View style={styles.halfLine}/>
                      <T style={{ color: C.green, fontSize: 10, fontWeight: "900", paddingHorizontal: 8 }}>
                        نهاية الشوط الأول
                      </T>
                      <View style={styles.halfLine}/>
                    </View>
                  ) : (
                    <>
                      <View style={styles.eventSide}>
                        {e.side === "home" && (
                          <View style={styles.eventTextRight}>
                            <T style={{ fontSize: 12, fontWeight: "900" }}>{e.icon} {e.name}</T>
                            <T style={{ fontSize: 10, color: C.muted }}>{e.detail}</T>
                          </View>
                        )}
                      </View>
                      <View style={styles.eventCenter}>
                        <T style={{ fontSize: 11, color: C.green, fontWeight: "900" }}>{e.minute}</T>
                        <View style={styles.eventDot}/>
                        {i !== events.length - 2 && <View style={styles.eventLine}/>}
                      </View>
                      <View style={styles.eventSide}>
                        {e.side === "away" && (
                          <View style={styles.eventTextLeft}>
                            <T style={{ fontSize: 12, fontWeight: "900" }}>{e.icon} {e.name}</T>
                            <T style={{ fontSize: 10, color: C.muted }}>{e.detail}</T>
                          </View>
                        )}
                      </View>
                    </>
                  )}
                </View>
              ))}
            </View>
            <T style={{ color: C.muted, fontSize: 10, marginTop: 8 }}>
              الأحداث المعروضة حالياً توضيحية.
            </T>
          </Panel>
        )}

        {matchSection === "stats" && (
          <Panel>
            <T style={{ fontWeight: "900", marginBottom: 15 }}>إحصائيات المباراة</T>
            {[
              ["الاستحواذ", "58%", "42%", 58],
              ["إجمالي التسديدات", "14", "9", 61],
              ["على المرمى", "6", "4", 60],
              ["الركنيات", "7", "3", 70],
              ["الأخطاء", "10", "13", 43],
              ["دقة التمرير", "89%", "84%", 52]
            ].map(x => (
              <View key={x[0]} style={{ marginBottom: 17 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <T style={{ color: C.green }}>{x[1]}</T>
                  <T style={{ color: C.muted, fontSize: 11 }}>{x[0]}</T>
                  <T>{x[2]}</T>
                </View>
                <View style={styles.statBar}>
                  <View style={{ width: `${x[3]}%`, height: 6, backgroundColor: C.green }}/>
                </View>
              </View>
            ))}
            <T style={{ color: C.muted, fontSize: 10 }}>الإحصائيات المعروضة توضيحية.</T>
          </Panel>
        )}

        {matchSection === "lineup" && (
          <Panel>
            <T style={{ fontWeight: "900", marginBottom: 12 }}>التشكيلة · 4-3-3</T>
            <View style={styles.pitch}>
              {[
                ["الهجوم", ["ساكا", "هالاند", "صلاح"]],
                ["الوسط", ["دي بروين", "أوديغارد", "رايس"]],
                ["الدفاع", ["غابرييل", "ساليبا", "دياز", "وايت"]],
                ["الحارس", ["رايا"]]
              ].map(line => (
                <View key={line[0]} style={{ alignItems: "center", marginVertical: 9 }}>
                  <T style={{ color: "#C9F4D7", fontSize: 10, marginBottom: 7 }}>{line[0]}</T>
                  <View style={{ flexDirection: "row", justifyContent: "space-evenly", width: "100%" }}>
                    {line[1].map(name => (
                      <View key={name} style={{ alignItems: "center" }}>
                        <View style={styles.playerCircle}>
                          <T style={{ color: C.greenDark }}>{name[0]}</T>
                        </View>
                        <T style={{ fontSize: 9, marginTop: 4 }}>{name}</T>
                        <T style={{ fontSize: 9, color: C.green }}>8.1</T>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
            <T style={{ color: C.muted, fontSize: 10, marginTop: 10 }}>التشكيلة المعروضة توضيحية.</T>
          </Panel>
        )}

        {matchSection === "table" && standings()}

        {matchSection === "info" && (
          <Panel>
            {[
              ["الملعب", match.venue],
              ["الحكم", match.referee || "غير متوفر"],
              ["البلد", match.leagueCountry || "غير متوفر"],
              ["التاريخ", fmtDate(match.date)],
              ["الوقت", fmtTime(match.date)],
              ["معرّف المباراة", match.id]
            ].map(x => (
              <View key={x[0]} style={styles.infoRow}>
                <T style={{ color: C.muted }}>{x[0]}</T>
                <T style={{ fontWeight: "800" }}>{String(x[1])}</T>
              </View>
            ))}
          </Panel>
        )}

        {match.status === "FT" && (
          <Panel>
            <T style={{ color: C.green, fontWeight: "900" }}>أفضل لاعب في المباراة</T>
            <View style={styles.playerRow}>
              <Crest uri={PLAYERS[1].photo} size={42}/>
              <View style={{ flex: 1, marginHorizontal: 8 }}>
                <T>{PLAYERS[1].name}</T>
                <T style={{ fontSize: 10, color: C.muted }}>مثال توضيحي</T>
              </View>
              <T style={{ color: C.green, fontSize: 20 }}>8.7</T>
            </View>
          </Panel>
        )}
      </>
    );
  };

  // =============================================
  // TEAM PAGE
  // =============================================

  const renderTeam = () => {
    const roster = PLAYERS.filter(p => p.teamId === team.id);
    const teamMatches = matches.filter(m =>
      String(m.home.id) === String(team.id) ||
      String(m.away.id) === String(team.id) ||
      m.home.name === team.name ||
      m.away.name === team.name
    );
    const teamRank = TEAMS.findIndex(x => x.id === team.id) + 1;

    return (
      <>
        <Header title={team.name} subtitle="صفحة النادي" onBack={back}/>
        <Panel style={{ alignItems: "center", padding: 18 }}>
          <Crest uri={team.logo} size={70}/>
          <T style={{ fontSize: 20, fontWeight: "900", marginTop: 8 }}>{team.name}</T>
          <T style={{ color: C.muted, fontSize: 11 }}>{team.country || "بيانات النادي"}</T>
          <View style={styles.teamSummary}>
            {[
              ["المركز", teamRank > 0 ? teamRank : "-"],
              ["النقاط", team.points ?? "-"],
              ["لعب", team.played ?? "-"]
            ].map(x => (
              <View key={x[0]} style={{ alignItems: "center", flex: 1 }}>
                <T style={{ color: C.green, fontSize: 18, fontWeight: "900" }}>{x[1]}</T>
                <T style={{ color: C.muted, fontSize: 10 }}>{x[0]}</T>
              </View>
            ))}
          </View>
          <Star
            active={favoriteTeams.includes(team.id)}
            onPress={() => toggle(favoriteTeams, setFavoriteTeams, team.id)}
          />
        </Panel>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalTabs}>
          {[
            ["matches", "المباريات"],
            ["players", "اللاعبون"],
            ["table", "الترتيب"],
            ["stats", "الإحصائيات"]
          ].map(([k, v]) => (
            <Pill key={k} label={v} active={teamSection === k} onPress={() => setTeamSection(k)}/>
          ))}
        </ScrollView>

        {teamSection === "matches" && (
          <>
            <Section title="المباريات القادمة والمباشرة"/>
            {teamMatches.filter(m => m.status !== "FT").length
              ? teamMatches.filter(m => m.status !== "FT").map(m => (
                  <MatchCard key={m.id} match={m} onPress={() => openMatch(m)}/>
                ))
              : <Empty text="لا توجد مباريات قادمة أو مباشرة محمّلة لهذا النادي"/>}
            <Section title="المباريات المنتهية"/>
            {teamMatches.filter(m => m.status === "FT").length
              ? teamMatches.filter(m => m.status === "FT").map(m => (
                  <MatchCard key={m.id} match={m} onPress={() => openMatch(m)}/>
                ))
              : <Empty text="لا توجد مباريات منتهية محمّلة لهذا النادي"/>}
          </>
        )}

        {teamSection === "players" && (
          <Panel>
            <T style={{ color: C.green, fontWeight: "900", marginVertical: 8 }}>قائمة اللاعبين</T>
            {roster.map(p => (
              <TouchableOpacity key={p.id} style={styles.playerRow} onPress={() => openPlayer(p)}>
                <Crest uri={p.photo} size={40}/>
                <View style={{ flex: 1, marginHorizontal: 8 }}>
                  <T>{p.name}</T>
                  <T style={{ color: C.muted, fontSize: 10 }}>{p.position} · رقم {p.number}</T>
                </View>
              </TouchableOpacity>
            ))}
            {!roster.length && <Empty text="لا توجد بيانات لاعبين تجريبية لهذا النادي"/>}
          </Panel>
        )}

        {teamSection === "table" && (
          <Panel>
            <T style={{ fontWeight: "900" }}>ترتيب الفريق في البطولة</T>
            <T style={{ color: C.green, fontSize: 18, marginTop: 10 }}>
              المركز {teamRank > 0 ? teamRank : "-"} {" · "} {team.points ?? 0} نقطة
            </T>
            <TouchableOpacity onPress={() => {
              setLeague(LEAGUES[0]);
              setLeagueSection("standings");
              setScreen("league");
            }}>
              <T style={{ color: C.green, marginTop: 12 }}>عرض جدول الدوري ←</T>
            </TouchableOpacity>
          </Panel>
        )}

        {teamSection === "stats" && (
          <Panel>
            {[
              ["المباريات", team.played ?? "-"],
              ["الفوز", team.won ?? "-"],
              ["التعادل", team.drawn ?? "-"],
              ["الخسارة", team.lost ?? "-"],
              ["الأهداف المسجلة", team.gf ?? "-"],
              ["الأهداف المستقبلة", team.ga ?? "-"],
              ["فارق الأهداف", team.gf != null && team.ga != null ? team.gf - team.ga : "-"],
              ["النقاط", team.points ?? "-"]
            ].map(x => (
              <View key={x[0]} style={styles.infoRow}>
                <T style={{ color: C.muted }}>{x[0]}</T>
                <T style={{ color: C.green, fontWeight: "900" }}>{x[1]}</T>
              </View>
            ))}
          </Panel>
        )}
      </>
    );
  };

  // =============================================
  // PLAYER PAGE
  // =============================================

  const renderPlayer = () => (
    <>
      <Header title="ملف اللاعب" subtitle={player.club} onBack={back}/>
      <Panel>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Crest uri={player.photo} size={85}/>
          <View style={{ flex: 1, marginHorizontal: 12 }}>
            <T style={{ fontSize: 18, fontWeight: "900" }}>{player.name}</T>
            <T style={{ fontSize: 11, color: C.muted, marginTop: 5 }}>
              {player.position} · رقم {player.number}
            </T>
            <TouchableOpacity onPress={() => openTeam(TEAMS.find(t => t.id === player.teamId) || TEAMS[0])}>
              <T style={{ color: C.green, fontSize: 11, marginTop: 6 }}>{player.club} ←</T>
            </TouchableOpacity>
          </View>
          <Star
            active={favoritePlayers.includes(player.id)}
            onPress={() => toggle(favoritePlayers, setFavoritePlayers, player.id)}
          />
        </View>

        <View style={{ flexDirection: "row", gap: 7, marginTop: 15 }}>
          <Pill label="تفاصيل اللاعب" active={playerSection === "details"} onPress={() => setPlayerSection("details")}/>
          <Pill label="الانتقالات والبطولات" active={playerSection === "career"} onPress={() => setPlayerSection("career")}/>
        </View>
      </Panel>

      {playerSection === "details" ? (
        <>
          <Section title="معلومات اللاعب"/>
          <Panel style={{ flexDirection: "row", justifyContent: "space-around" }}>
            {[
              ["العمر", player.age],
              ["الطول", player.height],
              ["الوزن", player.weight]
            ].map(x => (
              <View key={x[0]} style={{ alignItems: "center" }}>
                <T style={{ color: C.green, fontWeight: "900" }}>{x[1]}</T>
                <T style={{ fontSize: 10, color: C.muted }}>{x[0]}</T>
              </View>
            ))}
          </Panel>

          <Section title="إحصائيات الموسم"/>
          <Panel>
            {[
              ["المباريات", player.apps],
              ["الأهداف", player.goals],
              ["التمريرات الحاسمة", player.assists],
              ["البطاقات الصفراء", player.yellow],
              ["البطاقات الحمراء", player.red],
              ["دقائق اللعب", player.minutes],
              ["التقييم المتوسط هذا الموسم", player.rating]
            ].map(x => (
              <View key={x[0]} style={styles.infoRow}>
                <T style={{ color: C.muted }}>{x[0]}</T>
                <T style={{ color: C.green, fontWeight: "900" }}>{x[1]}</T>
              </View>
            ))}
          </Panel>
        </>
      ) : (
        <Panel>
          <T style={{ color: C.green, fontWeight: "bold" }}>الانتقالات والبطولات</T>
          <Empty text="لا تتوفر بيانات انتقالات وبطولات إضافية حالياً."/>
        </Panel>
      )}
    </>
  );

  // =============================================
  // TOURNAMENTS PAGE
  // =============================================

  const renderTournaments = () => (
    <>
      <View style={styles.searchBox}>
        <T style={{ color: C.green, fontSize: 17 }}>⌕</T>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="ابحث..."
          placeholderTextColor={C.muted}
          style={styles.searchInput}
        />
      </View>
      <Section title="البطولات"/>
      {filteredLeagues.map(l => (
        <TouchableOpacity key={l.id} style={styles.simpleRow} onPress={() => openLeague(l)}>
          <Crest uri={l.logo} size={42}/>
          <View style={{ flex: 1, marginHorizontal: 10 }}>
            <T style={{ fontWeight: "800" }}>{l.name}</T>
            <T style={{ color: C.muted, fontSize: 10 }}>{l.country}</T>
          </View>
          <Star
            active={favoriteLeagues.includes(l.id)}
            onPress={() => toggle(favoriteLeagues, setFavoriteLeagues, l.id)}
          />
          <T style={{ color: C.muted }}>‹</T>
        </TouchableOpacity>
      ))}
    </>
  );

  // =============================================
  // SETTINGS PAGE
  // =============================================

  const settingItems = [
    ["account", "الحساب الشخصي", "إدارة بيانات حسابك"],
    ["preferences", "التفضيلات", "اللغة والمظهر والدولة والتوقيت"],
    ["notifications", "الإشعارات", "إعداد تنبيهات المباريات"],
    ["favorites", "الفرق والبطولات المفضلة", "إدارة اختياراتك المفضلة"],
    ["privacy", "الخصوصية والأمان", "سياسة الخصوصية والأمان"],
    ["support", "الدعم والتواصل", "تواصل معنا وأرسل ملاحظاتك"],
    ["about", "حول التطبيق", "معلومات وإصدار GOALINO"],
    ["data", "توفير البيانات", "إعدادات استهلاك الإنترنت"]
  ];

  const renderSettings = () => (
    <>
      <Panel style={{ alignItems: "center", padding: 22 }}>
        <View style={styles.logoCircle}>
          <T style={{ color: C.green, fontSize: 29, fontWeight: "900" }}>G</T>
        </View>
        <T style={{ fontSize: 22, fontWeight: "900", marginTop: 8 }}>GOALINO</T>
        <T style={{ color: C.muted, fontSize: 11 }}>كل كرة القدم في مكان واحد</T>
      </Panel>

      {settingItems.map(item => (
        <TouchableOpacity key={item[0]} style={styles.settingRow} onPress={() => openSetting(item[0])}>
          <View style={styles.settingIcon}>
            <T style={{ color: C.green, fontSize: 19 }}>⚙</T>
          </View>
          <View style={{ flex: 1, marginHorizontal: 10 }}>
            <T style={{ fontWeight: "800" }}>{item[1]}</T>
            <T style={{ color: C.muted, fontSize: 10, marginTop: 3 }}>{item[2]}</T>
          </View>
          <T style={{ color: C.muted, fontSize: 20 }}>‹</T>
        </TouchableOpacity>
      ))}
    </>
  );

  const settingSwitch = (label, value, onChange) => (
    <TouchableOpacity style={styles.infoRow} onPress={() => onChange(!value)}>
      <T>{label}</T>
      <View style={[styles.switchTrack, value && styles.switchTrackOn]}>
        <View style={[styles.switchKnob, value && styles.switchKnobOn]}/>
      </View>
    </TouchableOpacity>
  );

  const renderSettingDetail = () => {
    const titles = {
      account: "الحساب الشخصي",
      preferences: "التفضيلات",
      notifications: "الإشعارات",
      favorites: "الفرق والبطولات المفضلة",
      privacy: "الخصوصية والأمان",
      support: "الدعم والتواصل",
      about: "حول التطبيق",
      data: "توفير البيانات"
    };

    return (
      <>
        <Header title={titles[settingPage] || "الإعدادات"} subtitle="إعدادات GOALINO" onBack={back}/>

        {settingPage === "account" && (
          <Panel>
            <T style={styles.formLabel}>الاسم</T>
            <TextInput value={accountName} onChangeText={setAccountName} placeholder="اكتب اسمك" placeholderTextColor={C.muted} style={styles.input}/>
            <T style={styles.formLabel}>البريد الإلكتروني</T>
            <TextInput value={accountEmail} onChangeText={setAccountEmail} placeholder="example@email.com" placeholderTextColor={C.muted} keyboardType="email-address" style={styles.input}/>
            <TouchableOpacity style={styles.actionButton} onPress={() => Alert.alert("تم", "تم حفظ البيانات محلياً.")}>
              <T style={{ color: C.bg, fontWeight: "900" }}>حفظ البيانات</T>
            </TouchableOpacity>
          </Panel>
        )}

        {settingPage === "preferences" && (
          <Panel>
            <T style={styles.formLabel}>اللغة</T>
            {["العربية", "English"].map(x => (
              <TouchableOpacity key={x} style={styles.infoRow} onPress={() => setLanguage(x)}>
                <T>{x}</T>
                <T style={{ color: language === x ? C.green : C.muted }}>{language === x ? "✓" : "○"}</T>
              </TouchableOpacity>
            ))}
            {settingSwitch("الوضع الداكن", darkMode, setDarkMode)}
            <T style={styles.formLabel}>الدولة</T>
            <TextInput value={country} onChangeText={setCountry} style={styles.input} placeholderTextColor={C.muted}/>
            <T style={styles.formLabel}>المنطقة الزمنية</T>
            <TextInput value={timezone} onChangeText={setTimezone} style={styles.input} placeholderTextColor={C.muted}/>
          </Panel>
        )}

        {settingPage === "notifications" && (
          <Panel>
            {settingSwitch("تنبيه بداية المباراة", notifications.start, v => setNotifications(p => ({ ...p, start: v })))}
            {settingSwitch("تنبيه الأهداف", notifications.goals, v => setNotifications(p => ({ ...p, goals: v })))}
            {settingSwitch("تنبيه نهاية المباراة", notifications.end, v => setNotifications(p => ({ ...p, end: v })))}
            {settingSwitch("تنبيه إعلان التشكيلة", notifications.lineup, v => setNotifications(p => ({ ...p, lineup: v })))}
            <T style={{ color: C.muted, fontSize: 10, marginTop: 12 }}>
              هذه إعدادات واجهة أولية؛ إرسال إشعارات فعلية يحتاج إعداد خدمة إشعارات.
            </T>
          </Panel>
        )}

        {settingPage === "favorites" && (
          <Panel>
            <T style={{ color: C.green, fontWeight: "900" }}>الفرق</T>
            {TEAMS.map(x => (
              <View key={x.id} style={styles.infoRow}>
                <T>{x.name}</T>
                <Star active={favoriteTeams.includes(x.id)} onPress={() => toggle(favoriteTeams, setFavoriteTeams, x.id)}/>
              </View>
            ))}
            <T style={{ color: C.green, fontWeight: "900", marginTop: 15 }}>البطولات</T>
            {LEAGUES.map(x => (
              <View key={x.id} style={styles.infoRow}>
                <T>{x.name}</T>
                <Star active={favoriteLeagues.includes(x.id)} onPress={() => toggle(favoriteLeagues, setFavoriteLeagues, x.id)}/>
              </View>
            ))}
          </Panel>
        )}

        {settingPage === "privacy" && (
          <Panel>
            <T style={{ fontWeight: "900", color: C.green }}>الخصوصية والأمان</T>
            <T style={{ color: C.muted, marginTop: 10, lineHeight: 22 }}>
              نحترم خصوصيتك. لا تدخل معلومات حساسة داخل التطبيق. سيتم توفير سياسة الخصوصية وشروط الاستخدام الرسمية عند تجهيز نسخة النشر.
            </T>
          </Panel>
        )}

        {settingPage === "support" && (
          <Panel>
            <T style={{ fontWeight: "900", color: C.green }}>الدعم والتواصل</T>
            <T style={{ color: C.muted, marginTop: 10 }}>للاستفسارات أو الإبلاغ عن مشكلة، يمكنك تجهيز بريد الدعم الرسمي هنا عند إطلاق التطبيق.</T>
            <TouchableOpacity style={styles.actionButton} onPress={() => Alert.alert("الدعم", "سيتم تفعيل وسيلة التواصل في إصدار لاحق.")}>
              <T style={{ color: C.bg, fontWeight: "900" }}>تواصل معنا</T>
            </TouchableOpacity>
          </Panel>
        )}

        {settingPage === "about" && (
          <Panel>
            <T style={{ color: C.green, fontSize: 22, fontWeight: "900" }}>GOALINO</T>
            <T style={{ color: C.muted, marginTop: 8 }}>الإصدار 1.0.0</T>
            <T style={{ lineHeight: 22, marginTop: 12 }}>
              تطبيق لمتابعة نتائج كرة القدم والمباريات والبطولات والفرق واللاعبين.
            </T>
          </Panel>
        )}

        {settingPage === "data" && (
          <Panel>
            {settingSwitch("توفير البيانات", dataSaver, setDataSaver)}
            <T style={{ color: C.muted, fontSize: 10, marginTop: 10 }}>
              إعداد أولي. يمكن ربطه لاحقاً بتقليل تحديثات الصور والبيانات.
            </T>
          </Panel>
        )}
      </>
    );
  };

  // =============================================
  // PAGE ROUTER
  // =============================================

  const renderScreen = () => {
    if (screen === "league") return renderLeague();
    if (screen === "match") return renderMatch();
    if (screen === "team") return renderTeam();
    if (screen === "player") return renderPlayer();
    if (screen === "settingDetail") return renderSettingDetail();
    if (screen === "settings") return renderSettings();
    if (screen === "favorites") return renderFavorites();
    if (screen === "tournaments") return renderTournaments();

    if (screen === "home") return renderHome();

    return renderHome();
  };

  const changeTab = value => {
    setTab(value);
    setScreen(value);
    setSearch("");
  };

  const appBg = darkMode ? C.bg : "#F2F5F3";
  const appText = darkMode ? C.white : "#142019";

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: appBg }]}>
      <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} backgroundColor={appBg}/>

      <View style={styles.topBar}>
        <View style={styles.brandMark}>
          <T style={{ color: C.green, fontSize: 22, fontWeight: "900" }}>G</T>
        </View>
        <View style={{ flex: 1 }}>
          <T style={{ color: appText, fontSize: 19, fontWeight: "900" }}>GOALINO</T>
          <T style={{ color: C.muted, fontSize: 9 }}>عالم كرة القدم</T>
        </View>
        <TouchableOpacity onPress={loadFixtures} style={styles.refreshButton}>
          <T style={{ color: C.green, fontSize: 20 }}>↻</T>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.mainScroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={apiLoading}
            onRefresh={loadFixtures}
            tintColor={C.green}
          />
        }
      >
        {renderScreen()}
      </ScrollView>

      <View style={styles.bottomNav}>
        {[
          ["home", "الرئيسية", "⌂"],
          ["favorites", "المفضلة", "☆"],
          ["tournaments", "البطولات", "♜"],
          ["settings", "الإعدادات", "⚙"]
        ].map(([key, label, icon]) => {
          const active = screen === key || (screen === "settingDetail" && key === "settings");
          return (
            <TouchableOpacity
              key={key}
              style={styles.navItem}
              onPress={() => changeTab(key)}
            >
              <T style={{ color: active ? C.green : C.muted, fontSize: 21 }}>{icon}</T>
              <T style={{ color: active ? C.green : C.muted, fontSize: 9, fontWeight: active ? "900" : "500" }}>
                {label}
              </T>
              {active && <View style={styles.navIndicator}/>}
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

// =============================================
// STYLES
// =============================================

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg
  },
  text: {
    color: C.white,
    fontSize: 13,
    textAlign: "right",
    writingDirection: "rtl"
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    backgroundColor: C.surface
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.panel2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10
  },
  refreshButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.panel,
    alignItems: "center",
    justifyContent: "center"
  },
  mainScroll: {
    flex: 1
  },
  scrollContent: {
    padding: 13,
    paddingBottom: 24
  },
  panel: {
    backgroundColor: C.panel,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: C.border,
    padding: 13,
    marginBottom: 10
  },
  crestBox: {
    backgroundColor: C.panel2,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden"
  },
  starButton: {
    paddingHorizontal: 5,
    paddingVertical: 2
  },
  pill: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginRight: 5
  },
  pillActive: {
    backgroundColor: C.green,
    borderColor: C.green
  },
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13
  },
  backButton: {
    width: 36,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "900"
  },
  headerSubtitle: {
    fontSize: 10,
    color: C.muted,
    marginTop: 3
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 9
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: C.white
  },
  matchCard: {
    padding: 12
  },
  matchTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12
  },
  matchTeams: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  matchTeam: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  teamName: {
    fontSize: 10,
    fontWeight: "800",
    marginTop: 5,
    textAlign: "center"
  },
  scoreBox: {
    alignItems: "center",
    minWidth: 82
  },
  scoreText: {
    fontSize: 19,
    fontWeight: "900"
  },
  horizontalTabs: {
    paddingVertical: 12,
    flexDirection: "row"
  },
  simpleRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.panel,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: C.border,
    padding: 10,
    marginBottom: 8
  },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: C.border
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: C.border
  },
  teamSummary: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    width: "100%",
    marginTop: 15
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.panel2,
    paddingVertical: 9,
    borderRadius: 8
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border
  },
  tableRank: {
    width: 28,
    textAlign: "center",
    color: C.muted,
    fontSize: 10
  },
  tableTeam: {
    flex: 1,
    textAlign: "right",
    fontSize: 10,
    paddingHorizontal: 5
  },
  tableTeamRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  tableNumber: {
    width: 36,
    textAlign: "center",
    fontSize: 10,
    color: C.white
  },
  eventsContainer: {
    width: "100%"
  },
  eventRow: {
    flexDirection: "row",
    minHeight: 65
  },
  eventSide: {
    flex: 1,
    justifyContent: "center"
  },
  eventCenter: {
    width: 54,
    alignItems: "center",
    position: "relative"
  },
  eventDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: C.green,
    marginTop: 5,
    zIndex: 2
  },
  eventLine: {
    position: "absolute",
    top: 35,
    bottom: -22,
    width: 2,
    backgroundColor: C.greenDark
  },
  eventTextRight: {
    alignItems: "flex-end",
    paddingRight: 7
  },
  eventTextLeft: {
    alignItems: "flex-start",
    paddingLeft: 7
  },
  halfBreak: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginVertical: 12
  },
  halfLine: {
    height: 1,
    backgroundColor: C.greenDark,
    flex: 1
  },
  statBar: {
    height: 6,
    backgroundColor: C.border,
    borderRadius: 5,
    marginTop: 7,
    overflow: "hidden"
  },
  pitch: {
    backgroundColor: "#155B35",
    borderRadius: 14,
    padding: 12
  },
  playerCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#E9F8EE",
    alignItems: "center",
    justifyContent: "center"
  },
  calendarDays: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  calendarDay: {
    alignItems: "center",
    backgroundColor: C.panel2,
    borderRadius: 9,
    padding: 7,
    minWidth: 39
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.panel,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    marginBottom: 10,
    minHeight: 46
  },
  searchInput: {
    flex: 1,
    color: C.white,
    textAlign: "right",
    writingDirection: "rtl",
    paddingHorizontal: 9,
    fontSize: 13
  },
  bottomNav: {
    flexDirection: "row",
    backgroundColor: C.surface,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 7,
    paddingBottom: 5
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    gap: 2
  },
  navIndicator: {
    width: 18,
    height: 3,
    borderRadius: 3,
    backgroundColor: C.green,
    marginTop: 2
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 13,
    padding: 12,
    marginBottom: 8
  },
  settingIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: C.panel2,
    alignItems: "center",
    justifyContent: "center"
  },
  logoCircle: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: C.panel2,
    alignItems: "center",
    justifyContent: "center"
  },
  switchTrack: {
    width: 44,
    height: 24,
    borderRadius: 14,
    backgroundColor: C.border,
    justifyContent: "center",
    padding: 3
  },
  switchTrackOn: {
    backgroundColor: C.greenDark
  },
  switchKnob: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: C.muted,
    alignSelf: "flex-start"
  },
  switchKnobOn: {
    backgroundColor: C.green,
    alignSelf: "flex-end"
  },
  formLabel: {
    color: C.muted,
    fontSize: 11,
    marginTop: 10,
    marginBottom: 6
  },
  input: {
    backgroundColor: C.panel2,
    color: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    textAlign: "right",
    writingDirection: "rtl"
  },
  actionButton: {
    backgroundColor: C.green,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    padding: 13,
    marginTop: 15
  }
});