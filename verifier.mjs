// À lancer avant chaque envoi : node verifier.mjs
// Le site écarte toute offre mal remplie. Ici, on le sait avant de publier.
import { readFileSync } from 'node:fs';
const list = JSON.parse(readFileSync(new URL('./offres.json', import.meta.url), 'utf8')); const wrong = []; const urls = new Set(); const day = /^\d{4}-\d{2}-\d{2}$/; const today = new Date().toISOString().slice(0, 10);
if (!Array.isArray(list) || list.length > 60) wrong.push('La liste doit être un tableau de 60 offres au plus.');
else list.forEach((x, i) => {
  const no = (t) => wrong.push(`Offre ${i + 1} (${x?.title}) : ${t}`);
  for (const [k, max] of [['title', 120], ['company', 80], ['city', 60], ['contract', 40]]) if (typeof x[k] !== 'string' || x[k].length > max || (k === 'title' && !x[k].trim()) || /[<>]/.test(x[k])) no(`champ ${k} incorrect`);
  if (!/^https:\/\/[^\s"'<>]{4,500}$/.test(x.url)) no('lien incorrect'); else if (urls.has(x.url)) no('lien en double'); urls.add(x.url);
  if (x.deadline !== '' && !day.test(x.deadline)) no('date limite incorrecte'); else if (x.deadline && x.deadline < today) no('date limite dépassée');
  if (!day.test(x.seen) || x.seen > today) no('date de découverte incorrecte');
  for (const k of Object.keys(x)) if (!['title', 'company', 'city', 'contract', 'deadline', 'seen', 'url'].includes(k)) no(`champ inconnu ${k}`);
});
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
console.log(`${list.length} offres, tout est bon.`);
