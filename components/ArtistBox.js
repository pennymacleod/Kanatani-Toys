import Link from 'next/link';
import { useLang } from '../lib/lang';
import { COUNTRY_JA } from '../lib/artists';

const COMING = 'Coming soon!'.split('');
const COMING_JA = '近日登場！'.split('');
const COMING_COLOURS = ['#FF1F8F', '#1FB6FF', '#FFD21F', '#5BD34A', '#FF7417'];

// Longest line (in letters) any banner may have. Every name is shown at the
// same font size, sized so a line this long fits the box.
const MAX_LINE = 12;

// How the name is split over lines in the coloured banner. Artists can have
// their own `banner` lines in lib/artists.js; otherwise the part before " · "
// is used and long names are broken between words (never mid-word).
function bannerLines(artist) {
  if (artist.banner?.length) return artist.banner;
  const out = [];
  artist.name.split(' · ').forEach(part => {
    let cur = '';
    part.split(' ').forEach(w => {
      if (cur && (cur + ' ' + w).length > MAX_LINE) { out.push(cur); cur = w; }
      else cur = cur ? `${cur} ${w}` : w;
    });
    if (cur) out.push(cur);
  });
  if (out.length <= 3) return out;
  return [...out.slice(0, 2), out.slice(2).join(' ')];
}

export default function ArtistBox({ artist, soon: soonProp = false }) {
  // `arriving: true` (lib/artists.js): in the main grid but stock not here yet,
  // so the card says Coming soon (Penny, 8 Dec 2026).
  const soon = soonProp || !!artist.arriving;
  const lines = bannerLines(artist);
  const { lang, t } = useLang();
  const coming = lang === 'ja' ? COMING_JA : COMING;
  const inner = (
    <>
      <div className="atop" style={{ background: artist.colour }}>
        <span className="av"><img src={artist.logo} alt={`${artist.name} logo`} loading="lazy" /></span>
        <div className="aname">
          <div className="an" aria-label={artist.name}>
            {lines.map((l, i) => <span key={i} className="anl" aria-hidden="true">{l}</span>)}
          </div>
          {artist.country
            ? <span className="flag">★ {lang === 'ja' ? (COUNTRY_JA[artist.country] || artist.country) : artist.country.toUpperCase()}</span>
            : <span className="flag" style={{ visibility: 'hidden' }} aria-hidden="true">★</span>}
        </div>
      </div>
      <div className="burst">
        {artist.printFigure && !artist.cardFigure
          ? <img className="fig printfig" src={artist.figure} alt="" loading="lazy" />
          : artist.cardFigure
          ? <img className={`fig upper${artist.photoFigure ? ' photo' : ''}`} src={artist.cardFigure} alt="" loading="lazy" />
          : artist.figure && <img className={`fig${artist.photoFigure ? ' photo' : ''}`} src={artist.figure} alt="" loading="lazy" />}
        {soon ? (
          <span className="soonb">
            {coming.map((c, i) => (
              <span key={i} style={{ color: c === ' ' ? undefined : COMING_COLOURS[i % COMING_COLOURS.length] }}>{c}</span>
            ))}
          </span>
        ) : (
          <span className="see">{t('See their work →', '作品を見る →')}</span>
        )}
      </div>
    </>
  );

  if (soon && !artist.slug) return <div className="abox nb soon">{inner}</div>;
  return <Link className={soon ? 'abox nb soon' : 'abox nb'} href={`/artist/${artist.slug}`}>{inner}</Link>;
}
