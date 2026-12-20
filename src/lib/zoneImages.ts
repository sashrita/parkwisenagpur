const REAL_PARKING_PHOTOS = [
  '/images/parking/park-01.jpeg',
  '/images/parking/park-02.jpeg',
  '/images/parking/park-03.jpeg',
  '/images/parking/park-04.jpeg',
  '/images/parking/park-05.jpeg',
  '/images/parking/park-06.jpeg',
  '/images/parking/park-07.jpeg',
  '/images/parking/park-08.jpeg',
  '/images/parking/park-09.jpeg',
  '/images/parking/park-10.jpeg',
  '/images/parking/park-11.jpeg',
  '/images/parking/park-12.jpeg',
  '/images/parking/park-13.jpeg',
  '/images/parking/park-14.jpeg',
  '/images/parking/park-15.jpeg',
];

const STORAGE_KEY = 'parkwise_custom_photos';

function loadCustomPhotos(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveParkingPhoto(zoneId: string, dataUrl: string): void {
  const photos = loadCustomPhotos();
  photos[zoneId] = dataUrl;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
}

export function getParkingPhoto(zoneId: string, index: number = 0): string {
  const custom = loadCustomPhotos()[zoneId];
  if (custom) return custom;

  const hash = zoneId
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return REAL_PARKING_PHOTOS[(hash + index) % REAL_PARKING_PHOTOS.length];
}

export function getAllParkingPhotos(): string[] {
  return REAL_PARKING_PHOTOS;
}
