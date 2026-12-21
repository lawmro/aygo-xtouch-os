import type { RadioStation } from '../types/telemetry';

export const AYGO_RADIO_STATIONS: RadioStation[] = [
  {
    id: 'nightdrive',
    name: 'NIGHTRIDE FM // SYNTH',
    genre: 'Outrun · Synthwave · Night Drive',
    freqLabel: '104.8 DAB+',
    streamUrl: 'https://stream.nightride.fm/nightride.m4a',
    accent: '#eb0a1e',
  },
  {
    id: 'defcon',
    name: 'CYBER PULSE // ELECTRO',
    genre: 'Electronic · Breakbeat · Hacker',
    freqLabel: '98.4 DAB+',
    streamUrl: 'https://ice1.somafm.com/defcon-128-mp3',
    accent: '#00d4ff',
  },
  {
    id: 'groovesalad',
    name: 'CHILL LOUNGE // LO-FI',
    genre: 'Downtempo · Ambient Groove',
    freqLabel: '101.2 DAB+',
    streamUrl: 'https://ice1.somafm.com/groovesalad-128-mp3',
    accent: '#22f39a',
  },
  {
    id: 'indiepop',
    name: 'EURO INDIE // POP ROCKS',
    genre: 'Indie Pop · Roadtrip Anthems',
    freqLabel: '95.6 DAB+',
    streamUrl: 'https://ice1.somafm.com/indiepop-128-mp3',
    accent: '#f59e0b',
  },
  {
    id: 'secretagent',
    name: 'TOKYO MIDNIGHT // JAZZ',
    genre: 'Spy Lounge · Nu-Jazz · Funk',
    freqLabel: '107.9 DAB+',
    streamUrl: 'https://ice1.somafm.com/secretagent-128-mp3',
    accent: '#a855f7',
  },
];
