const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`;
const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1400`;

export const images = {
  spiceTradeHero: px(7445137),
  spiceMarketPowders: px(5504609),
  spicePort: px(20581299),
  spiceCumin: px(10487762),
  spiceCoriander: px(10487771),
  spiceFennel: px(16858849),
  spiceTurmeric: u('photo-1606951444141-e5533feb55be'),
  spiceRedChilli: u('photo-1602237514002-c2d8ae2da393'),
  spiceBlackPepper: px(8559086),
  spiceCardamom: px(6086300),
  spiceFenugreek: px(35156984),
  spiceMustard: px(18346906),
};
