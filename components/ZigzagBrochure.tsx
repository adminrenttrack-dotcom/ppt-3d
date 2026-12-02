'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  MAIN_CHART_TITLE,
  CHART_SECTIONS,
  createPanel1CoverCanvas,
  createPanel2PlantsFunctionCanvas,
  createPanel3CaringPlantsCanvas,
  createPanel4AnimalsFunctionCanvas,
  createPanel5CaringAnimalsCanvas,
  createPanel1BackCanvas,
  createPanel2BackCanvas,
  createPanel3BackCanvas,
  createPanel4BackCanvas,
  createPanel5BackCanvas,
} from '@/lib/brochureTextures';
import {
  createStageFloorCanvas,
  createCurtainCanvas,
  createStageBackdropCanvas,
  createTableclothCanvas,
  createAuditoriumWallCanvas,
} from '@/lib/stageTextures';
import { playPaperRustle, playClickTone } from '@/lib/soundEffects';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Layers,
  ZoomIn,
  ZoomOut,
  Info,
  Compass,
  Eye,
  EyeOff,
  X,
  Leaf,
  Sprout,
  PawPrint,
  Heart,
} from 'lucide-react';

export type FoldMode = 'accordion' | 'unfolded' | 'folded';
export type ActivePanel = 0 | 1 | 2 | 3 | 4 | null;

export default function ZigzagBrochure() {
  const mountRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  // UI States
  const [foldMode, setFoldMode] = useState<FoldMode>('accordion');
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [infoOpen, setInfoOpen] = useState<boolean>(false);
  const [uiCollapsed, setUiCollapsed] = useState<boolean>(false);

  // Keep soundEnabled synced in a ref so toggling sound does not recreate the WebGL scene
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // References for Three.js 5-panel kinematics and camera animation
  const animStateRef = useRef({
    currentAngle1: -0.62,
    targetAngle1: -0.62,
    currentAngle2: 1.24,
    targetAngle2: 1.24,
    currentAngle3: -1.24,
    targetAngle3: -1.24,
    currentAngle4: 1.24,
    targetAngle4: 1.24,
    currentFlipAngle: 0,
    targetFlipAngle: 0,
    targetCamPos: new THREE.Vector3(0, 2.05, 6.2),
    targetLookAt: new THREE.Vector3(0, 1.32, 0),
    autoRotate: false,
    animatingCamera: true,
  });

  useEffect(() => {
    animStateRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  // Handle fold angles & camera target based on foldMode, activePanel, and isFlipped
  const updateTargetAnimation = useCallback(
    (mode: FoldMode, panel: ActivePanel, flipped: boolean) => {
      let a1 = -0.62;
      let a2 = 1.24;
      let a3 = -1.24;
      let a4 = 1.24;
      let camX = 0;
      let camY = 2.05;
      let camZ = 6.2;
      let lookX = 0;
      let lookY = 1.32;
      const lookZ = 0;

      const flipY = flipped ? Math.PI : 0;
      animStateRef.current.targetFlipAngle = flipY;

      if (mode === 'folded') {
        // Completely folded 5-panel booklet
        a1 = -Math.PI + 0.04;
        a2 = Math.PI - 0.05;
        a3 = -Math.PI + 0.05;
        a4 = Math.PI - 0.05;
        camX = 0;
        camY = 1.85;
        camZ = 4.4;
        lookY = 1.26;
      } else if (mode === 'unfolded') {
        // Fully unfolded 5-panel panoramic presentation
        a1 = 0.015;
        a2 = 0.015;
        a3 = 0.015;
        a4 = 0.015;
        camX = 0;
        camY = 1.95;
        camZ = 7.1;
        lookY = 1.28;
      } else {
        // Classic Standing 5-Panel Zigzag Accordion
        a1 = -0.62;
        a2 = 1.24;
        a3 = -1.24;
        a4 = 1.24;
        camX = 0;
        camY = 2.05;
        camZ = 6.2;
        lookY = 1.32;
      }

      // Close-up reading camera for an active selected panel
      if (panel !== null) {
        if (mode === 'folded') {
          a1 = 0.015;
          a2 = 0.015;
          a3 = 0.015;
          a4 = 0.015;
        }

        const panelOffsets =
          mode === 'accordion'
            ? [-1.62, -0.81, 0.0, 0.81, 1.62]
            : [-2.48, -1.24, 0.0, 1.24, 2.48];
        const focusOffset = panelOffsets[panel] ?? 0;
        camX = flipped ? -focusOffset : focusOffset;
        camY = 1.38;
        camZ = mode === 'accordion' ? 2.7 : 2.38;
        lookX = flipped ? -focusOffset : focusOffset;
        lookY = 1.24;
      }

      animStateRef.current.animatingCamera = true;
      animStateRef.current.targetAngle1 = a1;
      animStateRef.current.targetAngle2 = a2;
      animStateRef.current.targetAngle3 = a3;
      animStateRef.current.targetAngle4 = a4;
      animStateRef.current.targetCamPos.set(camX, camY, camZ);
      animStateRef.current.targetLookAt.set(lookX, lookY, lookZ);
    },
    []
  );

  useEffect(() => {
    updateTargetAnimation(foldMode, activePanel, isFlipped);
  }, [foldMode, activePanel, isFlipped, updateTargetAnimation]);

  // Set up Three.js School Stage Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let animationFrameId: number;
    const width =
      container.clientWidth > 0
        ? container.clientWidth
        : typeof window !== 'undefined'
        ? window.innerWidth
        : 1200;
    const height =
      container.clientHeight > 0
        ? container.clientHeight
        : typeof window !== 'undefined'
        ? window.innerHeight
        : 800;

    // 1. Scene & Camera (Warm School Auditorium Stage Atmosphere)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161014);
    scene.fog = new THREE.FogExp2(0x161014, 0.022);

    const aspect = width / height;
    const initialFov = aspect < 1.0 ? Math.min(75, Math.max(45, (45 / aspect) * 0.72)) : 45;
    const camera = new THREE.PerspectiveCamera(initialFov, aspect, 0.1, 100);
    camera.position.set(0, 2.05, 6.2);

    // 2. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    // 3. Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.minDistance = 0.55;
    controls.maxDistance = 14.5;
    controls.target.set(0, 1.32, 0);
    controls.enableZoom = true;
    controls.zoomSpeed = 1.2;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };

    cameraRef.current = camera;
    controlsRef.current = controls;

    controls.addEventListener('start', () => {
      animStateRef.current.animatingCamera = false;
    });

    const onWheel = () => {
      animStateRef.current.animatingCamera = false;
    };
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });

    // 4. Theatrical Yet Crisp & Readable School Stage Lighting
    const ambientLight = new THREE.AmbientLight(0xfff5e8, 0.85);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xfff1d6, 0x2a1812, 0.55);
    scene.add(hemiLight);

    // Front Stage Key Light (bright, even clarity across the zigzag chart)
    const frontKeyLight = new THREE.DirectionalLight(0xfffaf0, 1.85);
    frontKeyLight.position.set(2.5, 6.8, 6.2);
    frontKeyLight.castShadow = true;
    frontKeyLight.shadow.mapSize.width = 2048;
    frontKeyLight.shadow.mapSize.height = 2048;
    frontKeyLight.shadow.camera.near = 0.5;
    frontKeyLight.shadow.camera.far = 30;
    frontKeyLight.shadow.camera.left = -9;
    frontKeyLight.shadow.camera.right = 9;
    frontKeyLight.shadow.camera.top = 9;
    frontKeyLight.shadow.camera.bottom = -9;
    frontKeyLight.shadow.bias = -0.00005;
    frontKeyLight.shadow.normalBias = 0.02;
    scene.add(frontKeyLight);

    // Warm Center Stage Spotlight
    const centerSpot = new THREE.SpotLight(0xffe8b6, 3.2, 22, Math.PI / 4.2, 0.45, 1.0);
    centerSpot.position.set(0, 6.2, 3.2);
    centerSpot.target.position.set(0, 1.2, 0);
    scene.add(centerSpot);
    scene.add(centerSpot.target);

    // Side Stage Fill Spotlights (Warm Gold Left & Cool Daylight Right)
    const leftSpot = new THREE.SpotLight(0xffd79a, 1.9, 20, Math.PI / 3.5, 0.55, 1.1);
    leftSpot.position.set(-5.2, 5.6, 2.8);
    leftSpot.target.position.set(-1.5, 1.0, -1.0);
    scene.add(leftSpot);
    scene.add(leftSpot.target);

    const rightSpot = new THREE.SpotLight(0xffe6cc, 1.9, 20, Math.PI / 3.5, 0.55, 1.1);
    rightSpot.position.set(5.2, 5.6, 2.8);
    rightSpot.target.position.set(1.5, 1.0, -1.0);
    scene.add(rightSpot);
    scene.add(rightSpot.target);

    // Subtle Rim Light behind the chart so the backdrop & curtains glow warmly
    const backdropLight = new THREE.PointLight(0xffd89b, 2.2, 16, 1.4);
    backdropLight.position.set(0, 4.4, -3.4);
    scene.add(backdropLight);

    // ====================================================
    // 5. SCHOOL AUDITORIUM STAGE ENVIRONMENT
    // ====================================================
    const stageGroup = new THREE.Group();
    const STAGE_Y = -1.1; // Top surface of the wooden stage deck
    const AUD_FLOOR_Y = -2.35; // Lower auditorium floor level

    // Generate procedural stage textures
    const stageFloorTex = new THREE.CanvasTexture(createStageFloorCanvas());
    stageFloorTex.colorSpace = THREE.SRGBColorSpace;
    stageFloorTex.wrapS = THREE.RepeatWrapping;
    stageFloorTex.wrapT = THREE.RepeatWrapping;
    stageFloorTex.repeat.set(5, 3);

    const sideCurtainTex = new THREE.CanvasTexture(createCurtainCanvas(false));
    sideCurtainTex.colorSpace = THREE.SRGBColorSpace;
    sideCurtainTex.wrapS = THREE.RepeatWrapping;
    sideCurtainTex.wrapT = THREE.ClampToEdgeWrapping;

    const valanceCurtainTex = new THREE.CanvasTexture(createCurtainCanvas(true));
    valanceCurtainTex.colorSpace = THREE.SRGBColorSpace;
    valanceCurtainTex.wrapS = THREE.RepeatWrapping;
    valanceCurtainTex.wrapT = THREE.ClampToEdgeWrapping;
    valanceCurtainTex.repeat.set(3, 1);

    const backdropTex = new THREE.CanvasTexture(createStageBackdropCanvas());
    backdropTex.colorSpace = THREE.SRGBColorSpace;

    const tableclothTex = new THREE.CanvasTexture(createTableclothCanvas());
    tableclothTex.colorSpace = THREE.SRGBColorSpace;
    tableclothTex.wrapS = THREE.RepeatWrapping;
    tableclothTex.repeat.set(2, 1);

    const audWallTex = new THREE.CanvasTexture(createAuditoriumWallCanvas());
    audWallTex.colorSpace = THREE.SRGBColorSpace;
    audWallTex.wrapS = THREE.RepeatWrapping;
    audWallTex.wrapT = THREE.RepeatWrapping;
    audWallTex.repeat.set(4, 2);

    const stageTextures = [
      stageFloorTex,
      sideCurtainTex,
      valanceCurtainTex,
      backdropTex,
      tableclothTex,
      audWallTex,
    ];

    // 5A. Raised Wooden Stage Deck
    const stageDeckGeo = new THREE.BoxGeometry(18.4, 1.25, 10.2);
    const stageTopMat = new THREE.MeshStandardMaterial({
      map: stageFloorTex,
      roughness: 0.36,
      metalness: 0.08,
    });
    const stageFasciaMat = new THREE.MeshStandardMaterial({
      color: 0x3b1f12,
      roughness: 0.72,
      metalness: 0.06,
    });
    const stageDeck = new THREE.Mesh(stageDeckGeo, [
      stageFasciaMat,
      stageFasciaMat,
      stageTopMat, // +Y top wooden stage surface
      stageFasciaMat,
      stageFasciaMat, // +Z front stage apron wall
      stageFasciaMat,
    ]);
    stageDeck.position.set(0, STAGE_Y - 0.625, -0.9);
    stageDeck.receiveShadow = true;
    stageGroup.add(stageDeck);

    // Brass/Gold Front Stage Edge Trim
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.3,
      metalness: 0.75,
    });
    const stageLipTrim = new THREE.Mesh(new THREE.BoxGeometry(18.45, 0.08, 0.1), goldMat);
    stageLipTrim.position.set(0, STAGE_Y - 0.03, 4.21);
    stageGroup.add(stageLipTrim);

    // Decorative Front Stage Apron Moldings
    const trimLower = new THREE.Mesh(
      new THREE.BoxGeometry(18.45, 0.14, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x261209, roughness: 0.7 })
    );
    trimLower.position.set(0, AUD_FLOOR_Y + 0.07, 4.21);
    stageGroup.add(trimLower);

    // Stage Steps on Far Left & Right Wings
    const stepMat = new THREE.MeshStandardMaterial({
      map: stageFloorTex,
      roughness: 0.45,
    });
    [-7.9, 7.9].forEach((sx) => {
      for (let st = 0; st < 4; st++) {
        const stepH = 0.28;
        const stepY = AUD_FLOOR_Y + stepH * (st + 0.5);
        const stepZ = 5.35 - st * 0.34;
        const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(1.8, stepH, 0.36), stepMat);
        stepMesh.position.set(sx, stepY, stepZ);
        stepMesh.receiveShadow = true;
        stepMesh.castShadow = true;
        stageGroup.add(stepMesh);
      }
    });

    // 5B. Stage Footlights along the Front Lip
    const hoodMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.45,
      metalness: 0.7,
    });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
    for (let i = -4; i <= 4; i++) {
      const fx = i * 1.45;
      const footlight = new THREE.Group();
      footlight.position.set(fx, STAGE_Y + 0.06, 3.92);

      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.2), hoodMat);
      hood.rotation.x = 0.25;
      footlight.add(hood);

      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.05), bulbMat);
      bulb.position.set(0, 0.01, -0.09);
      footlight.add(bulb);

      stageGroup.add(footlight);
    }

    // 5C. Lower Auditorium Floor & Audience Seating Rows
    const audFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 24),
      new THREE.MeshStandardMaterial({ color: 0x211418, roughness: 0.85 })
    );
    audFloor.rotation.x = -Math.PI / 2;
    audFloor.position.set(0, AUD_FLOOR_Y, 10);
    audFloor.receiveShadow = true;
    stageGroup.add(audFloor);

    // Center Red Auditorium Aisle Carpet
    const aisleCarpet = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 14),
      new THREE.MeshStandardMaterial({ color: 0x6b1020, roughness: 0.9 })
    );
    aisleCarpet.rotation.x = -Math.PI / 2;
    aisleCarpet.position.set(0, AUD_FLOOR_Y + 0.01, 10.5);
    stageGroup.add(aisleCarpet);

    // Classic Burgundy School Auditorium Chairs (Left & Right blocks, below stage height)
    const seatVelvetMat = new THREE.MeshStandardMaterial({ color: 0x7f1325, roughness: 0.82 });
    const seatWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2216, roughness: 0.65 });
    const rowZs = [6.4, 8.1, 9.8];
    rowZs.forEach((rz) => {
      [-6.6, -5.4, -4.2, -3.0, -1.9, 1.9, 3.0, 4.2, 5.4, 6.6].forEach((cx) => {
        const chair = new THREE.Group();
        chair.position.set(cx, AUD_FLOOR_Y, rz);

        const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.72), seatVelvetMat);
        seatBase.position.set(0, 0.48, 0);
        chair.add(seatBase);

        const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.68, 0.12), seatVelvetMat);
        seatBack.position.set(0, 0.82, 0.32);
        seatBack.rotation.x = 0.08;
        chair.add(seatBack);

        const legL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.5), seatWoodMat);
        legL.position.set(-0.44, 0.26, 0.05);
        chair.add(legL);

        const legR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.5), seatWoodMat);
        legR.position.set(0.44, 0.26, 0.05);
        chair.add(legR);

        stageGroup.add(chair);
      });
    });

    // 5D. School Stage Backdrop Banner & Rear Stage Wall
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 11),
      new THREE.MeshStandardMaterial({ color: 0x160f12, roughness: 0.92 })
    );
    backWall.position.set(0, 3.2, -5.75);
    stageGroup.add(backWall);

    const backdropGeo = new THREE.PlaneGeometry(13.8, 6.5);
    const backdropMat = new THREE.MeshStandardMaterial({
      map: backdropTex,
      roughness: 0.68,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const backdropBanner = new THREE.Mesh(backdropGeo, backdropMat);
    backdropBanner.position.set(0, 2.35, -5.35);
    stageGroup.add(backdropBanner);

    // Top Gold Hanging Rod for the Backdrop Banner
    const bannerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 14.3, 16), goldMat);
    bannerRod.rotation.z = Math.PI / 2;
    bannerRod.position.set(0, 5.65, -5.3);
    stageGroup.add(bannerRod);

    // 5E. Iconic Crimson Velvet School Stage Curtains (Left, Right, Wings & Valance)
    const velvetMat = new THREE.MeshStandardMaterial({
      map: sideCurtainTex,
      roughness: 0.82,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });

    const valanceMat = new THREE.MeshStandardMaterial({
      map: valanceCurtainTex,
      roughness: 0.82,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });

    // Helper to build lush pleated 3D curtain column
    const createPleatedCurtain = (
      xCenter: number,
      zPos: number,
      widthSpan: number,
      heightSpan: number,
      pleats: number
    ) => {
      const group = new THREE.Group();
      const pleatRadius = widthSpan / (pleats * 1.45);
      for (let i = 0; i < pleats; i++) {
        const px = -widthSpan / 2 + (i + 0.5) * (widthSpan / pleats);
        const cyl = new THREE.Mesh(
          new THREE.CylinderGeometry(pleatRadius, pleatRadius * 1.08, heightSpan, 14),
          velvetMat
        );
        cyl.position.set(px, STAGE_Y + heightSpan / 2, (i % 2) * 0.09);
        cyl.castShadow = true;
        cyl.receiveShadow = true;
        group.add(cyl);
      }
      group.position.set(xCenter, 0, zPos);
      return group;
    };

    // Main Front Proscenium Side Curtains
    stageGroup.add(createPleatedCurtain(-7.8, 3.25, 2.8, 7.6, 6));
    stageGroup.add(createPleatedCurtain(7.8, 3.25, 2.8, 7.6, 6));

    // Gold Curtain Tie-Back Ropes on Front Side Curtains
    [-7.3, 7.3].forEach((tx) => {
      const tieRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.055, 12, 28, Math.PI), goldMat);
      tieRing.position.set(tx, 1.35, 3.35);
      tieRing.rotation.x = Math.PI / 2;
      tieRing.rotation.z = tx < 0 ? -0.45 : Math.PI + 0.45;
      stageGroup.add(tieRing);
    });

    // Mid-Stage Wing Curtains (Stage Legs) for theatrical depth
    stageGroup.add(createPleatedCurtain(-7.8, -1.3, 2.1, 7.2, 4));
    stageGroup.add(createPleatedCurtain(7.8, -1.3, 2.1, 7.2, 4));

    // Grand Top Valance / Header Curtain with Gold Fringe
    const valance = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 1.85), valanceMat);
    valance.position.set(0, 5.55, 3.55);
    stageGroup.add(valance);

    // Subtle curved scalloped valance depth panel behind top valance
    const valanceBack = new THREE.Mesh(new THREE.BoxGeometry(18.6, 1.5, 0.25), velvetMat);
    valanceBack.position.set(0, 5.75, 3.38);
    stageGroup.add(valanceBack);

    // 5F. Proscenium Arch Frame & Auditorium Acoustic Side Walls
    const archMat = new THREE.MeshStandardMaterial({ color: 0x3a2318, roughness: 0.65 });
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 8.8, 0.9), archMat);
    leftPillar.position.set(-9.4, 2.1, 3.7);
    stageGroup.add(leftPillar);

    const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 8.8, 0.9), archMat);
    rightPillar.position.set(9.4, 2.1, 3.7);
    stageGroup.add(rightPillar);

    const topArchBeam = new THREE.Mesh(new THREE.BoxGeometry(20.0, 1.1, 1.0), archMat);
    topArchBeam.position.set(0, 6.75, 3.7);
    stageGroup.add(topArchBeam);

    // Gold decorative molding stripes on proscenium pillars
    [-8.83, 8.83].forEach((gx) => {
      const pillarGold = new THREE.Mesh(new THREE.BoxGeometry(0.08, 8.2, 0.95), goldMat);
      pillarGold.position.set(gx, 2.1, 3.7);
      stageGroup.add(pillarGold);
    });

    // Acoustic Slatted Auditorium Side Walls
    const audWallMat = new THREE.MeshStandardMaterial({ map: audWallTex, roughness: 0.85 });
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 11), audWallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-10.1, 2.8, 3.2);
    stageGroup.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 11), audWallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(10.1, 2.8, 3.2);
    stageGroup.add(rightWall);

    // 5G. Overhead Stage Lighting Rig / Truss & Spotlight Cans + Soft Light Cones
    const trussMat = new THREE.MeshStandardMaterial({
      color: 0x1e2026,
      roughness: 0.4,
      metalness: 0.8,
    });
    const trussBar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 15.6, 14), trussMat);
    trussBar.rotation.z = Math.PI / 2;
    trussBar.position.set(0, 5.25, 2.45);
    stageGroup.add(trussBar);

    const spotXs = [-4.6, -2.3, 0, 2.3, 4.6];
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffe8b0,
      transparent: true,
      opacity: 0.042,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    spotXs.forEach((sx) => {
      const fixture = new THREE.Group();
      fixture.position.set(sx, 5.05, 2.45);

      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.42, 16), trussMat);
      can.rotation.x = 0.55;
      can.rotation.z = -sx * 0.05;
      fixture.add(can);

      const lens = new THREE.Mesh(
        new THREE.CircleGeometry(0.15, 16),
        new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
      );
      lens.position.set(sx * -0.02, -0.18, -0.11);
      lens.rotation.x = Math.PI / 2 + 0.55;
      fixture.add(lens);

      // Soft volumetric light cone
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.55, 5.4, 24, 1, true), beamMat);
      cone.position.set(-sx * 0.14, -2.35, -1.25);
      cone.rotation.x = 0.48;
      cone.rotation.z = -sx * 0.05;
      fixture.add(cone);

      stageGroup.add(fixture);
    });

    // 5H. School Stage Props (Positioned cleanly away from the center Zigzag Chart)

    // 1. Wooden School Podium / Lectern (Stage Left)
    const podiumGroup = new THREE.Group();
    podiumGroup.position.set(-5.0, STAGE_Y, 1.35);
    podiumGroup.rotation.y = 0.28;

    const podiumWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3317, roughness: 0.52 });
    const podiumBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.72), podiumWoodMat);
    podiumBase.position.set(0, 0.05, 0);
    podiumBase.castShadow = true;
    podiumGroup.add(podiumBase);

    const podiumBody = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.28, 0.46), podiumWoodMat);
    podiumBody.position.set(0, 0.72, 0);
    podiumBody.castShadow = true;
    podiumGroup.add(podiumBody);

    const podiumCrestBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.04), goldMat);
    podiumCrestBar.position.set(0, 1.05, 0.24);
    podiumGroup.add(podiumCrestBar);

    const podiumTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.07, 0.64), podiumWoodMat);
    podiumTop.position.set(0, 1.4, 0.04);
    podiumTop.rotation.x = -0.22;
    podiumTop.castShadow = true;
    podiumGroup.add(podiumTop);

    // Gooseneck microphone on lectern
    const micStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8),
      trussMat
    );
    micStem.position.set(0.24, 1.56, 0.02);
    micStem.rotation.x = 0.2;
    podiumGroup.add(micStem);

    const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), trussMat);
    micHead.position.set(0.24, 1.72, 0.06);
    podiumGroup.add(micHead);

    stageGroup.add(podiumGroup);

    // 2. Standing Stage Microphone (Stage Right)
    const micStandGroup = new THREE.Group();
    micStandGroup.position.set(4.95, STAGE_Y, 1.55);

    const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.05, 20), trussMat);
    standBase.position.set(0, 0.025, 0);
    standBase.castShadow = true;
    micStandGroup.add(standBase);

    const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.68, 12), trussMat);
    standPole.position.set(0, 0.86, 0);
    standPole.castShadow = true;
    micStandGroup.add(standPole);

    const micCapsule = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.3 })
    );
    micCapsule.position.set(0, 1.72, 0.04);
    micStandGroup.add(micCapsule);

    stageGroup.add(micStandGroup);

    // 3. Stage Floor Wedge Speakers (Far Front Corners)
    const speakerMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.75 });
    const grilleMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.5,
      metalness: 0.6,
    });
    [
      { x: -6.1, rotY: 0.45 },
      { x: 6.1, rotY: -0.45 },
    ].forEach(({ x, rotY }) => {
      const wedge = new THREE.Group();
      wedge.position.set(x, STAGE_Y, 2.75);
      wedge.rotation.y = rotY;

      const box = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.42, 0.52), speakerMat);
      box.position.set(0, 0.21, 0);
      box.rotation.x = -0.35;
      box.castShadow = true;
      wedge.add(box);

      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.32, 0.04), grilleMat);
      grille.position.set(0, 0.25, -0.24);
      grille.rotation.x = -0.35;
      wedge.add(grille);

      stageGroup.add(wedge);
    });

    // 4. Ornamental Potted School Stage Plants (Flanking Stage Left & Right)
    const potMat = new THREE.MeshStandardMaterial({ color: 0x9a4826, roughness: 0.78 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x2c1b12, roughness: 0.95 });
    const leafDarkMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.6 });
    const leafBrightMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55 });

    const createStagePlant = (px: number, pz: number, scale = 1.0) => {
      const plant = new THREE.Group();
      plant.position.set(px, STAGE_Y, pz);
      plant.scale.setScalar(scale);

      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.26, 0.54, 16), potMat);
      pot.position.set(0, 0.27, 0);
      pot.castShadow = true;
      plant.add(pot);

      const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.38, 0.08, 16), potMat);
      potRim.position.set(0, 0.54, 0);
      plant.add(potRim);

      const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 16), soilMat);
      soil.position.set(0, 0.55, 0);
      plant.add(soil);

      // Stylized lush botanical fern/palm fronds
      for (let f = 0; f < 9; f++) {
        const angle = (f / 9) * Math.PI * 2;
        const frondH = 0.72 + (f % 3) * 0.16;
        const frond = new THREE.Mesh(
          new THREE.ConeGeometry(0.17, frondH, 6),
          f % 2 === 0 ? leafDarkMat : leafBrightMat
        );
        frond.position.set(
          Math.cos(angle) * 0.22,
          0.58 + frondH * 0.38,
          Math.sin(angle) * 0.22
        );
        frond.rotation.z = -Math.cos(angle) * 0.52;
        frond.rotation.x = Math.sin(angle) * 0.52;
        frond.castShadow = true;
        plant.add(frond);
      }

      // Tall central leaf plume
      const centerLeaf = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 7), leafBrightMat);
      centerLeaf.position.set(0, 1.02, 0);
      plant.add(centerLeaf);

      return plant;
    };

    stageGroup.add(createStagePlant(-5.7, -3.3, 1.25));
    stageGroup.add(createStagePlant(5.7, -3.3, 1.25));
    stageGroup.add(createStagePlant(-6.6, 0.3, 1.05));
    stageGroup.add(createStagePlant(6.6, 0.3, 1.05));

    // 5I. CENTER STAGE PRESENTATION TABLE (Draped in School Stage Tablecloth)
    const mainTable = new THREE.Group();
    const tableW = 7.3;
    const tableD = 2.65;
    const tableTopY = 0.12;
    const tableHeight = tableTopY - STAGE_Y; // 1.22 units standing cleanly on STAGE_Y

    // Draped tablecloth skirt body
    const skirtMat = new THREE.MeshStandardMaterial({
      map: tableclothTex,
      roughness: 0.75,
      metalness: 0.05,
    });
    const tableTopMat = new THREE.MeshStandardMaterial({
      color: 0x5c101b,
      roughness: 0.65,
      metalness: 0.05,
    });
    const tableSkirt = new THREE.Mesh(
      new THREE.BoxGeometry(tableW, tableHeight - 0.04, tableD),
      [skirtMat, skirtMat, tableTopMat, tableTopMat, skirtMat, skirtMat]
    );
    tableSkirt.position.set(0, STAGE_Y + (tableHeight - 0.04) / 2, 0);
    tableSkirt.castShadow = true;
    tableSkirt.receiveShadow = true;
    mainTable.add(tableSkirt);

    // Polished wooden/gold display mat on top of the presentation table
    const displayMatTop = new THREE.Mesh(
      new THREE.BoxGeometry(tableW + 0.08, 0.05, tableD + 0.08),
      new THREE.MeshStandardMaterial({
        color: 0x451a03,
        roughness: 0.45,
        metalness: 0.08,
      })
    );
    displayMatTop.position.set(0, tableTopY - 0.025, 0);
    displayMatTop.receiveShadow = true;
    mainTable.add(displayMatTop);

    // Subtle gold trim strip around the front edge of the tabletop
    const tableGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(tableW + 0.1, 0.025, 0.03), goldMat);
    tableGoldTrim.position.set(0, tableTopY - 0.025, tableD / 2 + 0.045);
    mainTable.add(tableGoldTrim);

    stageGroup.add(mainTable);
    scene.add(stageGroup);

    // ====================================================
    // 6. BUILD THE 5-PANEL ZIGZAG ACCORDION CHART MODEL
    // ====================================================
    const panelWidth = 1.24;
    const panelHeight = 2.3;
    const panelDepth = 0.014;

    const frontTex0 = new THREE.CanvasTexture(createPanel1CoverCanvas());
    const frontTex1 = new THREE.CanvasTexture(createPanel2PlantsFunctionCanvas());
    const frontTex2 = new THREE.CanvasTexture(createPanel3CaringPlantsCanvas());
    const frontTex3 = new THREE.CanvasTexture(createPanel4AnimalsFunctionCanvas());
    const frontTex4 = new THREE.CanvasTexture(createPanel5CaringAnimalsCanvas());

    const backTex0 = new THREE.CanvasTexture(createPanel1BackCanvas());
    const backTex1 = new THREE.CanvasTexture(createPanel2BackCanvas());
    const backTex2 = new THREE.CanvasTexture(createPanel3BackCanvas());
    const backTex3 = new THREE.CanvasTexture(createPanel4BackCanvas());
    const backTex4 = new THREE.CanvasTexture(createPanel5BackCanvas());

    const panelTextures = [
      frontTex0,
      frontTex1,
      frontTex2,
      frontTex3,
      frontTex4,
      backTex0,
      backTex1,
      backTex2,
      backTex3,
      backTex4,
    ];

    panelTextures.forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    });

    const edgeMaterial = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.65,
      metalness: 0.04,
    });

    const createPanelMaterials = (frontTex: THREE.CanvasTexture, backTex: THREE.CanvasTexture) => {
      const frontMat = new THREE.MeshStandardMaterial({
        map: frontTex,
        roughness: 0.58,
        metalness: 0.03,
      });
      const backMat = new THREE.MeshStandardMaterial({
        map: backTex,
        roughness: 0.58,
        metalness: 0.03,
      });
      return [
        edgeMaterial, // +X
        edgeMaterial, // -X
        edgeMaterial, // +Y
        edgeMaterial, // -Y
        frontMat,     // +Z Front
        backMat,      // -Z Back
      ];
    };

    const panelBoxGeo = new THREE.BoxGeometry(panelWidth, panelHeight, panelDepth);

    // Root Chart Object resting cleanly on top of the stage presentation table
    const brochureRoot = new THREE.Group();
    brochureRoot.position.set(0, panelHeight / 2 + tableTopY, 0);

    const flipContainer = new THREE.Group();
    brochureRoot.add(flipContainer);

    // Panel 0: Cover & Overview
    const panel0 = new THREE.Mesh(panelBoxGeo, createPanelMaterials(frontTex0, backTex0));
    panel0.castShadow = true;
    panel0.receiveShadow = true;
    panel0.userData = { panelIndex: 0 };
    flipContainer.add(panel0);

    // Hinge 1 -> Panel 1: Plant's Function
    const hinge1 = new THREE.Group();
    hinge1.position.set(panelWidth / 2, 0, 0);
    panel0.add(hinge1);

    const panel1 = new THREE.Mesh(panelBoxGeo, createPanelMaterials(frontTex1, backTex1));
    panel1.position.set(panelWidth / 2, 0, 0);
    panel1.castShadow = true;
    panel1.receiveShadow = true;
    panel1.userData = { panelIndex: 1 };
    hinge1.add(panel1);

    // Hinge 2 -> Panel 2: Caring for Plants
    const hinge2 = new THREE.Group();
    hinge2.position.set(panelWidth, 0, 0);
    hinge1.add(hinge2);

    const panel2 = new THREE.Mesh(panelBoxGeo, createPanelMaterials(frontTex2, backTex2));
    panel2.position.set(panelWidth / 2, 0, 0);
    panel2.castShadow = true;
    panel2.receiveShadow = true;
    panel2.userData = { panelIndex: 2 };
    hinge2.add(panel2);

    // Hinge 3 -> Panel 3: Animals Function
    const hinge3 = new THREE.Group();
    hinge3.position.set(panelWidth, 0, 0);
    hinge2.add(hinge3);

    const panel3 = new THREE.Mesh(panelBoxGeo, createPanelMaterials(frontTex3, backTex3));
    panel3.position.set(panelWidth / 2, 0, 0);
    panel3.castShadow = true;
    panel3.receiveShadow = true;
    panel3.userData = { panelIndex: 3 };
    hinge3.add(panel3);

    // Hinge 4 -> Panel 4: Caring for Animals
    const hinge4 = new THREE.Group();
    hinge4.position.set(panelWidth, 0, 0);
    hinge3.add(hinge4);

    const panel4 = new THREE.Mesh(panelBoxGeo, createPanelMaterials(frontTex4, backTex4));
    panel4.position.set(panelWidth / 2, 0, 0);
    panel4.castShadow = true;
    panel4.receiveShadow = true;
    panel4.userData = { panelIndex: 4 };
    hinge4.add(panel4);

    scene.add(brochureRoot);

    // ====================================================
    // 7. Raycasting for Click & Touch Interactions
    // ====================================================
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const interactivePanels = [panel0, panel1, panel2, panel3, panel4];

    const onPointerMove = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(interactivePanels, false);
      renderer.domElement.style.cursor = intersects.length > 0 ? 'pointer' : 'grab';
    };

    const onPointerDown = () => {
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerUp = () => {
      renderer.domElement.style.cursor = 'grab';
    };

    const onClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(interactivePanels, false);
      if (intersects.length > 0) {
        const hit = intersects[0].object as THREE.Mesh;
        const pIndex = hit.userData.panelIndex as ActivePanel;
        setActivePanel((prev) => (prev === pIndex ? null : pIndex));
        if (soundEnabledRef.current) playClickTone();
      }
    };

    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchStartTime = Date.now();
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.changedTouches.length === 1 && Date.now() - touchStartTime < 350) {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.hypot(dx, dy) < 14) {
          const rect = renderer.domElement.getBoundingClientRect();
          mouse.x = ((e.changedTouches[0].clientX - rect.left) / rect.width) * 2 - 1;
          mouse.y = -((e.changedTouches[0].clientY - rect.top) / rect.height) * 2 + 1;

          raycaster.setFromCamera(mouse, camera);
          const intersects = raycaster.intersectObjects(interactivePanels, false);
          if (intersects.length > 0) {
            const hit = intersects[0].object as THREE.Mesh;
            const pIndex = hit.userData.panelIndex as ActivePanel;
            setActivePanel((prev) => (prev === pIndex ? null : pIndex));
            if (soundEnabledRef.current) playClickTone();
          }
        }
      }
    };

    renderer.domElement.addEventListener('mousemove', onPointerMove);
    renderer.domElement.addEventListener('mousedown', onPointerDown);
    renderer.domElement.addEventListener('mouseup', onPointerUp);
    renderer.domElement.addEventListener('click', onClick);
    renderer.domElement.addEventListener('touchstart', onTouchStart, { passive: true });
    renderer.domElement.addEventListener('touchend', onTouchEnd, { passive: true });

    // 8. Responsive Resize & FOV handler
    const handleResize = () => {
      if (!container) return;
      const w =
        container.clientWidth > 0
          ? container.clientWidth
          : typeof window !== 'undefined'
          ? window.innerWidth
          : 1200;
      const h =
        container.clientHeight > 0
          ? container.clientHeight
          : typeof window !== 'undefined'
          ? window.innerHeight
          : 800;
      if (w > 0 && h > 0) {
        const a = w / h;
        camera.aspect = a;
        camera.fov = a < 1.0 ? Math.min(75, Math.max(45, (45 / a) * 0.72)) : 45;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    window.addEventListener('resize', handleResize);
    requestAnimationFrame(handleResize);

    // 9. Animation Loop
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);

      const s = animStateRef.current;
      const lerpSpeed = 5.2 * delta;

      s.currentAngle1 = THREE.MathUtils.lerp(s.currentAngle1, s.targetAngle1, lerpSpeed);
      s.currentAngle2 = THREE.MathUtils.lerp(s.currentAngle2, s.targetAngle2, lerpSpeed);
      s.currentAngle3 = THREE.MathUtils.lerp(s.currentAngle3, s.targetAngle3, lerpSpeed);
      s.currentAngle4 = THREE.MathUtils.lerp(s.currentAngle4, s.targetAngle4, lerpSpeed);
      s.currentFlipAngle = THREE.MathUtils.lerp(s.currentFlipAngle, s.targetFlipAngle, lerpSpeed);

      hinge1.rotation.y = s.currentAngle1;
      hinge2.rotation.y = s.currentAngle2;
      hinge3.rotation.y = s.currentAngle3;
      hinge4.rotation.y = s.currentAngle4;
      flipContainer.rotation.y = s.currentFlipAngle;

      // Dynamic Auto-Centering of all 5 panels
      const t1 = s.currentAngle1;
      const t2 = s.currentAngle2;
      const t3 = s.currentAngle3;
      const t4 = s.currentAngle4;

      const p0x = 0;
      const p0z = 0;

      const p1x = panelWidth / 2 + (panelWidth / 2) * Math.cos(t1);
      const p1z = (panelWidth / 2) * Math.sin(t1);

      const p2x =
        panelWidth / 2 + panelWidth * Math.cos(t1) + (panelWidth / 2) * Math.cos(t1 + t2);
      const p2z = panelWidth * Math.sin(t1) + (panelWidth / 2) * Math.sin(t1 + t2);

      const p3x =
        panelWidth / 2 +
        panelWidth * Math.cos(t1) +
        panelWidth * Math.cos(t1 + t2) +
        (panelWidth / 2) * Math.cos(t1 + t2 + t3);
      const p3z =
        panelWidth * Math.sin(t1) +
        panelWidth * Math.sin(t1 + t2) +
        (panelWidth / 2) * Math.sin(t1 + t2 + t3);

      const p4x =
        panelWidth / 2 +
        panelWidth * Math.cos(t1) +
        panelWidth * Math.cos(t1 + t2) +
        panelWidth * Math.cos(t1 + t2 + t3) +
        (panelWidth / 2) * Math.cos(t1 + t2 + t3 + t4);
      const p4z =
        panelWidth * Math.sin(t1) +
        panelWidth * Math.sin(t1 + t2) +
        panelWidth * Math.sin(t1 + t2 + t3) +
        (panelWidth / 2) * Math.sin(t1 + t2 + t3 + t4);

      const avgX = (p0x + p1x + p2x + p3x + p4x) / 5;
      const avgZ = (p0z + p1z + p2z + p3z + p4z) / 5;

      const rotatedCenterX =
        avgX * Math.cos(s.currentFlipAngle) + avgZ * Math.sin(s.currentFlipAngle);
      const rotatedCenterZ =
        -avgX * Math.sin(s.currentFlipAngle) + avgZ * Math.cos(s.currentFlipAngle);

      brochureRoot.position.x = THREE.MathUtils.lerp(
        brochureRoot.position.x,
        -rotatedCenterX,
        lerpSpeed
      );
      brochureRoot.position.z = THREE.MathUtils.lerp(
        brochureRoot.position.z,
        -rotatedCenterZ,
        lerpSpeed
      );

      if (s.animatingCamera) {
        camera.position.lerp(s.targetCamPos, 4.2 * delta);
        controls.target.lerp(s.targetLookAt, 4.2 * delta);

        if (
          camera.position.distanceTo(s.targetCamPos) < 0.015 &&
          controls.target.distanceTo(s.targetLookAt) < 0.015
        ) {
          camera.position.copy(s.targetCamPos);
          controls.target.copy(s.targetLookAt);
          s.animatingCamera = false;
        }
      }

      controls.autoRotate = s.autoRotate;
      controls.autoRotateSpeed = 1.1;

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // Clean up
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('mousemove', onPointerMove);
      renderer.domElement.removeEventListener('mousedown', onPointerDown);
      renderer.domElement.removeEventListener('mouseup', onPointerUp);
      renderer.domElement.removeEventListener('click', onClick);
      renderer.domElement.removeEventListener('touchstart', onTouchStart);
      renderer.domElement.removeEventListener('touchend', onTouchEnd);
      renderer.domElement.removeEventListener('wheel', onWheel);

      cameraRef.current = null;
      controlsRef.current = null;

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      panelTextures.forEach((t) => t.dispose());
      stageTextures.forEach((t) => t.dispose());
    };
  }, []);

  // Action Handlers
  const handleToggleFold = (newMode: FoldMode) => {
    setFoldMode(newMode);
    setActivePanel(null);
    if (soundEnabled) playPaperRustle(1.2);
    if (newMode === 'unfolded') {
      confetti({
        particleCount: 45,
        spread: 65,
        origin: { y: 0.8 },
        colors: ['#34d399', '#2dd4bf', '#fbbf24', '#fb7185', '#fef08a'],
      });
    }
  };

  const handleSelectPanel = (panelIndex: ActivePanel) => {
    setActivePanel(panelIndex);
    if (soundEnabled) playClickTone();
  };

  const handleToggleFlip = () => {
    setIsFlipped((prev) => !prev);
    if (soundEnabled) playPaperRustle(0.9);
  };

  const handleResetCamera = () => {
    setActivePanel(null);
    setIsFlipped(false);
    setFoldMode('accordion');
    if (soundEnabled) playClickTone();
  };

  const handleZoom = (direction: 'in' | 'out') => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    const dir = new THREE.Vector3().subVectors(controls.target, camera.position).normalize();
    const step = direction === 'in' ? 0.9 : -0.9;
    const newCamPos = camera.position.clone().addScaledVector(dir, step);
    const dist = newCamPos.distanceTo(controls.target);
    if (dist >= 0.55 && dist <= 13.0) {
      animStateRef.current.targetCamPos.copy(newCamPos);
      animStateRef.current.targetLookAt.copy(controls.target);
      animStateRef.current.animatingCamera = true;
    }
    if (soundEnabled) playClickTone();
  };

  const currentSection =
    activePanel !== null && activePanel > 0 ? CHART_SECTIONS[activePanel - 1] : null;

  return (
    <div
      className="relative w-full h-full min-h-screen bg-slate-950 text-white overflow-hidden select-none font-sans"
      style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}
    >
      {/* 3D WebGL Canvas Mount Container */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }}
      />

      {/* Top Header & Project Brand Pill */}
      <header
        className="absolute top-2 sm:top-4 left-2 sm:left-4 right-2 sm:right-4 z-20 flex items-center justify-between pointer-events-none gap-2"
        style={{ position: 'absolute', top: '10px', left: '10px', right: '10px', zIndex: 20 }}
      >
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 bg-black/75 backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-2xl border border-amber-500/30 shadow-lg shadow-amber-950/20 max-w-[55%] sm:max-w-none">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-amber-500 via-emerald-600 to-teal-600 flex items-center justify-center shadow-md flex-shrink-0">
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className="text-xs sm:text-sm font-bold tracking-wide text-amber-100 uppercase truncate">
                Animals & Plant’s Function
              </h1>
              <span className="px-1.5 py-0.5 text-[9px] sm:text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full hidden md:inline">
                5-Panel 3D Zigzag
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-400 hidden sm:block truncate">
              Interactive 3D Presentation Chart • School Auditorium Stage
            </p>
          </div>
        </div>

        {/* Quick Toolbar (Sound, Auto-Orbit, Zoom, Flip, Info) */}
        <div
          className="pointer-events-auto flex items-center gap-1 sm:gap-2 bg-black/75 backdrop-blur-md p-1 sm:p-1.5 rounded-2xl border border-white/10 shadow-lg flex-shrink-0"
          style={{ pointerEvents: 'auto' }}
        >
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            style={{ pointerEvents: 'auto', cursor: 'pointer' }}
            title={soundEnabled ? 'Mute Sound FX' : 'Enable Sound FX'}
            className="p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setAutoRotate((prev) => !prev);
              if (soundEnabled) playClickTone();
            }}
            style={{ pointerEvents: 'auto', cursor: 'pointer' }}
            title={autoRotate ? 'Stop Orbiting' : 'Auto-Orbit Scene'}
            className={`p-1.5 sm:p-2 rounded-xl transition ${
              autoRotate
                ? 'bg-amber-600/30 text-amber-300 border border-amber-500/40'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          <button
            type="button"
            onClick={() => handleZoom('in')}
            style={{ pointerEvents: 'auto', cursor: 'pointer' }}
            title="Zoom In to Read"
            className="p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-sky-300 hover:bg-white/10 transition"
          >
            <ZoomIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400" />
          </button>

          <button
            type="button"
            onClick={() => handleZoom('out')}
            style={{ pointerEvents: 'auto', cursor: 'pointer' }}
            title="Zoom Out"
            className="p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition"
          >
            <ZoomOut className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={handleToggleFlip}
            style={{ pointerEvents: 'auto', cursor: 'pointer' }}
            title="Flip Front / Back"
            className={`px-2 sm:px-2.5 py-1 sm:py-1.5 text-xs font-semibold rounded-xl flex items-center gap-1 sm:gap-1.5 transition ${
              isFlipped
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <RotateCcw
              className={`w-3.5 h-3.5 transition-transform duration-500 ${
                isFlipped ? 'rotate-180' : ''
              }`}
            />
            <span className="hidden sm:inline">{isFlipped ? 'Back View' : 'Flip Side'}</span>
          </button>

          <button
            type="button"
            onClick={() => setInfoOpen((prev) => !prev)}
            style={{ pointerEvents: 'auto', cursor: 'pointer' }}
            title="Toggle Chart Text Reader"
            className={`p-1.5 sm:p-2 rounded-xl transition ${
              infoOpen ? 'bg-amber-500 text-white' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </header>

      {/* Main Accordion Action Bar (Bottom Floating HUD) */}
      <div
        className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 pointer-events-none w-[calc(100vw-1rem)] sm:w-auto max-w-[calc(100vw-1rem)] sm:max-w-[calc(100vw-2rem)]"
        style={{
          position: 'absolute',
          bottom: '10px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 20,
        }}
      >
        {uiCollapsed ? (
          <button
            onClick={() => setUiCollapsed(false)}
            className="pointer-events-auto flex items-center gap-1.5 bg-black/80 backdrop-blur-xl px-3.5 py-1.5 rounded-2xl border border-amber-500/40 text-xs font-semibold text-amber-300 shadow-2xl hover:bg-black/90 hover:scale-105 transition"
          >
            <Eye className="w-3.5 h-3.5 text-amber-400" />
            <span>Show Controls</span>
          </button>
        ) : (
          <div className="pointer-events-auto bg-black/85 backdrop-blur-xl px-2 sm:px-3 py-1.5 sm:py-2 rounded-2xl border border-amber-500/30 shadow-2xl flex flex-col items-center gap-1.5 w-full">
            {/* Top Row: 5 Panels Selector */}
            <div className="flex items-center gap-1 overflow-x-auto max-w-full py-0.5 scrollbar-none justify-start sm:justify-center w-full">
              <button
                onClick={() => handleSelectPanel(0)}
                className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center gap-1 transition whitespace-nowrap flex-shrink-0 ${
                  activePanel === 0
                    ? 'bg-gradient-to-r from-amber-600 to-emerald-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
                <span className="hidden sm:inline">{isFlipped ? 'Back 1' : 'P1: Title Cover'}</span>
                <span className="sm:hidden">P1</span>
              </button>

              <button
                onClick={() => handleSelectPanel(1)}
                className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center gap-1 transition whitespace-nowrap flex-shrink-0 ${
                  activePanel === 1
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Leaf className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0" />
                <span className="hidden sm:inline">
                  {isFlipped ? 'Back 2' : 'P2: Plant’s Function'}
                </span>
                <span className="sm:hidden">P2</span>
              </button>

              <button
                onClick={() => handleSelectPanel(2)}
                className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center gap-1 transition whitespace-nowrap flex-shrink-0 ${
                  activePanel === 2
                    ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Sprout className="w-3.5 h-3.5 text-teal-300 flex-shrink-0" />
                <span className="hidden sm:inline">
                  {isFlipped ? 'Back 3' : 'P3: Caring for Plants'}
                </span>
                <span className="sm:hidden">P3</span>
              </button>

              <button
                onClick={() => handleSelectPanel(3)}
                className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center gap-1 transition whitespace-nowrap flex-shrink-0 ${
                  activePanel === 3
                    ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <PawPrint className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
                <span className="hidden sm:inline">
                  {isFlipped ? 'Back 4' : 'P4: Animals Function'}
                </span>
                <span className="sm:hidden">P4</span>
              </button>

              <button
                onClick={() => handleSelectPanel(4)}
                className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center gap-1 transition whitespace-nowrap flex-shrink-0 ${
                  activePanel === 4
                    ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Heart className="w-3.5 h-3.5 text-rose-300 flex-shrink-0" />
                <span className="hidden sm:inline">
                  {isFlipped ? 'Back 5' : 'P5: Caring for Animals'}
                </span>
                <span className="sm:hidden">P5</span>
              </button>
            </div>

            {/* Bottom Row: Fold Actions & Quick Controls */}
            <div className="flex items-center justify-between w-full pt-1.5 border-t border-white/10 gap-1.5 overflow-x-auto scrollbar-none">
              <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
                <button
                  onClick={() => handleToggleFold('folded')}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 transition ${
                    foldMode === 'folded'
                      ? 'bg-slate-700 text-white shadow-inner'
                      : 'text-slate-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Layers className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-slate-400" />
                  <span>Folded</span>
                </button>

                <button
                  onClick={() => handleToggleFold('accordion')}
                  className={`px-2 sm:px-3 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 transition ${
                    foldMode === 'accordion'
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md ring-1 ring-emerald-400/50'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Sparkles className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-emerald-300" />
                  <span>Zigzag</span>
                </button>

                <button
                  onClick={() => handleToggleFold('unfolded')}
                  className={`px-2 sm:px-3 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 transition ${
                    foldMode === 'unfolded'
                      ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md ring-1 ring-amber-400/50'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <BookOpen className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-amber-200" />
                  <span className="hidden sm:inline">Unfold (Read All)</span>
                  <span className="sm:hidden">Unfold</span>
                </button>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => handleZoom('in')}
                  title="Zoom In to Read"
                  className="p-1 sm:p-1.5 rounded-lg text-slate-300 hover:text-sky-300 hover:bg-white/10 transition flex items-center gap-0.5 sm:gap-1"
                >
                  <ZoomIn className="w-3.5 h-3.5 text-sky-400" />
                  <span className="text-[10px] hidden sm:inline">Zoom</span>
                </button>
                <button
                  onClick={() => handleZoom('out')}
                  title="Zoom Out"
                  className="p-1 sm:p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
                >
                  <ZoomOut className="w-3.5 h-3.5 text-slate-400" />
                </button>
                <button
                  onClick={handleResetCamera}
                  title="Reset Stage View"
                  className="p-1 sm:p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setUiCollapsed(true)}
                  title="Hide Controls (Unobstructed Stage View)"
                  className="px-1.5 sm:px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-semibold text-slate-400 hover:text-amber-300 hover:bg-white/10 transition flex items-center gap-1"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Hide</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floating Panel Detail & Reading HUD (Top Right Drawer) */}
      {infoOpen && (
        <aside className="absolute top-14 sm:top-20 right-2 sm:right-4 left-2 sm:left-auto w-auto sm:w-96 max-w-[calc(100vw-1rem)] sm:max-w-md max-h-[calc(100vh-8rem)] overflow-y-auto bg-black/90 backdrop-blur-2xl p-4 sm:p-5 rounded-3xl border border-amber-500/30 shadow-2xl text-slate-200 z-30">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 flex items-center gap-1.5 truncate">
              <ZoomIn className="w-3.5 h-3.5 flex-shrink-0" />
              {isFlipped
                ? activePanel === null
                  ? '5-Panel Back Spread'
                  : `Back Side • Panel ${activePanel + 1}`
                : activePanel === 0
                ? 'Panel 1 • Title Cover'
                : currentSection
                ? `Panel ${activePanel! + 1} • ${currentSection.shortLabel}`
                : '5-Panel Chart Outline'}
            </span>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-[10px] sm:text-[11px] font-semibold text-slate-400 bg-white/10 px-2 py-0.5 rounded-full whitespace-nowrap">
                {isFlipped ? 'Back Side' : 'Front Side'}
              </span>
              <button
                onClick={() => setInfoOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {/* Cover / Full Outline View */}
            {!isFlipped && (activePanel === 0 || activePanel === null) && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-950/60 to-slate-950/40 border border-emerald-500/30 space-y-3">
                <h3 className="font-bold text-sm text-amber-100 uppercase tracking-wide leading-relaxed">
                  {MAIN_CHART_TITLE}
                </h3>
                <div className="pt-2.5 border-t border-emerald-500/20 space-y-2">
                  <div className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
                    Chart Sections
                  </div>
                  {CHART_SECTIONS.map((sec, idx) => (
                    <button
                      key={sec.title}
                      type="button"
                      onClick={() => handleSelectPanel((idx + 1) as ActivePanel)}
                      className="w-full p-2.5 bg-black/40 rounded-xl border border-white/10 hover:bg-white/10 transition flex items-center justify-between text-xs text-slate-200"
                    >
                      <span className="font-semibold truncate">
                        P{idx + 2}: {sec.shortLabel}
                      </span>
                      <span className="text-[10px] text-amber-300 flex-shrink-0">View</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Specific Section Panels (Panels 2 - 5) */}
            {!isFlipped && currentSection && (
              <div
                className={`p-3.5 rounded-2xl bg-gradient-to-br ${
                  activePanel === 1
                    ? 'from-emerald-950/60 border-emerald-500/30'
                    : activePanel === 2
                    ? 'from-teal-950/60 border-teal-500/30'
                    : activePanel === 3
                    ? 'from-amber-950/60 border-amber-500/30'
                    : 'from-rose-950/60 border-rose-500/30'
                } to-slate-950/40 border space-y-2.5`}
              >
                <div>
                  <h3 className="font-bold text-sm text-white uppercase tracking-wide">
                    {currentSection.title}
                  </h3>
                  <p className="text-[11px] text-slate-300 mt-0.5">{currentSection.subtitle}</p>
                </div>

                <div className="space-y-2 pt-1">
                  {currentSection.bullets.map((b) => (
                    <div
                      key={b.heading}
                      className="p-2.5 bg-black/40 rounded-xl border border-white/10 text-xs space-y-1"
                    >
                      <span
                        className={`font-bold block ${
                          activePanel === 1
                            ? 'text-emerald-300'
                            : activePanel === 2
                            ? 'text-teal-300'
                            : activePanel === 3
                            ? 'text-amber-300'
                            : 'text-rose-300'
                        }`}
                      >
                        • {b.heading}:
                      </span>
                      <p className="text-slate-300 leading-relaxed">{b.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Back Side View */}
            {isFlipped && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-white/10 text-xs text-slate-300 space-y-2">
                <h3 className="font-bold text-base text-white">Back Side Spread</h3>
                <p className="text-slate-400">
                  Symmetrical 5-Panel Zigzag Accordion Chart Backing
                </p>
                <div className="p-2.5 bg-black/40 rounded-lg">
                  Panel {activePanel !== null ? activePanel + 1 : 'All'} Back Side
                </div>
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
