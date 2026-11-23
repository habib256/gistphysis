import { setupSolarSystem } from './System.js';
import { setupControls } from './Control.js';

const parId = id => document.getElementById(id);
const message = parId('message');

if (!window.THREE) {
    message.textContent = 'La bibliothèque 3D n’a pas pu être chargée. Vérifie la connexion puis recharge la page.';
} else {
    try {
        demarrer();
    } catch (erreur) {
        message.textContent = 'La vue 3D ne peut pas démarrer. Vérifie que WebGL est disponible dans ton navigateur.';
        console.error(erreur);
    }
}

function demarrer() {
    const canvas = parId('scene');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.outputEncoding = THREE.sRGBEncoding;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070a14');
    const camera = new THREE.PerspectiveCamera(48, 1, 0.05, 5000);
    const etoiles = creerEtoiles();
    scene.add(etoiles, new THREE.AmbientLight(0xffffff, 0.23), new THREE.PointLight(0xfff4e2, 1.46));
    const systeme = setupSolarSystem(scene);

    const menu = parId('camera-dropdown');
    const boutonOrbite = parId('toggle-orbits-btn');
    const boutonNoms = parId('toggle-labels');
    const boutonTemps = parId('toggle-time');
    const vitesse = parId('speed');
    const chronometre = parId('elapsed-time');
    const titre = parId('info-titre');
    const description = parId('info-texte');
    const valeurs = parId('info-valeurs');
    const etiquettes = parId('etiquettes');
    const centre = new THREE.Vector3();
    const orientation = new THREE.Quaternion();
    const projection = new THREE.Vector3();
    const origine = new THREE.Vector3();
    const { controls, zoom, actualiser } = setupControls(canvas, camera, invalider);
    const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
    const temps = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

    let cible = 'overview';
    let jour = 0;
    let largeur = 1, hauteur = 1;
    let lecture = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renduNecessaire = true;
    let dernierInstant;
    // Une texture peut finir de charger avec la simulation en pause.
    THREE.DefaultLoadingManager.onLoad = invalider;

    const noms = [];
    for (const astre of systeme.astres) {
        menu.add(new Option(astre.nom, astre.id));
        const etiquette = document.createElement('button');
        etiquette.type = 'button';
        etiquette.className = 'astre';
        etiquette.textContent = astre.nom;
        etiquette.style.setProperty('--astre', astre.couleur);
        etiquette.addEventListener('click', () => {
            choisirVue(astre.id);
            menu.focus();
        });
        etiquettes.appendChild(etiquette);
        noms.push({ astre, etiquette, largeur: etiquette.offsetWidth, hauteur: etiquette.offsetHeight });
    }
    menu.add(new Option('Référentiel du laboratoire', 'lab'));
    menu.addEventListener('change', () => choisirVue(menu.value));
    boutonOrbite.addEventListener('click', () => {
        const afficher = boutonOrbite.getAttribute('aria-pressed') !== 'true';
        boutonOrbite.setAttribute('aria-pressed', afficher);
        invalider();
    });
    boutonNoms.addEventListener('click', () => {
        boutonNoms.setAttribute('aria-pressed', boutonNoms.getAttribute('aria-pressed') !== 'true');
        invalider();
    });
    boutonTemps.addEventListener('click', () => {
        lecture = !lecture;
        actualiserBoutonTemps();
    });
    parId('zoom-in').addEventListener('click', () => zoom(0.8));
    parId('zoom-out').addEventListener('click', () => zoom(1.25));
    parId('reset-view').addEventListener('click', cadrer);
    actualiserBoutonTemps();

    redimensionner();
    if (typeof ResizeObserver !== 'undefined') {
        const observateur = new ResizeObserver(redimensionner);
        observateur.observe(canvas.parentElement);
    } else {
        window.addEventListener('resize', redimensionner);
    }

    document.querySelectorAll('button:disabled, select:disabled').forEach(commande => { commande.disabled = false; });
    message.hidden = true;
    canvas.dataset.ready = 'true';
    requestAnimationFrame(animer);

    function invalider() { renduNecessaire = true; }

    function redimensionner() {
        const { clientWidth, clientHeight } = canvas.parentElement;
        if (!clientWidth || !clientHeight || (clientWidth === largeur && clientHeight === hauteur)) return;
        const premiereTaille = largeur === 1 && hauteur === 1;
        const avant = distanceCadrage();
        largeur = clientWidth;
        hauteur = clientHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(largeur, hauteur, false);
        camera.aspect = largeur / hauteur;
        camera.updateProjectionMatrix();
        if (premiereTaille) cadrer();
        else zoom(distanceCadrage() / avant);
        invalider();
    }

    function astreCible() {
        return cible === 'lab' ? systeme.earth : systeme.index.get(cible);
    }

    function distanceCadrage() {
        const astre = astreCible();
        const rayonVue = astre ? astre.rayon * (astre.id === 'saturn' ? 2.32 : 1) : 280;
        const demiAngleVertical = THREE.MathUtils.degToRad(camera.fov / 2);
        const demiAngleHorizontal = Math.atan(Math.tan(demiAngleVertical) * camera.aspect);
        return rayonVue / Math.sin(Math.min(demiAngleVertical, demiAngleHorizontal)) * (astre ? 1.65 : 1.08);
    }

    function cadrer() {
        const astre = astreCible();
        controls.minimum = astre ? astre.rayon * (astre.id === 'saturn' ? 2.6 : 1.48) : 15;
        controls.maximum = Math.max(1800, 1.5 * distanceCadrage());
        controls.distance = distanceCadrage();
        controls.phi = astre ? 1.04 : 0.72;
        if (cible === 'lab') controls.theta = 0;
        else if (astre && astre.id !== 'sun') {
            astre.pivot.getWorldPosition(centre);
            // Commencer du côté éclairé du globe.
            controls.theta = Math.atan2(-centre.x, -centre.z) + 0.57;
        } else controls.theta = -0.5;
        invalider();
    }

    function choisirVue(id) {
        cible = id;
        menu.value = id;
        const astre = astreCible();
        titre.textContent = cible === 'lab' ? 'Référentiel du laboratoire' : astre?.nom || 'Vue d’ensemble';
        description.textContent = cible === 'lab'
            ? 'La caméra tourne avec la Terre. Observe ce qui se déplace dans ce repère lié à sa surface.'
            : astre?.type || 'Sélectionne un astre pour le suivre et consulter ses caractéristiques.';
        valeurs.replaceChildren();
        valeurs.hidden = !astre;
        if (astre) {
            ajouterValeur('Diamètre', nombre.format(astre.diametre) + ' km');
            if (astre.id === 'moon') ajouterValeur('Distance moyenne à la Terre', '384 400 km');
            else if (astre.ua) ajouterValeur('Distance moyenne au Soleil', nombre.format(astre.ua) + ' UA');
            if (astre.periode) ajouterValeur('Révolution', nombre.format(astre.periode) + ' j');
            ajouterValeur('Rotation', nombre.format(astre.rotation < 2 ? astre.rotation * 24 : astre.rotation)
                + (astre.rotation < 2 ? ' h' : ' j'));
        }
        cadrer();
    }

    function ajouterValeur(nom, valeur) {
        const ligne = document.createElement('div');
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = nom;
        dd.textContent = valeur;
        ligne.append(dt, dd);
        valeurs.appendChild(ligne);
    }

    function actualiserBoutonTemps() {
        boutonTemps.textContent = lecture ? 'Pause' : 'Lire';
        boutonTemps.setAttribute('aria-label', lecture ? 'Mettre le temps en pause' : 'Reprendre le temps');
    }

    function actualiserNoms() {
        const afficher = boutonNoms.getAttribute('aria-pressed') === 'true';
        const suivie = astreCible();
        const limites = [];
        for (const { astre, etiquette, largeur: l, hauteur: h } of noms) {
            // L'intitulé du corps suivi est déjà dans le panneau de données.
            if (!afficher || astre === suivie || (astre.id === 'moon' && cible !== 'earth' && cible !== 'lab')) {
                etiquette.hidden = true;
                continue;
            }
            astre.pivot.getWorldPosition(origine);
            projection.copy(origine).project(camera);
            const x = (projection.x + 1) * largeur / 2;
            const y = (1 - projection.y) * hauteur / 2;
            if (projection.z < -1 || projection.z > 1 || x < 8 || x > largeur - 8 || y < 8 || y > hauteur - 8) {
                etiquette.hidden = true;
                continue;
            }
            const distance = camera.position.distanceTo(origine);
            const rayon = astre.rayon * hauteur / (2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
            const gauche = THREE.MathUtils.clamp(x - l / 2, 4, largeur - l - 4);
            const bas = y - rayon - 7;
            const positions = [bas, y + rayon + h + 7, bas - h - 4];
            const place = positions
                .map(b => ({ g: gauche, d: gauche + l, h: b - h, b }))
                .find(rect => rect.h >= 4 && rect.b <= hauteur - 60 &&
                    !limites.some(r => rect.g < r.d + 4 && r.g < rect.d + 4 && rect.h < r.b + 4 && r.h < rect.b + 4));
            etiquette.hidden = !place;
            if (place) {
                etiquette.style.left = (gauche + l / 2) + 'px';
                etiquette.style.top = place.b + 'px';
                limites.push(place);
            }
        }
    }

    function animer(maintenant) {
        const duree = dernierInstant === undefined ? 0 : Math.min((maintenant - dernierInstant) / 1000, 0.1);
        dernierInstant = maintenant;
        if (lecture) {
            jour += duree * Number(vitesse.value);
            systeme.positionner(jour);
            invalider();
        }
        if (renduNecessaire) {
            const astre = astreCible();
            if (astre) astre.pivot.getWorldPosition(centre);
            else centre.set(0, 0, 0);
            const referentiel = cible === 'lab' ? astre.globe.getWorldQuaternion(orientation) : null;
            actualiser(centre, referentiel);
            etoiles.position.copy(camera.position);
            const afficherOrbites = boutonOrbite.getAttribute('aria-pressed') === 'true';
            for (const trace of systeme.orbites) {
                const traverseAstreSuivi = trace.userData.astre === astre?.id && controls.distance < 16 * astre.rayon;
                trace.visible = afficherOrbites && !traverseAstreSuivi;
            }
            renderer.render(scene, camera);
            actualiserNoms();
            const instant = jour < 1 ? temps.format(jour * 24) + ' h' : temps.format(jour) + ' j';
            if (chronometre.textContent !== instant) chronometre.textContent = instant;
            renduNecessaire = false;
        }
        requestAnimationFrame(animer);
    }
}

function creerEtoiles() {
    const coordonnees = new Float32Array(2400 * 3);
    let graine = 3613;
    const hasard = () => {
        graine = (Math.imul(graine, 1664525) + 1013904223) >>> 0;
        return graine / 4294967296;
    };
    for (let i = 0; i < coordonnees.length; i += 3) {
        const y = 2 * hasard() - 1;
        const azimut = 2 * Math.PI * hasard();
        const horizontal = 2200 * Math.sqrt(1 - y * y);
        coordonnees[i] = horizontal * Math.cos(azimut);
        coordonnees[i + 1] = y * 2200;
        coordonnees[i + 2] = horizontal * Math.sin(azimut);
    }
    const geometrie = new THREE.BufferGeometry();
    geometrie.setAttribute('position', new THREE.BufferAttribute(coordonnees, 3));
    const materiau = new THREE.PointsMaterial({ color: 0xbccce2, size: 1.25, sizeAttenuation: false, transparent: true, opacity: 0.7 });
    return new THREE.Points(geometrie, materiau);
}
