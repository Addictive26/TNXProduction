import * as gsapMod from 'gsap';
import * as gsapReact from '@gsap/react';
import Lenis from 'lenis';
import * as THREE from 'three';
import * as R3F from '@react-three/fiber';
import * as Drei from '@react-three/drei';
import * as R3PP from '@react-three/postprocessing';
import * as PP from 'postprocessing';
import * as PW from 'playwright';
import * as PWTest from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import sharp from 'sharp';
import lighthouse from 'lighthouse';
import axe from 'axe-core';
import AxeBuilder from '@axe-core/playwright';
import VimeoPlayer from '@vimeo/player';
import ts from 'typescript';
import * as vite from 'vite';
import React from 'react';
import ReactDOM from 'react-dom';
import nextPkg from 'next/package.json' with { type: 'json' };
import * as sass from 'sass';

console.log(JSON.stringify({
  gsap: gsapMod.gsap.version,
  gsapReact: typeof gsapReact.useGSAP,
  lenis: typeof Lenis,
  three: THREE.REVISION,
  r3f: typeof R3F.Canvas,
  drei: typeof Drei.OrbitControls,
  r3pp: typeof R3PP.EffectComposer,
  postprocessing: typeof PP.EffectComposer,
  playwright: typeof PW.chromium,
  playwrightTest: typeof PWTest.test,
  pixelmatch: typeof pixelmatch,
  pngjs: typeof PNG,
  sharp: typeof sharp,
  lighthouse: typeof lighthouse,
  axeCore: axe.version,
  axePlaywright: typeof AxeBuilder,
  vimeoPlayer: typeof VimeoPlayer,
  typescript: ts.version,
  vite: vite.version,
  react: React.version,
  reactDom: ReactDOM.version,
  next: nextPkg.version,
  sass: sass.info.split('\n')[0]
}, null, 2));