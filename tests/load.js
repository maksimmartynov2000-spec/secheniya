// Загружает ядро (src/js/00–29), прогресс (30), облако (36) и учебник (60) в одну область, как в браузере, и отдаёт их объекты.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
module.exports = function load(globals) {
  const dir = path.join(__dirname, '..', 'src', 'js');
  const files = fs.readdirSync(dir).filter((f) => /^([0-2]\d|30|36|60)-.*\.js$/.test(f)).sort();
  const code = files.map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n;\n');
  const names = ['Q', 'qp', 'qf', 'qs', 'qeq', 'qsub', 'qadd', 'qmul', 'qdiv', 'qcmp', 'Q1', 'V3', 'vadd', 'vsub', 'vmul', 'vdot', 'vcross', 'vzero', 'veq', 'vf', 'vkey', 'vlerp',
    'lineX', 'onLine', 'planeOf', 'inPlane', 'lineT', 'rngOf', 'makeFig', 'planesOf', 'insideFig', 'parOf', 'viewOf', 'sectionOf', 'Cons', 'solveSection', 'buildSteps',
    'TYPES', 'TYPE', 'SECTIONS', 'genTask', 'genSteps', 'buildTask', 'visualCheck', 'randomSpec', 'FIG_DEF', 'POLY_NAME', 'RANGE_UI', 'RANGE_GEN', 'fsub', 'flen', 'fdot', 'nm', 'ids',
    'LESSONS', 'progCode', 'progParse', 'progMerge', 'progDiff', 'sanitizeProg', 'MASTER_N', 'givenText', 'specGiven', 'frameOf', 'fitPoints', 'SPLASH', 'splashGeom', 'splashTurn', 'MINI_SPEC', 'sectionPl', 'specPlane', 'taskMoves', 'freeMove', 'condRef', 'condName', 'condText', 'taskText', 'nextStep', 'stepSay', 'errVisual', 'makeErr', 'V_NAMES', 'planeName', 'diagPlanes', 'isLen',
    'recordResult', 'recordLesson', 'progRaise', 'CLOUD_TYPE', 'CLOUD_LESSON', 'newCloud', 'cloudBody', 'cloudMark', 'cloudApply', 'cloudPaste', 'cloudDrop', 'sliceOf', 'normCloudCode', 'showCloudCode'];
  const mem = {};
  const localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
  const ctx = Object.assign({ console, BigInt, Math, TextEncoder, TextDecoder, btoa, atob, Uint8Array, localStorage, Date, JSON }, globals);
  vm.createContext(ctx);
  vm.runInContext(code + '\n;globalThis.__x = {' + names.join(',') + '};', ctx);
  return ctx.__x;
};
