/**
 * Senior advisor: a second opinion from three roles (strategist, performance specialist, brand manager).
 * Pure, browser-safe rules. Every finding says what was seen, why it matters, what to change and what to watch.
 * Thresholds are rules of thumb, not industry benchmarks, and the texts say so.
 */
import { money, number } from "./analytics-data";
import type { CampaignData, ChannelCampaign, DailyPoint } from "./campaign-data";
import { emailTotals, type EmailCampaign } from "./email-data";
import { formatMetric, metricInfo, type ClientGoals } from "./goals";

export type Role = "Stratég" | "Výkon" | "Značka";
export type Priority = "Vysoká" | "Střední" | "Nízká";
export type Finding = {
  id: string;
  role: Role;
  priority: Priority;
  confidence: Priority;
  title: string;
  seen: string;
  why: string;
  change: string;
  watch: string;
};

export type Answer = "yes" | "no" | "unknown";
export type Reality = {
  /** All sales from the shop / accounting for the same period, not what ad platforms claim. */
  totalRevenue?: number | undefined;
  newCustomers?: number | undefined;
  /** Gross margin before ads, 1–99 %. */
  marginPct?: number;
  /** Period the two totals above cover. */
  days?: number;
  checks: Record<string, Answer>;
};
export const emptyReality = (): Reality => ({ checks: {} });

type Check = Pick<Finding, "role" | "priority" | "title" | "why" | "change" | "watch"> & {
  id: string;
  question: string;
};

export const checks: Check[] = [
  {
    id: "audience",
    role: "Stratég",
    priority: "Vysoká",
    question: "Máte popsaného konkrétního zákazníka a problém, který řeší?",
    title: "Popište, komu prodáváte",
    why: "Bez jasného zákazníka se texty, cílení i nabídka rozmělní a platíte za lidi, kteří nekoupí.",
    change:
      "Sepište 1 hlavní skupinu: situace, problém, nejčastější námitka, proč kupuje teď. Vycházejte z objednávek, recenzí a 3–5 rozhovorů.",
    watch: "Nevymýšlejte personu od stolu a nezačínejte pěti skupinami najednou.",
  },
  {
    id: "usp",
    role: "Značka",
    priority: "Vysoká",
    question: "Umíte jednou větou říct, proč koupit právě u vás?",
    title: "Ujasněte hlavní důvod ke koupi",
    why: "Když se nelišíte, rozhoduje cena a reklama zdražuje.",
    change:
      "Vyplňte větu „Pro koho · jaký problém · čím jinak · čím to dokážeme“. Dejte ji do nadpisu stránky a do reklam.",
    watch: "„Kvalita a osobní přístup“ říká každý. Potřebujete něco ověřitelného.",
  },
  {
    id: "proof",
    role: "Značka",
    priority: "Střední",
    question: "Vidí zákazník důkazy (recenze, čísla, reference) hned na stránce a v reklamách?",
    title: "Doplňte důkazy důvěry",
    why: "Nový člověk vám nevěří. Důkaz snižuje riziko, které cítí před nákupem.",
    change: "Přidejte skutečné recenze, počty a záruky k tlačítku a otestujte je v jedné kreativě.",
    watch:
      "Používejte jen pravdivé a se souhlasem získané reference. U zdraví a kosmetiky hlídejte pravidla pro tvrzení.",
  },
  {
    id: "consistency",
    role: "Značka",
    priority: "Střední",
    question: "Drží reklamy, web a e-maily stejný tón, vzhled a slib?",
    title: "Sjednoťte tón a vzhled",
    why: "Značka se pamatuje opakováním. Rozdílné kanály působí jako různé firmy.",
    change:
      "Jedna strana pravidel: 3 slova o tónu, barvy, písmo, zakázané fráze, hlavní slib. Projděte podle ní posledních 10 výstupů.",
    watch: "Neměňte vizuál jen proto, že vás omrzel. Zákazník ho vidí mnohem méně často než vy.",
  },
  {
    id: "landing",
    role: "Výkon",
    priority: "Vysoká",
    question: "Pokračuje cílová stránka v tom, co slibuje reklama, a funguje dobře na mobilu?",
    title: "Srovnejte reklamu s cílovou stránkou",
    why: "Lepší stránka zlevní každý kanál najednou. Reklama nezachrání nejasnou nabídku.",
    change:
      "Stejný nadpis a nabídka jako v reklamě, jedno hlavní tlačítko, krátký formulář. Projděte nákup na vlastním telefonu.",
    watch: "Měňte jednu velkou věc najednou, jinak nepoznáte, co pomohlo.",
  },
  {
    id: "tracking",
    role: "Výkon",
    priority: "Vysoká",
    question: "Ověřili jste v posledním měsíci, že se konverze měří správně a jen jednou?",
    title: "Zkontrolujte měření dřív než rozpočty",
    why: "Špatná konverze naučí algoritmus hledat špatné lidi a všechna rozhodnutí pak stojí na chybných číslech.",
    change:
      "Udělejte testovací objednávku nebo poptávku a ověřte ji v Google Ads, Meta, GA4 a v systému objednávek, včetně hodnoty a deduplikace.",
    watch:
      "Respektujte souhlas s cookies (Consent Mode). Po opravě měření nesrovnávejte nová čísla se starými bez poznámky.",
  },
  {
    id: "utm",
    role: "Výkon",
    priority: "Střední",
    question: "Mají odkazy jednotné UTM značky?",
    title: "Zaveďte jednotné UTM",
    why: "Bez nich analytika neví, který kanál přivedl prodej, a rozpočet dělíte naslepo.",
    change:
      "Domluvte pravidlo názvů (zdroj, médium, kampaň), malá písmena, bez diakritiky, a sepište ho do tabulky.",
    watch: "Nedávejte UTM na interní odkazy uvnitř webu, přepíší původní zdroj.",
  },
  {
    id: "creative",
    role: "Výkon",
    priority: "Střední",
    question: "Testujete pravidelně nové kreativy (aspoň jednou za 2–4 týdny)?",
    title: "Zaveďte pravidelné testy kreativ",
    why: "Na Metě i v PMax je kreativa hlavní páka cílení a opakovaná reklama se unaví.",
    change:
      "Každý cyklus 3 odlišné úhly (problém, důkaz, nabídka), ne jen jiné barvy. Zapisujte hypotézu a výsledek.",
    watch: "Nevyhodnocujte po dvou dnech. Počkejte na dost konverzí nebo aspoň tisíce zobrazení.",
  },
  {
    id: "retention",
    role: "Stratég",
    priority: "Střední",
    question: "Máte automatické e-maily pro nové i stávající zákazníky?",
    title: "Vytěžte zákazníky, které už máte",
    why: "Opakovaný nákup bývá levnější než nový zákazník a zvedá strop, kolik si můžete dovolit za akvizici.",
    change:
      "Začněte třemi automaty: uvítání, opuštěný košík nebo nedokončená poptávka, ozvání po nákupu.",
    watch: "Posílejte jen lidem se zákonným důvodem a vždy s odhlášením.",
  },
];

export type AdvisorInput = {
  data: CampaignData;
  daily: DailyPoint[];
  goals: ClientGoals;
  emails: EmailCampaign[];
  reality: Reality;
  conversions: string;
};
export type Numbers = {
  spend: number;
  platformRevenue: number;
  conversions: number;
  roas: number | null;
  mer: number | null;
  breakEvenRoas: number | null;
  cac: number | null;
};

const sum = <T>(xs: T[], f: (x: T) => number) => xs.reduce((s, x) => s + f(x), 0);
const x = (v: number) => formatMetric("roas", v);
const pct = (v: number) => `${Math.round(v * 100)} %`;
const confidenceOf = (conversions: number): Priority =>
  conversions >= 50 ? "Vysoká" : conversions >= 15 ? "Střední" : "Nízká";
const rank: Record<Priority, number> = { Vysoká: 0, Střední: 1, Nízká: 2 };

export function computeNumbers({ data, reality }: Pick<AdvisorInput, "data" | "reality">): Numbers {
  const cs = data.campaigns.filter((c) => c.channel !== "E-mail");
  const spend = sum(cs, (c) => c.spend),
    platformRevenue = sum(cs, (c) => c.revenue),
    conversions = sum(cs, (c) => c.conversions);
  const samePeriod = data.days !== null && reality.days === data.days;
  const m = reality.marginPct;
  return {
    spend,
    platformRevenue,
    conversions,
    roas: spend > 0 && platformRevenue > 0 ? platformRevenue / spend : null,
    mer: samePeriod && spend > 0 && reality.totalRevenue ? reality.totalRevenue / spend : null,
    breakEvenRoas: m && m > 0 && m < 100 ? 100 / m : null,
    cac: samePeriod && spend > 0 && reality.newCustomers ? spend / reality.newCustomers : null,
  };
}

export function advise(input: AdvisorInput): Finding[] {
  const { data, daily, goals, emails, reality, conversions: noun } = input;
  const out: Finding[] = [];
  const add = (f: Finding) => out.push(f);
  const n = computeNumbers(input);
  const cs = data.campaigns.filter((c) => c.channel !== "E-mail" && c.spend > 0);
  const conf = confidenceOf(n.conversions);
  const share = (list: ChannelCampaign[]) =>
    n.spend > 0 ? sum(list, (c) => c.spend) / n.spend : 0;

  /* ---- strategy ---- */
  if (!goals.business.trim() || !goals.kpis.some((k) => k.target > 0))
    add({
      id: "goals",
      role: "Stratég",
      priority: "Vysoká",
      confidence: "Vysoká",
      title: "Nejdřív cíl, potom kampaně",
      seen: "Chybí obchodní cíl nebo číselné KPI (stránka Cíle a rady).",
      why: "Bez cíle nejde říct, co je dobrý výsledek, a každá úprava je dohad.",
      change:
        "Zapište jeden obchodní cíl a nejvýš tři KPI s hodnotou a obdobím. Odvoďte je z marže a kapacity.",
      watch: "CTR a zobrazení nejsou obchodní cíl.",
    });
  if (n.platformRevenue > 0 && !n.breakEvenRoas)
    add({
      id: "margin",
      role: "Stratég",
      priority: "Vysoká",
      confidence: "Vysoká",
      title: "Doplňte marži, jinak nevíte, jestli vyděláváte",
      seen: `ROAS z platforem je ${x(n.roas ?? 0)}, ale hranice ziskovosti není známá.`,
      why: "Stejný ROAS je při marži 60 % zisk a při marži 15 % ztráta.",
      change:
        "Zjistěte hrubou marži před reklamou (po zboží, dopravě, poplatcích a vratkách) a zadejte ji nahoře.",
      watch: "Nezaměňujte marži s přirážkou.",
    });
  if (n.platformRevenue > 0 && n.mer === null)
    add({
      id: "mer-missing",
      role: "Stratég",
      priority: "Střední",
      confidence: "Vysoká",
      title: "Porovnejte platformy se skutečnými tržbami",
      seen:
        data.days === null
          ? "U nahraných dat není jedno známé období, MER nespočítám."
          : `Chybí celkové tržby za stejných ${data.days} dní.`,
      why: "Google i Meta si mohou připsat stejný prodej. MER (všechny tržby ÷ reklamní náklady) se nedá nafouknout atribucí.",
      change:
        "Zadejte nahoře tržby a nové zákazníky z e-shopu nebo účetnictví za stejné období a sledujte je každý týden.",
      watch: "Berte tržby bez DPH a po stornech, stejně pokaždé.",
    });
  if (n.mer !== null && n.platformRevenue > (reality.totalRevenue ?? 0))
    add({
      id: "overclaim",
      role: "Výkon",
      priority: "Vysoká",
      confidence: "Vysoká",
      title: "Platformy hlásí víc tržeb, než jste skutečně měli",
      seen: `Platformy: ${money(n.platformRevenue)}, skutečnost: ${money(reality.totalRevenue!)}.`,
      why: "Ukazuje to na dvojí započítání nebo chybu měření. Podle ROAS z platforem byste přidávali rozpočet naslepo.",
      change:
        "Zkontrolujte duplicitní konverze, hodnotu objednávky, měnu a atribuční okna. Do opravy rozhodujte podle MER.",
      watch: "Ověřte také, že obě čísla pokrývají stejné dny a stejné DPH.",
    });
  else if (n.mer !== null && n.platformRevenue / reality.totalRevenue! > 0.7)
    add({
      id: "dependency",
      role: "Stratég",
      priority: "Střední",
      confidence: "Střední",
      title: "Prodeje podle platforem silně stojí na reklamě",
      seen: `Platformy si připisují ${pct(n.platformRevenue / reality.totalRevenue!)} všech tržeb.`,
      why: "Buď firma závisí na placené reklamě, nebo si platformy připisují i prodeje, které by přišly samy.",
      change:
        "Posilujte vlastní kanály (e-mail, vyhledávání zdarma, opakované nákupy) a zkuste řízený test: omezit remarketing části publika.",
      watch: "Nevypínejte reklamu naráz jen kvůli testu.",
    });
  if (n.mer !== null && n.breakEvenRoas && n.mer < n.breakEvenRoas)
    add({
      id: "mer-loss",
      role: "Stratég",
      priority: "Vysoká",
      confidence: "Střední",
      title: "Reklama jako celek se při této marži nevrací",
      seen: `MER ${x(n.mer)} je pod hranicí ziskovosti ${x(n.breakEvenRoas)}.`,
      why: "Ani se všemi tržbami nepokryje marže náklady na reklamu. Ztrátu může ospravedlnit jen ověřený opakovaný nákup.",
      change:
        "Zastavte navyšování, omezte nejslabší kampaně po krocích 20 % a řešte nabídku, cenu a průměrnou objednávku.",
      watch: "S dlouhým nákupním cyklem hodnoťte delší období.",
    });

  const channels = [...new Set(cs.map((c) => c.channel))];
  for (const ch of channels) {
    const s = share(cs.filter((c) => c.channel === ch));
    if (s > 0.85)
      add({
        id: "one-channel",
        role: "Stratég",
        priority: "Nízká",
        confidence: "Střední",
        title: "Rozpočet stojí na jednom kanálu",
        seen: `${ch}: ${pct(s)} nákladů v nahraných datech.`,
        why: "Zdražení aukce, blokace účtu nebo změna algoritmu pak zasáhne celý byznys.",
        change:
          "Až bude hlavní kanál ziskový, vyhraďte zhruba 10 % rozpočtu na test druhého s předem daným kritériem úspěchu.",
        watch: "Malý rozpočet netříštěte. Nejdřív ověřte, že jsou nahraná data ze všech kanálů.",
      });
  }

  /* ---- performance ---- */
  if (n.spend > 0 && n.conversions === 0)
    add({
      id: "no-conv",
      role: "Výkon",
      priority: "Vysoká",
      confidence: "Vysoká",
      title: "Útrata bez jediné konverze: ověřte měření",
      seen: `${money(n.spend)} a 0 výsledků.`,
      why: "Nejčastěji nefunguje měření, teprve potom reklama.",
      change:
        "Udělejte testovací konverzi. Pokud měření funguje, zkontrolujte stránku, nabídku a cílení.",
      watch: "Do vyřešení nenavyšujte rozpočet.",
    });
  else {
    const waste = cs
      .filter((c) => c.active && c.conversions === 0 && c.spend / n.spend >= 0.05)
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 3);
    for (const c of waste)
      add({
        id: `waste:${c.id}`,
        role: "Výkon",
        priority: "Vysoká",
        confidence: c.clicks >= 100 ? "Střední" : "Nízká",
        title: `„${c.name}“ utrácí bez výsledku`,
        seen: `${money(c.spend)} (${pct(c.spend / n.spend)} nákladů), ${number(c.clicks)} kliknutí, 0 výsledků.`,
        why: "Tyto peníze zatím nic nepřinesly, ledaže má kampaň jiný účel, třeba povědomí.",
        change:
          c.kind === "search"
            ? "Projděte vyhledávací dotazy, přidejte vylučující slova a snižte rozpočet o 20–30 %."
            : "Ověřte účel kampaně. Pokud má prodávat, snižte rozpočet a otestujte jinou nabídku nebo kreativu.",
        watch: "Zohledněte zpoždění konverzí a asistované nákupy.",
      });
  }
  if (n.breakEvenRoas)
    for (const c of cs
      .filter((c) => c.active && c.revenue > 0 && c.revenue / c.spend < n.breakEvenRoas!)
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 3))
      add({
        id: `loss:${c.id}`,
        role: "Výkon",
        priority: "Vysoká",
        confidence: confidenceOf(c.conversions),
        title: `„${c.name}“ je pod hranicí ziskovosti`,
        seen: `ROAS ${x(c.revenue / c.spend)}, potřeba aspoň ${x(n.breakEvenRoas)}.`,
        why: "Při zadané marži prodej z této kampaně nezaplatí reklamu.",
        change:
          "Snižte rozpočet o 20 %, vyřaďte nejslabší dotazy, produkty nebo publika a za týden znovu vyhodnoťte.",
        watch: "Velké skoky rozpočtu mohou rozhodit učení kampaně.",
      });
  for (const c of cs
    .filter(
      (c) =>
        c.active &&
        (c.lostBudgetShare ?? 0) >= 0.1 &&
        c.revenue / c.spend > Math.max(n.breakEvenRoas ?? 0, n.roas ?? Infinity),
    )
    .slice(0, 2))
    add({
      id: `scale:${c.id}`,
      role: "Výkon",
      priority: "Střední",
      confidence: confidenceOf(c.conversions),
      title: `„${c.name}“ má prostor růst`,
      seen: `ROAS ${x(c.revenue / c.spend)} a ${pct(c.lostBudgetShare!)} zobrazení ztracených kvůli rozpočtu.`,
      why: "Nadprůměrná kampaň se nedostane ke všem hledajícím.",
      change: "Přidejte 15–20 % a hlídejte, co udělá další vložená koruna.",
      watch: "Mezní výnos s růstem rozpočtu obvykle klesá.",
    });

  const brand = cs.filter((c) => c.kind === "brand"),
    rmkt = cs.filter((c) => c.kind === "remarketing");
  const brandRev = sum(brand, (c) => c.revenue);
  if (n.platformRevenue > 0 && brandRev / n.platformRevenue > 0.35)
    add({
      id: "brand-roas",
      role: "Značka",
      priority: "Střední",
      confidence: conf,
      title: "Brand zkresluje celkový výsledek",
      seen: `Brandové kampaně dělají ${pct(brandRev / n.platformRevenue)} tržeb z reklam.`,
      why: "Lidé, kteří hledají vaši značku, by často nakoupili i bez reklamy. Bez nich bývá ROAS výrazně nižší.",
      change:
        "Reportujte brand zvlášť. Cíle pro získávání zákazníků stavte na výsledcích bez brandu.",
      watch: "Brand nevypínejte bez testu, může ho obsadit konkurence.",
    });
  if (share(rmkt) > 0.3)
    add({
      id: "rmkt-heavy",
      role: "Výkon",
      priority: "Střední",
      confidence: "Střední",
      title: "Hodně peněz jde na remarketing",
      seen: `${pct(share(rmkt))} nákladů.`,
      why: "Remarketing vypadá skvěle, ale oslovuje lidi, kteří už o vás vědí. Nové zákazníky nepřivádí.",
      change:
        "Zkontrolujte frekvenci, vylučte kupující a část rozpočtu postupně přesuňte do akvizice.",
      watch: "V malém publiku frekvence roste rychle; sledujte ji v Ads Manageru.",
    });
  if (cs.length > 1 && share([...brand, ...rmkt]) > 0.8)
    add({
      id: "no-growth",
      role: "Stratég",
      priority: "Vysoká",
      confidence: "Střední",
      title: "Chybí získávání nových lidí",
      seen: `${pct(share([...brand, ...rmkt]))} nákladů míří na brand a remarketing.`,
      why: "Zásoba lidí, kteří vás znají, se vyčerpá a růst se zastaví.",
      change:
        "Spusťte akviziční kampaň s jasným testovacím rozpočtem a cílovou cenou za nového zákazníka.",
      watch: "Akvizice bude mít horší ROAS. Hodnoťte ji podle nových zákazníků a MER.",
    });
  const thin = cs.filter((c) => c.active && c.conversions < 15);
  if (cs.length >= 5 && thin.length / cs.length > 0.6)
    add({
      id: "fragmented",
      role: "Výkon",
      priority: "Střední",
      confidence: "Střední",
      title: "Účet je moc rozdrobený",
      seen: `${thin.length} z ${cs.length} kampaní má méně než 15 výsledků.`,
      why: "Algoritmy i vy máte v každé kampani málo dat na spolehlivé rozhodnutí.",
      change: "Slučte kampaně se stejným cílem, produktem a marží.",
      watch: "Neslučujte brand s ostatními a slučujte postupně.",
    });
  for (const c of cs
    .filter(
      (c) =>
        c.active &&
        c.impressions >= 3000 &&
        (c.kind === "search"
          ? c.clicks / c.impressions < 0.02
          : c.channel === "Meta Ads" &&
            c.kind === "prospecting" &&
            c.clicks / c.impressions < 0.008),
    )
    .slice(0, 2))
    add({
      id: `ctr:${c.id}`,
      role: "Značka",
      priority: "Střední",
      confidence: c.impressions >= 20000 ? "Střední" : "Nízká",
      title: `„${c.name}“: reklama málo zaujme`,
      seen: `CTR ${formatMetric("ctr", (c.clicks / c.impressions) * 100)} z ${number(c.impressions)} zobrazení.`,
      why: "Sdělení nebo publikum nesedí. Jde o orientační hranici, ne oborový benchmark.",
      change:
        "Otestujte 3 nové úhly: konkrétní problém, měřitelný přínos, důkaz. U vyhledávání zpřesněte klíčová slova.",
      watch: "Vyšší CTR nic neznamená, pokud nepřinese kvalitní výsledky.",
    });

  const days = [...daily].sort((a, b) => a.date.localeCompare(b.date));
  if (days.length >= 14) {
    const half = Math.floor(days.length / 2);
    const part = (list: DailyPoint[]) => ({
      spend: sum(list, (d) => d.spend),
      revenue: sum(list, (d) => d.revenue),
      conv: sum(list, (d) => d.conversions),
    });
    const a = part(days.slice(-2 * half, -half)),
      b = part(days.slice(-half));
    const useRevenue = a.revenue > 0;
    const ea = a.spend > 0 ? (useRevenue ? a.revenue : a.conv) / a.spend : 0,
      eb = b.spend > 0 ? (useRevenue ? b.revenue : b.conv) / b.spend : 0;
    if (ea > 0 && b.spend > 0 && Math.abs(eb / ea - 1) >= 0.15) {
      const down = eb < ea;
      add({
        id: "trend",
        role: "Výkon",
        priority: down ? "Vysoká" : "Nízká",
        confidence: confidenceOf(Math.min(a.conv, b.conv)),
        title: down
          ? "Výkon v druhé polovině období klesl"
          : "Výkon v druhé polovině období vzrostl",
        seen: `${useRevenue ? "ROAS" : `Počet výsledků (${noun}) na korunu`} ${down ? "−" : "+"}${pct(Math.abs(eb / ea - 1))}; posledních ${half} dní proti předchozím ${half}.`,
        why: "Změnu je dobré vysvětlit dřív, než se z ní stane trend.",
        change:
          "Projděte historii změn, sezónu, akce, sklad, web a měření. Zapište nejpravděpodobnější příčinu a jednu úpravu.",
        watch: "Poslední dny mohou mít konverze ještě nedopočítané.",
      });
    }
  }

  const mail = emailTotals(emails);
  if (mail?.unsubRate != null && mail.unsubRate > 0.5)
    add({
      id: "unsub",
      role: "Značka",
      priority: "Střední",
      confidence: mail.sent >= 2000 ? "Vysoká" : "Nízká",
      title: "Z e-mailů se lidé hodně odhlašují",
      seen: `${formatMetric("unsubRate", mail.unsubRate)} z ${number(mail.sent)} odeslaných.`,
      why: "Posíláte příliš často, nerelevantně nebo jinak, než jste slíbili.",
      change:
        "Segmentujte podle zájmu a aktivity, uberte frekvenci neaktivním a každému e-mailu dejte jeden důvod k otevření.",
      watch:
        "Otevřenost zkresluje ochrana soukromí v Apple Mail; řiďte se hlavně prokliky a prodeji.",
    });

  for (const c of checks) {
    const a = reality.checks[c.id] ?? "unknown";
    if (a === "yes") continue;
    const { question, ...rest } = c;
    add({
      ...rest,
      priority: a === "no" ? c.priority : "Nízká",
      confidence: a === "no" ? "Vysoká" : "Nízká",
      seen: `${a === "no" ? "Odpověď „ne“" : "Zatím neověřeno"}: ${question}`,
    });
  }
  return out.sort(
    (a, b) => rank[a.priority] - rank[b.priority] || rank[a.confidence] - rank[b.confidence],
  );
}

/** Text to paste into Claude for a deeper second opinion. Contains client numbers, so the user decides where it goes. */
export function buildBrief(
  input: AdvisorInput & { clientName: string; model: string; question: string },
  findings: Finding[],
): string {
  const n = computeNumbers(input);
  const val = (v: number | null, f: (v: number) => string) => (v === null ? "neznámé" : f(v));
  return [
    "Jsi seniorní marketingový stratég, výkonnostní specialista a brand manager s 15 lety praxe. Raď mi jako méně zkušené kolegyni: česky, konkrétně, s vysvětlením proč.",
    "Nevymýšlej čísla. Když něco chybí, řekni co a jak to zjistit. Odděl fakta od domněnek.",
    "Odpověz: 1) tři nejdůležitější kroky na tento týden a proč, 2) na co si dát pozor, 3) co upravit v mém zadání a navrhni lepší znění, 4) jak to vysvětlit klientovi.",
    "",
    `Klient: ${input.clientName} (${input.model})`,
    `Obchodní cíl: ${input.goals.business || "nezadán"}`,
    `Marketingový cíl: ${input.goals.marketing || "nezadán"}`,
    ...input.goals.kpis
      .filter((k) => k.target > 0)
      .map(
        (k) =>
          `KPI: ${metricInfo[k.metric].code} ${formatMetric(k.metric, k.target)} za ${k.periodDays} dní (${k.channel === "all" ? "vše" : k.channel})`,
      ),
    "",
    `Data: ${input.data.label}, období ${input.data.days ?? "neznámé"} dní`,
    `Náklady ${money(n.spend)}, tržby dle platforem ${money(n.platformRevenue)}, výsledky ${number(n.conversions)}`,
    `ROAS ${val(n.roas, x)}, MER ${val(n.mer, x)}, hranice ziskovosti ${val(n.breakEvenRoas, x)}, cena nového zákazníka ${val(n.cac, money)}`,
    ...input.data.campaigns
      .slice()
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 15)
      .map(
        (c) =>
          `- ${c.name} (${c.channel}): náklady ${money(c.spend)}, tržby ${money(c.revenue)}, výsledky ${number(c.conversions)}, kliknutí ${number(c.clicks)}`,
      ),
    "",
    "Zjištění z pravidel (ověř je a doplň):",
    ...findings
      .filter((f) => f.priority !== "Nízká")
      .map((f) => `- [${f.role}] ${f.title}: ${f.seen}`),
    "",
    `Co chci zkontrolovat (text reklamy, plán, nápad, otázka): ${input.question.trim() || "celkový postup"}`,
  ].join("\n");
}
