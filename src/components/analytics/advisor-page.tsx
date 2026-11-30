import { useEffect, useState } from "react";
import { Check, ClipboardCopy, GraduationCap, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, SectionHeading } from "./controls";
import { useWorkspace } from "./workspace";
import { clientConfig, clients, money } from "@/lib/analytics-data";
import { getCampaignData, useBridge } from "@/lib/campaign-data";
import { useEmailData } from "@/lib/email-data";
import { emptyGoals, formatMetric } from "@/lib/goals";
import { useGoals } from "@/lib/goals-store";
import {
  advise,
  buildBrief,
  checks,
  computeNumbers,
  emptyReality,
  type Answer,
  type Finding,
  type Reality,
  type Role,
} from "@/lib/senior-advisor";
import { tasksStore, useTasks } from "@/lib/tasks-store";

const KEY = "avqix-advisor-v1";
const readAll = (): Record<string, Reality> => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return v && typeof v === "object" ? (v as Record<string, Reality>) : {};
  } catch {
    return {};
  }
};
const roles: ("Vše" | Role)[] = ["Vše", "Stratég", "Výkon", "Značka"];
const recipients: Record<Role, string> = {
  Stratég: "Marketingový stratég",
  Výkon: "Výkonnostní specialista",
  Značka: "Brand manager",
};

export function AdvisorPage() {
  const { client } = useWorkspace();
  const name = clients[client] ?? clients[0] ?? "";
  return <AdvisorContent key={name} client={client} name={name} />;
}

function AdvisorContent({ client, name }: { client: number; name: string }) {
  const { period } = useWorkspace();
  const model = clientConfig(client);
  const goals = useGoals()[name] ?? emptyGoals();
  const bridge = useBridge();
  const emails = useEmailData()[name] ?? [];
  const tasks = useTasks();
  const data = getCampaignData(client, Number.parseInt(period, 10) || 30, bridge);
  const byDate = new Map<
    string,
    { date: string; spend: number; revenue: number; conversions: number }
  >();
  for (const d of (bridge[name] ?? []).flatMap((s) => s.daily ?? [])) {
    const p = byDate.get(d.date) ?? { date: d.date, spend: 0, revenue: 0, conversions: 0 };
    byDate.set(d.date, {
      date: d.date,
      spend: p.spend + d.spend,
      revenue: p.revenue + d.revenue,
      conversions: p.conversions + d.conversions,
    });
  }
  const [reality, setReality] = useState<Reality>(emptyReality);
  useEffect(() => {
    setReality({ ...emptyReality(), ...readAll()[name] });
  }, [name]);
  const save = (next: Reality) => {
    setReality(next);
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [name]: next }));
    } catch {
      /* private mode: keep in memory only */
    }
  };
  const [role, setRole] = useState<"Vše" | Role>("Vše");
  const [question, setQuestion] = useState("");
  const [copied, setCopied] = useState("");

  const input = {
    data,
    daily: [...byDate.values()],
    goals,
    emails,
    reality,
    conversions: model.vocab.conversions,
  };
  const n = computeNumbers(input);
  const findings = advise(input);
  const filtered = findings.filter((f) => role === "Vše" || f.role === role);
  const top = findings.filter((f) => f.priority === "Vysoká").slice(0, 3);
  const brief = () =>
    buildBrief({ ...input, clientName: name, model: model.label, question }, findings);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(brief());
      setCopied("Zkopírováno. Vložte do Claude.");
    } catch {
      setCopied("Kopírování se nepovedlo, označte text níže ručně.");
    }
  };

  // Totals belong to one period; values entered for another period are hidden and replaced, never mixed.
  const stale = data.days !== null && reality.days !== data.days;
  const numberField = (key: "totalRevenue" | "newCustomers" | "marginPct", label: string) => {
    const periodBound = key !== "marginPct";
    return (
      <label>
        {label}
        <input
          type="number"
          min="0"
          inputMode="decimal"
          disabled={periodBound && data.days === null}
          value={(periodBound && stale ? undefined : reality[key]) ?? ""}
          onChange={(e) => {
            const v = e.target.value === "" ? undefined : Number(e.target.value);
            const base =
              periodBound && stale
                ? { ...reality, totalRevenue: undefined, newCustomers: undefined }
                : reality;
            save({
              ...base,
              [key]: v,
              ...(periodBound && data.days !== null ? { days: data.days } : {}),
            });
          }}
        />
      </label>
    );
  };
  const tiles: [string, string][] = [
    ["ROAS podle platforem", n.roas === null ? "—" : formatMetric("roas", n.roas)],
    ["MER (skutečné tržby ÷ reklama)", n.mer === null ? "—" : formatMetric("roas", n.mer)],
    ["Hranice ziskovosti", n.breakEvenRoas === null ? "—" : formatMetric("roas", n.breakEvenRoas)],
    ["Reklama na nového zákazníka", n.cac === null ? "—" : money(n.cac)],
  ];

  const card = (f: Finding) => {
    const sourceKey = `advisor:${name}:${f.id}`;
    const sent = tasks.some((t) => t.sourceKey === sourceKey);
    return (
      <article key={f.id} className="reco-card">
        <div className="reco-top">
          <span
            className={`reco-priority p-${f.priority === "Vysoká" ? "high" : f.priority === "Střední" ? "mid" : "low"}`}
          >
            {f.priority}
          </span>
          <small>
            {f.role} · jistota {f.confidence.toLowerCase()}
          </small>
        </div>
        <h3>
          <GraduationCap size={15} />
          {f.title}
        </h3>
        <p>
          <strong>Co vidím:</strong> {f.seen}
        </p>
        <p>
          <strong>Proč na tom záleží:</strong> {f.why}
        </p>
        <p className="reco-action">
          <strong>Co změnit:</strong> {f.change}
        </p>
        <p>
          <strong>Pozor na:</strong> {f.watch}
        </p>
        <div className="reco-foot">
          <div>
            <small>PŘEDAT</small>
            <strong>{recipients[f.role]}</strong>
          </div>
          <Button
            size="sm"
            variant={sent ? "ghost" : "outline"}
            disabled={sent}
            onClick={() =>
              tasksStore.add({
                sourceKey,
                title: f.title,
                action: f.change,
                source: `${name} · rádce · ${f.role}`,
                recipient: recipients[f.role],
                impact: f.why,
                priority: f.priority,
              })
            }
          >
            {sent ? (
              <>
                <Check />V úkolech
              </>
            ) : (
              <>
                <Send />
                Předat
              </>
            )}
          </Button>
        </div>
      </article>
    );
  };

  return (
    <main className="page-content">
      <PageHeader
        title="Seniorní rádce"
        description={`Druhý názor pro ${name}: stratég, výkonnostní specialista a brand manager.`}
      />
      <div className="info-banner">
        <GraduationCap size={18} />
        <span>
          {data.origin === "demo"
            ? "Počítám s ukázkovými daty, čísla nejsou skutečná. "
            : data.origin === "none"
              ? "Zatím nemám čísla z kampaní, radím jen podle cílů a vašich odpovědí. "
              : `${data.label}. `}
          Rady vznikají z pevných pravidel, ne z umělé inteligence. Než něco změníte v účtu, ověřte
          souvislosti.
        </span>
      </div>

      <section className="reco-section">
        <SectionHeading
          title="Kontrola reality"
          subtitle={
            data.days === null
              ? "Nejdřív nahrajte data za jedno období"
              : `Tržby a zákazníci za stejných ${data.days} dní jako data z kampaní`
          }
        />
        <div className="goal-form">
          <div className="goal-text-grid">
            {numberField("totalRevenue", "Všechny tržby bez DPH (Kč)")}
            {numberField("newCustomers", "Noví zákazníci (počet)")}
            {numberField("marginPct", "Hrubá marže před reklamou (%)")}
          </div>
        </div>
        <div className="goal-progress-grid" style={{ marginTop: 14 }}>
          {tiles.map(([label, value]) => (
            <article key={label} className="goal-card">
              <h3>{label}</h3>
              <div className="goal-values">
                <strong className="tabular-nums">{value}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="reco-section">
        <SectionHeading
          title="Devět otázek seniora"
          subtitle="Odpovězte po pravdě, „nevím“ je v pořádku"
        />
        <div className="goal-form">
          <div className="goal-text-grid">
            {checks.map((c) => (
              <label key={c.id}>
                {c.question}
                <select
                  value={reality.checks[c.id] ?? "unknown"}
                  onChange={(e) =>
                    save({
                      ...reality,
                      checks: { ...reality.checks, [c.id]: e.target.value as Answer },
                    })
                  }
                >
                  <option value="unknown">Nevím</option>
                  <option value="yes">Ano</option>
                  <option value="no">Ne</option>
                </select>
              </label>
            ))}
          </div>
        </div>
      </section>

      <section className="reco-section">
        <SectionHeading
          title="Začněte tady"
          subtitle={
            top.length
              ? "Nejdůležitější kroky, řešte je shora"
              : "V datech ani v odpovědích teď není nic urgentního"
          }
        />
        <div className="reco-grid">{top.map(card)}</div>
      </section>

      <section className="reco-section">
        <SectionHeading
          title="Všechny další rady"
          subtitle={`${filtered.filter((f) => !top.includes(f)).length} rad · seřazeno podle důležitosti`}
          action={
            <label className="gsc-threshold">
              Role{" "}
              <select
                className="task-select"
                value={role}
                onChange={(e) => setRole(e.target.value as "Vše" | Role)}
              >
                {roles.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
          }
        />
        <div className="reco-grid">{filtered.filter((f) => !top.includes(f)).map(card)}</div>
      </section>

      <section className="reco-section">
        <SectionHeading
          title="Hlubší konzultace v Claude"
          subtitle="Vložte text reklamy, plán nebo otázku"
        />
        <div className="goal-form">
          <label>
            Co chcete zkontrolovat nebo vylepšit
            <textarea rows={4} value={question} onChange={(e) => setQuestion(e.target.value)} />
          </label>
          <div className="gsc-actions">
            <Button size="sm" onClick={() => void copy()}>
              <ClipboardCopy />
              Zkopírovat zadání pro Claude
            </Button>
            <span className="goal-help" role="status">
              {copied ||
                "Zadání obsahuje čísla klienta. Nikam se samo neodesílá; vložte ho jen tam, kam tato data smíte dát."}
            </span>
          </div>
          <details>
            <summary className="goal-help">Zobrazit zadání</summary>
            <textarea readOnly rows={12} value={brief()} style={{ width: "100%" }} />
          </details>
        </div>
      </section>
    </main>
  );
}
