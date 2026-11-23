import { creerAstre } from './planet.js';

// Distances et rayons affichés comprimés séparément pour garder les astres visibles.
// Diamètres, périodes, excentricités et inclinaisons d'après la fiche planétaire NASA/NSSDCA.
const donneesPlanetes = [
    { id: 'mercury', nom: 'Mercure', texture: 'mercury.jpg', couleur: '#bcb6ad', rayon: 1.04, distance: 25, ua: 0.387, diametre: 4879, periode: 87.97, rotation: 58.65, excentricite: 0.206, inclinaison: 7, azimut: 0.45, angle: 3.9, type: 'Planète rocheuse' },
    { id: 'venus', nom: 'Vénus', texture: 'venus.jpg', couleur: '#eed49c', rayon: 1.77, distance: 41, ua: 0.723, diametre: 12104, periode: 224.70, rotation: 243.02, excentricite: 0.007, inclinaison: 3.4, inclinaisonAxe: 177.4, azimut: 1.1, angle: 1.7, type: 'Planète rocheuse' },
    { id: 'earth', nom: 'Terre', texture: 'fullmapb.jpg', relief: 'bump.jpg', couleur: '#8dc9ff', rayon: 1.84, distance: 58, ua: 1, diametre: 12756, periode: 365.25, rotation: 0.99727, excentricite: 0.017, inclinaison: 0, inclinaisonAxe: 23.4, azimut: 0, angle: 0.52, type: 'Planète rocheuse' },
    { id: 'mars', nom: 'Mars', texture: 'mars.png', couleur: '#f3aa84', rayon: 1.3, distance: 80, ua: 1.524, diametre: 6792, periode: 686.98, rotation: 1.026, excentricite: 0.094, inclinaison: 1.8, inclinaisonAxe: 25.2, azimut: 1.5, angle: 3.4, type: 'Planète rocheuse' },
    { id: 'jupiter', nom: 'Jupiter', texture: 'jupiter.jpg', couleur: '#e9bc9d', rayon: 6.2, distance: 119, ua: 5.204, diametre: 142984, periode: 4331, rotation: 0.4125, excentricite: 0.049, inclinaison: 1.3, inclinaisonAxe: 3.1, azimut: 1.75, angle: 4.53, type: 'Géante gazeuse' },
    { id: 'saturn', nom: 'Saturne', texture: 'saturn.jpg', couleur: '#f2d4a7', rayon: 5.35, distance: 162, ua: 9.572, diametre: 120536, periode: 10747, rotation: 0.4458, excentricite: 0.052, inclinaison: 2.5, inclinaisonAxe: 26.7, azimut: 1.96, angle: 0.59, type: 'Géante gazeuse' },
    { id: 'uranus', nom: 'Uranus', texture: 'uranus.jpg', couleur: '#a0e0e1', rayon: 3.7, distance: 214, ua: 19.164, diametre: 51118, periode: 30589, rotation: 0.7167, excentricite: 0.047, inclinaison: 0.8, inclinaisonAxe: 97.8, azimut: 1.29, angle: 3.61, type: 'Géante glacée' },
    { id: 'neptune', nom: 'Neptune', texture: 'neptune.jpg', couleur: '#9faeff', rayon: 3.6, distance: 270, ua: 30.18, diametre: 49528, periode: 59800, rotation: 0.6708, excentricite: 0.010, inclinaison: 1.8, inclinaisonAxe: 28.3, azimut: 2.3, angle: 4.53, type: 'Géante glacée' },
];
const donneesLune = {
    id: 'moon', nom: 'Lune', texture: 'moon.jpg', relief: 'moon_bump.jpg', couleur: '#d0d6e3',
    rayon: 0.68, distance: 6.7, ua: 0.00257, diametre: 3475, periode: 27.32, rotation: 27.32,
    excentricite: 0.055, inclinaison: 5.1, inclinaisonAxe: 6.7, azimut: 1.6, angle: 0.7,
    type: 'Satellite naturel de la Terre',
};
const donneesSoleil = {
    id: 'sun', nom: 'Soleil', texture: 'sun.jpg', couleur: '#ffc156',
    rayon: 9.6, diametre: 1392700, rotation: 25.4, inclinaisonAxe: 7.25, type: 'Étoile',
};

const TOUR = 2 * Math.PI;

function pointOrbite(astre, E, sortie) {
    sortie.set(
        astre.distance * (Math.cos(E) - astre.excentricite),
        0,
        -astre.distance * Math.sqrt(1 - astre.excentricite ** 2) * Math.sin(E),
    );
}

function creerOrbite(astre, parent) {
    const plan = new THREE.Group();
    plan.rotation.set(THREE.MathUtils.degToRad(astre.inclinaison), astre.azimut, 0, 'YXZ');
    parent.add(plan);
    const points = Array.from({ length: 160 }, (_, i) => {
        const point = new THREE.Vector3();
        pointOrbite(astre, TOUR * i / 160, point);
        return point;
    });
    const trace = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({ color: astre.couleur, transparent: true, opacity: 0.32, depthWrite: false }),
    );
    trace.userData.astre = astre.id;
    plan.add(trace, astre.pivot);
    return trace;
}

function animerOrbite(astre, jour) {
    const M = astre.angle + TOUR * (jour % astre.periode) / astre.periode;
    let E = M;
    // Newton converge rapidement pour les excentricités de cette scène (0 ≤ e ≤ 0,206).
    for (let i = 0; i < 4; i++) {
        E -= (E - astre.excentricite * Math.sin(E) - M) / (1 - astre.excentricite * Math.cos(E));
    }
    pointOrbite(astre, E, astre.pivot.position);
}

export function setupSolarSystem(scene) {
    const sun = creerAstre(donneesSoleil);
    scene.add(sun.pivot);
    const planetes = donneesPlanetes.map(creerAstre);
    const orbites = planetes.map(astre => creerOrbite(astre, scene));
    const earth = planetes.find(astre => astre.id === 'earth');
    const moon = creerAstre(donneesLune);
    // Le centre lunaire suit la translation de la Terre. Sa trajectoire ne tourne pas
    // avec la surface terrestre ou avec le plan incliné de l'équateur.
    orbites.push(creerOrbite(moon, earth.pivot));

    const mobiles = planetes.concat(moon);
    const astres = [sun, ...planetes];
    astres.splice(astres.indexOf(earth) + 1, 0, moon);
    const index = new Map(astres.map(astre => [astre.id, astre]));
    function positionner(jour) {
        for (const astre of mobiles) animerOrbite(astre, jour);
        for (const astre of astres) astre.globe.rotation.y = TOUR * (jour % astre.rotation) / astre.rotation;
    }
    positionner(0);
    return { astres, index, orbites, earth, positionner };
}
