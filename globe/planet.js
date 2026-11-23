let textures;

export function chargerTexture(fichier, couleur = true) {
    textures ||= new THREE.TextureLoader();
    const texture = textures.load(new URL('textures/' + fichier, import.meta.url).href);
    if (couleur) texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = 4;
    return texture;
}

export function creerAstre(donnees) {
    const pivot = new THREE.Group();
    const axe = new THREE.Group();
    axe.rotation.z = THREE.MathUtils.degToRad(donnees.inclinaisonAxe || 0);
    pivot.add(axe);

    const geometrie = new THREE.SphereGeometry(donnees.rayon, 48, 32);
    const options = { map: chargerTexture(donnees.texture) };
    if (donnees.relief) {
        options.bumpMap = chargerTexture(donnees.relief, false);
        options.bumpScale = donnees.rayon * 0.025;
    }
    const materiau = donnees.id === 'sun'
        ? new THREE.MeshBasicMaterial(options)
        : new THREE.MeshPhongMaterial({ ...options, shininess: 6, specular: 0x191919 });
    const globe = new THREE.Mesh(geometrie, materiau);
    globe.name = donnees.nom;
    axe.add(globe);

    if (donnees.id === 'saturn') axe.add(creerAnneaux(donnees.rayon));
    if (donnees.id === 'sun') pivot.add(creerHalo(donnees.rayon));
    return { ...donnees, pivot, globe };
}

function creerAnneaux(rayon) {
    const interne = 1.24 * rayon, externe = 2.32 * rayon;
    const geometrie = new THREE.RingGeometry(interne, externe, 128, 4);
    const { position, uv } = geometrie.attributes;
    // La carte représente le profil radial, de l'intérieur vers l'extérieur.
    for (let i = 0; i < position.count; i++) {
        const r = Math.hypot(position.getX(i), position.getY(i));
        uv.setXY(i, (r - interne) / (externe - interne), 0.5);
    }
    const materiau = new THREE.MeshBasicMaterial({
        map: chargerTexture('saturn-ring.png'), side: THREE.DoubleSide,
        transparent: true, depthWrite: false,
    });
    const anneaux = new THREE.Mesh(geometrie, materiau);
    anneaux.rotation.x = -Math.PI / 2;
    return anneaux;
}

function creerHalo(rayon) {
    const toile = document.createElement('canvas');
    toile.width = toile.height = 128;
    const ctx = toile.getContext('2d');
    const lueur = ctx.createRadialGradient(64, 64, 20, 64, 64, 64);
    lueur.addColorStop(0, 'rgba(255, 184, 72, 0.82)');
    lueur.addColorStop(0.30, 'rgba(255, 162, 42, 0.32)');
    lueur.addColorStop(1, 'rgba(255, 134, 30, 0)');
    ctx.fillStyle = lueur;
    ctx.fillRect(0, 0, 128, 128);
    const materiau = new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(toile), blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const sprite = new THREE.Sprite(materiau);
    sprite.scale.setScalar(rayon * 4.3);
    return sprite;
}
