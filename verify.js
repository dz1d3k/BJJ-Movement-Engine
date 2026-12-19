const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const listeners = new Map();
const nodes = new Map();
const items = [];
const phases = [];
const numericCanvasArgs = [];
const windowListeners = new Map();
const html = fs.readFileSync('index.html', 'utf8');
for (const asset of ['style.css', 'app.js']) assert.equal(fs.existsSync(path.join(__dirname, asset)), true, `the page can load its local ${asset} asset`);
const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
const appSource = fs.readFileSync('app.js', 'utf8');
const jsIds = [...appSource.matchAll(/document\.querySelector\('#([\w-]+)'\)/g)].map((match) => match[1]);
let animationFrame;

function node(selector) {
  if (!nodes.has(selector)) {
    nodes.set(selector, {
      selector, value: '0', textContent: '', innerHTML: '', className: '', dataset: {},
      classList: { toggle() {} }, attributes: {},
      addEventListener(type, fn) { listeners.set(`${selector}:${type}`, fn); },
      querySelectorAll() { return items; },
      setAttribute(key, value) { this.attributes[key] = value; },
      append(item) { items.push(item); },
      getBoundingClientRect() { return this.rect || { width: 900, height: 560 }; },
      setPointerCapture() {},
      getContext() { return context; }
    });
  }
  return nodes.get(selector);
}

const gradient = { addColorStop(position) { numericCanvasArgs.push(position); } };
const context = new Proxy({
  createLinearGradient(...args) { numericCanvasArgs.push(...args); return gradient; },
  createRadialGradient(...args) { numericCanvasArgs.push(...args); return gradient; }
}, {
  get(target, key) {
    if (key === 'setTransform') return () => {};
    return key in target ? target[key] : (...args) => numericCanvasArgs.push(...args.filter((value) => typeof value === 'number'));
  },
  set(target, key, value) { target[key] = value; return true; }
});

const document = {
  querySelector: node,
  querySelectorAll(selector) {
    if (selector === '.move-item') return items;
    if (selector === '#phase-track span') return phases;
    return [];
  },
  createElement() {
    const classes = new Set();
    return {
      dataset: {}, classList: {
        toggle(name, force) { if (force) classes.add(name); else classes.delete(name); },
        contains(name) { return classes.has(name); }
      }, addEventListener(type, fn) { this[type] = fn; }
    };
  }
};
const window = { devicePixelRatio: 1, addEventListener(type, fn) { windowListeners.set(type, fn); } };
const sandbox = {
  document, window, performance: { now: () => 0 },
  requestAnimationFrame(fn) { animationFrame = fn; },
  console, Math, Number, String, Object, Array
};

const testHook = '  globalThis.__moveDataForTests = moveData; globalThis.__basePosesForTests = [blueBase, redBase]; globalThis.__rigBonesForTests = rigBones; globalThis.__constrainPoseForTests = constrainPose; globalThis.__orderDrawablesForTests = orderDrawablesByDepth; globalThis.__buildDrawablesForTests = buildDrawables; globalThis.__sampleRawPoseForTests = resolveRawPose; globalThis.__samplePoseForTests = resolvePose; globalThis.__projectForTests = project;\n  updateMoveUI();resize();requestAnimationFrame(render);';
assert.equal(appSource.includes('  updateMoveUI();resize();requestAnimationFrame(render);'), true, 'the test harness can instrument the runtime entry point');
vm.runInNewContext(appSource.replace('  updateMoveUI();resize();requestAnimationFrame(render);', testHook), sandbox, { filename: 'app.js' });
assert.equal(jsIds.every((id) => htmlIds.has(id)), true, 'every UI selector maps to an element in the page');
const moveData = sandbox.__moveDataForTests;
const basePoses = sandbox.__basePosesForTests;
const rigBones = sandbox.__rigBonesForTests;
const constrainPose = sandbox.__constrainPoseForTests;
const samplePose = sandbox.__samplePoseForTests;
const sampleRawPose = sandbox.__sampleRawPoseForTests;
const project = sandbox.__projectForTests;
const orderDrawables = sandbox.__orderDrawablesForTests;
const buildDrawables = sandbox.__buildDrawablesForTests;
const guardStart = samplePose(0, 0);
const opponentHips = guardStart[1].pelvis;
for (const footName of ['footL', 'footR']) {
  const foot = guardStart[0][footName];
  const distance = Math.hypot(foot.x-opponentHips.x, foot.y-opponentHips.y, foot.z-opponentHips.z);
  assert.ok(distance < .45 && foot.z >= opponentHips.z - .05, `${footName} reaches around the opponent's hips in closed guard`);
}
const separationByMove = moveData.map((move,index) => {
  let maximumNearest = 0;
  for(let sample=0;sample<=20;sample++){
    const poses=samplePose(index,sample/20);
    let nearest=Infinity;
    for(const bluePoint of Object.values(poses[0]))for(const redPoint of Object.values(poses[1]))nearest=Math.min(nearest,Math.hypot(bluePoint.x-redPoint.x,bluePoint.y-redPoint.y,bluePoint.z-redPoint.z));
    maximumNearest=Math.max(maximumNearest,nearest);
  }
  return {id:move.id,maximumNearest};
});
for (const {id,maximumNearest} of separationByMove) assert.ok(maximumNearest < .45, `${id} keeps the two rigs spatially close throughout the sequence`);
let largestContactGap = 0;
for (const range of [.35, 1, 1.25]) for (let index = 0; index < moveData.length; index++) {
  for (let sample = 0; sample <= 100; sample++) {
    const poses = samplePose(index, sample / 100, range);
    let nearest = Infinity;
    for (const blue of Object.values(poses[0])) for (const red of Object.values(poses[1])) nearest = Math.min(nearest, Math.hypot(blue.x-red.x,blue.y-red.y,blue.z-red.z));
    largestContactGap = Math.max(largestContactGap, nearest);
    assert.ok(nearest <= .250001, `${moveData[index].id} keeps the two skeletons in contact at ${Math.round(range*100)}% range / ${sample}% (nearest ${nearest.toFixed(3)})`);
  }
}
let largestPoseStep={distance:0,move:'',progress:0,joint:'',athlete:0}, largestRawStep={distance:0,move:'',progress:0,joint:'',athlete:0};
for(let index=0;index<moveData.length;index++){
  let previous=samplePose(index,0);
  let previousRaw=sampleRawPose(index,0);
  for(let sample=1;sample<=100;sample++){
    const progress=sample/100,current=samplePose(index,progress),currentRaw=sampleRawPose(index,progress);
    for(let athlete=0;athlete<2;athlete++)for(const joint of Object.keys(current[athlete])){
      const a=previous[athlete][joint],b=current[athlete][joint];
      const distance=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
      if(distance>largestPoseStep.distance)largestPoseStep={distance,move:moveData[index].id,progress,joint,athlete};
      const rawA=previousRaw[athlete][joint],rawB=currentRaw[athlete][joint];
      const rawDistance=Math.hypot(rawA.x-rawB.x,rawA.y-rawB.y,rawA.z-rawB.z);
      if(rawDistance>largestRawStep.distance)largestRawStep={distance:rawDistance,move:moveData[index].id,progress,joint,athlete};
    }
    previous=current;
    previousRaw=currentRaw;
  }
}
assert.ok(largestPoseStep.distance < .12, `motion stays continuous between samples (largest 1% joint step ${largestPoseStep.distance.toFixed(3)} at ${largestPoseStep.move}/${largestPoseStep.progress}/${largestPoseStep.athlete?'red':'blue'}/${largestPoseStep.joint})`);
const rangeContinuity = [];
for (const range of [.35, 1.25]) {
  let largestStep = 0;
  for (let index = 0; index < moveData.length; index++) {
    let previous = samplePose(index, 0, range);
    for (let sample = 1; sample <= 100; sample++) {
      const current = samplePose(index, sample / 100, range);
      for (let athlete = 0; athlete < 2; athlete++) for (const joint of Object.keys(current[athlete])) {
        const a = previous[athlete][joint], b = current[athlete][joint];
        largestStep = Math.max(largestStep, Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z));
      }
      previous = current;
    }
  }
  rangeContinuity.push({ range, largestStep });
  assert.ok(largestStep < .16, `motion stays continuous at ${Math.round(range*100)}% range (largest 1% joint step ${largestStep.toFixed(3)})`);
}
assert.equal(Object.keys(basePoses[0]).length, 18, 'each athlete model has 18 articulated points');
assert.equal(html.includes('18 JOINT POINTS / ATHLETE'), true, 'the scene status matches the articulated point count');
assert.equal(orderDrawables([{ depth: 1 }, { depth: -1 }])[0].depth, 1, 'farther primitives are painted before nearer primitives');
const sceneDrawables = buildDrawables([{ pose: basePoses[0], palette: {} }, { pose: basePoses[1], palette: {} }]);
assert.equal(sceneDrawables.every((item, index) => index === 0 || sceneDrawables[index-1].depth >= item.depth), true, 'bones and markers from both athletes share one back-to-front depth order');
assert.equal(new Set(moveData.map((move) => move.id)).size, moveData.length, 'all sequence identifiers are unique');
for (const move of moveData) {
  assert.equal(Number.isFinite(move.duration) && move.duration > 0, true, `${move.id} has a positive duration`);
  assert.equal(Boolean(move.name && move.nav && move.description && move.tags.length && move.steps.length), true, `${move.id} has a title, description, tags, and coaching steps`);
  assert.equal(move.frames.length >= 2 && move.phases.length === move.frames.length, true, `${move.id} has a phase for each keyframe`);
  for (const frame of move.frames) {
    assert.equal(frame.length, 2, `${move.id} animates both athletes in every frame`);
    for (let athlete = 0; athlete < 2; athlete++) {
      assert.deepEqual(Object.keys(frame[athlete]).sort(), Object.keys(basePoses[athlete]).sort(), `${move.id} keeps the complete joint set for both players`);
      for (const point of Object.values(frame[athlete])) {
        assert.equal([point.x, point.y, point.z].every(Number.isFinite), true, `${move.id} contains only finite joint coordinates`);
      }
    }
  }
}
let minimumJointHeight = { y: Infinity, move: '', progress: 0, joint: '' };
let maximumFloorLift = 0;
for (let index = 0; index < moveData.length; index++) {
  for (let sample = 0; sample <= 20; sample++) {
    const progress = sample / 20;
    const rawPoses = sampleRawPose(index, progress);
    const rawMinimum = Math.min(...rawPoses.flatMap((pose) => Object.values(pose).map((point) => point.y)));
    maximumFloorLift = Math.max(maximumFloorLift, .02 - rawMinimum);
    for (const pose of samplePose(index, progress)) {
      for (const [joint, point] of Object.entries(pose)) {
        if (point.y < minimumJointHeight.y) minimumJointHeight = { y: point.y, move: moveData[index].id, progress, joint };
      }
    }
  }
}
assert.ok(minimumJointHeight.y >= -.02, `no articulated point passes below the mat (lowest y=${minimumJointHeight.y.toFixed(3)} at ${minimumJointHeight.move}/${minimumJointHeight.progress}/${minimumJointHeight.joint})`);
assert.ok(maximumFloorLift <= .2, `floor correction stays subtle (lift=${maximumFloorLift.toFixed(3)})`);
const bendJoints = [['shoulderL','elbowL','handL'],['shoulderR','elbowR','handR'],['hipL','kneeL','ankleL'],['hipR','kneeR','ankleR']];
function getBendAngles(pose) {
  return bendJoints.map(([parent,joint,child]) => {
    const a=pose[parent],j=pose[joint],b=pose[child];
    const u=[a.x-j.x,a.y-j.y,a.z-j.z],v=[b.x-j.x,b.y-j.y,b.z-j.z];
    return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/(Math.hypot(...u)*Math.hypot(...v)))));
  });
}
function assertBendLimits(pose,label) {
  for (const angle of getBendAngles(pose)) {
    assert.ok(angle >= 15*Math.PI/180 - 1e-8, `${label} keeps elbow and knee bends above 15°`);
    assert.ok(angle <= 175*Math.PI/180 + 1e-8, `${label} keeps elbow and knee extension below 175°`);
  }
}
let minimumBend = { angle: Infinity, move: '', joint: '' }, maximumBend = { angle: -Infinity, move: '', joint: '' };
for (let index = 0; index < moveData.length; index++) for (let sample = 0; sample <= 20; sample++) {
  for (const pose of samplePose(index, sample / 20)) for (let bendIndex = 0; bendIndex < bendJoints.length; bendIndex++) {
    const [,joint] = bendJoints[bendIndex];
    const angle = getBendAngles(pose)[bendIndex];
    if(angle<minimumBend.angle)minimumBend={angle,move:moveData[index].id,joint};
    if(angle>maximumBend.angle)maximumBend={angle,move:moveData[index].id,joint};
  }
}
assert.ok(minimumBend.angle >= 15*Math.PI/180 - 1e-8, `elbow and knee bends stay above 15° (${minimumBend.move}/${minimumBend.joint})`);
assert.ok(maximumBend.angle <= 175*Math.PI/180 + 1e-8, `elbow and knee extension stays below 175° (${maximumBend.move}/${maximumBend.joint})`);
assert.equal(items.length, 14, 'all fourteen BJJ sequences render in the menu');
assert.equal(node('#move-count').textContent, '14', 'the sequence counter matches the menu');
assert.equal(node('#move-title').textContent, 'Closed guard', 'closed guard is the initial position');
assert.equal(node('#move-steps').innerHTML.includes('nogi za biodrami'), true, 'initial stance describes the guard leg position');
assert.equal(typeof animationFrame, 'function', 'the animation loop starts');
assert.equal(items[0].classList.contains('active'), true, 'the selected card is marked active');

let timestamp = 0;
for (const item of items) {
  item.click();
  assert.notEqual(node('#move-title').textContent, '', 'each sequence has a title');
  assert.notEqual(node('#move-steps').innerHTML, '', 'each sequence has coaching steps');
  assert.equal(items.filter((card) => card.classList.contains('active')).length, 1, 'exactly one sequence stays active');
  for (let sample = 0; sample <= 20; sample++) {
    listeners.get('#scrubber:input')({ target: { value: String(sample * 50) } });
    animationFrame(++timestamp * 16);
    for (const pose of samplePose(items.indexOf(item), sample / 20)) {
      for (const point of Object.values(pose)) {
        const screen = project(point);
        assert.ok(screen.x >= 40 && screen.x <= 860, `${moveData[items.indexOf(item)].id} stays horizontally framed`);
        assert.ok(screen.y >= 40 && screen.y <= 520, `${moveData[items.indexOf(item)].id} stays vertically framed`);
      }
    }
  }
}
assert.equal(node('#current-move').textContent, 'Toreando → kolano na brzuchu', 'the final sequence can be selected and rendered');
assert.equal(numericCanvasArgs.every(Number.isFinite), true, 'all sampled poses render with finite canvas coordinates');
const rigLinks = rigBones;
for (const move of moveData) {
  for (const frame of move.frames) {
    for (let athlete = 0; athlete < 2; athlete++) {
      const constrained = constrainPose(frame[athlete], basePoses[athlete]);
      for (const [from, to] of rigLinks) {
        const baseLength = Math.hypot(basePoses[athlete][from].x-basePoses[athlete][to].x, basePoses[athlete][from].y-basePoses[athlete][to].y, basePoses[athlete][from].z-basePoses[athlete][to].z);
        const frameLength = Math.hypot(constrained[from].x-constrained[to].x, constrained[from].y-constrained[to].y, constrained[from].z-constrained[to].z);
        assert.ok(baseLength > 0, `${from}-${to} has a nonzero reference length`);
        assert.ok(Math.abs(frameLength-baseLength) < 1e-9, `${move.id} preserves the ${from}-${to} bone length`);
      }
    }
  }
}
for (const id of ['sweep-armbar-combo','armbar-triangle-combo','toreando-kob']) {
  const move = moveData.find((entry) => entry.id === id);
  assert.ok(move?.sourceUrl?.startsWith('https://'), `${id} links to its video source`);
  assert.ok(move.frames.length >= 4, `${id} shows setup, transition and resolved control`);
}
for (const range of ['35', '125']) {
  node('#range-control').value = range;
  listeners.get('#range-control:input')({ target: node('#range-control') });
  animationFrame(++timestamp * 16);
  assert.equal(node('#range-value').textContent, `${range}%`, 'motion range accepts both slider boundaries');
  for (let index = 0; index < items.length; index++) {
    items[index].click();
    for (let sample = 0; sample <= 20; sample++) {
      const progress = sample / 20;
      for (const pose of samplePose(index, progress, Number(range) / 100)) {
        for (const point of Object.values(pose)) {
          const screen = project(point);
          assert.ok(screen.x >= 40 && screen.x <= 860 && screen.y >= 40 && screen.y <= 520, `${moveData[index].id} fits the ${range}% motion range`);
        }
      assertBendLimits(pose, `${moveData[index].id}/${range}%`);
      }
    }
  }
}

const togglePlayback = listeners.get('#play-button:click');
listeners.get('#scrubber:input')({ target: { value: '999' } });
togglePlayback();
animationFrame(20000);
assert.equal(node('#scrubber').value, '0', 'playback wraps cleanly after the last animation frame');
assert.equal(node('#time-readout').innerHTML.includes('00:00'), true, 'the loop resets the displayed time with playback');

const armbarClick = items[1].click;
assert.equal(typeof armbarClick, 'function', 'move cards can be selected');
armbarClick();
assert.equal(node('#current-move').textContent, 'Armbar z gardy', 'move selection updates technique details');
assert.equal(node('#move-steps').innerHTML.includes('kolana'), true, 'technique details include the body mechanics');

node('#speed').value = '1.5'; listeners.get('#speed:change')({ target: node('#speed') });
node('#range-control').value = '65'; listeners.get('#range-control:input')({ target: node('#range-control') });
assert.equal(node('#range-value').textContent, '65%', 'range control updates its displayed value');
listeners.get('#scrubber:input')({ target: { value: '500' } });
assert.equal(node('#play-button').attributes['aria-label'], 'Odtwórz', 'scrubbing pauses the animation');
const pausedProgress = node('#scrubber').value;
animationFrame(++timestamp * 16);
assert.equal(node('#scrubber').value, pausedProgress, 'paused playback holds its timeline position');
togglePlayback();
animationFrame(++timestamp * 16);
assert.ok(Number(node('#scrubber').value) > Number(pausedProgress), 'playback advances again after resuming');
togglePlayback();
listeners.get('#reset-view:click')();
assert.equal(node('#scrubber').value, '0', 'resetting the view also resets the timeline control');
assert.equal(node('#time-readout').innerHTML.includes('00:00'), true, 'resetting the view refreshes the time readout');

const canvas = node('#scene');
node('#range-control').value = '100';
listeners.get('#range-control:input')({ target: node('#range-control') });
listeners.get('#scene:pointerdown')({ clientX: 100, clientY: 100, pointerId: 1 });
listeners.get('#scene:pointermove')({ clientX: 1000000, clientY: 1000000 });
listeners.get('#scene:pointerup')();
for (let i = 0; i < 100; i++) listeners.get('#scene:wheel')({ deltaY: -120, preventDefault() {} });
for (let i = 0; i < 100; i++) listeners.get('#scene:wheel')({ deltaY: 120, preventDefault() {} });
listeners.get('#toggle-labels:click')();
animationFrame(48);
assert.equal(numericCanvasArgs.every(Number.isFinite), true, 'extreme camera movement keeps projected canvas coordinates finite');
for (let index = 0; index < items.length; index++) {
  items[index].click();
  for (let sample = 0; sample <= 20; sample++) {
    for (const pose of samplePose(index, sample / 20)) {
      for (const point of Object.values(pose)) {
        const screen = project(point);
        assert.ok(screen.x >= 40 && screen.x <= 860 && screen.y >= 40 && screen.y <= 520, `${moveData[index].id} stays framed after a large camera orbit`);
      }
    }
  }
}
listeners.get('#camera-home:click')();
const zoomPose = samplePose(1, .5)[0];
const measureZoom = () => {
  const head = project(zoomPose.head), foot = project(zoomPose.footR);
  return Math.hypot(head.x-foot.x, head.y-foot.y);
};
const beforeZoom = measureZoom();
listeners.get('#scene:wheel')({ deltaY: -1, preventDefault() {} });
assert.ok(measureZoom() > beforeZoom, 'wheel input visibly changes scene scale');
listeners.get('#camera-home:click')();

canvas.rect = { width: 0, height: 0 };
const drawCallsBeforeHidden = numericCanvasArgs.length;
windowListeners.get('resize')();
animationFrame(64);
assert.equal(numericCanvasArgs.length, drawCallsBeforeHidden, 'a zero-size viewport skips drawing instead of creating invalid canvas paths');
canvas.rect = { width: 900, height: 560 };
windowListeners.get('resize')();
animationFrame(80);
assert.equal(numericCanvasArgs.every(Number.isFinite), true, 'the renderer recovers after a zero-size viewport');
canvas.rect = { width: 390, height: 300 };
windowListeners.get('resize')();
for (let index = 0; index < items.length; index++) {
  items[index].click();
  for (let sample = 0; sample <= 20; sample++) {
    for (const pose of samplePose(index, sample / 20)) {
      for (const point of Object.values(pose)) {
        const screen = project(point);
        assert.ok(screen.x >= 40 && screen.x <= 350 && screen.y >= 40 && screen.y <= 260, `${moveData[index].id} fits the narrow viewport`);
      }
    }
  }
}
canvas.rect = { width: 900, height: 560 };
windowListeners.get('resize')();

listeners.get('#return-guard:click')();
assert.equal(node('#move-title').textContent, 'Closed guard', 'the return-to-guard control resets the move');

animationFrame(++timestamp * 16);
animationFrame(++timestamp * 16);
console.log(`Smoke check passed: 14 sequences, 21 constraint samples and 101 continuity samples each; max contact gap ${largestContactGap.toFixed(3)}; largest 1% step ${largestPoseStep.distance.toFixed(3)} at 100%, ${rangeContinuity.map(({range,largestStep})=>`${Math.round(range*100)}%=${largestStep.toFixed(3)}`).join(', ')}; minimum joint height ${minimumJointHeight.y.toFixed(3)}, max floor lift ${maximumFloorLift.toFixed(3)}, bend range ${(minimumBend.angle*180/Math.PI).toFixed(1)}–${(maximumBend.angle*180/Math.PI).toFixed(1)}°; camera, timeline, and rendering checks passed.`);



