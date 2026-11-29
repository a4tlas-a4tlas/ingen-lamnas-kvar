// What makes it look photographed: ambient occlusion where sheets meet, a shallow depth of
// field that makes it miniature, a little bloom on lights, a vignette and fine grain. Phones
// get only the bloom and the vignette, and automated browsers (the tests) none at all.
import * as THREE from 'three';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { FilmShader } from 'three/examples/jsm/shaders/FilmShader.js';
import { VignetteShader } from 'three/examples/jsm/shaders/VignetteShader.js';

export type Quality = 'full' | 'light' | 'off';

/** How much post-processing this device gets: `?post=` overrides it. */
export function chooseQuality(): Quality {
  const asked = new URLSearchParams(location.search).get('post');
  if (asked === 'full' || asked === 'light' || asked === 'off') return asked;
  if (navigator.webdriver) return 'off';
  const small = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700;
  return small ? 'light' : 'full';
}

export class Post {
  private composer: EffectComposer;
  private bokeh?: BokehPass;
  private film?: ShaderPass;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, private camera: THREE.PerspectiveCamera, quality: Exclude<Quality, 'off'>, night: boolean) {
    this.composer = new EffectComposer(renderer);
    this.composer.addPass(new RenderPass(scene, camera));
    if (quality === 'full') {
      // Ambient occlusion: the creases where sheets meet darken. Too heavy for phones.
      const ao = new GTAOPass(scene, camera, 512, 512);
      ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.4, thickness: 1, scale: 1.2, samples: 16 });
      ao.blendIntensity = night ? 0.7 : 0.9;
      this.composer.addPass(ao);
      this.bokeh = new BokehPass(scene, camera, { focus: 29, aperture: 0.00009, maxblur: 0.0055 });
      this.composer.addPass(this.bokeh);
    }
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), night ? 0.55 : 0.18, 0.5, night ? 0.72 : 0.9));
    const vignette = new ShaderPass(VignetteShader);
    vignette.uniforms.offset.value = 0.95;
    vignette.uniforms.darkness.value = night ? 1.25 : 1.05;
    this.composer.addPass(vignette);
    if (quality === 'full') {
      this.film = new ShaderPass(FilmShader);
      this.film.uniforms.intensity.value = 0.12;
      this.composer.addPass(this.film);
    }
    this.composer.addPass(new OutputPass());
  }

  setSize(w: number, h: number, ratio: number) {
    this.composer.setPixelRatio(ratio);
    this.composer.setSize(w, h);
  }

  /** Focus where the board is: the distance from the camera to the middle of the stage. */
  focusOn(point: THREE.Vector3) {
    if (this.bokeh) (this.bokeh.uniforms as Record<string, THREE.IUniform>).focus.value = this.camera.position.distanceTo(point);
  }

  render(t: number) {
    if (this.film) this.film.uniforms.time.value = t / 1000;
    this.composer.render();
  }

  dispose() {
    this.composer.dispose();
  }
}
