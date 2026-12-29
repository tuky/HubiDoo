// Animal layout of the new edition (24999), inspected in the manufacturer's
// official illustrated setup diagram, pages 2–3. No original artwork copied.
// https://product-files.ravensburger.cloud/manuals/792201.pdf
export const BOARD_EDITION='24999';
const labels=[
 'white-owl','black-millipede','white-toad','black-owl',
 'black-toad','white-bat','black-bat','white-millipede',
 'white-millipede','black-bat','white-bat','black-toad',
 'black-owl','white-toad','black-millipede','white-owl'
];
const species={owl:{noun:'Eule',icon:'🦉',masc:false},bat:{noun:'Fledermaus',icon:'🦇',masc:false},toad:{noun:'Kröte',icon:'🐸',masc:false},millipede:{noun:'Tausendfüßler',icon:'🐛',masc:true}};
const shades={black:'schwarz',white:'weiß'};
const corners={0:{color:'grün',id:'green'},3:{color:'rot',id:'red'},12:{color:'blau',id:'blue'},15:{color:'gelb',id:'yellow'}};
export const coordinates=p=>'ABCD'[Math.floor(p/4)]+(p%4+1);
export const BOARD=labels.map((label,p)=>{
 const [shade,type]=label.split('-'),a=species[type];
 const corner=(p%4<2?0:3)+(p<8?0:12);
 return {label,shade,type,noun:a.noun,masc:a.masc,icon:a.icon,anchor:corner,corner:corners[corner],isStart:p===corner,colorName:shades[shade]};
});
export const LAND={N:{name:'Meer',icon:'🌊'},E:{name:'Wald',icon:'🌲'},S:{name:'Berge',icon:'⛰️'},W:{name:'Dorf',icon:'🏠'}};
export function animalName(p){const a=BOARD[p];return a.colorName[0].toUpperCase()+a.colorName.slice(1)+(a.masc?'er':'e')+' '+a.noun}
export function hintAnimal(p,colored=true){const a=BOARD[p];return (a.masc?'einem ':'einer ')+(colored?a.colorName+(a.masc?'en':'en')+' ':'')+a.noun}
export function hintKey(p,colored=true){const a=BOARD[p];return 'animal-'+(colored?a.label:a.type)}
export function location(p){const a=BOARD[p];const start='dem '+a.corner.color+'en Startfeld';return a.isStart?'am '+a.corner.color+'en Startfeld':'bei '+(a.masc?'dem ':'der ')+a.colorName+'en '+a.noun+' nahe '+start}
export function locationKey(p){return 'pos-'+coordinates(p)}
export function positionLabel(p){const a=BOARD[p];return a.isStart?a.corner.color[0].toUpperCase()+a.corner.color.slice(1)+'es Startfeld':animalName(p)+' · '+a.corner.color+'e Ecke'}
export function useColor(level,turns){return level===1||(level===2&&turns%2===0)}
