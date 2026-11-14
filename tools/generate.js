// Genera app/src/main/java/com/nico/wildarea/EventData.kt y baja los íconos a drawable-nodpi.
// Stats base: cache del dataset de pokemon-go-api (Game Master de PokeMiners) en ../pokemon-go-api.
// Uso: node tools/generate.js
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const POKEDEX = path.join(ROOT, '..', 'pokemon-go-api', '.cache', 'pokedex.json');
const CPM = require(path.join(ROOT, '..', 'pokemon-go-api', 'src', 'data', 'cpm.json')).levels;
const DRAWABLE = path.join(ROOT, 'app', 'src', 'main', 'res', 'drawable-nodpi');
const KOTLIN = path.join(ROOT, 'app', 'src', 'main', 'java', 'com', 'nico', 'wildarea', 'EventData.kt');

// Wild / incienso: nivel 30 sin clima, 35 potenciado. Raids: 20 / 25. Max Battle y huevos: 20 fijo.
const WILD = { normal: 30, boosted: 35 };
const RAID = { normal: 20, boosted: 25 };
const FIXED20 = { normal: 20, boosted: null };

const SECTIONS = [
  {
    label: 'Hora Acero', color: '0xFF9FB4C7', levels: WILD,
    ids: ['SANDSHREW_ALOLA', 'DIGLETT_ALOLA', 'MAGNEMITE', 'SHELLDER', 'ONIX', 'PORYGON', 'SHUCKLE', 'SKARMORY',
      'NOSEPASS', 'ARON', 'BELDUM', 'PIPLUP', 'SHIELDON', 'BRONZOR', 'LUCARIO', 'DRILBUR', 'FERROSEED', 'KLINK',
      'STUNFISK_GALARIAN', 'DURANT', 'ROOKIDEE', 'TINKATINK'],
  },
  {
    label: 'Hora Dragón', color: '0xFF8E7CFF', levels: WILD,
    ids: ['CHARMANDER', 'MAGIKARP', 'DRATINI', 'GLIGAR', 'TRAPINCH', 'SWABLU', 'BARBOACH', 'BAGON', 'GIBLE',
      'TYNAMO', 'AXEW', 'HEATMOR', 'DEINO', 'SKRELP', 'TYRUNT', 'AMAURA', 'GOOMY', 'NOIBAT', 'TURTONATOR',
      'JANGMO_O', 'SIZZLIPEDE', 'FRIGIBAX'],
  },
  {
    label: 'Mighty · Sábado', color: '0xFFFF8A3D', levels: WILD,
    ids: ['EXEGGUTOR_ALOLA', 'SCIZOR', 'FLYGON', 'WALREIN', 'METAGROSS', 'EMPOLEON', 'MAGNEZONE', 'CONKELDURR', 'HAXORUS'],
  },
  {
    label: 'Mighty · Domingo', color: '0xFFFF8A3D', levels: WILD,
    ids: ['AZUMARILL', 'KINGDRA', 'AGGRON', 'FERROTHORN', 'HYDREIGON', 'GOODRA', 'NOIVERN', 'TINKATON', 'CLODSIRE'],
  },
  {
    label: 'Incienso · Ticket', color: '0xFFE6C34A', levels: WILD,
    ids: [['UNOWN', 'Unown D·I·L·W'], 'LATIAS', 'LATIOS'],
  },
  {
    label: 'Raid ★3', color: '0xFFFF5A6E', levels: RAID,
    ids: [['MACHAMP', 'Machamp (chaqueta)']],
  },
  {
    label: 'Raid ★5 · Sábado', color: '0xFFFF5A6E', levels: RAID, day: 'SAT',
    ids: ['ZEKROM', ['KYUREM_WHITE', 'Kyurem (raid Blanco)', 'KYUREM']],
  },
  {
    label: 'Raid ★5 · Domingo', color: '0xFFFF5A6E', levels: RAID, day: 'SUN',
    ids: ['RESHIRAM', ['KYUREM_BLACK', 'Kyurem (raid Negro)', 'KYUREM']],
  },
  {
    label: 'Max Battle · Sábado', color: '0xFFE0408A', levels: FIXED20, day: 'SAT',
    ids: ['DIALGA'],
  },
  {
    label: 'Max Battle · Domingo', color: '0xFFE0408A', levels: FIXED20, day: 'SUN',
    ids: ['PALKIA'],
  },
  {
    label: 'Max Battle', color: '0xFFE0408A', levels: FIXED20,
    ids: [['DURALUDON', 'Duraludon G-Max']],
  },
  {
    label: 'Huevos 10 km', color: '0xFF5FD18B', levels: FIXED20,
    ids: ['HONEDGE', 'KLEFKI', 'DRAMPA', 'DURALUDON'],
  },
];

const raw = JSON.parse(fs.readFileSync(POKEDEX, 'utf8')).raw;
const byId = new Map();
for (const p of raw) {
  byId.set(p.id, p);
  for (const [key, f] of Object.entries(p.regionForms || {})) byId.set(key, f);
}

const cp = (s, level) => {
  const m = CPM[level];
  return Math.max(10, Math.floor((s.attack + 15) * Math.sqrt(s.defense + 15) * Math.sqrt(s.stamina + 15) * m * m / 10));
};

const kt = (s) => JSON.stringify(s).replace(/\$/g, '\\$');

async function download(url, file) {
  if (fs.existsSync(file)) return;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}

// Secciones que van a la app (por prefijo del label). El resto queda definido por si se quiere volver a sumar.
const SHOWN = ['Raid ★5', 'Max Battle'];

(async () => {
  fs.rmSync(DRAWABLE, { recursive: true, force: true });
  fs.mkdirSync(DRAWABLE, { recursive: true });
  const entries = [];
  for (const section of SECTIONS.filter((s) => SHOWN.some((prefix) => s.label.startsWith(prefix)))) {
    for (const item of section.ids) {
      // [id de imagen, nombre, id de stats]: el 3ro sirve cuando el jefe y la captura difieren
      // (las raids de Kyurem Blanco/Negro dan un Kyurem común, como figura en Leek Duck).
      const [id, nameOverride, statsId] = Array.isArray(item) ? item : [item, null, null];
      const p = byId.get(id);
      if (!p) throw new Error(`No encontrado: ${id}`);
      const stats = (statsId ? byId.get(statsId) : p)?.stats;
      if (!stats) throw new Error(`Sin stats: ${statsId || id}`);
      const name = nameOverride || p.names.Spanish || p.names.English;
      const res = 'pk_' + id.toLowerCase();
      const image = p.assets?.image ?? (p.assetForms || []).find((f) => f.form === 'UNOWN_D' || !f.costume)?.image;
      if (!image) throw new Error('Sin imagen: ' + id);
      await download(image, path.join(DRAWABLE, res + '.png'));
      const normal = cp(stats, section.levels.normal);
      const boosted = section.levels.boosted ? cp(stats, section.levels.boosted) : null;
      entries.push({ section, name, res, normal, boosted });
      console.log(`${section.label.padEnd(20)} ${name.padEnd(22)} ${normal} / ${boosted ?? '-'}`);
    }
  }

  const lines = entries.map((e) =>
    `    Entry(${e.section.day ? "EventDay." + e.section.day : "null"}, ${e.section.color}, ${kt(e.name)}, R.drawable.${e.res}, ` +
    `${e.section.levels.normal}, ${e.normal}, ${e.section.levels.boosted ?? 'null'}, ${e.boosted ?? 'null'}),`);

  fs.writeFileSync(KOTLIN, `// Generado por tools/generate.js — no editar a mano.
package com.nico.wildarea

enum class EventDay { SAT, SUN }

data class Entry(
    /** null = ambos días. */
    val day: EventDay?,
    val color: Long,
    val name: String,
    val image: Int,
    val level: Int,
    val maxCp: Int,
    val boostedLevel: Int?,
    val boostedMaxCp: Int?,
)

val ENTRIES = listOf(
${lines.join('\n')}
)
`);
  console.log(`\n${entries.length} entradas -> ${path.relative(ROOT, KOTLIN)}`);
})().catch((e) => { console.error(e); process.exit(1); });
