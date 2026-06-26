const R = 6371;

const toRad = (deg) => (deg * Math.PI) / 180;

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const calculateETA = (distanceKm, speedKmh) => {
  if (!speedKmh || speedKmh <= 0) return Math.round(distanceKm * 3);
  return Math.round((distanceKm / speedKmh) * 60);
};

const buildPagination = (page = 1, limit = 10, total) => {
  const currentPage = Math.max(1, parseInt(page, 10));
  const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10)));
  return {
    page: currentPage,
    limit: pageSize,
    total,
    pages: Math.ceil(total / pageSize) || 1,
  };
};

module.exports = { calculateDistance, calculateETA, buildPagination };
