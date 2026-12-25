// Original toy illustrations. Scope paint servers to each instance so icons
// may be repeated, moved, or unmounted without breaking other buttons.
(() => {
  const paints = {
    sky:    ['#94f6ff', '#25c2ff', '#287cf2', '#1156b9'],
    ocean:  ['#6bd5ff', '#288cf6', '#2452ca', '#193d9d'],
    mint:   ['#9fffd8', '#2ce2ac', '#03ac9c', '#057e7b'],
    leaf:   ['#d3ff62', '#80df36', '#28b851', '#148547'],
    grass:  ['#acff64', '#3dd358', '#0ca267', '#067950'],
    honey:  ['#fff98c', '#ffdc22', '#ff9712', '#e27406'],
    sand:   ['#fff6ac', '#ffdb67', '#ffb441', '#e78222'],
    red:    ['#ffab92', '#ff525f', '#ed244a', '#c51d4e'],
    rose:   ['#ffafd9', '#ff589b', '#ed3292', '#c02273'],
    grape:  ['#d9aeff', '#a670ff', '#7043e8', '#5930b8'],
    violet: ['#a087f7', '#6945c8', '#5632b4', '#472994'],
    ice:    ['#edffff', '#a3e4ff', '#57b8ff', '#1e83ce'],
    wood:   ['#ffdb89', '#f39a4f', '#bd5b31', '#9b4831'],
    pearl:  ['#ffffff', '#f4fcff', '#c1e6ff', '#64abe3']
  };
  let seq = 0;
  window.icon = function icon(name) {
    const uid = 'zi' + ++seq + '-';
    let defs = '';
    const used = new Set();
    function ink(key) {
      if (!paints[key]) return key;
      const [top, mid, low] = paints[key], id = uid + key;
      if (!used.has(key)) {
        used.add(key);
        defs += '<linearGradient id="' + id + '" x1="30%" y1="0%" x2="48%" y2="100%">' +
          '<stop stop-color="' + top + '"/><stop offset=".5" stop-color="' + mid +
          '"/><stop offset="1" stop-color="' + low + '"/></linearGradient>';
      }
      return 'url(#' + id + ')';
    }
    const edge = c => paints[c]?.[3] || 'none';
    const style = (c, s = edge(c), w = 2.2) =>
      ' fill="' + ink(c) + '"' + (s === 'none' ? '' : ' stroke="' + ink(s) + '" stroke-width="' + w + '"');
    const p = (d, ...args) => '<path d="' + d + '"' + style(...args) + '/>';
    const line = (d, c, w) => p(d, 'none', c, w);
    const round = (x,y,w,h,r,...args) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"'+style(...args)+'/>';
    const dot = (x,y,r,...args) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+style(...args)+'/>';
    const g = (transform, shapes) => '<g transform="' + transform + '">' + shapes + '</g>';
    const shine = (d,w=2.5) => '<g opacity=".77">' + line(d, '#fff', w) + '</g>';
    const spark = (x,y,r,c) => g('translate('+x+' '+y+') scale('+r/10+')',p('M0-10Q1-2 9 0Q1 2 0 10Q-1 2-9 0Q-1-2 0-10Z',c,'none'));
    const tile = (x,y,c,face=false) => g('translate('+x+' '+y+')',
      round(0,0,24,24,6.5,c) + line('M4 18q0 3 4 3h8q4 0 4-3',paints[c][2],2) +
      shine('M4 8q0-4 5-4h5',2.4) + (face ?
        dot(7.5,12.2,1.7,'#2c2664') + dot(16.5,12.2,1.7,'#2c2664') +
        line('M10 15.6q2.2 2.7 4.3 0','#2c2664',1.65) : ''));
    const plus = (x,y,c) => g('translate('+x+' '+y+')',
      p('M-6-15Q-6-18-3-18H3Q6-18 6-15V-6H15Q18-6 18-3V3Q18 6 15 6H6V15Q6 18 3 18H-3Q-6 18-6 15V6H-15Q-18 6-18 3V-3Q-18-6-15-6H-6Z', c) +
      shine('M-2.5-9v-5h4M-14-2.5h8'));
    const numerals = {
      1:'M-4-4L1-8V8M-3 8H5',
      2:'M-5-4C-4-11 6-9 5-3C5 1-5 4-5 8H5',
      3:'M-5-7Q5-11 5-4Q5 0-1 0C9-1 7 12-5 7'
    };
    const palm = () => g('translate(26 21)',
      p('M-15 28Q-5 17-3 0H2Q3 15-5 30Z','wood') + line('M-6 12l6 2M-10 20l7 2','#b35928',1.8) +
      p('M-1 0Q-13-8-22 4Q-20-9-7-8Q-13-14-17-14Q-6-19 0-6Q8-20 21-14Q11-12 6-6Q19-10 25 5Q14-4 3 2Q12 1 12 15Q6 7 0 5Q-10 6-16 14Q-13 3-1 0Z','leaf') +
      shine('M4-6Q7-11 13-13M-15-4Q-10-6-7-5',1.8) +
      dot(2,2,3.4,'wood','#923f27',1.5) + dot(-3,4,3.2,'wood','#923f27',1.5));
    let body;
    switch(name) {
      case 'map':
        body = p('M4 50L10 17Q10 15 13 14L27 9L41 15L54 10Q57 9 57 13L61 44Q61 47 58 48L41 55L24 49L8 55Q3 57 4 50Z','sand','#b37028',2.5) +
          p('M9 50L14 19L26 14L40 20L53 15L57 44L41 50L24 44Z','leaf','none') +
          p('M26 14L40 20L41 50L24 44Z','grass','none') +
          p('M13 27Q21 20 27 27T41 37L56 30L57 38Q41 52 30 38T12 35Z','sky','#fff7ac',1.4) +
          line('M27 10L24 48M41 17V53','#ffefa4',2.4) +
          '<path d="M16 42C12 33 26 34 32 39S45 43 44 29" fill="none" stroke="#974720" stroke-width="3" stroke-dasharray="2 5"/>' +
          p('M44 37C39 32 31 25 31 17A13 13 0 1 1 57 17C57 25 49 32 44 37Z','red','#b51f42',2.1) +
          dot(44,17,5.55,'#fff9e9','#c92747',1.8) + shine('M35 16Q36 10 42 8');
        break;
      case 'gallery':
        body = tile(6,6,'red',true) + tile(34,6,'honey',true) + tile(6,34,'sky',true) + tile(34,34,'leaf',true);
        break;
      case 'games':
        body = round(12,11,12,10,4,'violet') + round(40,11,12,10,4,'violet') +
          p('M4 41L8 25Q11 12 23 15Q32 17 41 15Q53 12 56 25L60 41C64 55 53 59 46 50L40 43Q38 41 36 41H28Q26 41 24 43L18 50C11 59 0 55 4 41Z','violet','#402288',2.6) +
          p('M5 38L9 23Q12 13 22 15Q32 17 42 15Q52 13 55 23L59 38C62 50 54 55 47 47L41 40Q39 38 35 38H29Q25 38 23 40L17 47C10 55 2 50 5 38Z','grape','none') +
          shine('M11 26Q13 17 21 19L27 20M42 19Q49 17 52 23') +
          dot(20,30,10,'#703cbf') +
          line('M20 24V36M14 30H26','#33275f',6) + line('M20 24V34M14 29H26','#fff',4.4) +
          dot(46,25,4.4,'red','#562982',1.7) + dot(40,33,4.4,'honey','#562982',1.7) +
          dot(45.5,23.5,1,'#fff') + dot(39.5,31.5,1,'#fff');
        break;
      case 'free':
        body = tile(6,34,'sky') + tile(34,34,'red') +
          g('rotate(-10 32 18)',tile(20,6,'honey',true)) +
          spark(9,19,7,'#ffb621') + spark(53,10,8,'#9a5efb') + spark(56,24,4,'#22c8ff');
        break;
      case 'heart':
        body = p('M32 17C20 1 2 10 4 26C5 39 23 52 30 56Q32 57 34 56C41 52 59 39 60 26C62 10 44 1 32 17Z','red','#c71848',2.4) +
          p('M7 26C8 37 23 48 32 52C49 43 57 32 57 23C55 41 37 42 28 41Q13 39 7 26Z','#d71a49') +
          shine('M11 24Q12 15 21 16',4.4) + dot(12.8,30.5,1.7,'#fff') + shine('M41 15Q45 13 49 15',2.7);
        break;
      case 'settings':
        body = Array.from({length:8},(_,i)=>g('rotate(' + i*45 + ' 32 32)',round(25.5,4,13,15,3.5,'ice','#2166b7',2.2))).join('') +
          dot(32,32,21.5,'ice','#2166b7',2.2) +
          Array.from({length:8},(_,i)=>g('rotate(' + i*45 + ' 32 32)',round(26.6,6,10.8,10,2,'#9ce0ff'))).join('') +
          dot(32,32,16.8,'sky','#d7ffff',2) +
          dot(32,32,9.7,'pearl','#1c65b4',3) + shine('M20 24Q23 19 30 18',2.5);
        break;
      case 'sound':
      case 'mute':
        body = round(6,22,20,21,5,'ocean') + shine('M10 29v-1q0-2 2-2h4') +
          p('M17 23L31 10Q36 6 36 13V52Q36 58 31 54L17 42Z','sky','#15539c',2.5) +
          shine('M21 25L31 16',3) + line('M20 39L31 48','#326fdc',2.7);
        if(name === 'sound') {
          const arcs = 'M43 24Q50 32 43 40M51 16Q66 32 51 48';
          body += line(arcs,'#1a68b6',6) + line(arcs,'#70e6ff',2.8);
        } else {
          const cross = 'M44 25L57 39M57 25L44 39';
          body += line(cross,'#b82e45',7.4) + line(cross,'#ff575e',4.3);
        }
        break;
      case 'star':
        body = p('M28 8Q32 0 36 8L42 20L56 22Q64 23 58 30L48 40L50 53Q51 61 43 57L32 51L21 57Q13 61 14 53L16 40L6 30Q0 23 8 22L22 20Z','honey','#d97a08',2.3) +
          p('M8 26L25 24L32 9L34 30L15 34Z','#ffed6f') + shine('M12 26L25 24L30 14',3) +
          p('M18 54L32 46L46 54L44 39L55 28L40 37L39 44L31 41Z','#ffa61b');
        break;
      case 'desert':
        body = p('M4 48Q18 28 40 38T60 52Q60 58 51 58H12Q4 58 4 48Z','sand') +
          dot(50,24,9,'honey') + palm() +
          p('M5 53Q35 30 59 48Q62 58 49 58H13Q7 58 5 53Z','sand') +
          shine('M16 50Q28 43 39 45',2.8);
        break;
      case 'snow':
        for(const [color,width] of [['#2184d5',7],['#84edff',3.8],['#e9ffff',1.5]]) {
          for(let a=0;a<360;a+=60) {
            body = (body || '') + g('rotate('+a+' 32 32)',line('M32 32V6M24 11L32 18L40 11',color,width));
          }
        }
        body += dot(32,32,7.5,'ice','#2291d9',2) + dot(32,31,3.4,'#fff');
        break;
      case 'beach':
        body = p('M5 53Q12 43 31 44Q50 42 58 52Q61 58 52 58H11Q2 58 5 53Z','sand') +
          line('M22 50L39 6','#b75427',6) + line('M22 49L39 6','#ffb549',2.7) +
          g('rotate(21 32 29)',p('M5 31C6 5 58 5 59 31Q51 26 42 32Q32 27 22 32Q13 26 5 31Z','red') +
          p('M22 32Q20 19 32 11Q45 19 42 32Q32 27 22 32Z','pearl','#c64a61',1.6) +
          shine('M12 24Q15 18 22 17')) + dot(43,45,9,'sky') +
          p('M38 39Q49 38 49 49Q48 42 38 39Z','#fff') + dot(40,43,1.8,'#fff');
        break;
      case 'night':
        body = p('M32 6C0 5-6 53 26 58Q47 62 57 41C33 51 16 24 32 6Z','honey') +
          shine('M11 31Q11 18 23 12',3.4) + line('M13 39Q20 56 41 52','#ffad0f',3) +
          spark(44,17,12,'honey') + spark(55,29,6,'#ffc127') + spark(35,29,4,'#ffb524');
        break;
      case 'find':
        body = g('rotate(-45 25 25)',round(20,40,10,29,4.5,'honey','#b6521d',2.3) +
          round(18.5,47,13,22,5,'red') + shine('M22 52V61')) +
          dot(25,25,20.5,'sky','#1853a8',2.5) +
          dot(25,25,15,'pearl','#297ddc',2) + shine('M9 25Q10 14 20 10') +
          g('translate(25 25) scale(1.08)',line(numerals[2],'#3378cb',3.9));
        break;
      case 'build':
        body = tile(5,34,'honey') + tile(33,34,'sky') + tile(5,6,'leaf') + g('translate(45 18) scale(.8)',plus(0,0,'red'));
        break;
      case 'trace':
        body = '<path d="M8 22Q17 8 25 16C38 28 0 52 9 56Q16 60 42 55" fill="none" stroke="#9263e4" stroke-width="4.5" stroke-dasharray="4 8"/>' +
          g('rotate(38 39 27)',
            p('M31 7H47V44L39 55L31 44Z','sand','#b25828',2.3) +
            round(31,1,16,17,5,'red') + round(31,11,16,31,1.7,'honey','#ce750e',2.1) +
            round(30,10,18,7,1.8,'ice','#4a77bc',1.7) +
            shine('M35 21V38',3.1) + p('M36 51L39 55L42 51Z','#483464','#483464',1.8));
        break;
      case 'count':
        body = [16,31,46].map(y=>line('M9 '+y+'h46','#956231',4.7)+line('M9 '+(y-1)+'h46','#ffe58e',1.8)).join('') +
          [5,52].map(x=>round(x,6,7,50,3,'wood','#ad4c26',2)).join('') +
          round(3,52,58,7,3,'wood','#ad4c26',2) +
          [[17,16,'red'],[27,16,'red'],[37,16,'red'],[47,16,'red'],[27,31,'honey'],[37,31,'honey'],[47,31,'honey'],[17,46,'sky'],[27,46,'sky']].map(([x,y,c])=>
            round(x-4,y-6.2,8,12.5,4,c,edge(c),1.6) + shine('M'+(x-1)+' '+(y-2.5)+'v1.8',1.65)).join('');
        break;
      case 'order':
        body = [[15,35,-14,'red',1],[49,35,14,'leaf',3],[32,28,0,'sky',2]].map(([x,y,a,c,n]) =>
          g('translate('+x+' '+y+') rotate('+a+')',
            round(-10.5,-17.5,21,35,5,c) + shine('M-6-11q0-3 4-3h5',2) +
            line(numerals[n],edge(c),6.8) + line(numerals[n],'#fff',4.1))
        ).join('');
        break;
      case 'math':
        body = g('rotate(-7 22 22)', plus(23,23,'leaf')) +
          g('rotate(8 42 47)',round(23,41,37,13,3.7,'red') + shine('M28 46H51')) +
          spark(51,18,8,'#ffbb00') + spark(10,49,5,'#5bd7fc');
        break;
      case 'jump':
        body = '<ellipse cx="32" cy="56" rx="17" ry="3.3" fill="#75c9f6"/>' +
          line('M7 34L13 26L18 33M46 33L51 26L57 34M13 27V42M51 27V42','#458be5',4.6) +
          g('rotate(-8 32 20)',line('M26 30L23 36L20 35M39 30L42 35L45 34','#b94e1d',4) +
          tile(20,7,'honey',true)) + line('M26 41L25 46M36 40V48','#f88c30',3) + spark(50,12,7,'#ffd331');
        break;
      case 'wave':
        body = line('M6 35Q4 45 13 52M45 7Q53 8 56 17','#3593ef',3.3) +
          line('M6 48Q8 52 12 55M54 6Q57 8 59 12','#62d4ff',2.7) +
          p('M20 47L7 25C4 20 10 16 13 20L23 34L11 14C9 9 16 6 19 11L31 29L22 10C20 4 27 2 30 7L39 26L34 14C32 9 39 6 42 12L48 27L50 36Q50 38 52 35C55 28 53 23 57 24Q63 25 60 39C55 62 32 65 20 47Z','honey','#d3780e',2.4) +
          line('M48 34Q37 36 37 45','#ec8a04',2.6) +
          shine('M15 13L22 24M26 9L32 21M10 23L15 30M38 14L41 22',2.1);
        break;
      case 'shuffle':
        body = p('M10 23C14 10 32 1 46 12L50 7Q53 5 53 9L55 24L40 23Q36 23 38 20L41 17Q26 10 16 24Q12 29 10 23Z','sky') +
          g('rotate(180 32 32)',p('M10 23C14 10 32 1 46 12L50 7Q53 5 53 9L55 24L40 23Q36 23 38 20L41 17Q26 10 16 24Q12 29 10 23Z','leaf')) +
          g('translate(19 34) rotate(-9)',round(-10,-8,10,13,2.3,'honey','#e78006',1.8) + round(1,-8,10,13,2.3,'honey','#e78006',1.8)) +
          g('translate(44 34) rotate(9)',round(-12,-6,8,12,2.3,'rose','#ce2873',1.8) + round(-2,-6,8,12,2.3,'rose','#ce2873',1.8));
        break;
      case 'repeat':
        body = p('M14 15L8 9Q5 6 5 11L6 30Q6 33 9 32L28 29Q32 28 29 25L23 21C33 12 48 18 48 32C48 48 31 53 20 43L17 40C12 34 4 41 8 47C22 67 59 61 59 32C59 8 31-4 14 15Z','sky','#185db9',2.5) +
          shine('M20 14Q32 5 45 14M10 17L10 25',2.8) +
          line('M19 49Q31 59 46 49','#387eea',2.8);
        break;
      default:
        return '';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" class="ico" aria-hidden="true" viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round"><defs>' + defs + '</defs>' + body + '</svg>';
  };
})();
