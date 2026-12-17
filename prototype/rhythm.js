'use strict';

// ============================================================================
// 《捣蛋街头篮球 · Street Hoop》第四玩法：钢琴节奏 · 突破投篮 (prototype/rhythm.js)
// 加载顺序：audio.js -> pk.js -> rhythm.js -> draw.js -> game.js
// 严格遵守：原生 Canvas 2D、无 ES import/export、统一左下(左/中/右)+右下(投篮)操控
// 90s CC0 Original Piano Tracks by CatComposer (Flat.io):
//   - Fields of Adventure: https://flat.io/score/69f24269daa21b49e96386d0-fields-of-adventure
//   - Intense Jazz:        https://flat.io/score/69e6acd7fee82c43e072b47a-intense-jazz
//   - Partrium:            https://flat.io/score/69d5a15c634ded86068a6899-partrium
// ============================================================================

const RHYTHM_DIFFICULTIES={
  easy:{
    key:'easy',
    labelKey:'rhyDiffEasy',
    starsText:'★☆☆',
    perfectMs:160,
    goodMs:260,
    approachBeats:3.0,
    scoreMult:36
  },
  normal:{
    key:'normal',
    labelKey:'rhyDiffNormal',
    starsText:'★★☆',
    perfectMs:120,
    goodMs:200,
    approachBeats:2.6,
    scoreMult:34
  },
  hard:{
    key:'hard',
    labelKey:'rhyDiffHard',
    starsText:'★★★',
    perfectMs:85,
    goodMs:150,
    approachBeats:2.2,
    scoreMult:32
  }
};

// CC0 Public Domain 原创钢琴曲库（90秒精华高潮剪辑 + MIDI 对齐谱面）
const RHYTHM_BEATMAPS={
  fields_easy:{
    id:'fields_easy',titleKey:'songFieldsTitle',composerKey:'songFieldsComp',descKey:'songFieldsDesc',
    difficulty:'easy',bpm:120,durationSec:90,audioSrc:'assets/audio/fields_of_adventure_90s.mp3',
    starsThreshold:[9000,16000,21000],
    notes:[
      {time:2.25,beat:4.5,lane:0,type:'dribble',pitch:52},{time:3.125,beat:6.25,lane:2,type:'dribble',pitch:83},{time:4.0,beat:8.0,lane:0,type:'dribble',pitch:69},
      {time:4.875,beat:9.75,lane:1,type:'shoot',pitch:80},{time:5.75,beat:11.5,lane:0,type:'dribble',pitch:59},{time:6.625,beat:13.25,lane:1,type:'dribble',pitch:61},
      {time:7.5,beat:15.0,lane:0,type:'dribble',pitch:45},{time:8.375,beat:16.75,lane:1,type:'shoot',pitch:61},{time:9.25,beat:18.5,lane:0,type:'dribble',pitch:56},
      {time:10.125,beat:20.25,lane:2,type:'dribble',pitch:61},{time:11.0,beat:22.0,lane:2,type:'dribble',pitch:81},{time:11.875,beat:23.75,lane:1,type:'shoot',pitch:80},
      {time:12.75,beat:25.5,lane:0,type:'dribble',pitch:74},{time:13.625,beat:27.25,lane:0,type:'dribble',pitch:61},{time:14.5,beat:29.0,lane:2,type:'dribble',pitch:85},
      {time:15.375,beat:30.75,lane:1,type:'shoot',pitch:80},{time:16.25,beat:32.5,lane:0,type:'dribble',pitch:56},{time:17.125,beat:34.25,lane:2,type:'dribble',pitch:61},
      {time:18.0,beat:36.0,lane:2,type:'dribble',pitch:69},{time:19.0,beat:38.0,lane:1,type:'shoot',pitch:76},{time:19.875,beat:39.75,lane:0,type:'dribble',pitch:71},
      {time:20.75,beat:41.5,lane:1,type:'dribble',pitch:68},{time:22.0,beat:44.0,lane:1,type:'dribble',pitch:69},{time:22.875,beat:45.75,lane:1,type:'shoot',pitch:64},
      {time:23.75,beat:47.5,lane:2,type:'dribble',pitch:68},{time:24.625,beat:49.25,lane:0,type:'dribble',pitch:57},{time:25.5,beat:51.0,lane:0,type:'dribble',pitch:45},
      {time:26.375,beat:52.75,lane:1,type:'shoot',pitch:83},{time:27.25,beat:54.5,lane:0,type:'dribble',pitch:56},{time:28.125,beat:56.25,lane:2,type:'dribble',pitch:61},
      {time:29.0,beat:58.0,lane:2,type:'dribble',pitch:81},{time:29.875,beat:59.75,lane:1,type:'shoot',pitch:61},{time:30.75,beat:61.5,lane:2,type:'dribble',pitch:86},
      {time:31.625,beat:63.25,lane:0,type:'dribble',pitch:61},{time:32.5,beat:65.0,lane:2,type:'dribble',pitch:85},{time:33.375,beat:66.75,lane:1,type:'shoot',pitch:61},
      {time:34.25,beat:68.5,lane:0,type:'dribble',pitch:56},{time:35.125,beat:70.25,lane:2,type:'dribble',pitch:61},{time:36.0,beat:72.0,lane:0,type:'dribble',pitch:45},
      {time:36.875,beat:73.75,lane:1,type:'shoot',pitch:61},{time:37.75,beat:75.5,lane:1,type:'dribble',pitch:62},{time:38.75,beat:77.5,lane:2,type:'dribble',pitch:71},
      {time:39.875,beat:79.75,lane:1,type:'dribble',pitch:68},{time:40.75,beat:81.5,lane:1,type:'shoot',pitch:74},{time:42.0,beat:84.0,lane:0,type:'dribble',pitch:69},
      {time:42.875,beat:85.75,lane:0,type:'dribble',pitch:64},{time:43.75,beat:87.5,lane:1,type:'dribble',pitch:57},{time:44.75,beat:89.5,lane:1,type:'shoot',pitch:74},
      {time:46.0,beat:92.0,lane:2,type:'dribble',pitch:81},{time:46.875,beat:93.75,lane:0,type:'dribble',pitch:76},{time:47.75,beat:95.5,lane:0,type:'dribble',pitch:69},
      {time:48.625,beat:97.25,lane:1,type:'shoot',pitch:81},{time:50.0,beat:100.0,lane:0,type:'dribble',pitch:45},{time:50.875,beat:101.75,lane:2,type:'dribble',pitch:57},
      {time:51.75,beat:103.5,lane:0,type:'dribble',pitch:52},{time:52.625,beat:105.25,lane:1,type:'shoot',pitch:57},{time:53.5,beat:107.0,lane:0,type:'dribble',pitch:45},
      {time:54.375,beat:108.75,lane:2,type:'dribble',pitch:83},{time:55.25,beat:110.5,lane:0,type:'dribble',pitch:52},{time:56.125,beat:112.25,lane:1,type:'shoot',pitch:57},
      {time:57.0,beat:114.0,lane:2,type:'dribble',pitch:73},{time:57.875,beat:115.75,lane:0,type:'dribble',pitch:57},{time:58.75,beat:117.5,lane:2,type:'dribble',pitch:83},
      {time:59.625,beat:119.25,lane:1,type:'shoot',pitch:71},{time:60.5,beat:121.0,lane:1,type:'dribble',pitch:69},{time:61.375,beat:122.75,lane:0,type:'dribble',pitch:57},
      {time:62.25,beat:124.5,lane:0,type:'dribble',pitch:56},{time:63.125,beat:126.25,lane:1,type:'shoot',pitch:61},{time:64.0,beat:128.0,lane:0,type:'dribble',pitch:45},
      {time:64.875,beat:129.75,lane:2,type:'dribble',pitch:61},{time:65.75,beat:131.5,lane:1,type:'dribble',pitch:62},{time:66.625,beat:133.25,lane:1,type:'shoot',pitch:80},
      {time:67.5,beat:135.0,lane:2,type:'dribble',pitch:78},{time:68.375,beat:136.75,lane:0,type:'dribble',pitch:71},{time:69.25,beat:138.5,lane:0,type:'dribble',pitch:56},
      {time:70.125,beat:140.25,lane:1,type:'shoot',pitch:61},{time:71.0,beat:142.0,lane:2,type:'dribble',pitch:81},{time:71.875,beat:143.75,lane:2,type:'dribble',pitch:80},
      {time:72.75,beat:145.5,lane:0,type:'dribble',pitch:83},{time:73.625,beat:147.25,lane:1,type:'shoot',pitch:61},{time:74.5,beat:149.0,lane:2,type:'dribble',pitch:73},
      {time:75.5,beat:151.0,lane:0,type:'dribble',pitch:68},{time:76.375,beat:152.75,lane:2,type:'dribble',pitch:71},{time:78.0,beat:156.0,lane:1,type:'shoot',pitch:69},
      {time:78.875,beat:157.75,lane:0,type:'dribble',pitch:64},{time:79.75,beat:159.5,lane:2,type:'dribble',pitch:68},{time:80.625,beat:161.25,lane:0,type:'dribble',pitch:57},
      {time:81.5,beat:163.0,lane:1,type:'shoot',pitch:45},{time:82.375,beat:164.75,lane:2,type:'dribble',pitch:83},{time:83.25,beat:166.5,lane:0,type:'dribble',pitch:56},
      {time:84.125,beat:168.25,lane:2,type:'dribble',pitch:61},{time:85.0,beat:170.0,lane:1,type:'shoot',pitch:81},{time:85.875,beat:171.75,lane:0,type:'dribble',pitch:61},
      {time:86.75,beat:173.5,lane:1,type:'shoot',pitch:86}
    ]
  },
  jazz_normal:{
    id:'jazz_normal',titleKey:'songJazzTitle',composerKey:'songJazzComp',descKey:'songJazzDesc',
    difficulty:'normal',bpm:144,durationSec:90,audioSrc:'assets/audio/intense_jazz_90s.mp3',
    starsThreshold:[9500,16500,21500],
    notes:[
      {time:2.292,beat:5.501,lane:1,type:'dribble',pitch:67},{time:2.917,beat:7.001,lane:0,type:'dribble',pitch:33},{time:3.542,beat:8.501,lane:2,type:'dribble',pitch:47},
      {time:4.167,beat:10.001,lane:2,type:'dribble',pitch:71},{time:4.792,beat:11.501,lane:1,type:'shoot',pitch:55},{time:5.834,beat:14.001,lane:2,type:'dribble',pitch:71},
      {time:6.459,beat:15.501,lane:0,type:'dribble',pitch:52},{time:7.084,beat:17.001,lane:2,type:'dribble',pitch:66},{time:7.709,beat:18.501,lane:0,type:'dribble',pitch:52},
      {time:8.334,beat:20.001,lane:1,type:'shoot',pitch:40},{time:8.959,beat:21.501,lane:2,type:'dribble',pitch:67},{time:9.584,beat:23.001,lane:0,type:'dribble',pitch:33},
      {time:10.209,beat:24.501,lane:2,type:'dribble',pitch:47},{time:10.834,beat:26.001,lane:2,type:'dribble',pitch:71},{time:11.459,beat:27.501,lane:1,type:'shoot',pitch:55},
      {time:12.5,beat:30.001,lane:2,type:'dribble',pitch:66},{time:13.125,beat:31.501,lane:0,type:'dribble',pitch:54},{time:13.75,beat:33.001,lane:2,type:'dribble',pitch:66},
      {time:14.375,beat:34.501,lane:0,type:'dribble',pitch:54},{time:15.0,beat:36.001,lane:1,type:'shoot',pitch:66},{time:16.25,beat:39.001,lane:1,type:'dribble',pitch:66},
      {time:16.875,beat:40.501,lane:0,type:'dribble',pitch:54},{time:17.5,beat:42.001,lane:2,type:'dribble',pitch:66},{time:18.125,beat:43.501,lane:0,type:'dribble',pitch:54},
      {time:18.75,beat:45.001,lane:1,type:'shoot',pitch:66},{time:19.584,beat:47.001,lane:0,type:'dribble',pitch:62},{time:20.209,beat:48.501,lane:2,type:'dribble',pitch:67},
      {time:20.834,beat:50.001,lane:0,type:'dribble',pitch:57},{time:21.459,beat:51.501,lane:0,type:'dribble',pitch:57},{time:22.084,beat:53.001,lane:1,type:'shoot',pitch:71},
      {time:22.778,beat:54.667,lane:0,type:'dribble',pitch:54},{time:23.334,beat:56.001,lane:1,type:'dribble',pitch:55},{time:24.125,beat:57.901,lane:2,type:'dribble',pitch:79},
      {time:24.688,beat:59.251,lane:2,type:'dribble',pitch:79},{time:25.25,beat:60.601,lane:1,type:'shoot',pitch:79},{time:26.0,beat:62.401,lane:0,type:'dribble',pitch:64},
      {time:26.938,beat:64.651,lane:2,type:'dribble',pitch:79},{time:27.5,beat:66.001,lane:0,type:'dribble',pitch:61},{time:28.25,beat:67.801,lane:0,type:'dribble',pitch:64},
      {time:29.188,beat:70.051,lane:1,type:'shoot',pitch:79},{time:29.75,beat:71.401,lane:2,type:'dribble',pitch:79},{time:30.5,beat:73.201,lane:0,type:'dribble',pitch:64},
      {time:31.438,beat:75.451,lane:2,type:'dribble',pitch:79},{time:32.0,beat:76.801,lane:0,type:'dribble',pitch:61},{time:32.75,beat:78.601,lane:1,type:'shoot',pitch:66},
      {time:33.688,beat:80.851,lane:2,type:'dribble',pitch:78},{time:34.25,beat:82.201,lane:2,type:'dribble',pitch:78},{time:35.0,beat:84.001,lane:0,type:'dribble',pitch:66},
      {time:35.938,beat:86.251,lane:2,type:'dribble',pitch:78},{time:36.5,beat:87.601,lane:1,type:'shoot',pitch:64},{time:37.25,beat:89.401,lane:0,type:'dribble',pitch:64},
      {time:38.188,beat:91.651,lane:2,type:'dribble',pitch:79},{time:38.75,beat:93.001,lane:2,type:'dribble',pitch:79},{time:39.5,beat:94.801,lane:0,type:'dribble',pitch:64},
      {time:40.438,beat:97.051,lane:1,type:'shoot',pitch:79},{time:41.0,beat:98.401,lane:0,type:'dribble',pitch:61},{time:41.75,beat:100.201,lane:1,type:'dribble',pitch:64},
      {time:42.688,beat:102.451,lane:2,type:'dribble',pitch:79},{time:43.25,beat:103.801,lane:2,type:'dribble',pitch:79},{time:44.0,beat:105.601,lane:1,type:'shoot',pitch:64},
      {time:44.938,beat:107.851,lane:2,type:'dribble',pitch:79},{time:45.5,beat:109.201,lane:0,type:'dribble',pitch:61},{time:46.25,beat:111.001,lane:0,type:'dribble',pitch:64},
      {time:48.5,beat:116.401,lane:1,type:'dribble',pitch:40},{time:49.625,beat:119.101,lane:1,type:'shoot',pitch:59},{time:50.375,beat:120.901,lane:2,type:'dribble',pitch:63},
      {time:51.125,beat:122.701,lane:2,type:'dribble',pitch:79},{time:51.688,beat:124.051,lane:0,type:'dribble',pitch:79},{time:52.25,beat:125.401,lane:2,type:'dribble',pitch:79},
      {time:53.0,beat:127.201,lane:1,type:'shoot',pitch:64},{time:53.938,beat:129.451,lane:2,type:'dribble',pitch:79},{time:54.5,beat:130.801,lane:0,type:'dribble',pitch:61},
      {time:55.25,beat:132.601,lane:0,type:'dribble',pitch:64},{time:56.188,beat:134.851,lane:2,type:'dribble',pitch:79},{time:56.75,beat:136.201,lane:1,type:'shoot',pitch:79},
      {time:57.5,beat:138.001,lane:0,type:'dribble',pitch:64},{time:58.438,beat:140.251,lane:2,type:'dribble',pitch:79},{time:59.0,beat:141.601,lane:0,type:'dribble',pitch:61},
      {time:59.75,beat:143.401,lane:0,type:'dribble',pitch:64},{time:60.688,beat:145.651,lane:1,type:'shoot',pitch:79},{time:61.25,beat:147.001,lane:2,type:'dribble',pitch:79},
      {time:62.0,beat:148.801,lane:0,type:'dribble',pitch:64},{time:62.938,beat:151.051,lane:2,type:'dribble',pitch:79},{time:63.5,beat:152.401,lane:0,type:'dribble',pitch:61},
      {time:64.25,beat:154.201,lane:1,type:'shoot',pitch:64},{time:65.188,beat:156.451,lane:2,type:'dribble',pitch:79},{time:65.75,beat:157.801,lane:2,type:'dribble',pitch:79},
      {time:66.5,beat:159.601,lane:0,type:'dribble',pitch:64},{time:67.438,beat:161.851,lane:2,type:'dribble',pitch:79},{time:68.0,beat:163.201,lane:1,type:'shoot',pitch:61},
      {time:68.75,beat:165.001,lane:0,type:'dribble',pitch:64},{time:69.688,beat:167.251,lane:2,type:'dribble',pitch:79},{time:70.25,beat:168.601,lane:2,type:'dribble',pitch:79},
      {time:71.0,beat:170.401,lane:0,type:'dribble',pitch:64},{time:71.938,beat:172.651,lane:1,type:'shoot',pitch:79},{time:72.5,beat:174.001,lane:0,type:'dribble',pitch:61},
      {time:73.25,beat:175.801,lane:1,type:'dribble',pitch:64},{time:74.188,beat:178.051,lane:2,type:'dribble',pitch:79},{time:74.75,beat:179.401,lane:2,type:'dribble',pitch:79},
      {time:75.5,beat:181.201,lane:1,type:'shoot',pitch:64},{time:76.438,beat:183.451,lane:2,type:'dribble',pitch:79},{time:77.0,beat:184.801,lane:0,type:'dribble',pitch:61},
      {time:77.75,beat:186.601,lane:0,type:'dribble',pitch:64},{time:78.688,beat:188.851,lane:2,type:'dribble',pitch:79},{time:79.25,beat:190.201,lane:1,type:'shoot',pitch:79},
      {time:80.0,beat:192.001,lane:0,type:'dribble',pitch:64},{time:80.938,beat:194.251,lane:2,type:'dribble',pitch:79},{time:81.5,beat:195.601,lane:0,type:'dribble',pitch:61},
      {time:82.25,beat:197.401,lane:0,type:'dribble',pitch:64},{time:83.188,beat:199.651,lane:1,type:'shoot',pitch:79},{time:83.75,beat:201.001,lane:2,type:'dribble',pitch:79},
      {time:84.5,beat:202.801,lane:0,type:'dribble',pitch:64},{time:85.438,beat:205.051,lane:2,type:'dribble',pitch:79},{time:86.0,beat:206.401,lane:0,type:'dribble',pitch:61},
      {time:86.75,beat:208.201,lane:1,type:'shoot',pitch:71}
    ]
  },
  partrium_hard:{
    id:'partrium_hard',titleKey:'songPartriumTitle',composerKey:'songPartriumComp',descKey:'songPartriumDesc',
    difficulty:'hard',bpm:120,durationSec:90,audioSrc:'assets/audio/partrium_90s.mp3',
    starsThreshold:[11000,19500,25500],
    notes:[
      {time:2.338,beat:4.676,lane:2,type:'dribble',pitch:77},{time:2.938,beat:5.876,lane:2,type:'dribble',pitch:79},{time:4.138,beat:8.276,lane:0,type:'dribble',pitch:81},
      {time:4.738,beat:9.476,lane:2,type:'dribble',pitch:81},{time:5.338,beat:10.676,lane:2,type:'dribble',pitch:79},{time:5.938,beat:11.876,lane:1,type:'shoot',pitch:79},
      {time:6.538,beat:13.076,lane:0,type:'dribble',pitch:74},{time:8.938,beat:17.876,lane:1,type:'dribble',pitch:74},{time:9.838,beat:19.676,lane:0,type:'dribble',pitch:72},
      {time:10.738,beat:21.476,lane:0,type:'dribble',pitch:72},{time:11.338,beat:22.676,lane:1,type:'dribble',pitch:74},{time:11.938,beat:23.876,lane:1,type:'shoot',pitch:77},
      {time:12.538,beat:25.076,lane:0,type:'dribble',pitch:69},{time:13.738,beat:27.476,lane:0,type:'dribble',pitch:69},{time:14.638,beat:29.276,lane:1,type:'dribble',pitch:67},
      {time:15.538,beat:31.076,lane:2,type:'dribble',pitch:72},{time:16.138,beat:32.276,lane:1,type:'dribble',pitch:74},{time:17.338,beat:34.676,lane:1,type:'shoot',pitch:69},
      {time:18.538,beat:37.076,lane:2,type:'dribble',pitch:74},{time:19.438,beat:38.876,lane:2,type:'dribble',pitch:76},{time:20.338,beat:40.676,lane:0,type:'dribble',pitch:72},
      {time:20.938,beat:41.876,lane:1,type:'dribble',pitch:74},{time:21.538,beat:43.076,lane:2,type:'dribble',pitch:77},{time:22.138,beat:44.276,lane:1,type:'shoot',pitch:79},
      {time:23.338,beat:46.676,lane:2,type:'dribble',pitch:81},{time:23.938,beat:47.876,lane:0,type:'dribble',pitch:81},{time:24.538,beat:49.076,lane:2,type:'dribble',pitch:79},
      {time:25.138,beat:50.276,lane:2,type:'dribble',pitch:79},{time:25.738,beat:51.476,lane:0,type:'dribble',pitch:74},{time:28.138,beat:56.276,lane:1,type:'shoot',pitch:74},
      {time:28.513,beat:57.026,lane:2,type:'dribble',pitch:77},{time:28.888,beat:57.776,lane:0,type:'dribble',pitch:72},{time:29.263,beat:58.526,lane:2,type:'dribble',pitch:76},
      {time:29.638,beat:59.276,lane:0,type:'dribble',pitch:69},{time:30.138,beat:60.276,lane:0,type:'dribble',pitch:69},{time:30.513,beat:61.026,lane:1,type:'shoot',pitch:72},
      {time:30.888,beat:61.776,lane:0,type:'dribble',pitch:72},{time:31.638,beat:63.276,lane:1,type:'dribble',pitch:72},{time:32.138,beat:64.276,lane:1,type:'dribble',pitch:74},
      {time:32.513,beat:65.026,lane:2,type:'dribble',pitch:76},{time:32.888,beat:65.776,lane:2,type:'dribble',pitch:79},{time:33.263,beat:66.526,lane:1,type:'shoot',pitch:79},
      {time:33.638,beat:67.276,lane:2,type:'dribble',pitch:79},{time:34.138,beat:68.276,lane:0,type:'dribble',pitch:81},{time:34.513,beat:69.026,lane:2,type:'dribble',pitch:81},
      {time:34.888,beat:69.776,lane:0,type:'dribble',pitch:76},{time:36.138,beat:72.276,lane:1,type:'dribble',pitch:74},{time:36.513,beat:73.026,lane:1,type:'shoot',pitch:77},
      {time:36.888,beat:73.776,lane:0,type:'dribble',pitch:72},{time:37.263,beat:74.526,lane:2,type:'dribble',pitch:76},{time:37.638,beat:75.276,lane:0,type:'dribble',pitch:69},
      {time:38.138,beat:76.276,lane:0,type:'dribble',pitch:69},{time:38.513,beat:77.026,lane:1,type:'dribble',pitch:72},{time:38.888,beat:77.776,lane:1,type:'shoot',pitch:72},
      {time:39.638,beat:79.276,lane:0,type:'dribble',pitch:72},{time:40.138,beat:80.276,lane:1,type:'dribble',pitch:74},{time:40.513,beat:81.026,lane:2,type:'dribble',pitch:76},
      {time:40.888,beat:81.776,lane:2,type:'dribble',pitch:79},{time:41.263,beat:82.526,lane:0,type:'dribble',pitch:79},{time:41.638,beat:83.276,lane:1,type:'shoot',pitch:79},
      {time:42.138,beat:84.276,lane:2,type:'dribble',pitch:81},{time:42.513,beat:85.026,lane:2,type:'dribble',pitch:81},{time:42.888,beat:85.776,lane:0,type:'dribble',pitch:76},
      {time:44.138,beat:88.276,lane:1,type:'dribble',pitch:74},{time:44.513,beat:89.026,lane:2,type:'dribble',pitch:77},{time:44.888,beat:89.776,lane:1,type:'shoot',pitch:72},
      {time:45.263,beat:90.526,lane:0,type:'dribble',pitch:52},{time:45.638,beat:91.276,lane:2,type:'dribble',pitch:62},{time:46.138,beat:92.276,lane:2,type:'dribble',pitch:69},
      {time:46.513,beat:93.026,lane:0,type:'dribble',pitch:72},{time:46.888,beat:93.776,lane:0,type:'dribble',pitch:72},{time:47.513,beat:95.026,lane:1,type:'shoot',pitch:60},
      {time:47.888,beat:95.776,lane:0,type:'dribble',pitch:60},{time:48.513,beat:97.026,lane:2,type:'dribble',pitch:76},{time:48.888,beat:97.776,lane:2,type:'dribble',pitch:79},
      {time:49.263,beat:98.526,lane:0,type:'dribble',pitch:55},{time:49.638,beat:99.276,lane:2,type:'dribble',pitch:65},{time:50.138,beat:100.276,lane:1,type:'shoot',pitch:81},
      {time:50.513,beat:101.026,lane:2,type:'dribble',pitch:81},{time:50.888,beat:101.776,lane:0,type:'dribble',pitch:76},{time:51.263,beat:102.526,lane:0,type:'dribble',pitch:67},
      {time:51.638,beat:103.276,lane:1,type:'dribble',pitch:67},{time:52.013,beat:104.026,lane:0,type:'dribble',pitch:60},{time:54.138,beat:108.276,lane:1,type:'shoot',pitch:53},
      {time:54.513,beat:109.026,lane:0,type:'dribble',pitch:48},{time:54.888,beat:109.776,lane:1,type:'dribble',pitch:50},{time:55.263,beat:110.526,lane:0,type:'dribble',pitch:50},
      {time:55.638,beat:111.276,lane:0,type:'dribble',pitch:50},{time:56.138,beat:112.276,lane:1,type:'dribble',pitch:48},{time:56.513,beat:113.026,lane:1,type:'shoot',pitch:43},
      {time:56.888,beat:113.776,lane:2,type:'dribble',pitch:57},{time:57.263,beat:114.526,lane:0,type:'dribble',pitch:57},{time:57.638,beat:115.276,lane:0,type:'dribble',pitch:50},
      {time:58.138,beat:116.276,lane:1,type:'dribble',pitch:53},{time:58.513,beat:117.026,lane:0,type:'dribble',pitch:48},{time:58.888,beat:117.776,lane:1,type:'shoot',pitch:50},
      {time:59.263,beat:118.526,lane:0,type:'dribble',pitch:50},{time:59.638,beat:119.276,lane:1,type:'dribble',pitch:50},{time:60.138,beat:120.276,lane:2,type:'dribble',pitch:74},
      {time:60.513,beat:121.026,lane:0,type:'dribble',pitch:43},{time:60.888,beat:121.776,lane:2,type:'dribble',pitch:79},{time:61.263,beat:122.526,lane:1,type:'shoot',pitch:77},
      {time:61.638,beat:123.276,lane:2,type:'dribble',pitch:76},{time:62.013,beat:124.026,lane:1,type:'dribble',pitch:74},{time:62.513,beat:125.026,lane:0,type:'dribble',pitch:48},
      {time:62.888,beat:125.776,lane:0,type:'dribble',pitch:50},{time:63.263,beat:126.526,lane:1,type:'dribble',pitch:50},{time:63.638,beat:127.276,lane:1,type:'shoot',pitch:50},
      {time:64.138,beat:128.276,lane:2,type:'dribble',pitch:74},{time:64.513,beat:129.026,lane:0,type:'dribble',pitch:43},{time:64.888,beat:129.776,lane:2,type:'dribble',pitch:79},
      {time:65.263,beat:130.526,lane:2,type:'dribble',pitch:77},{time:65.638,beat:131.276,lane:0,type:'dribble',pitch:76},{time:66.013,beat:132.026,lane:1,type:'shoot',pitch:74},
      {time:66.513,beat:133.026,lane:0,type:'dribble',pitch:48},{time:66.888,beat:133.776,lane:1,type:'dribble',pitch:50},{time:67.263,beat:134.526,lane:0,type:'dribble',pitch:50},
      {time:67.638,beat:135.276,lane:0,type:'dribble',pitch:50},{time:68.138,beat:136.276,lane:2,type:'dribble',pitch:74},{time:68.531,beat:137.061,lane:1,type:'shoot',pitch:43},
      {time:68.959,beat:137.918,lane:2,type:'dribble',pitch:79},{time:69.421,beat:138.843,lane:0,type:'dribble',pitch:77},{time:69.749,beat:139.499,lane:2,type:'dribble',pitch:79},
      {time:70.093,beat:140.186,lane:0,type:'dribble',pitch:74},{time:70.631,beat:141.263,lane:1,type:'dribble',pitch:74},{time:74.0,beat:148.001,lane:1,type:'shoot',pitch:74},
      {time:74.375,beat:148.751,lane:2,type:'dribble',pitch:77},{time:74.75,beat:149.501,lane:0,type:'dribble',pitch:72},{time:75.125,beat:150.251,lane:2,type:'dribble',pitch:76},
      {time:75.5,beat:151.001,lane:0,type:'dribble',pitch:69},{time:76.0,beat:152.001,lane:0,type:'dribble',pitch:69},{time:76.375,beat:152.751,lane:1,type:'shoot',pitch:72},
      {time:76.75,beat:153.501,lane:0,type:'dribble',pitch:72},{time:77.5,beat:155.001,lane:1,type:'dribble',pitch:72},{time:78.0,beat:156.001,lane:1,type:'dribble',pitch:74},
      {time:78.375,beat:156.751,lane:2,type:'dribble',pitch:76},{time:78.75,beat:157.501,lane:2,type:'dribble',pitch:79},{time:79.125,beat:158.251,lane:1,type:'shoot',pitch:79},
      {time:79.5,beat:159.001,lane:2,type:'dribble',pitch:79},{time:80.0,beat:160.001,lane:0,type:'dribble',pitch:81},{time:80.375,beat:160.751,lane:2,type:'dribble',pitch:81},
      {time:80.75,beat:161.501,lane:0,type:'dribble',pitch:76},{time:82.0,beat:164.001,lane:1,type:'dribble',pitch:74},{time:82.375,beat:164.751,lane:1,type:'shoot',pitch:77},
      {time:82.75,beat:165.501,lane:0,type:'dribble',pitch:72},{time:83.125,beat:166.251,lane:2,type:'dribble',pitch:76},{time:83.5,beat:167.001,lane:0,type:'dribble',pitch:69},
      {time:84.0,beat:168.001,lane:0,type:'dribble',pitch:69},{time:84.375,beat:168.751,lane:1,type:'dribble',pitch:72},{time:84.75,beat:169.501,lane:1,type:'shoot',pitch:72},
      {time:85.5,beat:171.001,lane:0,type:'dribble',pitch:72},{time:86.0,beat:172.001,lane:1,type:'dribble',pitch:74},{time:86.375,beat:172.751,lane:2,type:'dribble',pitch:76},
      {time:86.75,beat:173.501,lane:2,type:'dribble',pitch:79},{time:87.125,beat:174.251,lane:1,type:'shoot',pitch:79}
    ]
  }
};

const RHYTHM_SONG_ORDER=['fields_easy','jazz_normal','partrium_hard'];

const rhythm={
  selectedDiff:'easy',
  selectedSongId:'fields_easy',
  song:RHYTHM_BEATMAPS.fields_easy,
  elapsed:0,
  lastWholeBeat:-1,
  notes:[],
  score:0,
  combo:0,
  maxCombo:0,
  perfectCount:0,
  goodCount:0,
  missCount:0,
  fire:false,
  cleanPhrasesStreak:0,
  ankleBrokenCount:0,
  totalPhrases:0,
  phraseClean:true,
  playerLane:1,
  playerHopT:0,
  playerShotT:0,
  meterCursor:0,
  meterTimer:0,
  meterTier:'',
  catState:'defend',
  catTimer:0,
  catLane:1,
  catJumpT:0,
  cutIn:{who:'cat',key:'cat',text:'',t:0,dur:0},
  ballAnim:null,
  popups:[],
  keyFlash:[0,0,0],
  laneBeam:[0,0,0],
  shootBeamT:0,
  hitRings:[],
  comboPopT:0,
  shootFlash:0,
  finished:false,
  stars:0
};

function getRhythmBest(songId){
  try{
    const raw=localStorage.getItem('ddb_rhythm_best_v1');
    if(raw){const map=JSON.parse(raw);if(map&&map[songId])return map[songId];}
  }catch(e){}
  return {score:0,stars:0,maxCombo:0};
}

function saveRhythmBest(songId,score,stars,maxCombo){
  try{
    const raw=localStorage.getItem('ddb_rhythm_best_v1');
    const map=raw?(JSON.parse(raw)||{}):{};
    const prev=map[songId]||{score:0,stars:0,maxCombo:0};
    map[songId]={
      score:Math.max(prev.score||0,score),
      stars:Math.max(prev.stars||0,stars),
      maxCombo:Math.max(prev.maxCombo||0,maxCombo)
    };
    localStorage.setItem('ddb_rhythm_best_v1',JSON.stringify(map));
  }catch(e){}
}

function computeRhythmStars(song,score){
  const thr=(song&&song.starsThreshold)||[7000,13000,18000];
  return thr.filter(v=>score>=v).length;
}

function openRhythmLobby(){
  scene='rhythm_lobby';time=0;paused=false;
  mode='rhythm';
  hideSubmitBar();
  if(typeof RHYTHM_AUDIO!=='undefined'){
    RHYTHM_AUDIO.stop();
    RHYTHM_AUDIO.preload(RHYTHM_BEATMAPS[rhythm.selectedSongId]||RHYTHM_BEATMAPS.fields_easy);
  }
  fetchGlobalLeaderboard('rhythm');
}

function startRhythmGame(songId){
  const song=RHYTHM_BEATMAPS[songId||rhythm.selectedSongId]||RHYTHM_BEATMAPS.fields_easy;
  rhythm.selectedSongId=song.id;
  rhythm.selectedDiff=song.difficulty;
  rhythm.song=song;
  rhythm.elapsed=0;
  rhythm.lastWholeBeat=-1;
  rhythm.score=0;
  rhythm.combo=0;
  rhythm.maxCombo=0;
  rhythm.perfectCount=0;
  rhythm.goodCount=0;
  rhythm.missCount=0;
  rhythm.fire=false;
  rhythm.cleanPhrasesStreak=0;
  rhythm.ankleBrokenCount=0;
  rhythm.phraseClean=true;
  rhythm.playerLane=1;
  rhythm.playerHopT=0;
  rhythm.playerShotT=0;
  rhythm.meterCursor=0;
  rhythm.meterTimer=0;
  rhythm.meterTier='';
  rhythm.catState='defend';
  rhythm.catTimer=0;
  rhythm.catLane=1;
  rhythm.catJumpT=0;
  rhythm.cutIn={who:'cat',key:'cat',text:'',t:0,dur:0};
  rhythm.ballAnim=null;
  rhythm.popups=[];
  rhythm.keyFlash=[0,0,0];
  rhythm.laneBeam=[0,0,0];
  rhythm.shootBeamT=0;
  rhythm.hitRings=[];
  rhythm.comboPopT=0;
  rhythm.shootFlash=0;
  rhythm.finished=false;
  rhythm.stars=0;

  const secPerBeat=60/song.bpm;
  let shootCount=0;
  rhythm.notes=song.notes.map((n,idx)=>{
    if(n.type==='shoot')shootCount++;
    const tSec=(typeof n.time==='number')?n.time:(n.beat*secPerBeat);
    return {idx,beat:n.beat,time:tSec,lane:n.lane,type:n.type,pitch:n.pitch,hit:false,missed:false,tier:''};
  });
  rhythm.totalPhrases=shootCount;

  mode='rhythm';
  paused=false;
  parts=[];pops=[];balls=[];
  BGM.reset();
  if(typeof RHYTHM_AUDIO!=='undefined')RHYTHM_AUDIO.play(song);
  hideSubmitBar();
  if(typeof ac==='function')ac();
  scene='rhythm_play';time=0;
  fetchGlobalLeaderboard('rhythm');
}

function rhythmShowFeedback(offsetMs,goodMs,tier,labelText,color){
  rhythm.meterCursor=clamp(offsetMs/goodMs,-1,1);
  rhythm.meterTimer=0.50;
  rhythm.meterTier=tier;
  rhythm.popups.push({text:labelText,color,timer:0.85,maxTimer:0.85,yOffset:0});
}

function rhythmTriggerCutIn(who,key,text,dur=1.15){
  rhythm.cutIn={who,key,text,t:0,dur};
}

function rhythmArenaGeo(){
  const isPad=(viewMode==='ipad');
  const hoopH=isPad?196:148;
  const hoopBaseY=L.wallY+(isPad?58:50);
  const rightRimX=LW*(isPad?0.84:0.86);
  const leftRimX=LW-rightRimX;
  const rimY=(hoopBaseY-hoopH*0.95)+hoopH*0.327;
  const px=LW*(isPad?0.24:0.22);
  const py=L.wallY+(isPad?116:122)+(rhythm.playerLane-1)*(isPad?10:8);
  const catBaseX=LW*(isPad?0.75:0.77);
  const catY=L.wallY+(isPad?112:118);
  const judgeY=L.keys[0].y-(isPad?32:34)-8;
  const botHalfW=isPad?Math.min(122,LW*0.26):Math.min(94,LW*0.24);
  return {hoopH,hoopBaseY,leftRimX,rightRimX,rimY,px,py,catBaseX,catY,judgeY,botHalfW};
}

function rhythmSpawnHitFX(lane,tier,isShoot=false){
  const g=rhythmArenaGeo();
  const lx=L.cx+(-2/3+((isShoot?1:lane)*2)/3)*g.botHalfW;
  const isP=(tier==='PERFECT');
  const cols=isShoot?['#ffd23f','#ff8a00','#fff']:[isP?'#ffd23f':'#4ade80','#5ff2ff','#fff'];
  rhythm.laneBeam[lane]=isP?0.34:0.24;
  if(isShoot)rhythm.shootBeamT=0.38;
  rhythm.comboPopT=0.24;
  rhythm.hitRings.push({x:lx,y:g.judgeY,t:0,dur:0.36,color:cols[0],maxR:isShoot?46:(isP?38:28)});
  burst(lx,g.judgeY,isShoot?20:(isP?14:8),cols);
}

function drawRhythmSideHoop(rimX,baseY,h,flipX,shakeT){
  const img=SPRITES.prop_hoop_side;
  if(!img||!img._ready)return;
  const dw=h*(img.naturalWidth/img.naturalHeight);
  const dy=baseY-h*0.95;
  const rimY=dy+h*0.327;
  ctx.save();
  if(flipX){
    ctx.translate(rimX+dw*0.331,0);ctx.scale(-1,1);
    ctx.drawImage(img,0,dy,dw,h);
  }else{
    const dx=rimX-dw*0.331;
    ctx.drawImage(img,dx,dy,dw,h);
  }
  ctx.restore();
  if(shakeT>0.02){
    ctx.save();
    ctx.globalAlpha=clamp(shakeT*0.9);
    const swR=h*0.14*(1.2-shakeT*0.35);
    ctx.strokeStyle='#5ff2ff';ctx.lineWidth=2.8;
    circle(rimX,rimY,swR);ctx.stroke();
    ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;
    for(let i=-1;i<=1;i++){
      ctx.beginPath();
      ctx.moveTo(rimX+i*6,rimY+4);
      ctx.lineTo(rimX+i*11,rimY+h*0.14);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function rhythmSpawnBall(made,fire,blocked=false){
  const g=rhythmArenaGeo();
  rhythm.ballAnim={
    x0:g.px+22,y0:g.py-102,
    x1:blocked?g.catBaseX-10:g.rightRimX,y1:blocked?g.rimY+14:g.rimY-2,
    progress:0,made,fire,blocked,netFired:false
  };
}

function rhythmHandleLane(lane){
  if(scene!=='rhythm_play'||paused||rhythm.finished)return;
  if(typeof RHYTHM_AUDIO!=='undefined'&&!RHYTHM_AUDIO.isPlaying()&&rhythm.elapsed<(rhythm.song.durationSec||90)-0.5)RHYTHM_AUDIO.resume();
  rhythm.playerLane=lane;
  rhythm.keyFlash[lane]=0.26;
  rhythm.playerHopT=0.22;

  const diffCfg=RHYTHM_DIFFICULTIES[rhythm.selectedDiff]||RHYTHM_DIFFICULTIES.easy;
  const now=rhythm.elapsed;
  let target=null,bestAbs=Infinity;
  for(let i=0;i<rhythm.notes.length;i++){
    const n=rhythm.notes[i];
    if(n.hit||n.missed||n.type!=='dribble'||n.lane!==lane)continue;
    const diffMs=(now-n.time)*1000,absMs=Math.abs(diffMs);
    if(absMs<=diffCfg.goodMs*1.25&&absMs<bestAbs){bestAbs=absMs;target={note:n,diffMs};}
  }

  if(!target){
    if(SFX&&SFX.rhythmTap)SFX.rhythmTap(lane);
    return;
  }

  const n=target.note,absMs=Math.abs(target.diffMs),sm=diffCfg.scoreMult||100;
  if(absMs<=diffCfg.perfectMs){
    n.hit=true;n.tier='PERFECT';
    rhythm.combo++;rhythm.maxCombo=Math.max(rhythm.maxCombo,rhythm.combo);
    rhythm.perfectCount++;
    rhythm.score+=(rhythm.fire?4:2)*sm;
    rhythm.catLane=(lane+2)%3;
    if(SFX&&SFX.rhythmHit)SFX.rhythmHit('PERFECT',rhythm.combo,lane);
    rhythmSpawnHitFX(lane,'PERFECT',false);
    rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'PERFECT',T('rhyPerfCross'),'#ffd23f');
  }else if(absMs<=diffCfg.goodMs){
    n.hit=true;n.tier='GOOD';
    rhythm.combo++;rhythm.maxCombo=Math.max(rhythm.maxCombo,rhythm.combo);
    rhythm.goodCount++;
    rhythm.score+=(rhythm.fire?2:1)*sm;
    rhythm.catLane=lane;
    if(SFX&&SFX.rhythmHit)SFX.rhythmHit('GOOD',rhythm.combo,lane);
    rhythmSpawnHitFX(lane,'GOOD',false);
    rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'GOOD',T('rhyGoodDrib'),'#4ade80');
  }else{
    n.missed=true;n.tier='MISS';
    rhythm.missCount++;
    rhythm.phraseClean=false;rhythm.combo=0;rhythm.fire=false;
    if(SFX&&SFX.coolBlocked)SFX.coolBlocked();
    rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'MISS',T('rhyOffBeat'),'#94a3b8');
  }
}

function rhythmHandleShoot(){
  if(scene!=='rhythm_play'||paused||rhythm.finished)return;
  if(typeof RHYTHM_AUDIO!=='undefined'&&!RHYTHM_AUDIO.isPlaying()&&rhythm.elapsed<(rhythm.song.durationSec||90)-0.5)RHYTHM_AUDIO.resume();
  rhythm.shootFlash=0.3;
  rhythm.playerShotT=0.36;

  const diffCfg=RHYTHM_DIFFICULTIES[rhythm.selectedDiff]||RHYTHM_DIFFICULTIES.easy;
  const now=rhythm.elapsed;
  let target=null,bestAbs=Infinity;
  for(let i=0;i<rhythm.notes.length;i++){
    const n=rhythm.notes[i];
    if(n.hit||n.missed||n.type!=='shoot')continue;
    const diffMs=(now-n.time)*1000,absMs=Math.abs(diffMs);
    if(absMs<=diffCfg.goodMs*1.3&&absMs<bestAbs){bestAbs=absMs;target={note:n,diffMs};}
  }
  if(!target){
    if(SFX&&SFX.shoot)SFX.shoot();
    return;
  }

  const n=target.note,absMs=Math.abs(target.diffMs);
  const mult=rhythm.fire?2:1,sm=diffCfg.scoreMult||100;

  if(absMs<=diffCfg.goodMs){
    n.hit=true;
    const isPerfect=absMs<=diffCfg.perfectMs;
    n.tier=isPerfect?'PERFECT':'GOOD';
    if(isPerfect)rhythm.perfectCount++;else rhythm.goodCount++;

    if(rhythm.phraseClean&&isPerfect){
      rhythm.combo++;rhythm.maxCombo=Math.max(rhythm.maxCombo,rhythm.combo);
      rhythm.ankleBrokenCount++;rhythm.cleanPhrasesStreak++;
      if(rhythm.cleanPhrasesStreak>=2||rhythm.combo>=8){
        if(!rhythm.fire&&SFX&&SFX.fire)SFX.fire();
        rhythm.fire=true;
      }
      const comboBonus=Math.min(4,Math.floor(rhythm.combo/3));
      const pts=(6+comboBonus)*mult*sm;
      rhythm.score+=pts;
      rhythm.catState='dizzy';rhythm.catTimer=1.2;
      rhythmSpawnBall(true,true,false);
      rhythmSpawnHitFX(1,'PERFECT',true);
      if(SFX&&SFX.catDizzy)SFX.catDizzy();
      if(SFX&&SFX.swish)SFX.swish();
      shake=8;
      rhythmTriggerCutIn('cat','cat',T('rhyCutAnkle'),1.2);
      rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'PERFECT',T('rhyPopAnkle',{pts}),'#ffd23f');
      vib(20);
    }else if(rhythm.phraseClean){
      rhythm.combo++;rhythm.maxCombo=Math.max(rhythm.maxCombo,rhythm.combo);
      rhythm.cleanPhrasesStreak++;
      const pts=4*mult*sm;
      rhythm.score+=pts;
      rhythm.catState='dizzy';rhythm.catTimer=0.85;
      rhythmSpawnBall(true,rhythm.fire,false);
      rhythmSpawnHitFX(1,'GOOD',true);
      if(SFX&&SFX.swish)SFX.swish();
      rhythmTriggerCutIn('player','happy',T('rhyCutDrive'),0.95);
      rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'GOOD',T('rhyPopDrive',{pts}),'#4ade80');
      vib(12);
    }else{
      rhythm.combo=0;rhythm.fire=false;rhythm.cleanPhrasesStreak=0;
      const pts=2*sm;
      rhythm.score+=pts;
      rhythm.catState='defend';
      rhythmSpawnBall(true,false,false);
      rhythmSpawnHitFX(1,'GOOD',true);
      if(SFX&&SFX.rhythmHit)SFX.rhythmHit('GOOD',1,1);
      rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'GOOD',T('rhyPopBank',{pts}),'#38bdf8');
    }
  }else{
    n.missed=true;n.tier='MISS';
    rhythm.missCount++;
    rhythm.combo=0;rhythm.fire=false;rhythm.cleanPhrasesStreak=0;
    rhythm.catState='block';rhythm.catTimer=0.95;rhythm.catJumpT=0;
    rhythmSpawnBall(false,false,true);
    if(SFX&&SFX.block)SFX.block();
    rhythmTriggerCutIn('cat','cat',T('rhyCutBlock'),1.0);
    rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'MISS',T('rhyPopBlock'),'#f87171');
  }
  rhythm.phraseClean=true;
}

function finishRhythmGame(){
  if(rhythm.finished)return;
  rhythm.finished=true;
  if(typeof RHYTHM_AUDIO!=='undefined')RHYTHM_AUDIO.stop();
  rhythm.stars=computeRhythmStars(rhythm.song,rhythm.score);
  saveRhythmBest(rhythm.song.id,rhythm.score,rhythm.stars,rhythm.maxCombo);

  mode='rhythm';
  st.score=rhythm.score;
  st.maxCombo=rhythm.maxCombo;
  st.perfect=rhythm.perfectCount;
  st.good=rhythm.goodCount;
  st.miss=rhythm.missCount;
  st.shots=rhythm.perfectCount+rhythm.goodCount+rhythm.missCount;

  scene='rhythm_end';time=0;paused=false;
  const r=computePreviewRank('rhythm',rhythm.score);
  const outcome=r===1?'champ':(r>=2&&r<=5?'win':'fail');
  endInfo={rank:r,entryId:'',outcome,rocketLaunched:false,fwTimer:0,submitted:false};
  if(outcome==='fail')SFX.sadEnd();
  else if(outcome==='win'){SFX.winEnd();confetti();}
  else{SFX.champStart();confetti();}
  fetchGlobalLeaderboard('rhythm');
}

function updateRhythm(dt){
  const song=rhythm.song;
  const diffCfg=RHYTHM_DIFFICULTIES[rhythm.selectedDiff]||RHYTHM_DIFFICULTIES.easy;
  rhythm.elapsed+=dt;

  if(typeof RHYTHM_AUDIO!=='undefined'&&RHYTHM_AUDIO.isPlaying()){
    const at=RHYTHM_AUDIO.currentTime();
    if(at>0.05&&Math.abs(at-rhythm.elapsed)>0.045)rhythm.elapsed=at;
  }
  const currentBeat=Math.floor((rhythm.elapsed*song.bpm)/60);
  if(currentBeat>rhythm.lastWholeBeat&&currentBeat>=0){
    rhythm.lastWholeBeat=currentBeat;
    beatPulse=Math.max(beatPulse,currentBeat%4===0?1:0.55);
  }

  const missThresholdSec=diffCfg.goodMs/1000;
  for(let i=0;i<rhythm.notes.length;i++){
    const n=rhythm.notes[i];
    if(!n.hit&&!n.missed&&rhythm.elapsed-n.time>missThresholdSec){
      n.missed=true;n.tier='MISS';
      rhythm.missCount++;
      rhythm.combo=0;rhythm.fire=false;rhythm.cleanPhrasesStreak=0;
      if(n.type==='dribble'){
        rhythm.phraseClean=false;
      }else{
        rhythm.catState='block';rhythm.catTimer=0.8;rhythm.catJumpT=0;
        rhythm.phraseClean=true;
        if(SFX&&SFX.miss)SFX.miss();
        rhythmShowFeedback(diffCfg.goodMs,diffCfg.goodMs,'MISS',T('rhyPopMissShot'),'#f87171');
      }
    }
  }

  if(rhythm.meterTimer>0)rhythm.meterTimer=Math.max(0,rhythm.meterTimer-dt);
  if(rhythm.shootFlash>0)rhythm.shootFlash=Math.max(0,rhythm.shootFlash-dt);
  if(rhythm.playerHopT>0)rhythm.playerHopT=Math.max(0,rhythm.playerHopT-dt);
  if(rhythm.playerShotT>0)rhythm.playerShotT=Math.max(0,rhythm.playerShotT-dt);
  for(let k=0;k<3;k++){
    if(rhythm.keyFlash[k]>0)rhythm.keyFlash[k]=Math.max(0,rhythm.keyFlash[k]-dt);
    if(rhythm.laneBeam[k]>0)rhythm.laneBeam[k]=Math.max(0,rhythm.laneBeam[k]-dt);
  }
  if(rhythm.shootBeamT>0)rhythm.shootBeamT=Math.max(0,rhythm.shootBeamT-dt);
  if(rhythm.comboPopT>0)rhythm.comboPopT=Math.max(0,rhythm.comboPopT-dt);
  for(let ri=rhythm.hitRings.length-1;ri>=0;ri--){
    rhythm.hitRings[ri].t+=dt;
    if(rhythm.hitRings[ri].t>=rhythm.hitRings[ri].dur)rhythm.hitRings.splice(ri,1);
  }
  if(rhythm.cutIn.dur>0){rhythm.cutIn.t+=dt;if(rhythm.cutIn.t>=rhythm.cutIn.dur)rhythm.cutIn.dur=0;}

  if(rhythm.catTimer>0){
    rhythm.catTimer-=dt;
    rhythm.catJumpT+=dt;
    if(rhythm.catTimer<=0){rhythm.catState='defend';rhythm.catJumpT=0;}
  }

  if(rhythm.ballAnim){
    const b=rhythm.ballAnim;
    b.progress+=dt*2.1;
    if(b.fire&&b.progress<0.92){
      const u=clamp(b.progress),arcH=b.blocked?85:138;
      const fx=lerp(b.x0,b.x1,u),fy=lerp(b.y0,b.y1,u)-arcH*4*u*(1-u);
      flame({x:fx,y:fy});
    }
    if(b.progress>=0.92&&!b.netFired){
      b.netFired=true;
      if(b.made){netT=1;burst(b.x1,b.y1+12,b.fire?22:12,b.fire?['#ffd23f','#fff','#ff8a00']:['#5ff2ff','#fff']);}
      else{burst(b.x1,b.y1,14,['#38e8ff','#fff']);}
    }
    if(b.progress>=1)rhythm.ballAnim=null;
  }

  for(let p=rhythm.popups.length-1;p>=0;p--){
    rhythm.popups[p].timer-=dt;
    rhythm.popups[p].yOffset+=dt*34;
    if(rhythm.popups[p].timer<=0)rhythm.popups.splice(p,1);
  }

  const dur=song.durationSec||90;
  const lastNote=rhythm.notes[rhythm.notes.length-1];
  if(rhythm.elapsed>=dur||(lastNote&&rhythm.elapsed>Math.max(dur-0.2,lastNote.time+2.5)))finishRhythmGame();
}

function drawRhythmCat(x,y){
  const stCat=rhythm.catState;
  const imgKey=stCat==='dizzy'?'cat_dizzy':(stCat==='block'?'cat_block':'cat_defend');
  const h=viewMode==='ipad'?122:114;
  let jy=0,jx=0;
  if(stCat==='defend'){
    jy=-Math.abs(Math.sin(rhythm.elapsed*Math.PI*rhythm.song.bpm/60))*6;
  }else if(stCat==='block'){
    jy=-Math.sin(clamp(rhythm.catJumpT/0.45,0,1)*Math.PI)*48;
  }else if(stCat==='dizzy'){
    jx=Math.sin(time*30)*3;
  }
  drawFloorShadow(x,y,28,7,jy);
  if(stCat==='block'){
    ctx.save();ctx.strokeStyle='rgba(56,232,255,.78)';ctx.lineWidth=3.5;
    circle(x,y-58+jy,44);ctx.stroke();ctx.restore();
  }
  if(!drawSprite(SPRITES[imgKey],x+jx,y+jy,viewMode==='ipad'?118:104,false)){
    ctx.fillStyle='#f97316';circle(x+jx,y-46+jy,22);ctx.fill();
  }
  if(stCat==='dizzy')bubble(x,y-h-8,T('rhyCatDizzy'),'#f59e0b');
}

function drawRhythm(){
  // 1. 顶部金属力度反馈条（早 ◄ | PERFECT | ► 晚）
  const m=L.meter;
  ctx.save();
  rr(m.x-8,m.y-4,m.w+16,m.h+8,12);
  const mg=ctx.createLinearGradient(0,m.y,0,m.y+m.h);
  mg.addColorStop(0,'#cbd6e6');mg.addColorStop(.5,'#7f90ab');mg.addColorStop(1,'#4d5b73');
  ctx.fillStyle=mg;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=rhythm.fire?'#ffd23f':INK;ctx.stroke();
  rr(m.x+4,m.y+2,m.w-8,m.h-4,7);ctx.fillStyle='#192038';ctx.fill();
  ctx.save();ctx.clip();
  ctx.fillStyle='rgba(255,70,95,.18)';ctx.fillRect(m.x,m.y,m.w,m.h);
  ctx.fillStyle='#00d9ff';ctx.fillRect(m.x+m.w*0.2,m.y,m.w*0.6,m.h);
  ctx.fillStyle=rhythm.fire?'#ff9d1c':'#ffcf24';ctx.fillRect(m.x+m.w*0.37,m.y,m.w*0.26,m.h);
  ctx.restore();
  txt(T('meterEarly'),m.x+24,m.y+m.h/2+0.5,I18N.isEn()?8.5:10,'#cde6ff',{stroke:INK,sw:2.5});
  txt('PERFECT',L.cx,m.y+m.h/2+0.5,11,'#fff',{stroke:'#8a3600',sw:3});
  txt(T('meterLate'),m.x+m.w-24,m.y+m.h/2+0.5,I18N.isEn()?8.5:10,'#cde6ff',{stroke:INK,sw:2.5});
  if(rhythm.meterTimer>0){
    const cursorX=m.x+m.w*0.5+rhythm.meterCursor*(m.w*0.42);
    const cc=rhythm.meterTier==='PERFECT'?'#ffd23f':(rhythm.meterTier==='GOOD'?'#5ff2ff':'#ff6b6b');
    circle(cursorX,m.y+m.h/2,10);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=cc;ctx.stroke();
  }
  ctx.restore();

  // 2. 全场侧面双篮筐 + 角色布局（左主角面向右篮筐，阿狸小猫右侧禁区防守）
  const g=rhythmArenaGeo();
  const catX=g.catBaseX+(rhythm.catLane-1)*(viewMode==='ipad'?14:7);
  drawRhythmSideHoop(g.leftRimX,g.hoopBaseY,g.hoopH,true,0);
  drawRhythmSideHoop(g.rightRimX,g.hoopBaseY,g.hoopH,false,netT);
  drawRhythmCat(catX,g.catY);

  // 投篮抛物线篮球动画
  if(rhythm.ballAnim){
    const b=rhythm.ballAnim,u=clamp(b.progress);
    const bx=lerp(b.x0,b.x1,u),arcH=b.blocked?85:138;
    const by=lerp(b.y0,b.y1,u)-arcH*4*u*(1-u);
    drawBall(bx,by,lerp(15,10,u),u*10,b.fire);
  }

  // 左侧主角（支持男女切换，侧面运球/起跳投篮面向右侧篮筐）
  const px=g.px,py=g.py;
  const hopY=rhythm.playerHopT>0?-Math.sin((rhythm.playerHopT/0.22)*Math.PI)*12:0;
  const shotY=rhythm.playerShotT>0?-Math.sin((rhythm.playerShotT/0.36)*Math.PI)*20:0;
  drawFloorShadow(px,py,28,7,hopY+shotY);
  if(rhythm.fire){
    const fg=ctx.createRadialGradient(px,py-58,8,px,py-58,86);
    fg.addColorStop(0,'rgba(255,140,0,.5)');fg.addColorStop(1,'rgba(255,80,0,0)');
    ctx.fillStyle=fg;circle(px,py-58,86);ctx.fill();
  }
  const shooting=(rhythm.playerShotT>0);
  const pImg=shooting?pSprite('shoot'):(pSprite('dribble')||pSprite('hold'));
  if(!drawSprite(pImg,px,py+hopY+shotY,viewMode==='ipad'?124:112,shooting)){
    ctx.fillStyle='#fff';circle(px,py-52+hopY+shotY,22);ctx.fill();
  }

  // 3. 中央透视三色钢琴音轨 + 立体黑白钢琴琴键打击台
  const kbH=viewMode==='ipad'?32:34;
  const kbY=L.keys[0].y-kbH-12;
  const judgeY=kbY+4;
  const trackTopY=Math.max(L.hudTop+(viewMode==='ipad'?76:92),L.base-14);
  const topHalfW=viewMode==='ipad'?46:34;
  const botHalfW=g.botHalfW;
  const laneColors=['rgba(56,189,248,0.34)','rgba(250,204,21,0.34)','rgba(74,222,128,0.34)'];
  const laneSolid=['#38bdf8','#facc15','#4ade80'];

  const diffCfg=RHYTHM_DIFFICULTIES[rhythm.selectedDiff]||RHYTHM_DIFFICULTIES.easy;
  const secPerBeat=60/rhythm.song.bpm;
  const approachSec=diffCfg.approachBeats*secPerBeat;
  const goodSec=diffCfg.goodMs/1000;
  const readyLane=[false,false,false];
  let readyShoot=false;
  for(let i=0;i<rhythm.notes.length;i++){
    const n=rhythm.notes[i];
    if(n.hit||n.missed)continue;
    if(Math.abs(n.time-rhythm.elapsed)<=goodSec){
      if(n.type==='shoot')readyShoot=true;
      else readyLane[n.lane]=true;
    }
  }

  for(let lane=0;lane<3;lane++){
    const t0=-1+(lane*2)/3,t1=-1+((lane+1)*2)/3;
    ctx.fillStyle=(readyLane[lane]||(lane===1&&readyShoot))?'rgba(255,255,255,0.22)':laneColors[lane];
    ctx.beginPath();
    ctx.moveTo(L.cx+t0*topHalfW,trackTopY);ctx.lineTo(L.cx+t1*topHalfW,trackTopY);
    ctx.lineTo(L.cx+t1*botHalfW,judgeY);ctx.lineTo(L.cx+t0*botHalfW,judgeY);
    ctx.closePath();ctx.fill();
    if(rhythm.laneBeam[lane]>0||(lane===1&&rhythm.shootBeamT>0)){
      const ba=lane===1?Math.max(rhythm.laneBeam[lane]/0.34,rhythm.shootBeamT/0.38):(rhythm.laneBeam[lane]/0.34);
      const bg=ctx.createLinearGradient(0,judgeY,0,trackTopY);
      bg.addColorStop(0,(lane===1&&rhythm.shootBeamT>0)?`rgba(255,210,63,${0.62*ba})`:`rgba(95,242,255,${0.55*ba})`);
      bg.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=bg;ctx.fill();
    }
    ctx.strokeStyle='rgba(255,255,255,0.5)';ctx.lineWidth=1.5;ctx.stroke();
  }

  // 立体黑白钢琴琴键打击台（9白键 + 黑键分组 + 按键/踩点高亮）
  ctx.save();
  const trayX=L.cx-botHalfW-8,trayW=botHalfW*2+16;
  rr(trayX,kbY-3,trayW,kbH+9,10);ctx.fillStyle=INK;ctx.fill();
  rr(trayX,kbY-5,trayW,kbH+8,10);
  ctx.fillStyle='#243054';ctx.fill();ctx.lineWidth=2.5;
  ctx.strokeStyle=(readyShoot||rhythm.shootFlash>0)?'#ffd23f':'#7fdcff';ctx.stroke();

  const kbX=L.cx-botHalfW,kbW=botHalfW*2,nWhite=9,kw=kbW/nWhite;
  for(let k=0;k<nWhite;k++){
    const lane=Math.floor(k/3);
    const active=rhythm.keyFlash[lane]>0||readyLane[lane]||(readyShoot&&lane===1);
    const kx=kbX+k*kw;
    rr(kx+1,kbY,kw-2,kbH-2,3);
    if(readyShoot&&lane===1)ctx.fillStyle='#ffe47a';
    else if(active)ctx.fillStyle=laneSolid[lane];
    else ctx.fillStyle='#f8fafc';
    ctx.fill();
    ctx.fillStyle='rgba(0,0,0,0.14)';
    ctx.fillRect(kx+1,kbY+kbH-6,kw-2,4);
    ctx.strokeStyle='#1e293b';ctx.lineWidth=1.2;ctx.stroke();
  }
  const hasBlack=[true,true,false,true,true,false,true,true];
  for(let k=0;k<nWhite-1;k++){
    if(!hasBlack[k])continue;
    const bwKey=kw*0.58,bhKey=kbH*0.58,bx=kbX+(k+1)*kw-bwKey/2;
    rr(bx,kbY,bwKey,bhKey,2);ctx.fillStyle='#0f172a';ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.22)';ctx.fillRect(bx+1.5,kbY+1.5,bwKey-3,3);
  }
  // 顶部发光判定线
  ctx.shadowColor=(readyShoot||rhythm.shootFlash>0)?'#ffd23f':'#38e8ff';
  ctx.shadowBlur=12;
  ctx.fillStyle=(readyShoot||rhythm.shootFlash>0)?'#ffd23f':'#ffffff';
  rr(kbX-2,judgeY-3,kbW+4,6,3);ctx.fill();
  ctx.shadowBlur=0;
  const laneLabels=[T('laneBadgeL'),T('laneBadgeM'),T('laneBadgeR')];
  for(let lane=0;lane<3;lane++){
    const lx=L.cx+(-2/3+(lane*2)/3)*botHalfW;
    const ly=judgeY-16;
    const on=readyLane[lane]||rhythm.keyFlash[lane]>0||(readyShoot&&lane===1);
    rr(lx-20,ly-9,40,18,6);
    ctx.fillStyle=on?laneSolid[lane]:'rgba(18,26,56,0.78)';ctx.fill();
    ctx.lineWidth=1.5;ctx.strokeStyle=on?'#fff':'rgba(255,255,255,0.45)';ctx.stroke();
    txt(laneLabels[lane],lx,ly,10.5,on?INK:'#fff',{stroke:on?null:INK,sw:2});
  }
  ctx.restore();

  // 4. 下落音符球渲染（运球=三色♪音符；投篮=居中金色火焰篮球+「投篮」标）
  for(let i=0;i<rhythm.notes.length;i++){
    const n=rhythm.notes[i];
    if(n.hit||n.missed)continue;
    const timeToHit=n.time-rhythm.elapsed;
    if(timeToHit>approachSec||timeToHit<-0.25)continue;
    const p=1-timeToHit/approachSec;
    const isShoot=(n.type==='shoot');
    const visLane=isShoot?1:n.lane;
    const ny=trackTopY+(judgeY-trackTopY)*p;
    const halfW=topHalfW+(botHalfW-topHalfW)*p;
    const nx=L.cx+(-2/3+(visLane*2)/3)*halfW;
    const radius=(isShoot?18:13.5)*(0.68+0.32*p);

    if(isShoot){
      ctx.save();
      const hg=ctx.createRadialGradient(nx,ny,radius*0.4,nx,ny,radius*1.9);
      hg.addColorStop(0,'rgba(255,210,63,0.85)');hg.addColorStop(1,'rgba(255,90,0,0)');
      ctx.fillStyle=hg;circle(nx,ny,radius*1.9);ctx.fill();
      drawBall(nx,ny,radius*0.92,rhythm.elapsed*5,true);
      if(p>0.42){
        rr(nx-20,ny+radius+2,40,15,7);ctx.fillStyle='#ea580c';ctx.fill();
        ctx.lineWidth=1.5;ctx.strokeStyle='#ffd23f';ctx.stroke();
        txt(T('btnShootBang'),nx,ny+radius+9.5,8.8,'#fff',{stroke:INK,sw:2});
      }
      ctx.restore();
    }else{
      ctx.save();
      ctx.fillStyle=laneSolid[visLane];
      ctx.strokeStyle='#fff';ctx.lineWidth=2.8;
      circle(nx,ny,radius);ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,0.28)';
      circle(nx-radius*0.25,ny-radius*0.28,radius*0.36);ctx.fill();
      txt('♪',nx,ny+0.5,Math.round(radius*1.1),'#fff',{stroke:INK,sw:2.5});
      ctx.restore();
    }
  }

  // 命中瞬间扩散光环冲击波
  for(let ri=0;ri<rhythm.hitRings.length;ri++){
    const hr=rhythm.hitRings[ri],u=clamp(hr.t/hr.dur);
    ctx.save();
    ctx.globalAlpha=1-u;
    ctx.strokeStyle=hr.color;ctx.lineWidth=3.5*(1-u)+1;
    circle(hr.x,hr.y,8+hr.maxR*ease(u));ctx.stroke();
    ctx.restore();
  }

  // 5. 顶部 HUD（得分、曲目胶囊、连击、画幅/设置键）
  const t=L.hudTop;
  skewPanel(12,t,138,46,-10);ctx.fillStyle='#1f3563';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#5fc8ff';ctx.stroke();
  txt('SCORE',24,t+13,10.5,'#5ff2ff',{align:'left',stroke:INK,sw:2.5});
  txt(String(rhythm.score),24,t+33,21,'#ffd23f',{align:'left',stroke:INK,sw:3.5});

  const rem=Math.max(0,Math.ceil((rhythm.song.durationSec||90)-rhythm.elapsed));
  const timeStr=`${Math.floor(rem/60)}:${String(rem%60).padStart(2,'0')}`;
  if(viewMode==='ipad'){
    const songPillW=224;
    rr(L.cx-songPillW/2,t+8,songPillW,26,13);ctx.fillStyle='rgba(20,27,64,.88)';ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='#ffd23f';ctx.stroke();
    txt(`${T(rhythm.song.titleKey)} · ${timeStr}`,L.cx,t+21,11,'#fff',{stroke:INK,sw:2.5});
  }else{
    const songPillW=Math.min(208,LW-178);
    rr(12,t+54,songPillW,24,12);ctx.fillStyle='rgba(20,27,64,.88)';ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='#ffd23f';ctx.stroke();
    txt(`${T(rhythm.song.titleKey)} · ${timeStr}`,12+songPillW/2,t+66,10,'#fff',{stroke:INK,sw:2.5});
  }

  skewPanel(LW-136,t,124,44,-10);
  ctx.fillStyle=rhythm.combo>=2?'#a82028':'#222c52';ctx.fill();
  ctx.lineWidth=3;ctx.strokeStyle=rhythm.combo>=2?'#ffae34':'#5fc8ff';ctx.stroke();
  if(rhythm.combo>=2){
    const cSc=1+(rhythm.comboPopT>0?0.18*Math.sin((rhythm.comboPopT/0.24)*Math.PI):0);
    ctx.save();ctx.translate(LW-74,t+22);ctx.scale(cSc,cSc);
    txt('COMBO ×'+rhythm.combo,0,0,15,'#ffd23f',{stroke:INK,sw:3.5});
    ctx.restore();
  }else txt(T(diffCfg.labelKey)+' '+diffCfg.starsText,LW-74,t+22,12,'#fff',{stroke:INK,sw:3});
  if(rhythm.fire)txt(T('fireX2'),16,viewMode==='ipad'?t+62:t+92,13.5,'#ff8a00',{align:'left',stroke:INK,sw:3.5});

  drawViewToggle();

  // 6. 右侧漫画 Cut-in 特写
  if(rhythm.cutIn.dur>0){
    const c=rhythm.cutIn,u=clamp(c.t/0.18)*(c.t>c.dur-0.2?clamp((c.dur-c.t)/0.2):1);
    if(u>0){
      const cw=84,ch=84,cx=lerp(LW+60,LW-cw/2-12,ease(u)),cy=L.keys[0].y-82;
      if(c.who==='cat')drawGenderPortrait('cat','portrait',cx,cy,cw,ch,-10);
      else drawGenderPortrait(playerGender,c.key,cx,cy,cw,ch,-10);
      txt(c.text,cx-4,cy+ch/2-12,12.5,'#ffd23f',{stroke:INK,sw:4});
    }
  }

  // 7. 统一左下三色三键 + 右下圆形投篮键（沿用 L.keys / L.shoot 安全区）
  const k0=L.keys[0],k2=L.keys[2],bw=k2.x+k2.w-k0.x+16;
  rr(k0.x-8,k0.y-6,bw,k0.h+14,16);ctx.fillStyle='#1f2d4f';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
  const keyColors=[['#5eeeff','#1d9cd6'],['#fde047','#d97706'],['#6ee7b7','#16a34a']];
  L.keys.forEach((k,i)=>{
    const flash=rhythm.keyFlash[i]>0,cue=readyLane[i],oy=flash?-3:(cue?-2:0);
    if(cue){
      rr(k.x-3,k.y+oy-3,k.w+6,k.h+6,13);ctx.fillStyle='rgba(255,230,90,0.55)';ctx.fill();
    }
    rr(k.x,k.y+4,k.w,k.h,11);ctx.fillStyle='#14203b';ctx.fill();
    rr(k.x,k.y+oy,k.w,k.h,11);
    const kg=ctx.createLinearGradient(0,k.y+oy,0,k.y+oy+k.h);
    kg.addColorStop(0,flash?'#fff':keyColors[i][0]);kg.addColorStop(1,flash?'#ffe484':keyColors[i][1]);
    ctx.fillStyle=kg;ctx.fill();ctx.lineWidth=cue?3.5:2.8;ctx.strokeStyle=cue?'#ffd23f':'#fff';ctx.stroke();
    txt(['◀','▲','▶'][i],k.x+k.w/2,k.y+oy+k.h*.36,22,flash?INK:'#fff',{stroke:flash?null:INK,sw:3.5});
    txt([T('laneL'),T('laneM'),T('laneR')][i],k.x+k.w/2,k.y+oy+k.h*.74,16,flash?INK:'#fff',{stroke:flash?null:INK,sw:3.5});
  });

  const s=L.shoot;
  if(readyShoot){
    circle(s.x,s.y,s.r+14+Math.sin(time*22)*2.5);ctx.fillStyle='rgba(255,210,63,0.48)';ctx.fill();
  }
  circle(s.x,s.y+4,s.r+8);ctx.fillStyle=INK;ctx.fill();
  circle(s.x,s.y,s.r+7);ctx.fillStyle=(rhythm.shootFlash>0||readyShoot)?'#ff9f1c':'#2a3352';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
  drawBall(s.x,s.y,s.r,.15,rhythm.fire||readyShoot);
  circle(s.x,s.y,s.r+4);ctx.lineWidth=readyShoot?4.5:3.5;ctx.strokeStyle=rhythm.shootFlash>0?'#fff':'#ffd23f';ctx.stroke();
  txt(T('btnShoot'),s.x,s.y,I18N.isEn()?16:19,'#fff',{stroke:INK,sw:5});
  if(viewMode==='ipad'){
    txt(T('rhythmLeftHint'),(k0.x+k2.x+k2.w)/2,k0.y-22,11.5,'#e2f1ff',{stroke:INK,sw:3});
    txt(T('rhythmRightHint'),Math.min(s.x,LW-74),Math.min(k0.y-22,s.y-s.r-38),11.5,'#ffe484',{stroke:INK,sw:3});
  }

  // 8. 飘字判定反馈
  for(let p=0;p<rhythm.popups.length;p++){
    const popItem=rhythm.popups[p];
    ctx.save();
    ctx.globalAlpha=clamp(popItem.timer*2);
    txt(popItem.text,L.cx,trackTopY-14-popItem.yOffset,22,popItem.color,{stroke:INK,sw:5});
    ctx.restore();
  }
}

function drawRhythmLobby(){
  ctx.fillStyle='rgba(10,12,38,.58)';ctx.fillRect(0,0,LW,LH);
  const topY=L.safeT+14;
  drawViewToggle(topY);
  button(14,topY,78,30,T('btnBack'),'','#3b4899',()=>startTransition(T('transMenu'),()=>{scene='menu';time=0;}),{size:13,r:10,dark:'#252f6b'});

  const compact=(LH<660);
  const cy0=topY+(compact?36:54);
  txt(T('rhyLobbyTitle'),L.cx,cy0,compact?24:27,'#ffd23f',{stroke:INK,sw:7});
  txt(T('rhyLobbySub'),L.cx,cy0+24,11.5,'#7fdcff',{stroke:INK,sw:3});

  // 阿狸小猫守关展示（留足与副标题间距）
  const stageY=cy0+(compact?118:142);
  drawSprite(pSprite('cheer')||pSprite('hold'),L.cx-72,stageY,compact?82:92,false);
  drawSprite(SPRITES.cat_defend,L.cx+72,stageY,compact?82:90,false);
  txt('VS',L.cx,stageY-42,28,'#ff6b2b',{stroke:'#ffd23f',sw:5});
  txt(T('rhyBossSub'),L.cx,stageY+14,11.5,'#ffd23f',{stroke:INK,sw:3});

  // 三首曲目选曲卡片
  const cw=viewMode==='ipad'?Math.min(410,LW-40):Math.min(350,LW-26),cx0=L.cx-cw/2;
  const cardH=compact?52:58,cardGap=compact?7:9,listY=stageY+28;
  RHYTHM_SONG_ORDER.forEach((sid,idx)=>{
    const song=RHYTHM_BEATMAPS[sid],dCfg=RHYTHM_DIFFICULTIES[song.difficulty];
    const best=getRhythmBest(sid),on=(rhythm.selectedSongId===sid);
    const y=listY+idx*(cardH+cardGap);
    rr(cx0,y+3,cw,cardH,14);ctx.fillStyle=INK;ctx.fill();
    rr(cx0,y,cw,cardH,14);
    ctx.fillStyle=on?'#243d7a':'#182048';ctx.fill();
    ctx.lineWidth=on?3:2;ctx.strokeStyle=on?'#ffd23f':'#5b6da3';ctx.stroke();

    txt(`${dCfg.starsText}  ${T(song.titleKey)}`,cx0+14,y+cardH*0.34,14,on?'#ffd23f':'#fff',{align:'left',stroke:INK,sw:3});
    txt(`${T(song.composerKey)} · ${song.bpm} BPM · ${T(song.descKey)}`,cx0+14,y+cardH*0.72,9.8,'#9ed8ff',{align:'left'});

    const starStr=best.stars>0?('★'.repeat(best.stars)+'☆'.repeat(3-best.stars)):T('rhyNotCleared');
    txt(best.score>0?T('scoreUnit',{score:best.score}):T('rhyNewSong'),cx0+cw-14,y+cardH*0.34,13,best.score>0?'#7dff6b':'#ffd23f',{align:'right',stroke:INK,sw:2.5});
    txt(starStr,cx0+cw-14,y+cardH*0.72,11,'#ffd23f',{align:'right'});

    uiBtns.push({x:cx0,y,w:cw,h:cardH,act:()=>{
      SFX.tap();rhythm.selectedSongId=sid;rhythm.selectedDiff=song.difficulty;
      if(typeof RHYTHM_AUDIO!=='undefined')RHYTHM_AUDIO.preload(song);
      if(SFX&&SFX.playPianoNote)SFX.playPianoNote(song.notes[0].pitch,0.3,0.4);
    }});
  });

  const botPad=viewMode==='ipad'?20:Math.max(76,56+L.safeB);
  const btnY=LH-botPad-52;
  const selSong=RHYTHM_BEATMAPS[rhythm.selectedSongId]||RHYTHM_BEATMAPS.fields_easy;
  button(cx0,btnY,cw,50,T('rhyPlayBtn',{title:T(selSong.titleKey)}),'','#ff6b2b',()=>{
    if(typeof RHYTHM_AUDIO!=='undefined')RHYTHM_AUDIO.unlock(selSong);
    startTransition(T('rhyTransGo'),()=>startRhythmGame(selSong.id));
  },{size:15.5,r:14,dark:'#c93c0e',border:'#ffd23f'});
}
