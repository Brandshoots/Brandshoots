import React, { useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCMSContent } from '../../lib/cms/useCMSContent';

gsap.registerPlugin(ScrollTrigger);

// ============================================================================
// REAL BrandShoots 9:16 REELS & POSTERS
// ============================================================================
interface ReelData {
  video: string;
  poster: string;
  label: string;
}

const BRAND_REELS: ReelData[] = [
  {
    video: '/reels/wearebrandshoots_1777444216_3885805244420742638_77785749886.mp4',
    poster: '/reels/posters/wearebrandshoots_1777444216_3885805244420742638_77785749886.webp',
    label: 'STUDIO ARCHIVE 01',
  },
  {
    video: '/reels/wearebrandshoots_1787252706_3968084628303865353_77785749886.mp4',
    poster: '/reels/posters/wearebrandshoots_1787252706_3968084628303865353_77785749886.webp',
    label: 'BRAND FILM 02',
  },
  {
    video: '/reels/wearebrandshoots_1786854627_3964745654666992928_77785749886.mp4',
    poster: '/reels/posters/wearebrandshoots_1786854627_3964745654666992928_77785749886.webp',
    label: 'COMMERCIAL 03',
  },
  {
    video: '/reels/wearebrandshoots_1786454245_3961387117295433628_77785749886.mp4',
    poster: '/reels/posters/wearebrandshoots_1786454245_3961387117295433628_77785749886.webp',
    label: '9:16 SOCIAL REEL 04',
  },
  {
    video: '/reels/wearebrandshoots_1788094941_3975150238988110104_77785749886.mp4',
    poster: '/reels/posters/wearebrandshoots_1788094941_3975150238988110104_77785749886.webp',
    label: 'VISUAL CAMPAIGN 05',
  },
  {
    video: '/reels/wearebrandshoots_1789541302_3987282906831722378_77785749886.mp4',
    poster: '/reels/posters/wearebrandshoots_1789541302_3987282906831722378_77785749886.webp',
    label: 'CREATIVE PRODUCTION 06',
  },
];

interface CardMeshItem {
  group: THREE.Group;
  screenMesh: THREE.Mesh;
  rimLine: THREE.Line;
  filmMat: THREE.MeshBasicMaterial;
  rimMat: THREE.LineBasicMaterial;
  video: HTMLVideoElement;
  videoTex: THREE.VideoTexture;
  index: number;
}

export const BrandShootsCore3D: React.FC = () => {
  const { aboutPage } = useCMSContent();

  const activeReels = useMemo(() => {
    if (aboutPage?.reels && aboutPage.reels.length > 0) {
      const filtered = aboutPage.reels
        .filter((r) => r.visible !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      if (filtered.length > 0) {
        return filtered.map((r) => ({
          video: r.video,
          poster: r.poster,
          label: r.label,
        }));
      }
    }
    return BRAND_REELS;
  }, [aboutPage]);

  const climaxTitle = aboutPage?.climaxTitle || 'WE CREATE STORIES THAT';
  const climaxHighlight = aboutPage?.climaxHighlight || 'MOVE PEOPLE.';
  const climaxWords = aboutPage?.climaxWords || ['CREATE', 'SHOOT', 'GROW'];

  const sectionRef = useRef<HTMLElement>(null);
  const pinContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoWrapperRef = useRef<HTMLDivElement>(null);
  const logoAuraRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const introHintRef = useRef<HTMLDivElement>(null);

  // Chapter dossier cards
  const chapter1Ref = useRef<HTMLDivElement>(null);
  const chapter2Ref = useRef<HTMLDivElement>(null);
  const chapter3Ref = useRef<HTMLDivElement>(null);
  const chapter4Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pinContainer = pinContainerRef.current;
    const canvas = canvasRef.current;
    if (!pinContainer || !canvas) return;

    let width = pinContainer.clientWidth || window.innerWidth;
    let height = pinContainer.clientHeight || window.innerHeight;
    let isMobile = window.innerWidth < 768;
    let isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;

    // ========================================================================
    // 1. THREE.JS WEBGL RENDERER
    // ========================================================================
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    // ========================================================================
    // 2. CAMERA SETUP (Panoramic field of view)
    // ========================================================================
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    const baseCameraZ = isMobile ? 8.8 : isTablet ? 8.0 : 7.4;
    camera.position.set(0, 0.25, baseCameraZ);

    // ========================================================================
    // 3. CINEMATIC STUDIO LIGHTING
    // ========================================================================
    const ambientLight = new THREE.AmbientLight(0x0e1628, 2.6);
    scene.add(ambientLight);

    const blueRimLight = new THREE.PointLight(0x008cff, 4.5, 34);
    blueRimLight.position.set(0, 0.5, -2.8);
    scene.add(blueRimLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(3.5, 5.0, 6.0);
    scene.add(keyLight);

    const travelingSpot = new THREE.PointLight(0x38bdf8, 2.0, 18);
    travelingSpot.position.set(0, 0.6, 3.0);
    scene.add(travelingSpot);

    // ========================================================================
    // 4. SPATIAL 3D CARD INSTALLATION (Vivid, Perfectly Textured 9:16 Reels)
    // ========================================================================
    const cardsRootGroup = new THREE.Group();
    scene.add(cardsRootGroup);

    // ========================================================================
    // 4A. MINIMAL COSMIC DUST BACKGROUND (Subtle, Dreamy Floating Particles)
    // ========================================================================
    const DUST_COUNT = 65; // Very few, minimal and unobtrusive
    const dustPositions = new Float32Array(DUST_COUNT * 3);
    for (let i = 0; i < DUST_COUNT; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 20;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      dustPositions[i * 3 + 2] = -1.8 - Math.random() * 6.0; // Placed behind the reels
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));

    const createDustTexture = () => {
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 32;
      const ctx = c.getContext('2d');
      if (!ctx) return null;
      const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      grad.addColorStop(0.25, 'rgba(147, 197, 253, 0.6)');
      grad.addColorStop(0.65, 'rgba(0, 140, 255, 0.15)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 32, 32);
      return new THREE.CanvasTexture(c);
    };

    const dustTex = createDustTexture();
    const dustMat = new THREE.PointsMaterial({
      size: isMobile ? 0.08 : 0.11,
      map: dustTex || undefined,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    const textureLoader = new THREE.TextureLoader();
    const cardItems: CardMeshItem[] = [];
    const videoElements: HTMLVideoElement[] = [];
    const videoTextures: THREE.VideoTexture[] = [];
    const posterTextures: THREE.Texture[] = [];

    // Helper to generate rounded rectangle shapes
    const createRoundedRectShape = (w: number, h: number, r: number) => {
      const shape = new THREE.Shape();
      const x = -w / 2;
      const y = -h / 2;
      const radius = Math.min(r, w / 2, h / 2);

      shape.moveTo(x + radius, y);
      shape.lineTo(x + w - radius, y);
      shape.absarc(x + w - radius, y + radius, radius, -Math.PI / 2, 0, false);
      shape.lineTo(x + w, y + h - radius);
      shape.absarc(x + w - radius, y + h - radius, radius, 0, Math.PI / 2, false);
      shape.lineTo(x + radius, y + h);
      shape.absarc(x + radius, y + h - radius, radius, Math.PI / 2, Math.PI, false);
      shape.lineTo(x, y + radius);
      shape.absarc(x + radius, y + radius, radius, Math.PI, (3 * Math.PI) / 2, false);

      return shape;
    };

    // Precise 9:16 Aspect Ratio
    const frameW = isMobile ? 1.4 : isTablet ? 1.55 : 1.68;
    const frameH = (frameW * 16) / 9;
    const cornerRadius = isMobile ? 0.07 : 0.085;
    const chassisPadding = 0.022;
    const chassisDepth = 0.014;

    // 1. Screen Geometry with Clean Rounded Corners & Exact Normalized UV Mapping
    const screenShape = createRoundedRectShape(frameW, frameH, cornerRadius);
    const screenGeo = new THREE.ShapeGeometry(screenShape, 12);
    const posAttr = screenGeo.attributes.position;
    const uvs = new Float32Array(posAttr.count * 2);
    for (let p = 0; p < posAttr.count; p++) {
      const px = posAttr.getX(p);
      const py = posAttr.getY(p);
      uvs[p * 2] = (px + frameW / 2) / frameW;
      uvs[p * 2 + 1] = (py + frameH / 2) / frameH;
    }
    screenGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

    // 2. Simple Minimal Chassis with matching rounded corner radius
    const chassisW = frameW + chassisPadding * 2;
    const chassisH = frameH + chassisPadding * 2;
    const chassisRadius = cornerRadius + chassisPadding * 0.5;
    const chassisShape = createRoundedRectShape(chassisW, chassisH, chassisRadius);
    const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
      depth: chassisDepth,
      bevelEnabled: false,
      steps: 1,
    });
    chassisGeo.center();

    // 3. Delicate rounded outline rim following the reel border radius
    const rimPoints = screenShape.getPoints(40);
    const rimGeo = new THREE.BufferGeometry().setFromPoints(rimPoints);

    // Sleek obsidian chassis material
    const casingMat = new THREE.MeshStandardMaterial({
      color: 0x070b14,
      roughness: 0.45,
      metalness: 0.5,
    });

    // Clean subtle glowing electric blue border line
    const baseRimMat = new THREE.LineBasicMaterial({
      color: 0x008cff,
      transparent: true,
      opacity: 0.45,
    });

    activeReels.forEach((reel, i) => {
      const cardGroup = new THREE.Group();

      // Simple, elegant rounded chassis
      const casingMesh = new THREE.Mesh(chassisGeo, casingMat);
      cardGroup.add(casingMesh);

      // HTML5 video element for reel footage (lazy non-blocking streaming)
      const video = document.createElement('video');
      video.crossOrigin = 'anonymous';
      video.loop = true;
      video.defaultMuted = true;
      video.muted = true;
      video.playsInline = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.preload = 'none';
      videoElements.push(video);

      const videoTex = new THREE.VideoTexture(video);
      videoTex.colorSpace = THREE.SRGBColorSpace;
      videoTex.minFilter = THREE.LinearFilter;
      videoTex.magFilter = THREE.LinearFilter;
      videoTex.generateMipmaps = false;
      videoTextures.push(videoTex);

      const posterTex = textureLoader.load(reel.poster);
      posterTex.colorSpace = THREE.SRGBColorSpace;
      posterTextures.push(posterTex);

      // MeshBasicMaterial guarantees the footage and posters are ALWAYS 100% bright and vivid
      const filmMat = new THREE.MeshBasicMaterial({
        map: posterTex,
        transparent: true,
        opacity: 1.0,
      });

      video.addEventListener('playing', () => {
        filmMat.map = videoTex;
        filmMat.needsUpdate = true;
      });

      // Front screen with rounded corners sitting cleanly on chassis surface
      const screenMesh = new THREE.Mesh(screenGeo, filmMat);
      screenMesh.position.z = chassisDepth / 2 + 0.001;
      cardGroup.add(screenMesh);

      // Delicate matching rounded rim outline
      const cardRimMat = baseRimMat.clone();
      const rimLine = new THREE.Line(rimGeo, cardRimMat);
      rimLine.position.z = chassisDepth / 2 + 0.002;
      cardGroup.add(rimLine);

      cardsRootGroup.add(cardGroup);

      cardItems.push({
        group: cardGroup,
        screenMesh,
        rimLine,
        filmMat,
        rimMat: cardRimMat,
        video,
        videoTex,
        index: i,
      });
    });

    // Lifecycle visibility flags
    let isSectionVisible = true;
    let isRendererRunning = true;

    // Touch / scroll kick to guarantee autoplay on mobile browsers when in focal spotlight
    const wakeVideos = () => {
      if (!isSectionVisible) return;
      cardItems.forEach((c) => {
        const delta = c.index - currentCardProgress;
        if (Math.abs(delta) < 1.15 || currentClimaxSpread > 0.4) {
          if (!c.video.src && BRAND_REELS[c.index]?.video) {
            c.video.src = BRAND_REELS[c.index].video;
          }
          if (c.video.paused) {
            c.video.play().catch(() => {});
          }
        }
      });
    };
    window.addEventListener('scroll', wakeVideos, { passive: true, once: true });
    window.addEventListener('touchstart', wakeVideos, { passive: true, once: true });
    window.addEventListener('click', wakeVideos, { passive: true, once: true });

    // ========================================================================
    // 5. SCROLL STATE TRACKING & GSAP SCROLLTRIGGER BINDING
    // ========================================================================
    const scrollState = {
      progress: 0,
      cardProgress: 0, // 0 to 5.2
      entranceZ: -3.8, // Initial entrance from deep space
      climaxSpread: 0, // 0 = curved carousel, 1 = wings formation
      cameraZ: baseCameraZ,
      cameraY: 0.25,
      cameraX: 0,
      cardsElevationY: isMobile ? 0.35 : 0.52,
    };

    // Pointer & Touch Micro-Parallax Physics
    let pointerX = 0;
    let pointerY = 0;
    let currentPointerX = 0;
    let currentPointerY = 0;

    const onPointerMove = (e: MouseEvent) => {
      if (!isSectionVisible) return;
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isSectionVisible) return;
      if (e.touches.length > 0) {
        pointerX = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
        pointerY = (e.touches[0].clientY / window.innerHeight) * 2 - 1;
      }
    };

    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    // ========================================================================
    // 6. GSAP SCROLLTRIGGER TIMELINE (Fast, Responsive 3-Reel Climax)
    // ========================================================================
    const ctx = gsap.context(() => {
      const isMobileScreen = window.innerWidth < 768;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: isMobileScreen ? '+=180%' : '+=220%',
          pin: pinContainerRef.current,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            scrollState.progress = self.progress;
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });

      // ----------------------------------------------------------------------
      // PHASE 0 (0.00 -> 0.20): INITIAL ENTRANCE FROM DEEP Z-SPACE
      // ----------------------------------------------------------------------
      tl.to(
        scrollState,
        {
          entranceZ: 0,
          duration: 0.35,
          ease: 'power2.out',
        },
        0
      );

      // Intro hint fades away
      tl.to(
        introHintRef.current,
        { autoAlpha: 0, duration: 0.12, ease: 'power2.in' },
        0.03
      );

      // Logo fades out gracefully so it NEVER collides with cards during chapters
      tl.to(
        logoWrapperRef.current,
        {
          autoAlpha: 0,
          y: -40,
          scale: 0.92,
          duration: 0.18,
          ease: 'power2.in',
        },
        0.06
      );

      tl.to(
        logoAuraRef.current,
        {
          autoAlpha: 0,
          duration: 0.16,
        },
        0.06
      );

      // ----------------------------------------------------------------------
      // CHAPTER 01 (0.20 -> 0.95): WE CREATE STORIES. WE MAKE THEM MOVE.
      // ----------------------------------------------------------------------
      tl.to(
        scrollState,
        {
          cardProgress: 1.0,
          cameraZ: baseCameraZ - 0.15,
          cameraX: 0.08,
          duration: 0.75,
          ease: 'none',
        },
        0.2
      );

      tl.fromTo(
        chapter1Ref.current,
        { autoAlpha: 0, y: 25 },
        { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out' },
        0.22
      );

      // Exit Chapter 1
      tl.to(
        chapter1Ref.current,
        { autoAlpha: 0, y: -20, duration: 0.18, ease: 'power2.in' },
        0.82
      );

      // ----------------------------------------------------------------------
      // CHAPTER 02 (0.95 -> 1.70): FROM FIRST FRAME TO FINAL CUT.
      // Scrolls 3rd reel right into center focus!
      // ----------------------------------------------------------------------
      tl.to(
        scrollState,
        {
          cardProgress: 2.0,
          cameraZ: baseCameraZ - 0.1,
          cameraX: -0.08,
          duration: 0.75,
          ease: 'none',
        },
        0.95
      );

      tl.fromTo(
        chapter2Ref.current,
        { autoAlpha: 0, y: 25 },
        { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out' },
        1.0
      );

      // Exit Chapter 2
      tl.to(
        chapter2Ref.current,
        { autoAlpha: 0, y: -20, duration: 0.18, ease: 'power2.in' },
        1.55
      );

      // ----------------------------------------------------------------------
      // CLIMAX: RIGHT AFTER 3 REELS SCROLLED (1.70 -> 2.50)
      // Cards part symmetrically to wings & BrandShoots logo anthem emerges
      // ----------------------------------------------------------------------
      tl.to(
        scrollState,
        {
          climaxSpread: 1.0,
          cameraZ: baseCameraZ + (isMobile ? 0.35 : 0.6),
          cameraX: 0,
          cameraY: 0.2,
          duration: 0.65,
          ease: 'power2.inOut',
        },
        1.7
      );

      // BrandShoots Official Logo returns to center dominance with radiant aura
      tl.to(
        logoWrapperRef.current,
        {
          autoAlpha: 1,
          y: isMobile ? -85 : -110,
          scale: 1.0,
          duration: 0.4,
          ease: 'power2.out',
        },
        1.75
      );

      tl.to(
        logoAuraRef.current,
        {
          autoAlpha: 0.95,
          duration: 0.4,
          ease: 'power2.out',
        },
        1.75
      );

      tl.fromTo(
        chapter4Ref.current,
        { autoAlpha: 0, y: 25 },
        { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' },
        1.8
      );

      // Final gentle hold leading smoothly to Leadership section
      tl.to({}, { duration: 0.25 }, 2.3);
    }, sectionRef);

    // ========================================================================
    // 7. 60FPS THREE.JS RENDER LOOP (Viewport-Gated & Focal Stream Optimized)
    // ========================================================================
    let animId: number = 0;
    let currentCardProgress = 0;
    let currentEntranceZ = -3.8;
    let currentClimaxSpread = 0;
    let currentCameraZ = baseCameraZ;
    let currentCameraY = 0.25;
    let currentCameraX = 0;

    const tick = () => {
      if (!isSectionVisible) {
        isRendererRunning = false;
        return;
      }
      animId = requestAnimationFrame(tick);
      const time = performance.now() * 0.001;

      // Inertial damping on scroll parameters (Buttery smooth lerp)
      currentCardProgress += (scrollState.cardProgress - currentCardProgress) * 0.085;
      currentEntranceZ += (scrollState.entranceZ - currentEntranceZ) * 0.085;
      currentClimaxSpread += (scrollState.climaxSpread - currentClimaxSpread) * 0.08;
      currentCameraZ += (scrollState.cameraZ - currentCameraZ) * 0.07;
      currentCameraY += (scrollState.cameraY - currentCameraY) * 0.07;
      currentCameraX += (scrollState.cameraX - currentCameraX) * 0.07;

      // Inertial pointer micro-parallax
      currentPointerX += (pointerX - currentPointerX) * 0.05;
      currentPointerY += (pointerY - currentPointerY) * 0.05;

      // ----------------------------------------------------------------------
      // CAMERA POSITION (Elevated & Framed above lower editorial dock)
      // ----------------------------------------------------------------------
      camera.position.z = currentCameraZ;
      camera.position.x = currentCameraX + currentPointerX * (isMobile ? 0.08 : 0.22);
      camera.position.y = currentCameraY - currentPointerY * (isMobile ? 0.06 : 0.16);
      camera.lookAt(0, scrollState.cardsElevationY * 0.82, 0);

      // Lighting tracking
      travelingSpot.position.x = currentPointerX * 2.0;
      travelingSpot.position.y = scrollState.cardsElevationY + 0.4;

      // ----------------------------------------------------------------------
      // SPACIOUS 3D CURVED CARDS POSITIONING (Fills Wide Horizontal Span)
      // ----------------------------------------------------------------------
      const curveRx = isMobile ? 3.6 : isTablet ? 5.4 : 7.0;
      const curveRz = isMobile ? 4.2 : isTablet ? 5.6 : 6.8;
      const angleStep = isMobile ? 0.54 : 0.44;

      cardItems.forEach((card) => {
        const i = card.index;
        const delta = i - currentCardProgress;

        // A. Carousel State (Wide Curved Spatial Arc across screen)
        const theta = delta * angleStep;
        const carouselX = Math.sin(theta) * curveRx;
        const carouselZ = -(1 - Math.cos(theta)) * curveRz + currentEntranceZ;
        const carouselY = scrollState.cardsElevationY - Math.min(0.9, delta * delta * 0.035);
        const carouselRotY = -theta * 0.85;
        const carouselRotX = currentPointerY * 0.04;
        const carouselRotZ = -delta * 0.02;
        const carouselScale = Math.max(0.48, 1.0 - 0.14 * Math.min(3.5, Math.abs(delta)));
        const carouselOpacity = Math.max(0.24, 1.0 - 0.22 * Math.min(3.5, Math.abs(delta)));

        // B. Wings Formation State (Chapter 04 Climax - Expansive Wide Amphitheater)
        const isLeftWing = i < 3;
        const wingRank = isLeftWing ? 2 - i : i - 3; // 0, 1, 2 from inner to outer
        const wingDir = isLeftWing ? -1 : 1;
        const wingX = wingDir * (isMobile ? 2.2 + wingRank * 1.3 : 3.4 + wingRank * 2.0);
        const wingZ = -0.5 - wingRank * 1.2;
        const wingY = scrollState.cardsElevationY + 0.05 - wingRank * 0.12;
        const wingRotY = -wingDir * (0.36 + wingRank * 0.12);
        const wingScale = 0.9 - wingRank * 0.12;
        const wingOpacity = 0.88 - wingRank * 0.18;

        // Smoothly blend between Carousel and Wings formation
        const blend = currentClimaxSpread;
        const targetX = carouselX * (1 - blend) + wingX * blend;
        const targetY = carouselY * (1 - blend) + wingY * blend;
        const targetZ = carouselZ * (1 - blend) + wingZ * blend;
        const targetRotY = carouselRotY * (1 - blend) + wingRotY * blend + currentPointerX * 0.08;
        const targetRotX = carouselRotX + currentPointerY * 0.06;
        const targetRotZ = carouselRotZ * (1 - blend);
        const targetScale = carouselScale * (1 - blend) + wingScale * blend;
        const targetOpacity = carouselOpacity * (1 - blend) + wingOpacity * blend;

        // Subtle organic float animation per card
        const floatY = Math.sin(time * 1.2 + i * 1.3) * 0.03;

        card.group.position.set(targetX, targetY + floatY, targetZ);
        card.group.rotation.set(targetRotX, targetRotY, targetRotZ);
        card.group.scale.setScalar(targetScale);

        // Apply smooth opacity
        card.filmMat.opacity = targetOpacity;
        card.rimMat.opacity = Math.max(0.2, targetOpacity * 0.8);

        // Active video optimization: Play video ONLY for cards in focal spotlight
        const isFocal = isSectionVisible && (Math.abs(delta) < 1.15 || blend > 0.4);
        if (isFocal) {
          if (!card.video.src && BRAND_REELS[i]?.video) {
            card.video.src = BRAND_REELS[i].video;
          }
          if (card.video.paused) {
            card.video.play().catch(() => {});
          }
          // Only update texture when the video is actively playing!
          if (!card.video.paused && card.video.readyState >= 2) {
            card.videoTex.needsUpdate = true;
          }
        } else {
          if (!card.video.paused) {
            card.video.pause();
          }
        }
      });

      // Dreamy, ultra-slow floating cosmic dust drift
      dustPoints.rotation.y = time * 0.01;
      dustPoints.rotation.x = Math.sin(time * 0.008) * 0.015;

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(tick);

    // Viewport-gated IntersectionObserver to pause RAF and hardware video decoders when offscreen
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isSectionVisible = entry.isIntersecting;
          if (isSectionVisible) {
            if (!isRendererRunning) {
              isRendererRunning = true;
              animId = requestAnimationFrame(tick);
            }
          } else {
            // Free hardware decoders and pause videos when section is offscreen
            videoElements.forEach((v) => {
              if (!v.paused) v.pause();
            });
          }
        });
      },
      { rootMargin: '300px 0px 300px 0px', threshold: 0 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    // ========================================================================
    // 8. RESIZE HANDLER
    // ========================================================================
    const handleResize = () => {
      width = pinContainer.clientWidth || window.innerWidth;
      height = pinContainer.clientHeight || window.innerHeight;
      isMobile = window.innerWidth < 768;
      isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      if (!isRendererRunning && isSectionVisible) {
        renderer.render(scene, camera);
      }
    };
    window.addEventListener('resize', handleResize);

    // ========================================================================
    // 9. CLEANUP & LEAK-FREE WEBGL CONTEXT DISPOSAL
    // ========================================================================
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('scroll', wakeVideos);
      window.removeEventListener('touchstart', wakeVideos);
      window.removeEventListener('click', wakeVideos);
      ctx.revert();

      videoElements.forEach((v) => {
        v.pause();
        v.removeAttribute('src');
        v.load();
      });
      videoTextures.forEach((vt) => vt.dispose());
      posterTextures.forEach((pt) => pt.dispose());

      dustGeo.dispose();
      dustMat.dispose();
      dustTex?.dispose();

      chassisGeo.dispose();
      screenGeo.dispose();
      rimGeo.dispose();
      casingMat.dispose();
      baseRimMat.dispose();

      cardItems.forEach((c) => {
        c.filmMat.dispose();
        c.rimMat.dispose();
      });

      scene.clear();
      renderer.dispose();
    };
  }, [activeReels]);

  return (
    <section
      id="brandshoots-core"
      ref={sectionRef}
      className="relative w-full bg-[#04060A] text-white overflow-hidden select-none"
    >
      {/* 100vw × 100vh Pinned Viewport Container */}
      <div
        ref={pinContainerRef}
        className="relative w-full h-[100dvh] min-h-[100dvh] flex items-center justify-center overflow-hidden"
      >
        {/* ======================================================== */}
        {/* 1. SIMPLE & CLEAN LUXURY BLUE STUDIO ATMOSPHERE          */}
        {/* Completely removed background text; pure clean lighting */}
        {/* ======================================================== */}
        <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }}>
          {/* Subtle Central Studio Radial Aura */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] max-w-[1100px] h-[65vh] max-h-[650px] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(0, 140, 255, 0.12) 0%, rgba(8, 20, 60, 0.25) 50%, transparent 75%)',
              filter: 'blur(80px)',
            }}
          />

          {/* Gentle Floor Sheen at Bottom */}
          <div
            className="absolute bottom-0 inset-x-0 h-[28vh] pointer-events-none"
            style={{
              background:
                'linear-gradient(to top, rgba(0, 140, 255, 0.05) 0%, rgba(4, 6, 10, 0.5) 50%, transparent 100%)',
            }}
          />
        </div>

        {/* Top Progress Track Bar */}
        <div
          className="absolute top-0 inset-x-0 h-[2px] bg-white/10 pointer-events-none"
          style={{ zIndex: 60 }}
        >
          <div
            ref={progressBarRef}
            className="w-full h-full bg-[#008CFF] origin-left shadow-[0_0_8px_#008CFF]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* ======================================================== */}
        {/* 3. THREE.JS WEBGL CANVAS (Hero 3D Cards Installation) (Z: 10) */}
        {/* ======================================================== */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block pointer-events-none"
          style={{ zIndex: 10 }}
        />

        {/* ======================================================== */}
        {/* 4. HERO ANCHOR: OFFICIAL BrandShoots LOGO (Z-INDEX: 30)  */}
        {/* Visible in initial intro, hidden in Ch 1-3, climax in Ch 4 */}
        {/* ======================================================== */}
        <div
          ref={logoWrapperRef}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center pointer-events-none px-6 text-center will-change-transform"
          style={{ zIndex: 30 }}
        >
          {/* Volumetric Electric Blue Back-Aura */}
          <div
            ref={logoAuraRef}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[480px] lg:w-[580px] h-[160px] sm:h-[220px] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(0, 140, 255, 0.32) 0%, rgba(11, 16, 78, 0.16) 55%, transparent 75%)',
              filter: 'blur(35px)',
            }}
          />

          {/* Official Vector Logo */}
          <img
            src="/Logo Official.svg"
            alt="BrandShoots"
            className="w-[68vw] max-w-[360px] sm:max-w-[460px] lg:max-w-[540px] h-auto object-contain filter drop-shadow-[0_15px_35px_rgba(0,0,0,0.95)] drop-shadow-[0_0_24px_rgba(0,140,255,0.4)]"
          />

          {/* Intro Subtitle Pill */}
          <div
            ref={introHintRef}
            className="mt-4 sm:mt-5 flex items-center gap-3 transition-opacity"
          >
            <span className="font-mono text-[10px] sm:text-xs tracking-[0.32em] uppercase text-white/70 font-semibold">
              SCROLL TO EXPLORE
            </span>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 5. CHAPTER 04 CLIMAX CREED (Z-INDEX: 40)                 */}
        {/* Centered below the logo in open corridor between wings   */}
        {/* ======================================================== */}
        <div
          ref={chapter4Ref}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-10 sm:translate-y-14 flex flex-col items-center text-center will-change-transform opacity-0 pointer-events-none px-4 w-full max-w-xl"
          style={{ zIndex: 40 }}
        >
          <div className="relative w-full px-6 py-5 rounded-2xl bg-[#05070B]/85 backdrop-blur-xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.9)]">
            <h3 className="text-lg sm:text-2xl md:text-3xl font-black uppercase tracking-[0.02em] text-white leading-tight mb-2.5">
              {climaxTitle} <span className="text-[#008CFF]">{climaxHighlight}</span>
            </h3>

            <div className="flex items-center justify-center gap-3 font-mono text-[11px] sm:text-xs tracking-[0.35em] uppercase text-[#008CFF] font-bold mt-1.5">
              {(climaxWords || ['CREATE', 'SHOOT', 'GROW']).map((word, i) => (
                <React.Fragment key={word}>
                  {i > 0 && <span className="text-white/40">•</span>}
                  <span>{word}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 6. LOWER EDITORIAL DOCK: CHAPTERS 01, 02, 03 (Z-INDEX: 50)*/}
        {/* Anchored at bottom of screen so 3D cards remain 100% visible */}
        {/* ======================================================== */}
        <div
          className="absolute bottom-5 sm:bottom-7 md:bottom-9 inset-x-0 flex items-center justify-center px-4 sm:px-6 pointer-events-none"
          style={{ zIndex: 50 }}
        >
          <div className="relative w-full max-w-xl min-h-[130px] sm:min-h-[140px] flex items-center justify-center">

            {/* CHAPTER 01: ABOUT BrandShoots */}
            <div
              ref={chapter1Ref}
              className="absolute inset-x-0 mx-auto flex flex-col items-center text-center will-change-transform opacity-0 pointer-events-none"
              style={{ zIndex: 50 }}
            >
              <div className="relative w-full px-5 py-4 sm:px-7 sm:py-5 rounded-2xl bg-[#05070B]/85 backdrop-blur-xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.9)]">
                <h2 className="text-lg sm:text-2xl md:text-3xl font-black uppercase tracking-[0.02em] text-white leading-tight mb-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                  <span>WE CREATE STORIES. </span>
                  <span className="text-[#008CFF]">WE MAKE THEM MOVE.</span>
                </h2>

                <p className="text-xs sm:text-sm text-white/85 leading-relaxed font-light drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)] max-w-lg mx-auto">
                  BrandShoots is a creative production studio turning ideas into films,
                  campaigns and visual experiences. We bring together storytelling,
                  cinematography and creative direction to create work that connects
                  brands with people.
                </p>
              </div>
            </div>

            {/* CHAPTER 02: PRODUCTION CRAFT */}
            <div
              ref={chapter2Ref}
              className="absolute inset-x-0 mx-auto flex flex-col items-center text-center will-change-transform opacity-0 pointer-events-none"
              style={{ zIndex: 50 }}
            >
              <div className="relative w-full px-5 py-4 sm:px-7 sm:py-5 rounded-2xl bg-[#05070B]/85 backdrop-blur-xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.9)]">
                <h2 className="text-lg sm:text-2xl md:text-3xl font-black uppercase tracking-[0.02em] text-white leading-tight mb-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                  <span>FROM FIRST FRAME TO </span>
                  <span className="text-[#008CFF]">FINAL CUT.</span>
                </h2>

                <p className="text-xs sm:text-sm text-white/85 leading-relaxed font-light drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)] max-w-lg mx-auto">
                  From concept and pre-production to filming, editing and final delivery,
                  BrandShoots brings every stage of production together to create films,
                  campaigns and visual content built around the story.
                </p>
              </div>
            </div>

            {/* CHAPTER 03: BRAND IMPACT */}
            <div
              ref={chapter3Ref}
              className="absolute inset-x-0 mx-auto flex flex-col items-center text-center will-change-transform opacity-0 pointer-events-none"
              style={{ zIndex: 50 }}
            >
              <div className="relative w-full px-5 py-4 sm:px-7 sm:py-5 rounded-2xl bg-[#05070B]/85 backdrop-blur-xl border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.9)]">
                <h2 className="text-lg sm:text-2xl md:text-3xl font-black uppercase tracking-[0.02em] text-white leading-tight mb-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                  <span>DIFFERENT BRANDS. </span>
                  <span className="text-[#008CFF]">ONE CREATIVE VISION.</span>
                </h2>

                <p className="text-xs sm:text-sm text-white/85 leading-relaxed font-light drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)] max-w-lg mx-auto">
                  From industrial and corporate brands to retail, hospitality and lifestyle,
                  BrandShoots creates visual work shaped around each brand, its audience and
                  its story. Every project begins with understanding what makes the brand
                  worth watching.
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};

export default BrandShootsCore3D;
