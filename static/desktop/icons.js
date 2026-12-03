const ink = '#101012';
const white = '#fff';
const silver = '#c1c3c6';
const shadow = '#777a7e';
const navy = '#100993';
const yellow = '#ffd254';
const green = '#58e39d';

const designs = {
  desktop(draw) {
    draw(0, 1, 15, 14, ink);
    draw(1, 1, 13, 13, silver);
    draw(1, 1, 13, 1, white);
    draw(1, 2, 13, 2, navy);
    draw(12, 2, 1, 1, silver);
    draw(2, 5, 11, 8, white);
    draw(4, 6, 2, 6, ink);
    draw(6, 6, 3, 1, ink);
    draw(9, 7, 1, 4, ink);
    draw(6, 11, 3, 1, ink);
    draw(2, 2, 1, 1, '#e76478');
  },
  browser(draw) {
    draw(2, 0, 11, 15, white);
    draw(12, 0, 1, 15, shadow);
    draw(2, 14, 11, 1, shadow);
    draw(5, 4, 6, 8, '#1300eb');
    draw(4, 6, 8, 4, '#1300eb');
    draw(5, 7, 5, 1, white);
    draw(7, 5, 3, 1, white);
    draw(7, 10, 4, 1, white);
    draw(3, 12, 3, 1, '#1300eb');
    draw(10, 2, 3, 1, '#1300eb');
  },
  folder(draw) {
    draw(1, 3, 7, 2, ink);
    draw(1, 4, 14, 10, ink);
    draw(2, 5, 12, 8, '#d48e20');
    draw(2, 4, 5, 1, '#ffe990');
    draw(3, 6, 12, 6, yellow);
    draw(3, 7, 11, 1, '#fff2af');
    draw(4, 12, 9, 1, '#aa7117');
  },
  terminal(draw) {
    draw(0, 2, 15, 13, ink);
    draw(1, 2, 13, 12, '#565d53');
    draw(2, 3, 11, 8, '#252f2b');
    draw(3, 4, 9, 6, '#174936');
    draw(4, 5, 2, 1, green);
    draw(6, 6, 1, 1, green);
    draw(4, 7, 2, 1, green);
    draw(8, 8, 3, 1, green);
    draw(10, 12, 2, 1, '#aaca85');
    draw(3, 13, 9, 1, '#a8a28b');
  },
  text(draw) {
    draw(2, 0, 10, 15, ink);
    draw(3, 0, 9, 14, white);
    draw(12, 2, 1, 13, ink);
    draw(11, 2, 1, 1, shadow);
    draw(4, 4, 6, 1, ink);
    draw(4, 6, 4, 1, shadow);
    draw(4, 8, 7, 1, ink);
    draw(4, 10, 5, 1, shadow);
    draw(4, 12, 6, 1, ink);
  },
  about(draw) {
    draw(0, 1, 15, 14, ink);
    draw(1, 1, 13, 13, '#97d69a');
    draw(1, 1, 13, 1, '#c2f19b');
    draw(2, 2, 11, 11, '#b7f5a6');
    draw(6, 4, 3, 2, ink);
    draw(6, 7, 3, 4, ink);
    draw(5, 11, 5, 1, ink);
  },
  letter(draw) {
    draw(2, 1, 11, 14, ink);
    draw(3, 1, 9, 13, white);
    draw(5, 4, 4, 1, '#ba172d');
    draw(5, 5, 1, 5, '#ba172d');
    draw(8, 5, 1, 5, '#ba172d');
    draw(6, 6, 2, 1, '#ba172d');
    draw(4, 9, 1, 2, '#ba172d');
    draw(9, 9, 1, 2, '#ba172d');
  },
  start(draw) {
    draw(2, 3, 12, 10, ink);
    draw(4, 2, 11, 9, ink);
    draw(3, 12, 10, 2, ink);
    draw(5, 3, 4, 4, '#e65238');
    draw(10, 3, 4, 4, '#64a945');
    draw(4, 7, 4, 4, '#4575d5');
    draw(9, 8, 4, 4, '#edca42');
    draw(1, 6, 1, 1, '#e65238');
    draw(1, 9, 1, 1, '#4575d5');
    draw(2, 4, 1, 1, '#e65238');
  },
  sound(draw) {
    draw(2, 6, 5, 5, ink);
    draw(5, 4, 4, 9, ink);
    draw(7, 2, 3, 12, ink);
    draw(3, 7, 3, 3, '#efdf91');
    draw(6, 5, 2, 7, '#efdf91');
    draw(8, 3, 1, 10, '#ffef7d');
    draw(11, 6, 1, 4, ink);
    draw(13, 4, 1, 8, ink);
    draw(12, 3, 1, 1, ink);
    draw(12, 12, 1, 1, ink);
  },
  moon(draw) {
    draw(1, 3, 11, 10, ink);
    draw(3, 2, 8, 12, ink);
    draw(2, 4, 9, 8, '#ffc454');
    draw(4, 3, 5, 10, '#ffe18c');
    draw(6, 5, 2, 2, '#c58235');
    draw(3, 8, 2, 2, '#e5a246');
    draw(12, 1, 1, 5, '#cef8ff');
    draw(10, 3, 5, 1, '#cef8ff');
  },
  radio(draw) {
    draw(3, 3, 10, 1, ink);
    draw(10, 2, 4, 1, ink);
    draw(1, 5, 14, 9, ink);
    draw(2, 6, 12, 7, '#ad7997');
    draw(2, 6, 12, 1, '#eec3d8');
    draw(3, 8, 5, 4, '#473247');
    draw(4, 9, 3, 1, '#eec3d8');
    draw(10, 8, 3, 3, '#faf1c6');
    draw(11, 9, 1, 1, ink);
  },
  exit(draw) {
    draw(3, 2, 10, 12, ink);
    draw(4, 3, 8, 9, '#b33d39');
    draw(5, 4, 6, 7, '#f27258');
    draw(7, 4, 2, 5, white);
    draw(6, 7, 1, 3, white);
    draw(9, 7, 1, 3, white);
    draw(7, 10, 2, 1, white);
    draw(1, 13, 14, 2, shadow);
  },
};

const cache = new Map();

export function makeIcon(name) {
  if (!cache.has(name)) {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const context = canvas.getContext('2d');
    designs[name]((x, y, width, height, color) => {
      context.fillStyle = color;
      context.fillRect(x, y, width, height);
    });
    cache.set(name, canvas.toDataURL());
  }
  const image = document.createElement('img');
  image.className = 'pixel-icon';
  image.src = cache.get(name);
  image.alt = '';
  image.draggable = false;
  return image;
}
