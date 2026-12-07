/**
 * Free stock media offered in the builder's Media panel.
 *
 * Photos come from Unsplash's CDN (the same source the templates use) and
 * videos from Mixkit's CDN. Both are free to use under their own licences and
 * are hotlinked, so nothing is copied into the project's storage. Every entry
 * below points at a verified asset; keep the `id` format when adding more.
 */

export const STOCK_CATEGORIES = [
  'Nature',
  'Business',
  'People',
  'Technology',
  'Food',
  'Travel',
  'Fashion',
  'Fitness',
  'Interiors',
  'Abstract',
];

/** Unsplash CDN URL sized for the slot it fills. */
export function unsplashUrl(id, width = 800) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
}

/** Mixkit video file and poster for an item id. */
export function mixkitVideoUrl(id) {
  return `https://assets.mixkit.co/videos/${id}/${id}-720.mp4`;
}

export function mixkitPosterUrl(id) {
  return `https://assets.mixkit.co/videos/${id}/${id}-thumb-360-0.jpg`;
}

const image = (id, title, category, tags = []) => ({ id, title, category, tags });

export const STOCK_IMAGES = [
  // Nature
  image('photo-1506744038136-46273834b3fb', 'Mountain lake at dusk', 'Nature', ['mountains', 'water', 'sunset']),
  image('photo-1519681393784-d120267933ba', 'Snowy peak at night', 'Nature', ['mountains', 'stars', 'winter']),
  image('photo-1470071459604-3b5ec3a7fe05', 'Foggy forest ridge', 'Nature', ['forest', 'mist', 'hills']),
  image('photo-1441974231531-c6227db76b6e', 'Sunlit forest canopy', 'Nature', ['trees', 'green', 'woods']),
  image('photo-1501785888041-af3ef285b470', 'Alpine lake', 'Nature', ['lake', 'mountains', 'reflection']),
  image('photo-1472214103451-9374bd1c798e', 'Rolling green hills', 'Nature', ['fields', 'countryside', 'grass']),
  image('photo-1469474968028-56623f02e42e', 'Mountain sunrise', 'Nature', ['sunrise', 'mountains', 'sky']),
  image('photo-1426604966848-d7adac402bff', 'Valley and river', 'Nature', ['valley', 'river', 'landscape']),
  image('photo-1493246507139-91e8fad9978e', 'Coastal cliffs', 'Nature', ['coast', 'sea', 'cliffs']),
  image('photo-1500530855697-b586d89ba3ee', 'Open landscape', 'Nature', ['field', 'sky', 'travel']),

  // Business
  image('photo-1497366216548-37526070297c', 'Modern office', 'Business', ['office', 'workspace', 'corporate']),
  image('photo-1497215728101-856f4ea42174', 'Workspace desks', 'Business', ['desks', 'office', 'team']),
  image('photo-1524758631624-e2822e304c36', 'Meeting room', 'Business', ['meeting', 'office', 'table']),
  image('photo-1556761175-b413da4baf72', 'Team meeting', 'Business', ['team', 'meeting', 'collaboration']),
  image('photo-1521737711867-e3b97375f902', 'Team collaboration', 'Business', ['team', 'people', 'work']),
  image('photo-1552664730-d307ca884978', 'Strategy session', 'Business', ['strategy', 'meeting', 'planning']),
  image('photo-1531482615713-2afd69097998', 'Laptop discussion', 'Business', ['laptop', 'team', 'startup']),
  image('photo-1519389950473-47ba0277781c', 'Team with laptops', 'Business', ['team', 'laptops', 'office']),
  image('photo-1553877522-43269d4ea984', 'Creative workspace', 'Business', ['desk', 'creative', 'workspace']),

  // People
  image('photo-1500648767791-00dcc994a43e', 'Portrait of a man', 'People', ['portrait', 'face', 'man']),
  image('photo-1438761681033-6461ffad8d80', 'Portrait of a woman', 'People', ['portrait', 'face', 'woman']),
  image('photo-1544005313-94ddf0286df2', 'Smiling woman', 'People', ['portrait', 'smile', 'woman']),
  image('photo-1534528741775-53994a69daeb', 'Portrait in daylight', 'People', ['portrait', 'natural light', 'woman']),
  image('photo-1506794778202-cad84cf45f1d', 'Man in a jacket', 'People', ['portrait', 'man', 'style']),

  // Technology
  image('photo-1518770660439-4636190af475', 'Circuit board', 'Technology', ['hardware', 'chip', 'electronics']),
  image('photo-1531297484001-80022131f5a1', 'Laptop on a desk', 'Technology', ['laptop', 'desk', 'work']),
  image('photo-1498050108023-c5249f4df085', 'Code on a screen', 'Technology', ['code', 'developer', 'screen']),
  image('photo-1461749280684-dccba630e2f6', 'Programming close-up', 'Technology', ['code', 'programming', 'keyboard']),
  image('photo-1550751827-4bd374c3f58b', 'Digital security', 'Technology', ['security', 'data', 'network']),
  image('photo-1526374965328-7f61d4dc18c5', 'Data stream', 'Technology', ['data', 'matrix', 'digital']),
  image('photo-1555066931-4365d14bab8c', 'Developer workspace', 'Technology', ['developer', 'code', 'workspace']),

  // Food
  image('photo-1504674900247-0877df9cc836', 'Dinner table', 'Food', ['dinner', 'meal', 'restaurant']),
  image('photo-1512621776951-a57141f2eefd', 'Fresh salad', 'Food', ['salad', 'healthy', 'vegetables']),
  image('photo-1490645935967-10de6ba17061', 'Healthy bowl', 'Food', ['bowl', 'healthy', 'lunch']),
  image('photo-1540189549336-e6e99c3679fe', 'Green salad plate', 'Food', ['salad', 'greens', 'plate']),
  image('photo-1565299624946-b28f40a0ae38', 'Pizza', 'Food', ['pizza', 'italian', 'cheese']),
  image('photo-1567620905732-2d1ec7ab7445', 'Pancakes', 'Food', ['pancakes', 'breakfast', 'sweet']),
  image('photo-1414235077428-338989a2e8c0', 'Restaurant table', 'Food', ['restaurant', 'dining', 'table']),

  // Travel
  image('photo-1507525428034-b723cf961d3e', 'Tropical beach', 'Travel', ['beach', 'sea', 'holiday']),
  image('photo-1502602898657-3e91760cbb34', 'Paris street', 'Travel', ['paris', 'city', 'europe']),
  image('photo-1499856871958-5b9627545d1a', 'Paris rooftops', 'Travel', ['paris', 'rooftops', 'city']),
  image('photo-1523906834658-6e24ef2386f9', 'Venice canal', 'Travel', ['venice', 'canal', 'italy']),
  image('photo-1533105079780-92b9be482077', 'Traveller with a map', 'Travel', ['travel', 'map', 'adventure']),
  image('photo-1488646953014-85cb44e25828', 'Travel planning', 'Travel', ['map', 'planning', 'trip']),
  image('photo-1469854523086-cc02fe5d8800', 'Road trip', 'Travel', ['road', 'car', 'adventure']),

  // Fashion
  image('photo-1483985988355-763728e1935b', 'Fashion shopping', 'Fashion', ['shopping', 'fashion', 'store']),
  image('photo-1490481651871-ab68de25d43d', 'Style portrait', 'Fashion', ['fashion', 'style', 'portrait']),
  image('photo-1445205170230-053b83016050', 'Fashion editorial', 'Fashion', ['editorial', 'fashion', 'clothing']),
  image('photo-1523381210434-271e8be1f52b', 'Clothing rack', 'Fashion', ['clothes', 'rack', 'boutique']),
  image('photo-1441984904996-e0b6ba687e04', 'Boutique interior', 'Fashion', ['shop', 'store', 'interior']),

  // Fitness
  image('photo-1571019613454-1cb2f99b2d8b', 'Gym workout', 'Fitness', ['gym', 'workout', 'training']),
  image('photo-1517836357463-d25dfeac3438', 'Weight training', 'Fitness', ['weights', 'gym', 'strength']),
  image('photo-1544367567-0f2fcb009e0b', 'Yoga pose', 'Fitness', ['yoga', 'stretch', 'wellness']),
  image('photo-1506126613408-eca07ce68773', 'Meditation', 'Fitness', ['meditation', 'calm', 'wellness']),

  // Interiors
  image('photo-1497366754035-f200968a6e72', 'Studio office', 'Interiors', ['studio', 'office', 'design']),
  image('photo-1512436991641-6745cdb1723f', 'Living room', 'Interiors', ['living room', 'sofa', 'home']),
  image('photo-1503602642458-232111445657', 'Designer chair', 'Interiors', ['chair', 'furniture', 'design']),
  image('photo-1522708323590-d24dbb6b0267', 'Modern interior', 'Interiors', ['interior', 'modern', 'home']),
  image('photo-1616486338812-3dadae4b4ace', 'Styled living room', 'Interiors', ['interior', 'decor', 'living']),
  image('photo-1600585154340-be6161a56a0c', 'Modern house', 'Interiors', ['house', 'architecture', 'modern']),

  // Abstract
  image('photo-1550859492-d5da9d8e45f3', 'Soft gradient', 'Abstract', ['gradient', 'colour', 'background']),
  image('photo-1557672172-298e090bd0f1', 'Colour waves', 'Abstract', ['waves', 'colour', 'texture']),
  image('photo-1618005182384-a83a8bd57fbe', '3D shapes', 'Abstract', ['3d', 'shapes', 'render']),
  image('photo-1620121692029-d088224ddc74', 'Gradient mesh', 'Abstract', ['gradient', 'mesh', 'background']),
  image('photo-1558591710-4b4a1ae0f04d', 'Liquid texture', 'Abstract', ['liquid', 'texture', 'art']),
  image('photo-1604076913837-52ab5629fba9', 'Abstract lines', 'Abstract', ['lines', 'pattern', 'minimal']),
];

const video = (id, title, category, tags = []) => ({ id, title, category, tags });

export const STOCK_VIDEOS = [
  // Nature
  video('2213', 'Waterfall in forest', 'Nature', ['waterfall', 'forest', 'water']),
  video('4075', 'Countryside meadow', 'Nature', ['meadow', 'countryside', 'grass']),
  video('51585', 'Flying over a creek', 'Nature', ['creek', 'aerial', 'river']),
  video('1186', 'Small pink flowers', 'Nature', ['flowers', 'bloom', 'spring']),
  video('1173', 'Tree with yellow flowers', 'Nature', ['tree', 'flowers', 'nature']),
  video('51445', 'Sunset on the beach', 'Nature', ['sunset', 'beach', 'sea']),

  // Business
  video('308', 'Working on a laptop', 'Business', ['laptop', 'work', 'office']),
  video('4809', 'Business meeting', 'Business', ['meeting', 'team', 'corporate']),
  video('914', 'Open office space', 'Business', ['office', 'workspace', 'desks']),

  // Technology
  video('242', 'Typing on a laptop', 'Technology', ['laptop', 'typing', 'work']),
  video('46635', 'Coding new technology', 'Technology', ['code', 'programming', 'developer']),
  video('41183', 'Working on a MacBook', 'Technology', ['macbook', 'laptop', 'desk']),

  // People
  video('4840', 'Woman at sunset on a rooftop', 'People', ['woman', 'sunset', 'rooftop']),
  video('4629', 'Backlit walk at sunset', 'People', ['walk', 'sunset', 'silhouette']),
  video('4547', 'Work meeting around a table', 'People', ['meeting', 'team', 'office']),

  // Food
  video('49231', 'Vegetables into the pan', 'Food', ['cooking', 'vegetables', 'pan']),
  video('10419', 'Sliced fruit on a table', 'Food', ['fruit', 'fresh', 'table']),
  video('43925', 'Yogurt bowl with fruit', 'Food', ['yogurt', 'breakfast', 'fruit']),

  // Travel
  video('41576', 'Mountain highway', 'Travel', ['road', 'mountains', 'drive']),
  video('5363', 'Coast with motorboats', 'Travel', ['coast', 'sea', 'aerial']),
  video('40102', 'Airplane window at dusk', 'Travel', ['airplane', 'window', 'flight']),

  // Lifestyle
  video('40766', 'Jogging across a bridge', 'Lifestyle', ['running', 'city', 'fitness']),
  video('4897', 'Reading a book in nature', 'Lifestyle', ['book', 'nature', 'calm']),

  // City
  video('49845', 'Corporate buildings from above', 'City', ['city', 'buildings', 'aerial']),
  video('1606', 'Train under a bridge', 'City', ['train', 'bridge', 'urban']),
  video('4231', 'Pedestrian walk in Tokyo', 'City', ['tokyo', 'street', 'people']),

  // Sports
  video('43483', 'One on one in a soccer game', 'Sports', ['soccer', 'football', 'game']),
  video('780', 'Woman stretching at sunset', 'Sports', ['stretch', 'sunset', 'fitness']),

  // Fashion
  video('23327', 'Selecting through clothes', 'Fashion', ['clothes', 'shopping', 'rack']),
  video('805', 'Model in a black dress', 'Fashion', ['model', 'dress', 'fashion']),

  // Abstract
  video('44818', 'Liquid ink flowing', 'Abstract', ['ink', 'liquid', 'abstract']),
  video('14165', 'Clouds in a dream world', 'Abstract', ['clouds', 'sky', 'dream']),
  video('30', 'Blurred city lights', 'Abstract', ['bokeh', 'lights', 'night']),
];

export const STOCK_MEDIA_COUNTS = { images: STOCK_IMAGES.length, videos: STOCK_VIDEOS.length };

/** Case-insensitive match across title, category and tags. */
export function matchesStockQuery(item, query) {
  const term = String(query || '').trim().toLowerCase();
  if (!term) return true;
  const haystack = [item.title, item.category, ...(item.tags || [])].join(' ').toLowerCase();
  return term.split(/\s+/).every((word) => haystack.includes(word));
}
