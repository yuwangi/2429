import { createScopedThreejs } from 'threejs-miniprogram'
import { registerGLTFLoader } from './GLTFLoader.js'
const { getVillageById } = require('../../data/villages.js');
const logger = require('../../utils/logger');

Page({
  data: {
    loading: true,
    village: null
  },

  onLoad: function (options) {
    const id = options.id || 'village_001';
    this.fetchVillageData(id);

    wx.createSelectorQuery()
      .select('#webgl')
      .node()
      .exec((res) => {
        if (!res[0] || !res[0].node) {
          logger.error('THREEJS', 'Canvas node not found', null);
          return;
        }
        const canvas = res[0].node
        const THREE = createScopedThreejs(canvas)
        wx.THREE = THREE; 
        this.initThree(canvas, THREE)
      })
  },

  fetchVillageData(id) {
    const village = getVillageById(id) || getVillageById('village_001');
    if (village) {
      // Map 'desc' from villages.js to 'description' as used in index.wxml
      const pageData = {
        ...village,
        description: village.desc 
      };
      this.setData({ village: pageData });
    } else {
      logger.error('DATA', `Village with id ${id} not found`);
    }
  },

  // Touch handlers for 3D interaction
  touchStart(e) {
    this.lastX = e.touches[0].pageX;
  },

  touchMove(e) {
    if (!this.villageModel) return;
    const currentX = e.touches[0].pageX;
    const deltaX = currentX - this.lastX;
    this.villageModel.rotation.y += deltaX * 0.01;
    this.lastX = currentX;
    this.isRotating = true; // Pause auto-rotation when user interacts
  },

  touchEnd() {
    this.isRotating = false;
  },

  onHotspotTap(e) {
    const id = e.currentTarget.dataset.id;
    const hotspot = this.data.village.hotspots.find(h => h.id === id);
    if (hotspot) {
      wx.showModal({
        title: hotspot.title,
        content: hotspot.info,
        showCancel: false
      });
    }
  },

  addFireflies(scene, THREE) {
    const firefliesCount = 100;
    const positions = new Float32Array(firefliesCount * 3);
    for (let i = 0; i < firefliesCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = Math.random() * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50;
    }

    const geometry = new THREE.BufferGeometry();
    const positionAttribute = new THREE.BufferAttribute(positions, 3);
    if (geometry.setAttribute) {
      geometry.setAttribute('position', positionAttribute);
    } else {
      geometry.addAttribute('position', positionAttribute);
    }
    
    const material = new THREE.PointsMaterial({
      color: 0xffcc00,
      size: 0.5,
      transparent: true,
      blending: THREE.AdditiveBlending
    });

    const fireflies = new THREE.Points(geometry, material);
    scene.add(fireflies);
    this.fireflies = fireflies;
  },

  addSkySphere(scene, THREE, bgColor) {
    const geometry = new THREE.SphereGeometry(100, 32, 32);
    const material = new THREE.MeshBasicMaterial({
      color: bgColor,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.8
    });
    const sky = new THREE.Mesh(geometry, material);
    scene.add(sky);
  },

  initThree(canvas, THREE) {
    const scene = new THREE.Scene()
    this.scene = scene; // Attach to this
    const config = this.data.village.sceneConfig || { bgColor: 0xF0F8FF, ambientIntensity: 0.7, modelScale: 1.0 };
    
    // Scene background and fog for depth
    scene.background = new THREE.Color(config.bgColor)
    scene.fog = new THREE.Fog(config.bgColor, 20, 100)

    const camera = new THREE.PerspectiveCamera(45, canvas.width / canvas.height, 1, 1000)
    camera.position.set(0, 10, 25) // Moved closer (was 0, 15, 35)
    camera.lookAt(0, 2, 0) // Looking lower (was 0, 5, 0)
    this.camera = camera; // Attach to this

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true })
    renderer.setSize(canvas.width, canvas.height)
    renderer.setPixelRatio(wx.getSystemInfoSync().pixelRatio)
    this.renderer = renderer; // Attach to this
    this.isDisposed = false; // Reset flag
    
    // Magical lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, config.ambientIntensity)
    scene.add(ambientLight)
    
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5)
    dirLight.position.set(20, 50, 20)
    dirLight.castShadow = true
    scene.add(dirLight)
    
    const pointLight = new THREE.PointLight(0xffcc00, 1.0, 50)
    pointLight.position.set(0, 10, 0)
    scene.add(pointLight)

    // Fireflies effect
    this.addFireflies(scene, THREE)
    
    // Sky sphere for a premium look
    this.addSkySphere(scene, THREE, config.bgColor)

    // Ground plane
    const groundGeometry = new THREE.PlaneGeometry(300, 300)
    const groundMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x222222, 
      opacity: 0.1,
      transparent: true,
      depthWrite: false 
    })
    const ground = new THREE.Mesh(groundGeometry, groundMaterial)
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -0.1
    scene.add(ground)

    const modelPath = this.data.village.modelPath;
    
    logger.info('3D_LOADER', `Starting to load model: ${modelPath}`);

    wx.getFileSystemManager().readFile({
      filePath: modelPath,
      success: res => {
        try {
          const arrayBuffer = res.data;
          const GLTFLoaderClass = registerGLTFLoader(THREE);
          const loader = new GLTFLoaderClass();
          loader.parse(arrayBuffer, '', (gltf) => {
            const model = gltf.scene;
            
            // Auto-center and scale
            const box = new THREE.Box3().setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            
            model.position.sub(center); 
            model.position.y = 0; // Place on ground
            
            const scale = (config.modelScale || 1.0) * (18 / Math.max(size.x, size.z)); // Increased base multiplier from 10 to 18
            model.scale.set(scale, scale, scale);
            
            scene.add(model);
            this.villageModel = model;
            this.setData({ loading: false });
            logger.info('3D_LOADER', 'Model loaded successfully');
          }, (err) => {
            this.setData({ loading: false });
            logger.error('3D_LOADER', 'GLTF Parse Error', err);
          })
        } catch (e) {
          this.setData({ loading: false });
          logger.error('3D_LOADER', 'Unexpected error during model processing', e);
        }
      },
      fail: err => {
        this.setData({ loading: false });
        logger.error('3D_LOADER', `ReadFile failed: ${modelPath}`, err);
      }
    })

    const render = () => {
      if (this.isDisposed) return;
      canvas.requestAnimationFrame(render)
      if (this.villageModel && !this.isRotating) {
        this.villageModel.rotation.y += 0.003
      }
      
      // Animate fireflies
      if (this.fireflies) {
        const positions = this.fireflies.geometry.attributes.position.array;
        for (let i = 0; i < positions.length / 3; i++) {
          positions[i * 3 + 1] += Math.sin(Date.now() * 0.001 + i) * 0.02;
        }
        this.fireflies.geometry.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera)
    }
    render()
  },

  disposeThree() {
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
    if (this.scene) {
      this.scene = null;
    }
    if (this.camera) {
      this.camera = null;
    }
    this.villageModel = null;
    this.fireflies = null;
    this.isDisposed = true; // Flag to stop animation loop
  },

  onUnload() {
    this.disposeThree();
  },
})
