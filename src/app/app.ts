import { NgTemplateOutlet } from '@angular/common';
import { Component, Directive, ElementRef, HostListener, Input, OnInit, OnDestroy, inject, signal } from '@angular/core';

/** Fait apparaître un élément au scroll */
@Directive({ selector: '[reveal]', standalone: true })
export class RevealDirective implements OnInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private io?: IntersectionObserver;
  ngOnInit() {
    const e = this.el.nativeElement as HTMLElement;
    e.classList.add('rv');
    this.io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { e.classList.add('rv-in'); this.io?.disconnect(); }
    }, { threshold: 0.15 });
    this.io.observe(e);
  }
  ngOnDestroy() { this.io?.disconnect(); }
}

/** Compteur animé */
@Directive({ selector: '[countUp]', standalone: true })
export class CountUpDirective implements OnInit, OnDestroy {
  @Input('countUp') target = 0;
  @Input() suffix = '';
  private el = inject(ElementRef<HTMLElement>);
  private io?: IntersectionObserver;
  ngOnInit() {
    const e = this.el.nativeElement as HTMLElement;
    e.textContent = '0' + this.suffix;
    this.io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      this.io?.disconnect();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { e.textContent = this.target.toLocaleString('fr-FR') + this.suffix; return; }
      const t0 = performance.now(), d = 1800;
      const tick = (now: number) => {
        const p = Math.min((now - t0) / d, 1), v = Math.round(this.target * (1 - Math.pow(1 - p, 3)));
        e.textContent = v.toLocaleString('fr-FR') + this.suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    this.io.observe(e);
  }
  ngOnDestroy() { this.io?.disconnect(); }
}

function qr(seed: number): { x: number; y: number }[] {
  const n = 21, out: { x: number; y: number }[] = [];
  let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (finder(x, y)) {
      const lx = x % 14 > 6 ? x - 14 : x, ly = y > 13 ? y - 14 : y;
      const ring = lx === 0 || lx === 6 || ly === 0 || ly === 6;
      const core = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
      if (ring || core) out.push({ x, y });
    } else if (rnd() > 0.52) out.push({ x, y });
  }
  return out;
}

@Component({
  selector: 'app-root',
  imports: [RevealDirective, CountUpDirective, NgTemplateOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  scrolled = signal(false);
  menuOpen = signal(false);
  progress = signal(0);
  @HostListener('window:scroll') onScroll() {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    this.scrolled.set(y > 40);
    this.progress.set(h > 0 ? (y / h) * 100 : 0);
  }
  nav = ['Accueil', 'Conducteurs', 'Mécaniciens', 'Comment ça marche', 'Tarifs', 'Contact'];
  marquee = ['Batterie à plat', 'Pneu crevé', 'Remorquage', 'Panne sèche', 'Surchauffe', 'Électricité'];
  marqueeLoop = [...this.marquee, ...this.marquee];
  stats = [
    { n: 12000, s: '+', l: 'Conducteurs actifs' },
    { n: 350, s: '+', l: 'Mécaniciens vérifiés' },
    { n: 6, s: ' min', l: 'Délai moyen d’arrivée' },
  ];
  advantages = [
    { i: '✓', t: 'Mécaniciens vérifiés', d: 'CNI, casier judiciaire et diplôme contrôlés par l’équipe POLEL avant chaque activation.' },
    { i: 'F', t: 'Prix encadrés', d: 'Une fourchette indicative avant d’envoyer la demande, des tarifs plafonnés par POLEL.' },
    { i: '◆', t: 'Paiement sécurisé', d: 'Wave, Orange Money et validation par Face ID. Le pro est payé après confirmation.' },
  ];
  steps = [
    { n: 'ÉTAPE 01', t: 'Signalez à la voix', d: 'Décrivez la panne en wolof ou en français. POLEL vous localise automatiquement.', a: '« Ma batterie est à plat. »', b: 'Message vocal · Position détectée' },
    { n: 'ÉTAPE 02', t: 'Comparez les pros', d: 'Distance, délai, note et frais de déplacement : choisissez en toute transparence.', a: 'Ibrahima · ★ 4,9', b: '6 min · 1,2 km · 2 000 FCFA' },
    { n: 'ÉTAPE 03', t: 'Suivez et payez', d: 'Suivez l’arrivée en direct, payez par Wave ou Orange Money, notez le service.', a: 'Intervention terminée', b: 'Paiement par Wave et Orange Money' },
  ];
  phones = [0, 1, 2, 3, 4];
  driverPoints = ['Un pro vérifié en quelques minutes', 'Prix connu avant la demande', 'Suivi en direct et chat vocal', 'Paiement Wave / Orange Money'];
  proPoints = ['Des pannes près de chez vous', 'Votre tarif, encadré et respecté', 'Gains versés sur Wave', 'Note et réputation valorisées'];
  reviews = [
    { t: '« Batterie à plat sur la VDN à 7 h. Ibrahima est arrivé en 6 minutes, prix annoncé respecté. »', n: 'Moussa Diop', r: 'Conducteur · Pikine', img: 'img/av1.png' },
    { t: '« Je reçois des pannes dans mon quartier et je suis payé sur Wave le jour même. Ça a changé mon activité. »', n: 'Ibrahima Sarr', r: 'Mécanicien POLEL Pro', img: 'img/av2.png' },
    { t: '« J’ai décrit la panne en wolof, sans rien écrire. Simple pour ma mère aussi. »', n: 'Awa Ndiaye', r: 'Conductrice · Guédiawaye', img: 'img/av3.png' },
  ];
  qr1 = qr(7);
  qr2 = qr(21);
  stars = '★★★★★';
}
