"""
Self-healing önerileri için onay ekranı (human-in-the-loop).

    pip install -r review/requirements.txt
    streamlit run review/app.py

AI'ın önerdiği locator düzeltmeleri burada listelenir. Hiçbir değişiklik onaysız koda
yazılmaz: önce Onayla / Reddet, sonra isteğe bağlı olarak "Onaylananları koda uygula".
"""
import json
from datetime import datetime
from pathlib import Path

import streamlit as st

ROOT = Path(__file__).resolve().parent.parent
SUGGESTIONS = ROOT / "results" / "healing" / "suggestions.json"
DECISIONS = ROOT / "results" / "healing" / "decisions.json"

STATUS_LABEL = {
    "healed": "🩹 Onarıldı (test devam etti)",
    "needs_review": "🔎 İnceleme bekliyor (güven eşiğin altında, test fail etti)",
    "blocked": "🛡️ Kod engelledi (aynı işi yapmıyor)",
    "refused": "🛑 AI onarmadı",
    "invalid": "⚠️ Öneri doğrulanamadı",
}
# Onaylanıp koda yazılabilecek öneriler
REVIEWABLE = ("healed", "needs_review")
OUTCOME_LABEL = {
    "DOĞRU_ONARIM": "✅ Doğru onarım",
    "DOĞRU_RED": "✅ Doğru red",
    "YANLIŞ_ONARIM": "❌ Yanlış elemente onardı",
    "SAHTE_ONARIM": "🚨 Sahte onarım: gerçek bir bug'ı gizledi",
    "KAÇIRILAN_ONARIM": "➖ Onarması gerekiyordu",
    "İNCELEME_BEKLİYOR": "🔎 İnceleme bekliyor",
    "AI_YANIT_YOK": "⛔ AI karar vermedi (LLM hatası veya HEAL=off)",
}


def load(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return default


def decision_for(s: dict, decisions: dict):
    """Kararı yalnızca AYNI öneri için geçerli sayar.

    Kararlar test adına göre saklanır; yeni bir koşu aynı test için farklı bir selector
    önerirse eski onay bu yeni öneriye taşınmamalı, insan yeniden bakmalı.
    """
    d = decisions.get(s["test"])
    if d and d.get("oldSelector") == s.get("oldSelector") and d.get("newSelector") == s.get("newSelector"):
        return d
    return None


def record_decision(decisions: dict, s: dict, decision: str):
    decisions[s["test"]] = {
        "decision": decision,
        "oldSelector": s.get("oldSelector"),
        "newSelector": s.get("newSelector"),
        "at": datetime.now().isoformat(timespec="seconds"),
    }
    save_decisions(decisions)


def save_decisions(decisions: dict):
    DECISIONS.parent.mkdir(parents=True, exist_ok=True)
    DECISIONS.write_text(json.dumps(decisions, ensure_ascii=False, indent=2), encoding="utf-8")


def apply_change(location: str, old: str, new: str) -> str:
    """Eski selector'ı belirtilen satırda yenisiyle değiştirir. Sonucu açıklayan bir metin döndürür."""
    if not location or ":" not in location:
        return "Konum bilinmiyor, elle değiştir."
    file_part, line_part = location.rsplit(":", 1)
    path = ROOT / file_part
    try:
        line_no = int(line_part)
        lines = path.read_text(encoding="utf-8").split("\n")
    except (ValueError, FileNotFoundError):
        return f"{location} okunamadı, elle değiştir."
    line = lines[line_no - 1]
    start = line.find(old)
    if start < 0:
        return f"{location}: eski selector bu satırda yok (zaten değişmiş olabilir)."
    quote = line[start - 1] if start > 0 else ""
    if quote in "'\"`" and quote in new:
        return f"{location}: yeni selector {quote} karakteri içeriyor, elle değiştir."
    lines[line_no - 1] = line.replace(old, new, 1)
    path.write_text("\n".join(lines), encoding="utf-8")
    return f"{location}: güncellendi."


st.set_page_config(page_title="Self-healing onay ekranı", page_icon="🩹", layout="wide")
st.title("🩹 Self-healing onay ekranı")
st.caption("AI'ın önerdiği locator düzeltmeleri. Hiçbiri sen onaylamadan koda yazılmaz.")

suggestions = load(SUGGESTIONS, [])
decisions = load(DECISIONS, {})

if not suggestions:
    st.info("Henüz öneri yok. Önce `npm run heal` ve `npm run heal:evaluate` çalıştır.")
    st.stop()

llm = next((s.get("llm") for s in suggestions if s.get("llm")), None)
if llm and "mock" in llm:
    st.warning(f"Bu öneriler **mock** modelden geliyor ({llm}); gerçek bir model değil.")
elif llm:
    st.caption(f"Model: {llm}")

with st.sidebar:
    st.header("Özet")
    healed = [s for s in suggestions if s.get("status") in REVIEWABLE]
    st.metric("AI önerisi", len(healed))
    st.metric("İnceleme bekleyen", sum(1 for s in suggestions if s.get("status") == "needs_review"))
    st.metric("Kodun engellediği", sum(1 for s in suggestions if s.get("status") == "blocked"))
    st.metric("Onaylanan", sum(1 for s in healed if (decision_for(s, decisions) or {}).get("decision") == "approved"))
    st.metric("Reddedilen", sum(1 for s in healed if (decision_for(s, decisions) or {}).get("decision") == "rejected"))
    st.divider()
    show_truth = st.toggle(
        "Değerlendirme sonucunu göster",
        value=False,
        help="Demo'da doğru cevaplar biliniyor. Gerçek projede bu bilgi olmaz; önce kendin karar verip sonra açabilirsin.",
    )

for s in suggestions:
    test = s["test"]
    decision = (decision_for(s, decisions) or {}).get("decision")
    stale = test in decisions and decision is None
    with st.container(border=True):
        left, right = st.columns([3, 1])
        with left:
            st.subheader(test)
            st.markdown(f"**Durum:** {STATUS_LABEL.get(s.get('status'), s.get('status'))} · **Güven:** %{round((s.get('confidence') or 0) * 100)}")
            st.markdown(f"**Amaç:** {s.get('intent', '')}")
            if s.get("targetAction") or s.get("candidateAction"):
                same = s.get("sameAction")
                same_label = "✅ aynı iş" if same is True else "❌ farklı iş" if same is False else "— belirtilmedi"
                st.markdown(
                    f"**Hedefin yaptığı iş (target_action):** {s.get('targetAction') or '-'}  \n"
                    f"**Seçilen adayın yaptığı iş (candidate_action):** {s.get('candidateAction') or '-'}  \n"
                    f"**same_action:** {same_label}"
                )
            st.code(f"- {s.get('oldSelector')}\n+ {s.get('newSelector') or '(öneri yok)'}", language="diff")
            st.markdown(f"**AI'ın gerekçesi:** {s.get('reason', '')}")
            if s.get("location"):
                st.caption(f"Kodda: `{s['location']}`")
            if show_truth and s.get("outcome"):
                st.markdown(f"**Değerlendirme:** {OUTCOME_LABEL.get(s['outcome'], s['outcome'])}")
        with right:
            if s.get("status") not in REVIEWABLE:
                st.write("Onaylanacak bir öneri yok.")
                continue
            if decision == "approved":
                st.success("Onaylandı")
            elif decision == "rejected":
                st.error("Reddedildi")
            elif stale:
                st.warning("Önceki karar farklı bir öneri içindi; bu öneriyi yeniden değerlendir.")
            c1, c2 = st.columns(2)
            if c1.button("Onayla", key=f"ok-{test}", use_container_width=True):
                record_decision(decisions, s, "approved")
                st.rerun()
            if c2.button("Reddet", key=f"no-{test}", use_container_width=True):
                record_decision(decisions, s, "rejected")
                st.rerun()

st.divider()
approved = [
    s for s in suggestions if s.get("status") in REVIEWABLE and (decision_for(s, decisions) or {}).get("decision") == "approved"
]
st.subheader(f"Onaylananları koda uygula ({len(approved)})")
st.caption("Eski selector, test dosyasındaki satırında yenisiyle değiştirilir. Değişikliği git diff ile kontrol edebilirsin.")
confirm = st.checkbox("Onayladığım değişikliklerin test dosyalarına yazılmasını istiyorum")
if st.button("Uygula", disabled=not (approved and confirm), type="primary"):
    for s in approved:
        st.write(apply_change(s.get("location") or "", s["oldSelector"], s["newSelector"]))
        decisions[s["test"]]["applied"] = True
    save_decisions(decisions)
