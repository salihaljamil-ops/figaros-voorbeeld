// Afspraak maken en annuleren (voorbeeld).
// De afspraak blijft alleen op dit toestel staan, er wordt niets verstuurd.
(() => {
  const G = window.GEGEVENS;
  const SLEUTEL = 'figaros-voorbeeld-afspraak';
  const STAP_MINUTEN = 30;
  const AANTAL_DAGEN = 10;
  const DAG_MS = 86400000;
  const DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

  const zoek = (kies) => document.querySelector(kies);
  const form = zoek('[data-form]');
  const kaart = zoek('[data-kaart]');
  const weg = zoek('[data-weg]');
  const fout = zoek('[data-fout]');
  const vraag = zoek('[data-vraag]');
  const annuleer = zoek('[data-annuleer]');
  let geheugen = null; // Als de browser niets mag bewaren.

  const minuten = (uur) => Number(uur.slice(0, 2)) * 60 + Number(uur.slice(3));
  const alsUur = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
  const kort = (uur) => uur.replace(/^0/, '');

  // Datum en uur in Mechelen, bijvoorbeeld { datum: '2026-12-28', uur: '09:30' }.
  function nuInMechelen() {
    const d = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map((p) => [p.type, p.value]));
    return { datum: `${d.year}-${d.month}-${d.day}`, uur: `${d.hour}:${d.minute}` };
  }

  const weekdag = (datum) => new Date(`${datum}T12:00:00Z`).getUTCDay();
  const dagTekst = (datum) => `${DAGEN[weekdag(datum)]} ${Number(datum.slice(8))} ${MAANDEN[Number(datum.slice(5, 7)) - 1]}`;

  function vrijeUren(datum) {
    const open = G.uren[weekdag(datum)];
    if (!open || G.feestdagen.includes(datum.slice(5))) return [];
    const nu = nuInMechelen();
    const aantal = Math.floor((minuten(open[1]) - minuten(open[0])) / STAP_MINUTEN);
    return Array.from({ length: aantal }, (_, i) => alsUur(minuten(open[0]) + i * STAP_MINUTEN))
      .filter((uur) => datum > nu.datum || uur > nu.uur);
  }

  function openDagen() {
    const start = Date.parse(`${nuInMechelen().datum}T12:00:00Z`);
    return Array.from({ length: AANTAL_DAGEN * 3 }, (_, i) => new Date(start + i * DAG_MS).toISOString().slice(0, 10))
      .filter((datum) => vrijeUren(datum).length > 0)
      .slice(0, AANTAL_DAGEN);
  }

  function keuze(groep, waarde, ...regels) {
    const label = document.createElement('label');
    const vak = Object.assign(document.createElement('input'), { type: 'radio', name: groep, value: waarde });
    const blok = document.createElement('span');
    blok.append(...regels.map((tekst) => Object.assign(document.createElement('span'), { textContent: tekst })));
    label.append(vak, blok);
    return label;
  }

  function toonUren() {
    const gekozen = new FormData(form);
    const datum = gekozen.get('dag');
    zoek('[data-uurvak]').hidden = !datum;
    zoek('[data-uurkeuze]').replaceChildren(...(datum ? vrijeUren(datum) : []).map((uur) => {
      const label = keuze('uur', uur, kort(uur));
      label.firstChild.checked = uur === gekozen.get('uur');
      return label;
    }));
  }

  function vulKeuzes() {
    zoek('[data-dienstkeuze]').replaceChildren(...G.diensten.map(({ naam }) => keuze('dienst', naam, naam)));
    zoek('[data-dagkeuze]').replaceChildren(...openDagen().map((datum) => {
      const label = keuze('dag', datum, DAGEN[weekdag(datum)].slice(0, 2), String(Number(datum.slice(8))), MAANDEN[Number(datum.slice(5, 7)) - 1].slice(0, 3));
      label.firstChild.setAttribute('aria-label', dagTekst(datum));
      return label;
    }));
    toonUren();
  }

  function lees() {
    let afspraak = geheugen;
    try {
      afspraak = JSON.parse(localStorage.getItem(SLEUTEL)) || geheugen;
    } catch {
      afspraak = geheugen;
    }
    const compleet = afspraak && ['dienst', 'dag', 'uur', 'naam'].every((veld) => typeof afspraak[veld] === 'string');
    if (!compleet) return null;
    const nu = nuInMechelen();
    return `${afspraak.dag} ${afspraak.uur}` > `${nu.datum} ${nu.uur}` ? afspraak : null;
  }

  function bewaar(afspraak) {
    geheugen = afspraak;
    try {
      if (afspraak) localStorage.setItem(SLEUTEL, JSON.stringify(afspraak));
      else localStorage.removeItem(SLEUTEL);
    } catch {
      // Privévenster: de afspraak blijft dan staan tot de pagina sluit.
    }
  }

  function toon(scherm) {
    const afspraak = lees();
    const nuTonen = scherm || (afspraak ? 'kaart' : 'form');
    form.hidden = nuTonen !== 'form';
    kaart.hidden = nuTonen !== 'kaart';
    weg.hidden = nuTonen !== 'weg';
    vraag.hidden = true;
    annuleer.hidden = false;
    document.querySelectorAll('[data-naar-afspraak]').forEach((el) => {
      el.textContent = afspraak ? 'Mijn afspraak' : el.dataset.naarAfspraak;
    });
    if (!afspraak) return;
    zoek('[data-kaart-naam]').textContent = `Tot dan, ${afspraak.naam}`;
    zoek('[data-kaart-dag]').textContent = dagTekst(afspraak.dag);
    zoek('[data-kaart-uur]').textContent = `om ${kort(afspraak.uur)}`;
    zoek('[data-kaart-dienst]').textContent = afspraak.dienst;
  }

  function toonEnSpring(scherm, blok) {
    toon(scherm);
    blok.focus({ preventScroll: true });
    zoek('#afspraak').scrollIntoView();
  }

  form.addEventListener('change', (e) => {
    fout.textContent = '';
    if (e.target.name === 'dag') toonUren();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const afspraak = {
      dienst: data.get('dienst'), dag: data.get('dag'), uur: data.get('uur'), naam: data.get('naam').trim(),
    };
    const mist = [
      ['dienst', 'Kies eerst wat je wil laten doen.'],
      ['dag', 'Kies nog een dag.'],
      ['uur', 'Kies nog een uur.'],
      ['naam', 'Vul nog je naam in.'],
    ].find(([veld]) => !afspraak[veld]);
    if (mist) {
      fout.textContent = mist[1];
      form.querySelector(`[name=${mist[0]}]`)?.focus();
      return;
    }
    if (!vrijeUren(afspraak.dag).includes(afspraak.uur)) {
      fout.textContent = 'Dat uur is net voorbij. Kies een ander uur.';
      toonUren();
      return;
    }
    bewaar(afspraak);
    toonEnSpring('kaart', kaart);
  });

  annuleer.addEventListener('click', () => {
    vraag.hidden = false;
    annuleer.hidden = true;
    zoek('[data-houden]').focus();
  });
  zoek('[data-houden]').addEventListener('click', () => {
    toon();
    annuleer.focus();
  });
  zoek('[data-zeker]').addEventListener('click', () => {
    bewaar(null);
    toonEnSpring('weg', weg);
  });
  zoek('[data-opnieuw]').addEventListener('click', () => {
    form.reset();
    vulKeuzes();
    toonEnSpring('form', form);
  });

  vulKeuzes();
  toon();
})();
