export function averageRating(reviews = []) {
  if (!reviews.length) return 0;
  const sum = reviews.reduce((total, review) => total + Number(review.rating || 0), 0);
  return Number((sum / reviews.length).toFixed(1));
}

export function favorableRate(reviews = []) {
  if (!reviews.length) return 0;
  const favorable = reviews.filter((review) => Number(review.rating) >= 4).length;
  return Number(((favorable / reviews.length) * 100).toFixed(0));
}

export function leaderboardScore(tool) {
  const goodRate = favorableRate(tool.ownerReviews);
  return Number((tool.shareCount * 0.65 + goodRate * 0.35).toFixed(2));
}
