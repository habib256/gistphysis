export function setupControls(canvas, camera, invalider) {
    const offset = new THREE.Vector3();
    const doigts = new Map();
    const controls = { theta: 0.65, phi: 0.89, distance: 1, minimum: 1, maximum: 1500 };

    function zoom(facteur) {
        controls.distance = THREE.MathUtils.clamp(controls.distance * facteur, controls.minimum, controls.maximum);
        invalider();
    }

    function tourner(dx, dy) {
        controls.theta -= dx * 0.006;
        controls.phi = THREE.MathUtils.clamp(controls.phi - dy * 0.006, 0.06, Math.PI - 0.06);
        invalider();
    }

    canvas.addEventListener('pointerdown', event => {
        if (event.button !== 0 || doigts.size >= 2) return;
        canvas.setPointerCapture(event.pointerId);
        doigts.set(event.pointerId, [event.clientX, event.clientY]);
        canvas.classList.add('glissement');
    });
    canvas.addEventListener('pointermove', event => {
        const ancien = doigts.get(event.pointerId);
        if (!ancien) return;
        const x = event.clientX, y = event.clientY;
        if (doigts.size === 1) {
            tourner(x - ancien[0], y - ancien[1]);
        } else {
            const autre = [...doigts].find(([id]) => id !== event.pointerId)[1];
            const debut = Math.hypot(autre[0] - ancien[0], autre[1] - ancien[1]);
            const fin = Math.hypot(autre[0] - x, autre[1] - y);
            if (debut > 2 && fin > 2) zoom(debut / fin);
        }
        doigts.set(event.pointerId, [x, y]);
    });
    function relacher(event) {
        doigts.delete(event.pointerId);
        if (!doigts.size) canvas.classList.remove('glissement');
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        canvas.addEventListener(type, relacher);
    }

    canvas.addEventListener('wheel', event => {
        event.preventDefault();
        const unite = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 100 : 1;
        const delta = THREE.MathUtils.clamp(event.deltaY * unite * 0.0014, -0.7, 0.7);
        zoom(Math.exp(delta));
    }, { passive: false });

    const clavier = {
        ArrowLeft: () => tourner(-20, 0),
        ArrowRight: () => tourner(20, 0),
        ArrowUp: () => tourner(0, -20),
        ArrowDown: () => tourner(0, 20),
        '+': () => zoom(0.8),
        '=': () => zoom(0.8),
        '-': () => zoom(1.25),
    };
    canvas.addEventListener('keydown', event => {
        const action = clavier[event.key];
        if (!action) return;
        event.preventDefault();
        action();
    });

    function actualiser(cible, referentiel = null) {
        offset.setFromSphericalCoords(controls.distance, controls.phi, controls.theta);
        camera.up.set(0, 1, 0);
        if (referentiel) {
            offset.applyQuaternion(referentiel);
            camera.up.applyQuaternion(referentiel);
        }
        camera.position.copy(cible).add(offset);
        camera.lookAt(cible);
    }
    return { controls, zoom, actualiser };
}
