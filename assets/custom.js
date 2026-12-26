// Add project-specific actions here. List new images in timeline.json under "art".
window.customActions = {};
// HD sprite layers can name a local pose. The player supplies the transformed
// canvas, the layer's clock and a marker callback. See references/hd.md.
window.customPoses = Object.create(null);
// 3.0: set shot.action to "signal" (behind cast) or shot.hd.front (in front).
// customActions.signal = ({g, u, age, time, art, images, portrait}) => {
//   const x = portrait ? 490 : 180 + u * 600;
//   art.sparkle(x, 185 + 22 * Math.cos(age * 4), 15, '#fffbc3');
//   if (images.mail) g.drawImage(images.mail, x - 36, 214, 72, 50);
// };
// --legacy: customActions.signal = ({g, u, t, sprite, box}) => {
//   sprite('mail', 180 + u * 600, 250 - Math.sin(u * Math.PI) * 125, 210);
//   box(720, 380 - 80*u, 24, 24, '#ffd368');
// };
